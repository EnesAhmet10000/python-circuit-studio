"""Keep the same local origin for auto-saved edits on Windows."""
import urllib.request
import webbrowser
from circuitflow._server import serve

if __name__ == "__main__":
    port = 48173
    url = f"http://127.0.0.1:{port}/"
    try:
        with urllib.request.urlopen(url, timeout=2) as response:
            running = b"Python Circuit" in response.read(1024)
    except OSError:
        running = False
    if running:
        webbrowser.open(url)
    else:
        try:
            serve(port=port)
        except OSError:
            serve()
