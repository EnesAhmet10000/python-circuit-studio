"""Run the local editor with python -m circuitflow."""

import argparse
import json
from pathlib import Path

from ._server import serve


def main():
    parser = argparse.ArgumentParser(description="Open Python Circuit on this computer.")
    parser.add_argument("project", type=Path, nargs="?", help="Optional JSON project file")
    parser.add_argument("--port", type=int, default=0, help="Loopback port (default: automatic)")
    parser.add_argument("--no-browser", action="store_true", help="Print the URL without opening it")
    args = parser.parse_args()
    if not 0 <= args.port <= 65535:
        parser.error("Port must be in the range 0 to 65535")
    try:
        data = json.loads(args.project.read_text(encoding="utf-8-sig")) if args.project else None
        serve(data, port=args.port, open_browser=not args.no_browser)
    except (OSError, ValueError) as exc:
        parser.error(str(exc))


if __name__ == "__main__":
    main()
