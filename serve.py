import base64
import http.cookies
import http.server
import json
import os
import re
import secrets
import socketserver
import sys
import time
import urllib.parse
import zipfile

from store import db

ROOT = os.path.dirname(os.path.abspath(__file__))

EXTRA_MIME = {
    ".wasm": "application/wasm",
    ".mjs": "application/javascript",
    ".js": "application/javascript",
    ".webp": "image/webp",
    ".apk": "application/vnd.android.package-archive",
    ".zip": "application/zip",
    ".webmanifest": "application/manifest+json",
    ".unityweb": "application/octet-stream",
    ".data": "application/octet-stream",
    ".glb": "model/gltf-binary",
    ".woff2": "font/woff2",
}


def safe_slug(text: str) -> str:
    s = re.sub(r"[^a-z0-9-]+", "-", text.lower().strip()).strip("-")
    return s or f"game-{int(time.time())}"


class PlayStoreHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def guess_type(self, path):
        low = path.lower()
        for enc in (".gz", ".br"):
            if low.endswith(enc):
                path = path[:-len(enc)]
                break
        ext = os.path.splitext(path)[1].lower()
        if ext in EXTRA_MIME:
            return EXTRA_MIME[ext]
        return super().guess_type(path)

    def end_headers(self):
        path = urllib.parse.unquote(self.path.split("?", 1)[0]).lower()
        if path.endswith(".gz"):
            self.send_header("Content-Encoding", "gzip")
        elif path.endswith(".br"):
            self.send_header("Content-Encoding", "br")
        self.send_header("Access-Control-Allow-Origin", "*")
        super().end_headers()

    def log_message(self, format, *args):
        pass

    def _read_json(self) -> dict:
        length = int(self.headers.get("Content-Length", "0") or "0")
        if length <= 0 or length > 120 * 1024 * 1024:
            return {}
        raw = self.rfile.read(length)
        return json.loads(raw.decode("utf-8"))

    def _send_json(self, payload, status: int = 200, extra_headers: dict | None = None):
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        if extra_headers:
            for k, v in extra_headers.items():
                self.send_header(k, v)
        self.end_headers()
        self.wfile.write(body)

    def _get_session_token(self) -> str | None:
        auth = self.headers.get("Authorization", "")
        if auth.startswith("Bearer "):
            return auth[7:].strip()
        cookie_hdr = self.headers.get("Cookie", "")
        if cookie_hdr:
            c = http.cookies.SimpleCookie()
            c.load(cookie_hdr)
            if "thephi_session" in c:
                return c["thephi_session"].value
        return None

    def _current_user(self) -> dict | None:
        return db.get_user_by_token(self._get_session_token())

    def _require_user(self) -> dict | None:
        u = self._current_user()
        if not u:
            self._send_json({"error": "Authentication required"}, 401)
            return None
        return u

    def _require_admin(self) -> dict | None:
        u = self._require_user()
        if not u:
            return None
        if u["role"] != "admin":
            self._send_json({"error": "Admin access required"}, 403)
            return None
        return u

    def do_OPTIONS(self):
        self.send_response(204)
        self.send_header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, Authorization")
        self.end_headers()

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path

        if path.startswith("/api/"):
            self._handle_api_get(path, urllib.parse.parse_qs(parsed.query))
            return

        m = re.match(r"^/(play|game)/([^/]+)/?$", path)
        if m:
            kind, slug = m.group(1), m.group(2)
            self.send_response(302)
            self.send_header("Location", f"/#/{kind}/{slug}")
            self.end_headers()
            return

        super().do_GET()

    def do_POST(self):
        parsed = urllib.parse.urlparse(self.path)
        if not parsed.path.startswith("/api/"):
            self._send_json({"error": "Not found"}, 404)
            return
        self._handle_api_post(parsed.path)

    def do_PUT(self):
        parsed = urllib.parse.urlparse(self.path)
        if not parsed.path.startswith("/api/"):
            self._send_json({"error": "Not found"}, 404)
            return
        self._handle_api_put(parsed.path)

    def do_DELETE(self):
        parsed = urllib.parse.urlparse(self.path)
        if not parsed.path.startswith("/api/"):
            self._send_json({"error": "Not found"}, 404)
            return
        self._handle_api_delete(parsed.path)

    def _handle_api_get(self, path: str, qs: dict):
        if path == "/api/health":
            self._send_json({"ok": True, "backend": "sqlite", "time": time.time()})
            return

        if path == "/api/auth/me":
            user = self._current_user()
            self._send_json({"user": user})
            return

        if path == "/api/games":
            games = db.list_games(include_hidden=False)
            self._send_json({"games": games})
            return

        if path.startswith("/api/games/"):
            slug = urllib.parse.unquote(path[len("/api/games/"):]).strip("/")
            games = db.list_games(include_hidden=False)
            game = next((g for g in games if g["slug"] == slug), None)
            if not game:
                self._send_json({"error": "Game not found"}, 404)
                return
            related = [g for g in games if g["slug"] != slug and g["category"] == game["category"]][:6]
            self._send_json({"game": game, "related": related})
            return

        if path == "/api/library":
            user = self._require_user()
            if not user:
                return
            conn = db.get_conn()
            try:
                lib_rows = conn.execute(
                    "SELECT * FROM user_library WHERE user_id = ?", (user["id"],)
                ).fetchall()
                plays = conn.execute(
                    "SELECT slug, played_at FROM play_history WHERE user_id = ? ORDER BY played_at DESC LIMIT 30",
                    (user["id"],),
                ).fetchall()
                dls = conn.execute(
                    "SELECT slug, package_type, downloaded_at FROM download_history WHERE user_id = ? ORDER BY downloaded_at DESC LIMIT 30",
                    (user["id"],),
                ).fetchall()
                user_ratings = conn.execute(
                    "SELECT slug, score FROM ratings WHERE user_id = ?", (user["id"],)
                ).fetchall()
                self._send_json({
                    "library": [dict(r) for r in lib_rows],
                    "playHistory": [dict(r) for r in plays],
                    "downloadHistory": [dict(r) for r in dls],
                    "ratings": {r["slug"]: r["score"] for r in user_ratings},
                })
            finally:
                conn.close()
            return

        if path == "/api/admin/overview":
            admin = self._require_admin()
            if not admin:
                return
            games = db.list_games(include_hidden=True)
            conn = db.get_conn()
            try:
                users = [
                    dict(r)
                    for r in conn.execute(
                        "SELECT id, username, email, role, created_at FROM users ORDER BY created_at DESC"
                    ).fetchall()
                ]
                total_plays = sum(g["playCount"] for g in games)
                total_downloads = sum(g["downloadCount"] for g in games)
                self._send_json({
                    "games": games,
                    "users": users,
                    "stats": {
                        "totalGames": len(games),
                        "visibleGames": sum(1 for g in games if g["isVisible"]),
                        "featuredGames": sum(1 for g in games if g["isFeatured"]),
                        "totalUsers": len(users),
                        "totalPlays": total_plays,
                        "totalDownloads": total_downloads,
                    },
                })
            finally:
                conn.close()
            return

        self._send_json({"error": "Endpoint not found"}, 404)

    def _handle_api_post(self, path: str):
        try:
            body = self._read_json()
        except Exception:
            self._send_json({"error": "Invalid JSON payload"}, 400)
            return

        if path == "/api/auth/signup":
            try:
                user = db.create_user(
                    body.get("username", ""),
                    body.get("email", ""),
                    body.get("password", ""),
                )
            except ValueError as e:
                self._send_json({"error": str(e)}, 400)
                return
            tok = db.create_session(user["id"])
            cookie = f"thephi_session={tok}; Path=/; HttpOnly; SameSite=Lax; Max-Age={db.SESSION_TTL}"
            self._send_json({"user": user, "token": tok}, 201, {"Set-Cookie": cookie})
            return

        if path == "/api/auth/login":
            user = db.authenticate_user(body.get("identifier", ""), body.get("password", ""))
            if not user:
                self._send_json({"error": "Invalid credentials"}, 401)
                return
            tok = db.create_session(user["id"])
            cookie = f"thephi_session={tok}; Path=/; HttpOnly; SameSite=Lax; Max-Age={db.SESSION_TTL}"
            self._send_json({"user": user, "token": tok}, 200, {"Set-Cookie": cookie})
            return

        if path == "/api/auth/logout":
            tok = self._get_session_token()
            if tok:
                conn = db.get_conn()
                with conn:
                    conn.execute("DELETE FROM sessions WHERE token = ?", (tok,))
                conn.close()
            self._send_json({"ok": True}, 200, {"Set-Cookie": "thephi_session=; Path=/; Max-Age=0"})
            return

        if path == "/api/auth/forgot-password":
            email = body.get("email", "").strip().lower()
            conn = db.get_conn()
            try:
                row = conn.execute("SELECT id FROM users WHERE lower(email) = ?", (email,)).fetchone()
                if not row:
                    self._send_json({"ok": True, "message": "If an account exists, a reset code was generated."})
                    return
                code = secrets.token_hex(4).upper()
                with conn:
                    conn.execute(
                        "UPDATE users SET reset_token = ?, reset_expires = ? WHERE id = ?",
                        (code, time.time() + 900, row["id"]),
                    )
                self._send_json({
                    "ok": True,
                    "message": "Reset code generated (local server).",
                    "resetCode": code,
                })
            finally:
                conn.close()
            return

        if path == "/api/auth/reset-password":
            email = body.get("email", "").strip().lower()
            code = body.get("code", "").strip().upper()
            new_pw = body.get("newPassword", "")
            if len(new_pw) < 6:
                self._send_json({"error": "Password must be at least 6 characters."}, 400)
                return
            conn = db.get_conn()
            try:
                row = conn.execute("SELECT * FROM users WHERE lower(email) = ?", (email,)).fetchone()
                if not row or not row["reset_token"] or row["reset_token"] != code or (row["reset_expires"] or 0) < time.time():
                    self._send_json({"error": "Invalid or expired reset code."}, 400)
                    return
                pw_hash, salt = db.hash_password(new_pw)
                with conn:
                    conn.execute(
                        "UPDATE users SET password_hash = ?, salt = ?, reset_token = NULL, reset_expires = NULL WHERE id = ?",
                        (pw_hash, salt, row["id"]),
                    )
                self._send_json({"ok": True})
            finally:
                conn.close()
            return

        if path == "/api/auth/profile":
            user = self._require_user()
            if not user:
                return
            username = body.get("username", user["username"]).strip()
            new_pw = body.get("newPassword", "")
            if len(username) < 2:
                self._send_json({"error": "Username must be at least 2 characters."}, 400)
                return
            conn = db.get_conn()
            try:
                with conn:
                    conn.execute("UPDATE users SET username = ? WHERE id = ?", (username, user["id"]))
                    if new_pw:
                        if len(new_pw) < 6:
                            raise ValueError("New password must be at least 6 characters.")
                        pw_hash, salt = db.hash_password(new_pw)
                        conn.execute(
                            "UPDATE users SET password_hash = ?, salt = ? WHERE id = ?",
                            (pw_hash, salt, user["id"]),
                        )
                user["username"] = username
                self._send_json({"user": user})
            except Exception as e:
                self._send_json({"error": str(e)}, 400)
            finally:
                conn.close()
            return

        if path == "/api/library":
            user = self._require_user()
            if not user:
                return
            slug = body.get("slug", "").strip()
            conn = db.get_conn()
            try:
                with conn:
                    conn.execute(
                        """
                        INSERT INTO user_library (user_id, slug, is_saved, is_favourite)
                        VALUES (?, ?, ?, ?)
                        ON CONFLICT(user_id, slug) DO UPDATE SET
                            is_saved = COALESCE(?, is_saved),
                            is_favourite = COALESCE(?, is_favourite)
                        """,
                        (
                            user["id"],
                            slug,
                            1 if body.get("isSaved", True) else 0,
                            1 if body.get("isFavourite", False) else 0,
                            1 if "isSaved" in body and body["isSaved"] else (0 if "isSaved" in body else None),
                            1 if "isFavourite" in body and body["isFavourite"] else (0 if "isFavourite" in body else None),
                        ),
                    )
                self._send_json({"ok": True})
            finally:
                conn.close()
            return

        if path.startswith("/api/play/"):
            slug = urllib.parse.unquote(path[len("/api/play/"):]).strip("/")
            user = self._current_user()
            now = time.time()
            conn = db.get_conn()
            try:
                with conn:
                    conn.execute("UPDATE games SET play_count = play_count + 1 WHERE slug = ?", (slug,))
                    conn.execute(
                        "INSERT INTO play_history (user_id, slug, played_at) VALUES (?, ?, ?)",
                        (user["id"] if user else None, slug, now),
                    )
                    if user:
                        conn.execute(
                            """
                            INSERT INTO user_library (user_id, slug, last_played_at)
                            VALUES (?, ?, ?)
                            ON CONFLICT(user_id, slug) DO UPDATE SET last_played_at = ?
                            """,
                            (user["id"], slug, now, now),
                        )
                self._send_json({"ok": True})
            finally:
                conn.close()
            return

        if path.startswith("/api/download/"):
            slug = urllib.parse.unquote(path[len("/api/download/"):]).strip("/")
            user = self._current_user()
            now = time.time()
            conn = db.get_conn()
            try:
                with conn:
                    conn.execute("UPDATE games SET download_count = download_count + 1 WHERE slug = ?", (slug,))
                    conn.execute(
                        "INSERT INTO download_history (user_id, slug, package_type, downloaded_at) VALUES (?, ?, ?, ?)",
                        (user["id"] if user else None, slug, body.get("packageType", "APK"), now),
                    )
                    if user:
                        conn.execute(
                            """
                            INSERT INTO user_library (user_id, slug, last_downloaded_at)
                            VALUES (?, ?, ?)
                            ON CONFLICT(user_id, slug) DO UPDATE SET last_downloaded_at = ?
                            """,
                            (user["id"], slug, now, now),
                        )
                self._send_json({"ok": True})
            finally:
                conn.close()
            return

        if path.startswith("/api/rate/"):
            user = self._require_user()
            if not user:
                return
            slug = urllib.parse.unquote(path[len("/api/rate/"):]).strip("/")
            score = int(body.get("score", 0) or 0)
            if score < 1 or score > 5:
                self._send_json({"error": "Rating score must be 1..5"}, 400)
                return
            conn = db.get_conn()
            try:
                with conn:
                    conn.execute(
                        """
                        INSERT INTO ratings (user_id, slug, score, updated_at)
                        VALUES (?, ?, ?, ?)
                        ON CONFLICT(user_id, slug) DO UPDATE SET score = ?, updated_at = ?
                        """,
                        (user["id"], slug, score, time.time(), score, time.time()),
                    )
                row = conn.execute(
                    "SELECT AVG(score) AS avg_r, COUNT(*) AS cnt FROM ratings WHERE slug = ?", (slug,)
                ).fetchone()
                self._send_json({"rating": round(float(row["avg_r"]), 1), "ratingCount": row["cnt"]})
            finally:
                conn.close()
            return

        if path == "/api/admin/games":
            admin = self._require_admin()
            if not admin:
                return
            title = body.get("title", "").strip()
            if not title:
                self._send_json({"error": "Game title is required"}, 400)
                return
            slug = safe_slug(body.get("slug") or title)
            category = body.get("category", "Arcade & Action").strip() or "Arcade & Action"
            description = body.get("description", "").strip() or f"Play {title} on ThePhi Games."
            controls = body.get("controls", "").strip() or db.default_controls(category)
            play_url = body.get("playUrl", "").strip()
            apk_url = body.get("apkUrl", "").strip()
            icon_path = "./store/icons/5b.png"

            thumb_b64 = body.get("thumbnailBase64")
            if thumb_b64:
                raw_bytes = base64.b64decode(thumb_b64.split(",", 1)[-1])
                os.makedirs(os.path.join(ROOT, "store", "icons"), exist_ok=True)
                out_icon = os.path.join(ROOT, "store", "icons", f"{slug}.png")
                with open(out_icon, "wb") as f:
                    f.write(raw_bytes)
                icon_path = f"./store/icons/{slug}.png"

            game_zip_b64 = body.get("browserPackageBase64")
            file_count = 1
            size_bytes = 0
            if game_zip_b64:
                raw_zip = base64.b64decode(game_zip_b64.split(",", 1)[-1])
                game_dir = os.path.join(ROOT, slug)
                os.makedirs(game_dir, exist_ok=True)
                zip_tmp = os.path.join(game_dir, "_upload.zip")
                with open(zip_tmp, "wb") as f:
                    f.write(raw_zip)
                with zipfile.ZipFile(zip_tmp, "r") as zf:
                    for member in zf.namelist():
                        if ".." in member or member.startswith("/"):
                            continue
                        zf.extract(member, game_dir)
                os.remove(zip_tmp)
                play_url = f"./{slug}/index.html"
                for dp, _, fns in os.walk(game_dir):
                    for fn in fns:
                        file_count += 1
                        size_bytes += os.path.getsize(os.path.join(dp, fn))

            apk_b64 = body.get("downloadPackageBase64")
            apk_filename = os.path.basename(body.get("downloadFilename") or f"{slug}.apk")
            apk_size_bytes = 0
            if apk_b64:
                raw_pkg = base64.b64decode(apk_b64.split(",", 1)[-1])
                os.makedirs(os.path.join(ROOT, "apks"), exist_ok=True)
                out_pkg = os.path.join(ROOT, "apks", apk_filename)
                with open(out_pkg, "wb") as f:
                    f.write(raw_pkg)
                apk_url = f"./apks/{apk_filename}"
                apk_size_bytes = len(raw_pkg)

            def fmt(b):
                if b <= 0:
                    return "Web"
                if b < 1024 * 1024:
                    return f"{max(1, round(b / 1024))} KB"
                return f"{b / (1024 * 1024):.1f} MB"

            conn = db.get_conn()
            try:
                with conn:
                    conn.execute(
                        """
                        INSERT INTO games (
                            slug, title, category, description, icon, play_url, apk_url, apk_file,
                            package_name, size_bytes, size_text, apk_size_bytes, apk_size_text,
                            file_count, version, browser_playable, downloadable, is_featured, is_visible,
                            controls, platform, created_at
                        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                        """,
                        (
                            slug,
                            title,
                            category,
                            description,
                            icon_path,
                            play_url,
                            apk_url,
                            apk_filename,
                            f"com.thephi.g_{slug.replace('-', '_')}",
                            size_bytes,
                            fmt(size_bytes),
                            apk_size_bytes,
                            fmt(apk_size_bytes) if apk_size_bytes else "",
                            file_count,
                            body.get("version", "1.0.0"),
                            1 if play_url else 0,
                            1 if apk_url else 0,
                            1 if body.get("isFeatured") else 0,
                            1 if body.get("isVisible", True) else 0,
                            controls,
                            " · ".join([p for p in ["Web Browser" if play_url else "", "Downloadable" if apk_url else ""] if p]) or "Web Browser",
                            time.time(),
                        ),
                    )
                db.export_catalog_files()
                self._send_json({"ok": True, "slug": slug}, 201)
            except Exception as e:
                self._send_json({"error": str(e)}, 400)
            finally:
                conn.close()
            return

        self._send_json({"error": "Endpoint not found"}, 404)

    def _handle_api_put(self, path: str):
        try:
            body = self._read_json()
        except Exception:
            self._send_json({"error": "Invalid JSON"}, 400)
            return

        if path.startswith("/api/admin/games/"):
            admin = self._require_admin()
            if not admin:
                return
            slug = urllib.parse.unquote(path[len("/api/admin/games/"):]).strip("/")
            conn = db.get_conn()
            try:
                row = conn.execute("SELECT * FROM games WHERE slug = ?", (slug,)).fetchone()
                if not row:
                    self._send_json({"error": "Game not found"}, 404)
                    return
                with conn:
                    conn.execute(
                        """
                        UPDATE games SET
                            title = ?,
                            category = ?,
                            description = ?,
                            controls = ?,
                            version = ?,
                            play_url = ?,
                            apk_url = ?,
                            browser_playable = ?,
                            downloadable = ?,
                            is_featured = ?,
                            is_visible = ?
                        WHERE slug = ?
                        """,
                        (
                            body.get("title", row["title"]),
                            body.get("category", row["category"]),
                            body.get("description", row["description"]),
                            body.get("controls", row["controls"]),
                            body.get("version", row["version"]),
                            body.get("playUrl", row["play_url"]),
                            body.get("apkUrl", row["apk_url"]),
                            1 if body.get("browserPlayable", bool(row["browser_playable"])) else 0,
                            1 if body.get("downloadable", bool(row["downloadable"])) else 0,
                            1 if body.get("isFeatured", bool(row["is_featured"])) else 0,
                            1 if body.get("isVisible", bool(row["is_visible"])) else 0,
                            slug,
                        ),
                    )
                db.export_catalog_files()
                self._send_json({"ok": True})
            finally:
                conn.close()
            return

        if path.startswith("/api/admin/users/"):
            admin = self._require_admin()
            if not admin:
                return
            uid = int(path[len("/api/admin/users/"):].strip("/"))
            role = body.get("role", "user")
            if role not in {"user", "admin"}:
                self._send_json({"error": "Invalid role"}, 400)
                return
            conn = db.get_conn()
            try:
                with conn:
                    conn.execute("UPDATE users SET role = ? WHERE id = ?", (role, uid))
                self._send_json({"ok": True})
            finally:
                conn.close()
            return

        self._send_json({"error": "Endpoint not found"}, 404)

    def _handle_api_delete(self, path: str):
        if path.startswith("/api/admin/games/"):
            admin = self._require_admin()
            if not admin:
                return
            slug = urllib.parse.unquote(path[len("/api/admin/games/"):]).strip("/")
            conn = db.get_conn()
            try:
                with conn:
                    conn.execute("DELETE FROM games WHERE slug = ?", (slug,))
                db.export_catalog_files()
                self._send_json({"ok": True})
            finally:
                conn.close()
            return

        self._send_json({"error": "Endpoint not found"}, 404)


class ThreadingHTTPServer(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True


def main():
    db.init_db()
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8080
    with ThreadingHTTPServer(("127.0.0.1", port), PlayStoreHandler) as httpd:
        print(f"ThePhi Games server running at http://127.0.0.1:{httpd.server_address[1]}/", flush=True)
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    main()
