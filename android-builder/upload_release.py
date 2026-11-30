"""Upload all built APKs in ./apks to a GitHub Release (default tag: v1.0.0)."""
import json
import os
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
APKS_DIR = os.path.join(ROOT, "apks")


def gh_request(url: str, token: str, method: str = "GET", data: bytes | None = None, content_type: str = "application/json", timeout: int = 600):
    headers = {
        "Authorization": f"Bearer {token}",
        "Accept": "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "ThePhi-Apps-Uploader",
    }
    if data is not None:
        headers["Content-Type"] = content_type
    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return json.loads(resp.read().decode("utf-8"))


def get_or_create_release(repo: str, tag: str, token: str) -> dict:
    api_base = f"https://api.github.com/repos/{repo}"
    try:
        return gh_request(f"{api_base}/releases/tags/{urllib.parse.quote(tag)}", token)
    except urllib.error.HTTPError as e:
        if e.code != 404:
            raise
    payload = json.dumps({
        "tag_name": tag,
        "name": f"ThePhi Apps APKs ({tag})",
        "body": "Standalone signed Android APK builds for all 200 games in ThePhi Apps.",
        "draft": False,
        "prerelease": False,
    }).encode("utf-8")
    return gh_request(f"{api_base}/releases", token, method="POST", data=payload)


def main():
    if len(sys.argv) < 2:
        raise SystemExit("Usage: python android-builder/upload_release.py <owner/repo> [tag]")
    repo = sys.argv[1].strip()
    tag = sys.argv[2].strip() if len(sys.argv) > 2 else "v1.0.0"
    token = os.environ.get("GITHUB_TOKEN", "").strip()
    if not token:
        raise SystemExit("Set GITHUB_TOKEN environment variable first.")

    release = get_or_create_release(repo, tag, token)
    upload_base = release["upload_url"].split("{", 1)[0]
    existing = {a["name"] for a in release.get("assets", [])}

    apks = sorted(f for f in os.listdir(APKS_DIR) if f.endswith(".apk"))
    print(f"Found {len(apks)} APKs. Already uploaded on {tag}: {len(existing)}")

    for i, name in enumerate(apks, start=1):
        if name in existing:
            continue
        path = os.path.join(APKS_DIR, name)
        with open(path, "rb") as f:
            data = f.read()
        url = f"{upload_base}?name={urllib.parse.quote(name)}"
        for attempt in range(1, 5):
            try:
                gh_request(url, token, method="POST", data=data, content_type="application/vnd.android.package-archive")
                print(f"[{i}/{len(apks)}] Uploaded {name} ({len(data) / (1024 * 1024):.1f} MB)", flush=True)
                break
            except Exception as exc:
                if attempt == 4:
                    raise
                print(f"[{i}/{len(apks)}] Retry {attempt} for {name}: {exc}", flush=True)
                time.sleep(3 * attempt)

    print("All APKs uploaded!")


if __name__ == "__main__":
    main()
