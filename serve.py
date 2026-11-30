import http.server
import mimetypes
import os
import socketserver
import sys
import urllib.parse

ROOT = os.path.dirname(os.path.abspath(__file__))

EXTRA_MIME = {
    ".wasm": "application/wasm",
    ".mjs": "application/javascript",
    ".js": "application/javascript",
    ".webp": "image/webp",
    ".apk": "application/vnd.android.package-archive",
    ".webmanifest": "application/manifest+json",
    ".unityweb": "application/octet-stream",
    ".data": "application/octet-stream",
    ".glb": "model/gltf-binary",
    ".woff2": "font/woff2",
}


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


class ThreadingHTTPServer(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True


def main():
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8080
    with ThreadingHTTPServer(("127.0.0.1", port), PlayStoreHandler) as httpd:
        print(f"ThePhi Apps running at http://127.0.0.1:{httpd.server_address[1]}/", flush=True)
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    main()
