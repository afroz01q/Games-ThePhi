import hashlib
import html as html_lib
import json
import os
import re
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
STORE_DIR = os.path.join(ROOT, "store")
ICONS_DIR = os.path.join(STORE_DIR, "icons")
RESERVED = {"store", "apks", "android-builder"}

os.makedirs(ICONS_DIR, exist_ok=True)

CATEGORY_RULES = [
    ("Racing & Driving", [
        "drift", "moto", "bike", "car", "race", "racer", "racers", "drive", "taxi",
        "highway", "burnout", "tunnel-rush", "poly-track", "track", "skiddy", "wheel", "unicycle", "rocket"
    ]),
    ("Sports", [
        "basket", "soccer", "football", "volley", "tennis", "baseball", "polo",
        "bowl", "retro-bowl", "ping", "gol"
    ]),
    ("Shooter", [
        "shooter", "sniper", "bullet", "armed", "gun", "venge", "buildnow",
        "superhot", "time-shooter", "space-wars", "recoil", "rooftop"
    ]),
    ("Platformer & Parkour", [
        "mario", "dadish", "ovo", "vex", "parkour", "jump", "dreadhead", "choppy",
        "level-devil", "fowlst", "panda", "run-3", "stickman", "tightrope", "bunny", "eddie"
    ]),
    ("Puzzle & Logic", [
        "candy", "block-blast", "cut-the-rope", "chess", "checkers", "four-colors",
        "quiz", "merge", "2048", "gobble", "zooplop", "watermelon", "core-ball", "stack",
        "physibox", "catpad", "bobble", "5b", "one-chance"
    ]),
    ("Idle & Tycoon", [
        "idle", "clicker", "tycoon", "monkey-mart", "economical", "farming",
        "mining", "startup", "eclicker", "cookie", "cow-bay", "tiny-fishing", "gold-digger"
    ]),
    ("Strategy & Defense", [
        "ages-of-conflict", "tower-defense", "superautopets", "bad-piggies", "angry-birds",
        "jacksmith", "yokai", "gladihoppers", "day-of-meat"
    ]),
    ("Multiplayer & .io", [
        "-io", "io-", "yohoho", "paper-io", "snowball-io", "ducklings-io", "gobattle",
        "justfall", "basketbros", "ks-2-teams"
    ]),
    ("Simulation & Sandbox", [
        "bitlife", "minecraft", "eaglercraft", "slow-roads", "monkeytype", "mine-line",
        "happy-wheels", "breaking-the-bank", "escaping-the-prison", "fleeing-the-complex",
        "infiltrating-the-airship", "stealing-the-diamond", "bank-robbery", "buenos-aires",
        "chicago", "hawaii", "london", "new-york", "rio", "seoul", "tokyo", "vegas"
    ]),
    ("Retro & Emulators", [
        "emulator", "gba", "mario-64", "undertale"
    ]),
]

PALETTES = [
    ("#01875f", "#00b87c"),
    ("#1a73e8", "#4da3ff"),
    ("#d93025", "#ff6b5b"),
    ("#9334e6", "#c06cf5"),
    ("#e37400", "#ffab40"),
    ("#007b83", "#12b5cb"),
    ("#c5221f", "#f28b82"),
    ("#185abc", "#669df6"),
    ("#b06000", "#fbbc04"),
    ("#137333", "#34a853"),
]

CUSTOM_TITLES = {
    "5b": "BFDIA 5b",
    "BuildNowGG": "BuildNow GG",
    "GBA-Emulator": "GBA Emulator & Pokemon",
    "emulatorjs": "EmulatorJS",
    "undertale": "UNDERTALE",
    "ovo": "OvO",
    "ovo-dimensions": "OvO Dimensions",
    "justfalllol": "JustFall.LOL",
    "yohoho-io": "YoHoHo.io",
    "venge-io": "Venge.io",
    "paper-io": "Paper.io 2",
    "snowball-io": "Snowball.io",
    "ducklings-io": "Ducklings.io",
    "armed-forces-io": "ArmedForces.io",
    "basketbros-io": "BasketBros.io",
    "csgo-clicker": "CS:GO Clicker",
    "googlebaseball": "Google Doodle Baseball",
    "ks-2-teams": "KartBros 2 Teams",
    "mario-64": "Super Mario 64",
    "minecraft-1.12": "Minecraft 1.12 (Eaglercraft)",
    "eaglercraft": "Minecraft (Eaglercraft)",
    "motox3m2": "Moto X3M 2",
    "motox3m-pool": "Moto X3M Pool Party",
    "motox3m-spooky": "Moto X3M Spooky Land",
    "motox3m-winter": "Moto X3M Winter",
    "moto-x3m": "Moto X3M",
}


