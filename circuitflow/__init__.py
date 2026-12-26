"""Build a Python Circuit document, open it in the editor or solve its DC state."""

import json
from functools import lru_cache
from copy import deepcopy
import math
from pathlib import Path
import re

__all__ = ["Circuit"]

_CATALOG = json.loads((Path(__file__).with_name("web") / "catalog.json").read_text(encoding="utf-8"))
_PARTS = tuple(_CATALOG)
_CONTROLLERS = frozenset(k for k, spec in _CATALOG.items() if 'controller' in spec)


_TARGETS = {target.lower(): key for key in _CONTROLLERS
            for target in _CATALOG[key]['controller'].get('targets', [])}


@lru_cache(maxsize=1)
def _examples():
    return json.loads((Path(__file__).with_name("web") / "examples.json").read_text(encoding="utf-8"))


def _number(value):
    if type(value) not in (int, float) or not math.isfinite(value):
        raise ValueError(f"Expected a finite number, got {value!r}")
    return value


def _part_helper(kind):
    def create(self, id, x=None, y=None, **props):
        return self.add(id, kind, x, y, **props)

    create.__name__ = kind
    create.__doc__ = f"Add a {kind} and return its ID."
    return create


class Circuit:
    """A circuit document. Coordinates are in editor units, angles in degrees."""

    def __init__(self):
        self.parts = []
        self.wires = []
        self.sketch = ""

    @staticmethod
    def catalog():
        """Return independent copies of all models, including pin positions and defaults."""
        return deepcopy(_CATALOG)

    @staticmethod
    def resolve_board(board: str) -> str:
        """Resolve a catalog key or exact indexed board target to a logical profile."""
        if isinstance(board, str):
            if board in _CONTROLLERS:
                return board
            key = _TARGETS.get(board.strip().lower())
            if key:
                return key
        raise ValueError("Choose a compatible board or a complete board identifier from Circuit.catalog().")

    @staticmethod
    def board_pins(board: str, signal: str = "") -> dict:
        """Return pin functions, optionally filtered by a role or a board alias."""
        meta = _CATALOG[Circuit.resolve_board(board)]
        if not meta or "controller" not in meta:
            raise ValueError("Choose a board from Circuit.catalog().")
        if not isinstance(signal, str):
            raise ValueError("Expected a signal name.")
        wanted = signal.strip().upper().replace("²", "2")
        return {pin: list(roles) for pin, roles in meta["pinRoles"].items()
                if not wanted or pin == wanted or wanted in roles}

    def add(self, id: str, type: str, x=None, y=None, **props) -> str:
        """Add one component. Leave both coordinates empty for automatic placement."""
        if not isinstance(id, str) or not re.fullmatch(r"[a-zA-Z_][a-zA-Z0-9_-]{0,63}", id):
            raise ValueError(f"Invalid part ID: {id!r}")
        if len(self.parts) >= 200:
            raise ValueError("Maximum 200 parts")
        if id in ("__proto__", "constructor", "prototype", "toString", "valueOf",
                  "hasOwnProperty", "isPrototypeOf", "toLocaleString", "propertyIsEnumerable",
                  "__defineGetter__", "__defineSetter__", "__lookupGetter__", "__lookupSetter__"):
            raise ValueError(f"Reserved part ID: {id!r}")
        if any(part["id"] == id for part in self.parts):
            raise ValueError(f"Duplicate part ID: {id}")
        def aliases(kind, name):
            tails = {"rgb": ("_r", "_g", "_b"), "spdt": ("_a", "_b")}.get(kind, ())
            return {name + tail for tail in tails}
        if any(id in aliases(p["type"], p["id"]) or p["id"] in aliases(type, id)
               for p in self.parts):
            raise ValueError(f"Reserved internal ID: {id}")
        if type in _CONTROLLERS and any(p["type"] in _CONTROLLERS for p in self.parts):
            raise ValueError("Use one programmable board per circuit")
        if type not in _PARTS:
            raise ValueError(f"Unknown part type: {type!r}. Choose from {', '.join(_PARTS)}")
        if x is not None or y is not None:
            if max(abs(_number(x)), abs(_number(y))) > 1e6:
                raise ValueError("Coordinates must be within ±1000000")
        model = _CATALOG[type]
        for key, value in props.items():
            defaults = model["defaults"]
            if key == "rotation":
                if _number(value) % 90:
                    raise ValueError("Use 90 degree rotation steps")
            elif key not in defaults:
                raise ValueError(f"{id}: unknown property {key}")
            elif isinstance(defaults[key], bool):
                if not isinstance(value, bool):
                    raise ValueError(f"{id}: {key} requires a boolean")
            elif key == "shaftId":
                if not isinstance(value, str) or (value and not re.fullmatch(r"[A-Za-z_][A-Za-z0-9_-]{0,63}", value)):
                    raise ValueError(f"{id}: invalid shaft ID")
            elif key == "address" and type == "mt6701" and value not in (6, 70):
                raise ValueError("MT6701 address must be 6 or 70")
            elif key == "color":
                if value not in ("red", "blue", "green", "yellow", "orange", "white"):
                    raise ValueError(f"{id}: invalid LED color")
            else:
                _number(value)
                lower, upper = model["ranges"].get(key, (-math.inf, math.inf))
                if key in ("ohms", "volts", "lux"):
                    lower, upper = max(lower, 0), min(upper, 1e10)
                if key in ("key", "position", "address", "gainIndex") and value != int(value):
                    raise ValueError(f"{id}: integer required")
                if not lower <= value <= upper or (key == "ohms" and not value):
                    raise ValueError(f"{id}: invalid {key} ({lower} to {upper})")
        self.parts.append(dict(id=id, type=type, x=x, y=y, props=props))
        return id

    for _kind in _PARTS:
        locals()[_kind] = _part_helper(_kind)
    del _kind

    def connect(self, start: str, end: str, color="#16a34a", points=None):
        """Connect two 'part.pin' endpoints via optional [x, y] waypoints."""
        for endpoint in (start, end):
            if not isinstance(endpoint, str) or not re.fullmatch(r"[\w-]+\.[\w+-]+", endpoint):
                raise ValueError(f"Expected 'part.pin', got {endpoint!r}")
            part_id = endpoint.split(".", 1)[0]
            part = next((p for p in self.parts if p["id"] == part_id), None)
            if part is None:
                raise ValueError(f"Unknown part ID: {part_id}")
            if endpoint.split(".", 1)[1] not in _CATALOG[part["type"]]["pins"]:
                raise ValueError(f"Unknown pin: {endpoint}")
        if start == end:
            raise ValueError("A wire needs two distinct endpoints")
        if not isinstance(color, str) or not re.fullmatch(r"#[\da-fA-F]{6}", color):
            raise ValueError("Wire color must be a hex string such as '#16a34a'")
        route = [] if points is None else [[_number(x), _number(y)] for x, y in points]
        if len(self.wires) >= 500 or len(route) > 150 or any(
                abs(n) > 1e6 for point in route for n in point):
            raise ValueError("Exceeded wire count, route length or coordinate range")
        wire = {"from": start, "to": end, "color": color, "points": route}
        if points is not None and not route:
            wire["auto"] = False
        self.wires.append(wire)

    def auto_layout(self, board: str):
        """Mount small parts on one fresh breadboard and turn nets into jumpers."""
        boards = [p["id"] for p in self.parts if p["type"] == "breadboard"]
        if boards != [board]:
            raise ValueError("Supply the ID of the project's single breadboard")
        if any(w[k].startswith(board + ".") for w in self.wires for k in ("from", "to")):
            raise ValueError("Call auto_layout before adding manual breadboard wires")

        # Work on copies so a failed layout does not damage the source circuit.
        items = {p["id"]: {**p, "props": dict(p["props"])} for p in self.parts}
        links = {}
        for wire in self.wires:
            a, b = wire["from"], wire["to"]
            links.setdefault(a, {})[b] = wire["color"]
            links.setdefault(b, {})[a] = wire["color"]
        tops = {"led": (17, 65), "ldr": (17, 59), "bar": (14, 58)}
        bridges = {"resistor": "b", "diode": "k"}
        vertical = [key for key, p in items.items() if p["type"] in bridges]
        slots = []
        for key, p in items.items():
            if p["type"] not in tops:
                continue
            # A series resistor can share a strip with either leg of the LED.
            pair = None
            for index, pin in enumerate(("a", "b" if p["type"] == "ldr" else "k")):
                for peer in links.get(key + "." + pin, {}):
                    name, side = peer.split(".")
                    if name in vertical and side in ("a", bridges[items[name]["type"]]):
                        pair = (name, index, side)
                        vertical.remove(name)
                        break
                if pair:
                    break
            slots.append((key, pair))
        slots.extend((None, (key, 0, "a")) for key in vertical)
        if len(slots) > 6:
            raise ValueError("This layout supports six separate groups. Split the circuit or place it manually.")

        # Match the board's 14-unit pitch and the SVG pin centers in geometry.js.
        pos, bridged = {}, set()

        def place(key, x, y, angle=0):
            items[key].update(x=x, y=y)
            items[key]["props"]["rotation"] = angle

        place(board, 432, 0)
        for i, (key, bridge) in enumerate(slots):
            column = 1 + (30 * (2 * i + 1)) // (2 * len(slots))
            x = 432 + 37 + 14 * (column - 1)
            if key:
                kind = items[key]["type"]
                dx, dy = tops[kind]
                place(key, x - dx, 124 - dy)
                pos[key + ".a"] = ("top", column)
                pos[key + (".b" if kind == "ldr" else ".k")] = ("top", column + 1)
            if bridge:
                name, offset, first = bridge
                last = bridges[items[name]["type"]] if first == "a" else "a"
                place(name, x + 14 * offset - 38, 163, 90 if first == "a" else 270)
                bridged.add(column + offset)
                pos[name + "." + first] = ("top", column + offset)
                pos[name + "." + last] = ("bottom", column + offset)

        # Larger parts stay outside. No accidental hidden breadboard contacts.
        left = [k for k, p in items.items() if p["type"] not in (*tops, *bridges, "breadboard")]
        y = 24
        for key in sorted(left, key=lambda k: items[k]["type"] not in _CONTROLLERS):
            uno = items[key]["type"] in _CONTROLLERS
            place(key, 0 if uno else 164, y)
            y += 316 if uno else 210

        # Collapse the logical connections into networks. Each distinct strip
        # needs one jumper to its neighbor, even when multiple legs share it.
        wires, seen, holes = [], set(), {}
        def pin(end, ground=False):
            if isinstance(end, str):
                return end
            side, n = end
            # d and h are reserved for leads. Keep ground below the LED body.
            upper = "eabc" if ground and n not in bridged else "abc"
            rows = holes.setdefault(end, list(upper if side == "top" else "jifg"))
            return f"{board}.{rows.pop(0)}{n}"

        def jumper(a, b, color):
            start, end = pin(a, isinstance(b, str) and b.startswith(board + ".bn")), pin(b)
            device, port = start.split(".")
            route = []
            if items[device]["type"] in _CONTROLLERS and end.startswith(board + "."):
                row, number = re.fullmatch(r"([a-z]+)([0-9]+)", end.split(".")[1]).groups()
                col = int(number)
                target = 469 + 14 * (col - 1)
                # Keep digital leads above the MCU and approach lower contacts
                # from the side to leave the LED and resistor bodies visible.
                if re.fullmatch(r"D([0-9]|1[0-3])", port):
                    n = int(port[1:])
                    origin = 139 + 14 * (13 - n) if n >= 8 else 232 + 14 * (7 - n)
                    lane = -22 - 3 * col
                    route = [[origin, lane], [target, lane]]
                    if row in ("i", "j"):
                        route[1][0] -= 30
                        route.append([target - 30, 236 if row == "j" else 222])
                elif port == "GND":
                    route = [[125, -22], [-28, -22], [-28, 348], [target, 348]]
                elif port in ("3V3", "5V", "GND2", "GND3"):
                    origin = {"3V3": 175, "5V": 189, "GND2": 203, "GND3": 217}[port]
                    lane = 364 if port in ("3V3", "5V") else 344
                    route = [[origin, lane], [target, lane]]
            wires.append({"from": start, "to": end, "color": color, "points": route})

        used_rail = set()
        for start in links:
            if start in seen:
                continue
            stack, endpoints = [start], {}
            while stack:
                end = stack.pop()
                if end in seen:
                    continue
                seen.add(end)
                endpoints[pos.get(end, end)] = next(iter(links[end].values()))
                stack.extend(links[end])
            pads = sorted((v for v in endpoints if isinstance(v, tuple)), key=lambda v: v[1])
            external = [v for v in endpoints if isinstance(v, str)]
            negative = next((v for v in external if v.endswith((".neg", ".GND", ".GND2", ".GND3"))), None)
            if negative and pads and not used_rail:
                # One independent net owns the negative rail. Never merge
                # unrelated supplies just because they have similar pin names.
                for end in external + pads:
                    col = end[1] if isinstance(end, tuple) else 1
                    while col in used_rail:
                        col = col % 30 + 1
                        if len(used_rail) == 30:
                            raise ValueError("Too many connections to the ground rail")
                    used_rail.add(col)
                    jumper(end, f"{board}.bn{col}", "#333c4e")
            else:
                chain = external[:1] + pads + external[1:]
                for a, b in zip(chain, chain[1:]):
                    jumper(a, b, endpoints[b])
        self.parts, self.wires = list(items.values()), wires

    def to_dict(self) -> dict:
        if not isinstance(self.sketch, str) or len(self.sketch) > 60000:
            raise ValueError("Arduino sketch must be text up to 60000 characters")
        return dict(parts=self.parts, wires=self.wires, sketch=self.sketch)

    def save(self, path):
        """Write an editable UTF-8 project file."""
        data = json.dumps(self.to_dict(), ensure_ascii=False, allow_nan=False, indent=2)
        Path(path).write_text(data + "\n", encoding="utf-8")

    def show(self, *, port=0, open_browser=True):
        """Launch a loopback editor with this circuit. Ctrl+C stops the server."""
        from ._server import serve

        serve(self.to_dict(), port=port, open_browser=open_browser)

    @classmethod
    def example(cls, name="soundDemo", *, board=None):
        """Load an editable example. For sensor examples, board chooses the controller and compatible pins."""
        examples = _examples()
        if name not in examples:
            raise ValueError(f"Unknown example. Choose from {', '.join(examples)}")
        doc = deepcopy(examples[name])
        if board is not None:
            kind = _CATALOG.get(name[5:], {}).get("experiment")
            board = cls.resolve_board(board)
            model = _CATALOG[board]
            plan = model.get("routes", {}).get(kind)
            if not name.startswith("read_") or not plan:
                raise ValueError("Choose a sensor and a board with compatible pins.")
            main = doc["parts"][0]
            shift = model["width"] - _CATALOG[main["type"]]["width"]
            main["type"] = board
            for part in doc["parts"][1:]:
                part["x"] += shift
            for wire in doc["wires"]:
                for end in ("from", "to"):
                    if wire[end].startswith("U1."):
                        pin = wire[end][3:]
                        wire[end] = "U1." + plan["wires"].get(pin, pin)
            for before, after in plan["changes"]:
                doc["sketch"] = doc["sketch"].replace(before, after)
        circuit = cls()
        circuit.parts, circuit.wires, circuit.sketch = doc["parts"], doc["wires"], doc["sketch"]
        return circuit

    def render_audio(self, path, seconds=3.24):
        """Run the sketch locally and save a 44.1 kHz mono WAV file. Requires Node.js."""
        import wave
        from shutil import which
        import subprocess
        if not 0 < _number(seconds) <= 60:
            raise ValueError("Choose a duration above 0 and up to 60 seconds")
        node = which("node")
        if not node:
            raise RuntimeError("Offline audio requires Node.js. Use show() for live playback.")
        payload = json.dumps({"project": self.to_dict(), "audioSeconds": seconds}, allow_nan=False)
        result = subprocess.run([node, str(Path(__file__).with_name("_simulate.cjs"))],
                                input=payload.encode(), capture_output=True, timeout=60)
        if result.returncode:
            raise RuntimeError("Audio render failed: " + result.stderr.decode(errors="replace").strip())
        with wave.open(str(path), "wb") as output:
            output.setparams((1, 2, 44100, 0, "NONE", "not compressed"))
            output.writeframes(result.stdout)
        return Path(path)

    def simulate(self, outputs=None) -> dict:
        """Solve one DC state with optional board pin voltages, e.g. {'D13': 5}."""
        return self._solve(outputs, None)

    @staticmethod
    def examples() -> list:
        """Return names accepted by Circuit.example()."""
        return list(_examples())

    @staticmethod
    def compatible_boards(name):
        """List controller IDs that can be selected for a bundled sensor experiment."""
        if not isinstance(name, str) or name not in _examples():
            raise ValueError("Unknown example")
        kind = _CATALOG.get(name[5:], {}).get("experiment") if name.startswith("read_") else None
        return [k for k, part in _CATALOG.items() if kind in part.get("routes", {})]

    def run_sketch(self, times_ms, *, serial_input=None) -> list:
        """Run the bounded board interpreter and collect pin levels, serial lines and solver frames."""
        if not self.sketch.strip() or not any(p["type"] in _CONTROLLERS for p in self.parts):
            raise ValueError("Add one programmable board and a non-empty sketch")
        events = []
        if serial_input is not None:
            if not isinstance(serial_input, dict):
                raise ValueError("serial_input maps timestamps in milliseconds to text")
            size = 0
            for at, text in serial_input.items():
                if _number(at) < 0 or not isinstance(text, str):
                    raise ValueError("Expected a nonnegative time and a serial text string")
                size += len(text.encode("utf-8"))
                if size > 4096:
                    raise ValueError("Use at most 4096 bytes of serial input")
                if text:
                    events.append([at, text])
        return self._series(times_ms, None, True, sorted(events))

    def simulate_series(self, times_ms, outputs=None) -> list:
        """Solve at increasing sample times in milliseconds, preserving device memory."""
        return self._series(times_ms, outputs, False)

    def _series(self, times_ms, outputs, run_sketch, events=None):
        times = []
        for value in times_ms:
            if len(times) >= 1000:
                raise ValueError("Use at most 1000 sample times")
            if _number(value) < 0 or (times and value <= times[-1]):
                raise ValueError("Time samples must be non-negative and increasing")
            times.append(value)
        return self._solve(outputs, times, run_sketch, events) if times else []

    def _solve(self, outputs, times, run_sketch=False, events=None):
        from shutil import which
        import subprocess

        node = which("node")
        if not node:
            raise RuntimeError("Headless simulation requires Node.js on PATH. Use show() for the browser.")
        pins = {} if outputs is None else {pin: _number(v) for pin, v in outputs.items()}
        data = json.dumps({"project": self.to_dict(), "outputs": pins, "times": times, "runSketch": run_sketch, "events": events or []}, allow_nan=False)
        result = subprocess.run(
            [node, str(Path(__file__).with_name("_simulate.cjs"))],
            input=data, capture_output=True, encoding="utf-8", timeout=15,
        )
        if result.returncode:
            raise RuntimeError("Circuit simulation failed: " + result.stderr.strip())
        return json.loads(result.stdout)
