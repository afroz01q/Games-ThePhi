import hashlib
import hmac
import json
import os
import secrets
import sqlite3
import time

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
STORE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(STORE_DIR, "thephi.db")
GAMES_JSON = os.path.join(STORE_DIR, "games.json")

SESSION_TTL = 7 * 24 * 3600


def get_conn() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn


def hash_password(password: str, salt: str | None = None) -> tuple[str, str]:
    if salt is None:
        salt = secrets.token_hex(16)
    dk = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt.encode("utf-8"), 120_000)
    return dk.hex(), salt


def verify_password(password: str, stored_hash: str, salt: str) -> bool:
    dk, _ = hash_password(password, salt)
    return hmac.compare_digest(dk, stored_hash)


def default_controls(category: str) -> str:
    cat = (category or "").lower()
    if "racing" in cat:
        return "Arrow Keys / WASD to steer, accelerate, and brake. Space for handbrake or boost. Touch controls supported on mobile."
    if "shooter" in cat:
        return "WASD to move, Mouse to aim and shoot, R to reload, Space to jump."
    if "puzzle" in cat:
        return "Click / Tap or drag items to solve. Use R to restart level where supported."
    if "sports" in cat:
        return "Arrow Keys / WASD to move and aim, Space / Enter to pass, shoot, or serve."
    if "platformer" in cat:
        return "Arrow Keys / WASD to move, Space / Up / W to jump. On-screen buttons available on mobile."
    return "Mouse / Touch to interact, Arrow Keys or WASD for movement, Space / Enter for primary action."


