import argparse
import concurrent.futures
import json
import os
import shutil
import subprocess
import tempfile
import time
import zipfile
from xml.sax.saxutils import escape

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
BUILDER_DIR = os.path.dirname(os.path.abspath(__file__))
STORE_DIR = os.path.join(ROOT, "store")
APKS_DIR = os.path.join(ROOT, "apks")

SDK = r"C:\Users\SHAIK IRFAN\AppData\Local\Android\Sdk"
BUILD_TOOLS = os.path.join(SDK, "build-tools", "35.0.0")
ANDROID_JAR = os.path.join(SDK, "platforms", "android-36", "android.jar")
AAPT2 = os.path.join(BUILD_TOOLS, "aapt2.exe")
ZIPALIGN = os.path.join(BUILD_TOOLS, "zipalign.exe")
APKSIGNER_JAR = os.path.join(BUILD_TOOLS, "lib", "apksigner.jar")
JAVA = r"C:\Program Files\Eclipse Adoptium\jdk-17.0.18.8-hotspot\bin\java.exe"

KEYSTORE = os.path.join(BUILDER_DIR, "release.jks")
KEY_ALIAS = "irfangames"
KEY_PASS = "irfangames123"
CLASSES_DEX = os.path.join(BUILDER_DIR, "build", "classes.dex")

TEXT_COMPRESS_EXTS = {".html", ".htm", ".js", ".mjs", ".css", ".json", ".xml", ".txt", ".svg", ".map", ".csv"}

MANIFEST_TEMPLATE = """<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="{package_name}"
    android:versionCode="1"
    android:versionName="1.0.0">

    <uses-sdk android:minSdkVersion="24" android:targetSdkVersion="35" />
    <uses-permission android:name="android.permission.INTERNET" />

    <application
        android:allowBackup="true"
        android:hardwareAccelerated="true"
        android:icon="@mipmap/ic_launcher"
        android:label="{xml_label}"
        android:usesCleartextTraffic="true"
        android:theme="@android:style/Theme.NoTitleBar.Fullscreen">
        <activity
            android:name="com.irfangames.launcher.MainActivity"
            android:configChanges="orientation|screenSize|screenLayout|keyboardHidden|keyboard|navigation"
            android:exported="true"
            android:launchMode="singleTask">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>
"""


def run_cmd(cmd: list[str]):
    proc = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    if proc.returncode != 0:
        raise RuntimeError(f"Command failed ({proc.returncode}): {' '.join(cmd)}\nSTDOUT:\n{proc.stdout}\nSTDERR:\n{proc.stderr}")
    return proc.stdout


def build_single_apk(game: dict, force: bool = False) -> tuple[str, int]:
    slug = game["slug"]
    out_apk = os.path.join(APKS_DIR, f"{slug}.apk")
    if not force and os.path.isfile(out_apk) and os.path.getsize(out_apk) > 10000:
        return slug, os.path.getsize(out_apk)

    pkg = game["packageName"]
    label = game["title"]
    if label.startswith("@") or label.startswith("?"):
        label = "\\" + label
    xml_label = escape(label, {'"': "&quot;", "'": "&apos;"})

    icon_src = os.path.join(ROOT, "store", "icons", f"{slug}.png")
    if not os.path.isfile(icon_src):
        raise FileNotFoundError(f"Missing icon for {slug}: {icon_src}")

    with tempfile.TemporaryDirectory(prefix=f"apk_{slug}_") as tmp:
        res_dir = os.path.join(tmp, "res", "mipmap-xxhdpi")
        os.makedirs(res_dir, exist_ok=True)
        icon_dst = os.path.join(res_dir, "ic_launcher.png")
        shutil.copyfile(icon_src, icon_dst)

        compiled_dir = os.path.join(tmp, "compiled")
        os.makedirs(compiled_dir, exist_ok=True)
        run_cmd([AAPT2, "compile", icon_dst, "-o", compiled_dir])

        manifest_path = os.path.join(tmp, "AndroidManifest.xml")
        with open(manifest_path, "w", encoding="utf-8") as mf:
            mf.write(MANIFEST_TEMPLATE.format(package_name=pkg, xml_label=xml_label))

        base_apk = os.path.join(tmp, "base.apk")
        flat_files = [os.path.join(compiled_dir, f) for f in os.listdir(compiled_dir) if f.endswith(".flat")]
        run_cmd([
            AAPT2, "link",
            "-I", ANDROID_JAR,
            "--manifest", manifest_path,
            "--min-sdk-version", "24",
            "--target-sdk-version", "35",
            "-o", base_apk,
            *flat_files,
        ])

        unaligned_apk = os.path.join(tmp, "unaligned.apk")
        shutil.copyfile(base_apk, unaligned_apk)

        with zipfile.ZipFile(unaligned_apk, "a", allowZip64=True) as zf:
            zf.write(CLASSES_DEX, "classes.dex", compress_type=zipfile.ZIP_DEFLATED, compresslevel=6)
            if game.get("isSingleFile"):
                src_file = os.path.join(ROOT, f"{slug}.html")
                zf.write(src_file, "assets/game/index.html", compress_type=zipfile.ZIP_DEFLATED, compresslevel=6)
            else:
                game_dir = os.path.join(ROOT, slug)
                for dp, _, fns in os.walk(game_dir):
                    for fn in fns:
                        fp = os.path.join(dp, fn)
                        rel = os.path.relpath(fp, game_dir).replace("\\", "/")
                        arcname = f"assets/game/{rel}"
                        ext = os.path.splitext(fn)[1].lower()
                        size = os.path.getsize(fp)
                        if ext in TEXT_COMPRESS_EXTS and size < 262144:
                            zf.write(fp, arcname, compress_type=zipfile.ZIP_DEFLATED, compresslevel=6)
                        else:
                            zf.write(fp, arcname, compress_type=zipfile.ZIP_STORED)

        aligned_apk = os.path.join(tmp, "aligned.apk")
        run_cmd([ZIPALIGN, "-p", "-f", "4", unaligned_apk, aligned_apk])

        tmp_signed = os.path.join(tmp, "signed.apk")
        run_cmd([
            JAVA, "-Xmx1024m", "-jar", APKSIGNER_JAR, "sign",
            "--ks", KEYSTORE,
            "--ks-pass", f"pass:{KEY_PASS}",
            "--ks-key-alias", KEY_ALIAS,
            "--key-pass", f"pass:{KEY_PASS}",
            "--out", tmp_signed,
            aligned_apk,
        ])
        shutil.move(tmp_signed, out_apk)
        return slug, os.path.getsize(out_apk)


