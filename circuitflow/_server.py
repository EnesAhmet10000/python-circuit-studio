"""Read-only HTTP server for the bundled editor and a single project snapshot."""

from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
import shutil
from urllib.parse import unquote, urlsplit
import webbrowser

WEB = Path(__file__).with_name("web")
MIME = {
    ".html": "text/html; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".mjs": "text/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".svg": "image/svg+xml",
    ".webp": "image/webp",
    ".png": "image/png",
    ".ico": "image/x-icon",
    ".woff2": "font/woff2",
    ".wasm": "application/wasm",
    ".zip": "application/zip",
    ".py": "text/plain; charset=utf-8",
}


def make_server(project=None, port=0):
    if project is not None and not (
        isinstance(project, dict)
        and isinstance(project.get("parts"), list)
        and isinstance(project.get("wires"), list)
        and isinstance(project.get("sketch", ""), str)
    ):
        raise ValueError("Expected a project with parts and wires arrays and optional sketch text")
    payload = json.dumps(project, ensure_ascii=False, allow_nan=False).encode("utf-8")
    assets = {
        "/" + path.relative_to(WEB).as_posix(): path
        for path in WEB.rglob("*")
        if path.is_file() and path.resolve().is_relative_to(WEB.resolve())
    }
    if "/index.html" not in assets:
        raise FileNotFoundError("The bundled editor is missing. Reinstall the complete Python Circuit package.")

    class EditorHandler(BaseHTTPRequestHandler):
        def send_headers(self, length, mime):
            self.send_response(200)
            self.send_header("Content-Type", mime)
            self.send_header("Content-Length", str(length))
            self.send_header("Cache-Control", "no-store")
            self.send_header("X-Content-Type-Options", "nosniff")
            self.send_header("Cross-Origin-Resource-Policy", "same-origin")
            self.end_headers()

        def do_GET(self):
            port = self.server.server_port
            if self.headers.get("Host") not in (f"127.0.0.1:{port}", f"localhost:{port}"):
                self.send_error(403)
                return
            path = unquote(urlsplit(self.path).path)
            if path == "/api/project":
                self.send_headers(len(payload), MIME[".json"])
                if self.command == "GET":
                    self.wfile.write(payload)
                return
            asset = assets.get("/index.html" if path == "/" else path)
            if asset is None:
                self.send_error(404)
                return
            self.send_headers(asset.stat().st_size, MIME.get(asset.suffix, "application/octet-stream"))
            if self.command == "GET":
                with asset.open("rb") as stream:
                    shutil.copyfileobj(stream, self.wfile)

        do_HEAD = do_GET

        def log_request(self, code="-", size="-"):
            pass

    return ThreadingHTTPServer(("127.0.0.1", port), EditorHandler)


def serve(project=None, *, port=0, open_browser=True):
    with make_server(project, port) as server:
        url = f"http://127.0.0.1:{server.server_port}/"
        print(f"Python Circuit  {url}    Press Ctrl+C to stop.", flush=True)
        if open_browser:
            webbrowser.open(url)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