def init_db():
    conn = get_conn()
    with conn:
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT NOT NULL UNIQUE,
                email TEXT NOT NULL UNIQUE,
                password_hash TEXT NOT NULL,
                salt TEXT NOT NULL,
                role TEXT NOT NULL DEFAULT 'user',
                reset_token TEXT,
                reset_expires REAL,
                created_at REAL NOT NULL
            );

            CREATE TABLE IF NOT EXISTS sessions (
                token TEXT PRIMARY KEY,
                user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                created_at REAL NOT NULL,
                expires_at REAL NOT NULL
            );

            CREATE TABLE IF NOT EXISTS games (
                slug TEXT PRIMARY KEY,
                title TEXT NOT NULL,
                category TEXT NOT NULL,
                description TEXT NOT NULL,
                icon TEXT NOT NULL,
                play_url TEXT NOT NULL,
                apk_url TEXT NOT NULL,
                apk_file TEXT NOT NULL,
                package_name TEXT NOT NULL,
                size_bytes INTEGER NOT NULL DEFAULT 0,
                size_text TEXT NOT NULL DEFAULT '0 KB',
                apk_size_bytes INTEGER NOT NULL DEFAULT 0,
                apk_size_text TEXT NOT NULL DEFAULT '',
                file_count INTEGER NOT NULL DEFAULT 1,
                version TEXT NOT NULL DEFAULT '1.0.0',
                browser_playable INTEGER NOT NULL DEFAULT 1,
                downloadable INTEGER NOT NULL DEFAULT 1,
                is_featured INTEGER NOT NULL DEFAULT 0,
                is_visible INTEGER NOT NULL DEFAULT 1,
                controls TEXT NOT NULL DEFAULT '',
                platform TEXT NOT NULL DEFAULT 'Web Browser · Android 7.0+ APK',
                play_count INTEGER NOT NULL DEFAULT 0,
                download_count INTEGER NOT NULL DEFAULT 0,
                created_at REAL NOT NULL
            );

            CREATE TABLE IF NOT EXISTS user_library (
                user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                slug TEXT NOT NULL REFERENCES games(slug) ON DELETE CASCADE,
                is_saved INTEGER NOT NULL DEFAULT 0,
                is_favourite INTEGER NOT NULL DEFAULT 0,
                last_played_at REAL,
                last_downloaded_at REAL,
                PRIMARY KEY (user_id, slug)
            );

            CREATE TABLE IF NOT EXISTS play_history (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
                slug TEXT NOT NULL REFERENCES games(slug) ON DELETE CASCADE,
                played_at REAL NOT NULL
            );

            CREATE TABLE IF NOT EXISTS download_history (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
                slug TEXT NOT NULL REFERENCES games(slug) ON DELETE CASCADE,
                package_type TEXT NOT NULL DEFAULT 'APK',
                downloaded_at REAL NOT NULL
            );

            CREATE TABLE IF NOT EXISTS ratings (
                user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                slug TEXT NOT NULL REFERENCES games(slug) ON DELETE CASCADE,
                score INTEGER NOT NULL CHECK (score >= 1 AND score <= 5),
                updated_at REAL NOT NULL,
                PRIMARY KEY (user_id, slug)
            );
            """
        )

        count = conn.execute("SELECT COUNT(*) FROM games").fetchone()[0]
        if count == 0 and os.path.isfile(GAMES_JSON):
            with open(GAMES_JSON, "r", encoding="utf-8") as f:
                items = json.load(f)
            featured_set = {
                "minecraft-1.12", "level-devil", "subway-surfers",
                "angry-birds", "drift-hunters", "mario-64", "geometry-dash", "undertale"
            }
            now = time.time()
            for idx, g in enumerate(items):
                slug = g["slug"]
                apk_path = os.path.join(ROOT, g.get("apkUrl", "").lstrip("./"))
                has_apk = os.path.isfile(apk_path)
                play_path = os.path.join(ROOT, g.get("playUrl", "").lstrip("./"))
                has_play = os.path.isfile(play_path)
                conn.execute(
                    """
                    INSERT OR IGNORE INTO games (
                        slug, title, category, description, icon, play_url, apk_url, apk_file,
                        package_name, size_bytes, size_text, apk_size_bytes, apk_size_text,
                        file_count, version, browser_playable, downloadable, is_featured, is_visible,
                        controls, platform, play_count, download_count, created_at
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, 0, 0, ?)
                    """,
                    (
                        slug,
                        g["title"],
                        g["category"],
                        g.get("description", ""),
                        g["icon"],
                        g["playUrl"],
                        g["apkUrl"],
                        g["apkFile"],
                        g.get("packageName", f"com.thephi.g_{slug}"),
                        int(g.get("sizeBytes", 0)),
                        g.get("sizeText", "0 KB"),
                        int(g.get("apkSizeBytes", 0)),
                        g.get("apkSizeText", g.get("sizeText", "")),
                        int(g.get("fileCount", 1)),
                        g.get("version", "1.0.0"),
                        1 if has_play else 0,
                        1 if has_apk else 0,
                        1 if slug in featured_set else 0,
                        default_controls(g["category"]),
                        "Web Browser · Android 7.0+ APK" if has_apk else "Web Browser",
                        now - idx,
                    ),
                )
    conn.close()


def row_to_game(row: sqlite3.Row, avg_rating=None, rating_count=0) -> dict:
    return {
        "slug": row["slug"],
        "title": row["title"],
        "category": row["category"],
        "description": row["description"],
        "icon": row["icon"],
        "playUrl": row["play_url"],
        "apkUrl": row["apk_url"],
        "apkFile": row["apk_file"],
        "packageName": row["package_name"],
        "sizeBytes": row["size_bytes"],
        "sizeText": row["size_text"],
        "apkSizeBytes": row["apk_size_bytes"],
        "apkSizeText": row["apk_size_text"],
        "fileCount": row["file_count"],
        "version": row["version"],
        "browserPlayable": bool(row["browser_playable"]),
        "downloadable": bool(row["downloadable"]),
        "isFeatured": bool(row["is_featured"]),
        "isVisible": bool(row["is_visible"]),
        "controls": row["controls"],
        "platform": row["platform"],
        "playCount": row["play_count"],
        "downloadCount": row["download_count"],
        "rating": round(float(avg_rating), 1) if avg_rating is not None else None,
        "ratingCount": int(rating_count or 0),
        "createdAt": row["created_at"],
    }


def list_games(include_hidden: bool = False) -> list[dict]:
    conn = get_conn()
    try:
        where = "" if include_hidden else "WHERE g.is_visible = 1"
        rows = conn.execute(
            f"""
            SELECT g.*,
                   AVG(r.score) AS avg_rating,
                   COUNT(r.score) AS rating_count
            FROM games g
            LEFT JOIN ratings r ON r.slug = g.slug
            {where}
            GROUP BY g.slug
            ORDER BY g.is_featured DESC, g.play_count DESC, g.download_count DESC, g.title COLLATE NOCASE ASC
            """
        ).fetchall()
        return [row_to_game(r, r["avg_rating"], r["rating_count"]) for r in rows]
    finally:
        conn.close()


def export_catalog_files():
    """Keep store/games.json and store/games.js synced with visible DB games."""
    games = list_games(include_hidden=False)
    with open(GAMES_JSON, "w", encoding="utf-8") as f:
        json.dump(games, f, indent=2, ensure_ascii=False)
    with open(os.path.join(STORE_DIR, "games.js"), "w", encoding="utf-8") as f:
        f.write("window.PLAYSTORE_GAMES = ")
        json.dump(games, f, ensure_ascii=False)
        f.write(";\n")


def get_user_by_token(token: str | None) -> dict | None:
    if not token:
        return None
    conn = get_conn()
    try:
        row = conn.execute(
            """
            SELECT u.id, u.username, u.email, u.role, u.created_at, s.expires_at
            FROM sessions s
            JOIN users u ON u.id = s.user_id
            WHERE s.token = ?
            """,
            (token,),
        ).fetchone()
        if not row:
            return None
        if row["expires_at"] < time.time():
            conn.execute("DELETE FROM sessions WHERE token = ?", (token,))
            conn.commit()
            return None
        return {
            "id": row["id"],
            "username": row["username"],
            "email": row["email"],
            "role": row["role"],
            "createdAt": row["created_at"],
        }
    finally:
        conn.close()


def create_session(user_id: int) -> str:
    token = secrets.token_urlsafe(32)
    now = time.time()
    conn = get_conn()
    with conn:
        conn.execute(
            "INSERT INTO sessions (token, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)",
            (token, user_id, now, now + SESSION_TTL),
        )
    conn.close()
    return token


def create_user(username: str, email: str, password: str, role: str | None = None) -> dict:
    username = username.strip()
    email = email.strip().lower()
    if len(username) < 2 or "@" not in email or len(password) < 6:
        raise ValueError("Invalid username, email, or password (min 6 chars).")
    pw_hash, salt = hash_password(password)
    now = time.time()
    conn = get_conn()
    try:
        with conn:
            # First account registered on local instance becomes admin if no admin exists yet
            if role is None:
                has_admin = conn.execute("SELECT COUNT(*) FROM users WHERE role = 'admin'").fetchone()[0]
                role = "admin" if has_admin == 0 else "user"
            cur = conn.execute(
                "INSERT INTO users (username, email, password_hash, salt, role, created_at) VALUES (?, ?, ?, ?, ?, ?)",
                (username, email, pw_hash, salt, role, now),
            )
            uid = cur.lastrowid
        return {"id": uid, "username": username, "email": email, "role": role, "createdAt": now}
    except sqlite3.IntegrityError:
        raise ValueError("Username or email is already registered.")
    finally:
        conn.close()


def authenticate_user(identifier: str, password: str) -> dict | None:
    ident = identifier.strip()
    conn = get_conn()
    try:
        row = conn.execute(
            "SELECT * FROM users WHERE lower(email) = lower(?) OR lower(username) = lower(?)",
            (ident, ident),
        ).fetchone()
        if not row or not verify_password(password, row["password_hash"], row["salt"]):
            return None
        return {
            "id": row["id"],
            "username": row["username"],
            "email": row["email"],
            "role": row["role"],
            "createdAt": row["created_at"],
        }
    finally:
        conn.close()


if __name__ == "__main__":
    import sys
    init_db()
    if len(sys.argv) >= 5 and sys.argv[1] == "create-admin":
        u = create_user(sys.argv[2], sys.argv[3], sys.argv[4], role="admin")
        print("Created admin:", u)
    else:
        print("Initialized DB:", DB_PATH)