def clean_title(slug: str, raw_title: str | None) -> str:
    if slug in CUSTOM_TITLES:
        return CUSTOM_TITLES[slug]
    if raw_title:
        t = html_lib.unescape(raw_title).strip()
        t = re.sub(r"\s*[-|–—]\s*(FreezeNova\.Games|Poki|CrazyGames|Unblocked.*|Play Online.*|TWO-NEW.*)$", "", t, flags=re.I).strip()
        t = re.sub(r"_v\d+(\.\d+)*$", "", t).strip()
        if t and len(t) <= 48 and t.lower() not in {"game", "index", "document", "play", "unity webgl player", "html5"}:
            return t
    # Format slug nicely
    words = re.split(r"[-_]+", slug)
    out = []
    for w in words:
        if not w:
            continue
        if w.lower() in {"io", "3d", "2d", "vr", "gg", "gba"}:
            out.append(w.upper() if w.lower() != "io" else ".io")
        else:
            out.append(w.capitalize())
    res = " ".join(out).replace(" .io", ".io")
    return res or slug


def classify_game(slug: str, title: str, desc: str) -> str:
    hay = f"{slug} {title} {desc}".lower()
    for cat, keywords in CATEGORY_RULES:
        for kw in keywords:
            if kw in hay:
                return cat
    return "Arcade & Action"


def extract_html_meta(html_path: str):
    try:
        with open(html_path, "r", encoding="utf-8", errors="ignore") as f:
            txt = f.read(32768)
    except OSError:
        return None, None, []

    m_title = re.search(r"<title[^>]*>(.*?)</title>", txt, re.I | re.S)
    raw_title = m_title.group(1).strip() if m_title else None

    m_desc = re.search(r'<meta[^>]+name=["\']description["\'][^>]+content=["\'](.*?)["\']', txt, re.I | re.S)
    if not m_desc:
        m_desc = re.search(r'<meta[^>]+content=["\'](.*?)["\'][^>]+name=["\']description["\']', txt, re.I | re.S)
    desc = html_lib.unescape(m_desc.group(1).strip()) if m_desc else ""
    if len(desc) > 160:
        desc = desc[:157].rstrip() + "..."

    icon_candidates = []
    for tag in re.findall(r"<link\b[^>]+>", txt, re.I):
        if re.search(r'rel=["\'][^"\']*(icon|apple-touch-icon)[^"\']*["\']', tag, re.I):
            m_href = re.search(r'href=["\']([^"\']+)["\']', tag, re.I)
            if m_href:
                href = m_href.group(1).split("?")[0].split("#")[0].strip()
                if href and not href.startswith("http") and not href.startswith("data:"):
                    icon_candidates.append(href.lstrip("/"))

    # Check manifest files
    for m_href in re.findall(r'<link[^>]+rel=["\']manifest["\'][^>]+href=["\']([^"\']+)["\']', txt, re.I):
        manifest_rel = m_href.split("?")[0].lstrip("/")
        manifest_path = os.path.join(os.path.dirname(html_path), manifest_rel)
        if os.path.isfile(manifest_path):
            try:
                mjson = json.load(open(manifest_path, "r", encoding="utf-8", errors="ignore"))
                for ic in mjson.get("icons", []):
                    src = ic.get("src", "").lstrip("/")
                    if src:
                        icon_candidates.append(src)
            except Exception:
                pass

    return raw_title, desc, icon_candidates


def is_usable_icon(img: Image.Image) -> bool:
    w, h = img.size
    if w < 24 or h < 24:
        return False
    ratio = max(w, h) / max(1, min(w, h))
    if ratio > 2.1:
        return False
    return True


