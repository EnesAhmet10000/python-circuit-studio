"""Start an isolated loopback editor for Playwright integration tests."""
from pathlib import Path
from threading import Thread
import os
import sys
import subprocess

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from circuitflow._server import make_server


def run():
    (ROOT / "design-lab").mkdir(exist_ok=True)
    with make_server(port=0) as server:
        worker = Thread(target=server.serve_forever, daemon=True)
        worker.start()
        try:
            env = dict(os.environ, CF_URL=f"http://127.0.0.1:{server.server_port}/")
            for suite in ("multi-select", "air", "spi-lab", "sensors", "board-lookup", "imu-level", "servo-bank", "depth-map", "meter-trace", "pin-guide", "library", "board-ui", "board-matrix", "sensor-boards", "screens", "motion", "ports", "steppers", "pixels", "browser", "wiring", "mount", "segment-drag", "route-one"):
                print(suite, flush=True)
                subprocess.run(["node", f"tests/{suite}.mjs"], cwd=ROOT, env=env, check=True)
        finally:
            server.shutdown()
            worker.join()


if __name__ == "__main__":
    run()