def format_size(num_bytes: int) -> str:
    if num_bytes < 1024 * 1024:
        return f"{max(1, round(num_bytes / 1024))} KB"
    return f"{num_bytes / (1024 * 1024):.1f} MB"


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--only", help="Build only a specific game slug")
    parser.add_argument("--workers", type=int, default=6, help="Parallel build workers")
    parser.add_argument("--force", action="store_true", help="Rebuild existing APKs")
    args = parser.parse_args()

    os.makedirs(APKS_DIR, exist_ok=True)
    games_json_path = os.path.join(STORE_DIR, "games.json")
    with open(games_json_path, "r", encoding="utf-8") as f:
        games = json.load(f)

    targets = [g for g in games if (not args.only or g["slug"] == args.only)]
    if not targets:
        raise SystemExit(f"No matching game for --only={args.only}")

    t0 = time.time()
    failures = []
    sizes = {}

    if len(targets) == 1:
        g = targets[0]
        slug, sz = build_single_apk(g, force=True)
        sizes[slug] = sz
        print(f"Built {slug}.apk ({format_size(sz)}) in {time.time()-t0:.2f}s")
    else:
        with concurrent.futures.ThreadPoolExecutor(max_workers=args.workers) as pool:
            futs = {pool.submit(build_single_apk, g, args.force): g["slug"] for g in targets}
            done = 0
            for fut in concurrent.futures.as_completed(futs):
                slug = futs[fut]
                done += 1
                try:
                    s, sz = fut.result()
                    sizes[s] = sz
                    if done % 20 == 0 or done == len(targets):
                        print(f"[{done}/{len(targets)}] Latest: {s}.apk ({format_size(sz)}) - {time.time()-t0:.1f}s elapsed", flush=True)
                except Exception as exc:
                    failures.append((slug, str(exc)))
                    print(f"FAILED {slug}: {exc}", flush=True)

    # Update games.json & games.js with built APK sizes
    for g in games:
        apk_path = os.path.join(APKS_DIR, f"{g['slug']}.apk")
        if os.path.isfile(apk_path):
            sz = os.path.getsize(apk_path)
            g["apkBuilt"] = True
            g["apkSizeBytes"] = sz
            g["apkSizeText"] = format_size(sz)
        else:
            g["apkBuilt"] = False

    with open(games_json_path, "w", encoding="utf-8") as f:
        json.dump(games, f, indent=2, ensure_ascii=False)
    with open(os.path.join(STORE_DIR, "games.js"), "w", encoding="utf-8") as f:
        f.write("window.PLAYSTORE_GAMES = ")
        json.dump(games, f, ensure_ascii=False)
        f.write(";\n")

    print(f"Completed in {time.time()-t0:.1f}s. Failures: {len(failures)}")
    if failures:
        for s, e in failures:
            print("FAIL:", s, e)
        raise SystemExit(1)


if __name__ == "__main__":
    main()