def find_best_icon_file(game_dir: str, html_candidates: list[str]) -> Image.Image | None:
    candidates = list(html_candidates)
    common = [
        "icons/icon-512.png", "icons/icon-256.png", "icons/icon-192.png", "icons/icon-128.png",
        "icons/icon-114.png", "icons/icon-64.png", "icon-512.png", "icon-256.png", "icon-192.png",
        "icon.png", "logo.png", "cover.png", "thumb.png", "thumbnail.png", "splash.png",
        "favicon.png", "favicon.ico", "images/icon.png", "assets/icon.png", "assets/images/app-icon-16.png"
    ]
    candidates.extend(common)

    # Walk shallowly for icon/logo/thumb/cover/splash images
    found_walk = []
    for dp, _, fns in os.walk(game_dir):
        rel_dp = os.path.relpath(dp, game_dir)
        depth = 0 if rel_dp == "." else rel_dp.count(os.sep) + 1
        if depth > 3:
            continue
        for fn in fns:
            low = fn.lower()
            ext = os.path.splitext(low)[1]
            if ext not in {".png", ".webp", ".jpg", ".jpeg", ".ico"}:
                continue
            score = 0
            if any(k in low for k in ["icon", "logo", "thumb", "cover", "title", "splash", "app-icon", "favicon"]):
                score += 10
            if "sheet" in low or "sprite" in low or "font" in low or "bg" in low or "background" in low:
                score -= 8
            if depth == 0:
                score += 4
            if ext == ".png":
                score += 2
            if score > 0:
                found_walk.append((score, os.path.join(dp, fn)))

    found_walk.sort(key=lambda x: -x[0])

    ordered_paths = []
    seen = set()
    for rel in candidates:
        p = os.path.normpath(os.path.join(game_dir, rel))
        if p not in seen and os.path.isfile(p):
            seen.add(p)
            ordered_paths.append(p)
    for _, p in found_walk:
        p = os.path.normpath(p)
        if p not in seen and os.path.isfile(p):
            seen.add(p)
            ordered_paths.append(p)

    best_img = None
    best_area = 0
    for p in ordered_paths[:30]:
        try:
            with Image.open(p) as im:
                im.load()
                if not is_usable_icon(im):
                    continue
                area = im.width * im.height
                # Prefer >= 64x64; stop early if we find a nice >= 128x128 icon
                if area > best_area:
                    best_area = area
                    best_img = im.convert("RGBA")
                if min(im.width, im.height) >= 128:
                    return best_img
        except Exception:
            continue
    return best_img


