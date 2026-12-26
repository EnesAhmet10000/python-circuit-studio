import http.client
import json
from pathlib import Path
import shutil
import tempfile
from threading import Thread
import unittest
from unittest.mock import patch

from circuitflow import Circuit, _server
from circuitflow.web.parse import parse_json


def divider():
    c = Circuit()
    c.battery("V1", volts=12)
    c.resistor("R1", ohms=100)
    c.resistor("R2", ohms=200)
    c.connect("V1.pos", "R1.a")
    c.connect("R1.b", "R2.a")
    c.connect("R2.b", "V1.neg")
    return c


class BuilderTests(unittest.TestCase):
    @unittest.skipUnless(shutil.which("node"), "Node.js is optional")
    def test_physical_layout(self):
        c = Circuit()
        c.uno("U")
        c.breadboard("B")
        for i in range(3):
            c.resistor(f"R{i}", ohms=330)
            c.led(f"L{i}", color=["red", "yellow", "green"][i])
            c.connect(f"U.D{11+i}", f"R{i}.a")
            c.connect(f"R{i}.b", f"L{i}.a")
            c.connect(f"L{i}.k", "U.GND")
        c.auto_layout("B")
        ends = [w[k] for w in c.wires for k in ("from", "to")]
        self.assertTrue(all(pin.startswith(("U.", "B.")) for pin in ends))
        self.assertEqual(len(ends), len(set(ends)))
        for i in range(3):
            reading = c.simulate({f"D{11+i}": 5})["brightness"]
            self.assertEqual([k for k, value in reading.items() if value > 0], [f"L{i}"])

    def test_layout_preserves_manual_board(self):
        c = Circuit()
        c.breadboard("B")
        c.battery("V")
        c.connect("V.pos", "B.a3")
        with self.assertRaisesRegex(ValueError, "manual"):
            c.auto_layout("B")
        self.assertIsNone(c.parts[0]["x"])
        self.assertEqual(c.wires[0]["to"], "B.a3")

    def test_roundtrip(self):
        c = Circuit()
        self.assertEqual(c.add("U", "uno", 12, 34), "U")
        c.led("L", color="red", rotation=90)
        c.connect("U.D13", "L.a", "#1199ee", [(65, 13)])
        c.sketch = "// مثال • ışık\nvoid setup() {}\nvoid loop() {}"
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "blink.json"
            c.save(path)
            project = json.loads(path.read_text(encoding="utf-8"))
        self.assertEqual(project, c.to_dict())
        self.assertEqual(project["wires"][0]["points"], [[65, 13]])
        self.assertIsNone(project["parts"][1]["x"])
        self.assertEqual(project["parts"][1]["props"]["rotation"], 90)

    def test_invalid_edits(self):
        c = divider()
        with self.assertRaises(ValueError):
            c.led("V1")
        with self.assertRaises(ValueError):
            c.add("K", "imaginary")
        with self.assertRaises(ValueError):
            c.connect("missing.a", "R1.a")
        with self.assertRaises(ValueError):
            c.connect("R1.a", "R1.b", points=[[0, float("inf")]])
        self.assertEqual((len(c.parts), len(c.wires)), (3, 3))

    @unittest.skipUnless(shutil.which("node"), "Node.js is optional")
    def test_bundled_solver(self):
        result = divider().simulate()
        self.assertAlmostEqual(result["currents"]["R1"], 0.04, delta=0.0004)
        self.assertAlmostEqual(result["volts"]["R2.a"], 8, delta=0.08)

    @unittest.skipUnless(shutil.which("node"), "Node.js is optional")
    def test_breadboard_and_pin_voltage(self):
        c = Circuit()
        c.uno("U")
        c.breadboard("B")
        c.resistor("R", ohms=330)
        c.led("L", color="red")
        c.connect("U.D13", "B.a1")
        c.connect("B.e1", "R.a")
        c.connect("R.b", "L.a")
        c.connect("L.k", "U.GND")
        self.assertGreater(c.simulate({"D13": 5})["brightness"]["L"], 0)
        self.assertEqual(c.simulate({"D13": 0})["brightness"]["L"], 0)