def fit_square_icon(img: Image.Image, size: int = 192) -> Image.Image:
    w, h = img.size
    if w != h:
        side = max(w, h)
        canvas = Image.new("RGBA", (side, side), (0, 0, 0, 0))
        canvas.paste(img, ((side - w) // 2, (side - h) // 2))
        img = canvas
    return img.resize((size, size), Image.Resampling.LANCZOS)


def generate_badge_icon(slug: str, title: str, size: int = 192) -> Image.Image:
    h = int(hashlib.md5(slug.encode("utf-8")).hexdigest(), 16)
    c1, c2 = PALETTES[h % len(PALETTES)]
    r1, g1, b1 = int(c1[1:3], 16), int(c1[3:5], 16), int(c1[5:7], 16)
    r2, g2, b2 = int(c2[1:3], 16), int(c2[3:5], 16), int(c2[5:7], 16)

    img = Image.new("RGBA", (size, size))
    draw = ImageDraw.Draw(img)
    for y in range(size):
        t = y / max(1, size - 1)
        r = int(r1 * (1 - t) + r2 * t)
        g = int(g1 * (1 - t) + g2 * t)
        b = int(b1 * (1 - t) + b2 * t)
        draw.line([(0, y), (size, y)], fill=(r, g, b, 255))

    # Subtle decorative circles
    overlay = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    od = ImageDraw.Draw(overlay)
    od.ellipse([size * 0.45, -size * 0.25, size * 1.2, size * 0.5], fill=(255, 255, 255, 36))
    od.ellipse([-size * 0.25, size * 0.55, size * 0.45, size * 1.25], fill=(0, 0, 0, 32))
    img = Image.alpha_composite(img, overlay)
    draw = ImageDraw.Draw(img)

    # Initials
    words = [w for w in re.split(r"[^A-Za-z0-9]+", title) if w]
    if len(words) >= 2:
        initials = (words[0][0] + words[1][0]).upper()
    elif words:
        initials = words[0][:2].upper()
    else:
        initials = slug[:2].upper()

    font = None
    for fp in [
        r"C:\Windows\Fonts\segoeuib.ttf",
        r"C:\Windows\Fonts\arialbd.ttf",
        r"C:\Windows\Fonts\calibrib.ttf",
    ]:
        if os.path.isfile(fp):
            try:
                font = ImageFont.truetype(fp, int(size * 0.38))
                break
            except Exception:
                pass
    if font is None:
        font = ImageFont.load_default()

    bbox = draw.textbbox((0, 0), initials, font=font)
    tw = bbox[2] - bbox[0]
    th = bbox[3] - bbox[1]
    tx = (size - tw) / 2 - bbox[0]
    ty = (size - th) / 2 - bbox[1] - size * 0.02
    draw.text((tx + 2, ty + 3), initials, font=font, fill=(0, 0, 0, 90))
    draw.text((tx, ty), initials, font=font, fill=(255, 255, 255, 255))
    return img


def format_size(num_bytes: int) -> str:
    if num_bytes < 1024 * 1024:
        return f"{max(1, round(num_bytes / 1024))} KB"
    return f"{num_bytes / (1024 * 1024):.1f} MB"


def main():
    entries = []
    dirs = sorted(
        d for d in os.listdir(ROOT)
        if os.path.isdir(os.path.join(ROOT, d)) and d not in RESERVED and not d.startswith(".")
    )

    items = [(d, os.path.join(ROOT, d), f"./{d}/index.html", False) for d in dirs]
    undertale_path = os.path.join(ROOT, "undertale.html")
    if os.path.isfile(undertale_path):
        items.append(("undertale", undertale_path, "./undertale.html", True))

    extracted_icons = 0
    generated_icons = 0

    for idx, (slug, path, play_url, is_single_file) in enumerate(items, start=1):
        html_path = path if is_single_file else os.path.join(path, "index.html")
        raw_title, desc, html_icons = extract_html_meta(html_path)
        title = clean_title(slug, raw_title)
        category = classify_game(slug, title, desc)
        if not desc:
            desc = f"Play {title} online in your browser or install the Android APK directly on your device."

        if is_single_file:
            total_bytes = os.path.getsize(path)
            file_count = 1
            best_img = None
        else:
            total_bytes = 0
            file_count = 0
            for dp, _, fns in os.walk(path):
                for fn in fns:
                    file_count += 1
                    total_bytes += os.path.getsize(os.path.join(dp, fn))
            best_img = find_best_icon_file(path, html_icons)

        if best_img is not None:
            icon_img = fit_square_icon(best_img, 192)
            extracted_icons += 1
            has_real_icon = True
        else:
            icon_img = generate_badge_icon(slug, title, 192)
            generated_icons += 1
            has_real_icon = False

        icon_rel = f"store/icons/{slug}.png"
        icon_img.save(os.path.join(ROOT, icon_rel), format="PNG", optimize=True)

        safe_pkg_part = re.sub(r"[^a-z0-9_]", "_", slug.lower())
        package_name = f"com.irfangames.g_{safe_pkg_part}"

        # Deterministic ratings/downloads for Play Store UI
        h = int(hashlib.md5(slug.encode("utf-8")).hexdigest()[:8], 16)
        rating = round(4.1 + (h % 9) * 0.1, 1)
        reviews = 120 + (h % 4800)

        entries.append({
            "id": idx,
            "slug": slug,
            "title": title,
            "category": category,
            "description": desc,
            "icon": f"./{icon_rel}",
            "hasRealIcon": has_real_icon,
            "playUrl": play_url,
            "apkUrl": f"./apks/{slug}.apk",
            "apkFile": f"{slug}.apk",
            "packageName": package_name,
            "sizeBytes": total_bytes,
            "sizeText": format_size(total_bytes),
            "fileCount": file_count,
            "isSingleFile": is_single_file,
            "rating": rating,
            "reviews": reviews,
            "version": "1.0.0",
        })

    entries.sort(key=lambda x: x["title"].lower())

    with open(os.path.join(STORE_DIR, "games.json"), "w", encoding="utf-8") as f:
        json.dump(entries, f, indent=2, ensure_ascii=False)

    with open(os.path.join(STORE_DIR, "games.js"), "w", encoding="utf-8") as f:
        f.write("window.PLAYSTORE_GAMES = ")
        json.dump(entries, f, ensure_ascii=False)
        f.write(";\n")

    print(f"Total games cataloged: {len(entries)}")
    print(f"Real extracted icons: {extracted_icons}, Generated badge icons: {generated_icons}")
    cats = {}
    for e in entries:
        cats[e["category"]] = cats.get(e["category"], 0) + 1
    print("Categories:", json.dumps(cats, indent=2))


if __name__ == "__main__":
    main()