class BrowserSyntaxTests(unittest.TestCase):
    def test_browser_layout(self):
        result = json.loads(parse_json('''c = Circuit()
c.battery("V", volts=5)
b = c.breadboard("B")
c.led("L")
c.resistor("R", ohms=330)
c.connect("V.pos", "L.a")
c.connect("L.k", "R.a")
c.connect("R.b", "V.neg")
c.auto_layout(b)'''))
        self.assertNotIn("error", result)
        p = result["project"]
        self.assertEqual(p["parts"][3]["props"]["rotation"], 90)
        self.assertTrue(all(w["to"].startswith("B.") for w in p["wires"]))

    def test_pasted_circuit(self):
        result = json.loads(parse_json('''from circuitflow import Circuit
c = Circuit()
c.uno("U")
colors = ["red", "yellow", "green"]
for i in range(3):
    c.add(f"R{i}", "resistor", x=50 + i*100, y=25, ohms=220)
    c.led(f"L{i}", color=colors[i])
    c.connect(f"U.D{11+i}", f"R{i}.a", points=[[90, 10], [90, -12]])
    c.connect(f"R{i}.b", f"L{i}.a")
    c.connect(f"L{i}.k", "U.GND")
c.sketch = "void setup() {}"
c.show()'''))
        self.assertNotIn("error", result)
        project = result["project"]
        self.assertEqual(len(project["parts"]), 7)
        self.assertEqual(len(project["wires"]), 9)
        self.assertEqual(project["wires"][6]["from"], "U.D13")
        self.assertEqual(project["parts"][5]["x"], 250)
        self.assertEqual(project["parts"][6]["props"]["color"], "green")
        self.assertEqual(project["sketch"], "void setup() {}")

    def test_reject_unsupported_input(self):
        for statement in (
            "import pathlib", "c = Circuit()", "c.led(", "while True: pass",
            "for i in range(100000): c.led(f'L{i}')", "c.simulate()",
            "c.add('bad', 'imaginary')", "c.unknown(1)",
        ):
            with self.subTest(statement=statement):
                result = json.loads(parse_json("c = Circuit()\n" + statement))
                self.assertTrue(result["error"].startswith("Line 2:"))


class LauncherTests(unittest.TestCase):
    def test_editor_and_api(self):
        with tempfile.TemporaryDirectory() as tmp:
            web = Path(tmp)
            (web / "index.html").write_text("editor", encoding="utf-8")
            (web / "runtime.wasm").write_bytes(b"wasm")
            with patch.object(_server, "WEB", web):
                for source in [None, divider().to_dict()]:
                    with _server.make_server(source) as server:
                        self.assertEqual(server.server_address[0], "127.0.0.1")
                        thread = Thread(target=server.serve_forever, args=(0.01,), daemon=True)
                        thread.start()
                        try:
                            def fetch(path, method="GET", **headers):
                                conn = http.client.HTTPConnection(*server.server_address, timeout=4)
                                try:
                                    conn.request(method, path, headers=headers)
                                    response = conn.getresponse()
                                    return response.status, response.getheader("Content-Type"), response.read()
                                finally:
                                    conn.close()

                            self.assertEqual(fetch("/")[2], b"editor")
                            self.assertEqual(fetch("/runtime.wasm?v=1")[1], "application/wasm")
                            self.assertEqual(json.loads(fetch("/api/project")[2]), source)
                            self.assertEqual(fetch("/api/project", "POST")[0], 501)
                            self.assertEqual(fetch("/api/project", Host="external.invalid")[0], 403)
                            self.assertEqual(fetch("/../__init__.py")[0], 404)
                        finally:
                            server.shutdown()
                            thread.join()


if __name__ == "__main__":
    unittest.main()
