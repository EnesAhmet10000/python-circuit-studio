"""Cross-check the public package, embedded Python API, editor and electrical solver."""
from pathlib import Path
import json
import runpy
import shutil
import subprocess
import unittest
from unittest.mock import patch

from circuitflow import Circuit
from circuitflow.web.parse import parse_json

ROOT = Path(__file__).resolve().parents[1]


class CatalogTests(unittest.TestCase):
    def test_every_model_with_defaults_and_pins(self):
        catalog = Circuit.catalog()
        self.assertEqual(len(catalog), 921)
        embedded = runpy.run_path(str(ROOT / "circuitflow/web/api.py"))["Circuit"]
        self.assertEqual(catalog, embedded.catalog())
        for name, meta in catalog.items():
            with self.subTest(part=name):
                local = Circuit()
                browser = embedded()
                for c in (local, browser):
                    getattr(c, name)("T", x=0, y=0, **meta["defaults"])
                    c.ground("G")
                    for pin in meta["pins"]:
                        c.connect("T." + pin, "G.gnd")
                self.assertEqual(local.to_dict(), browser.to_dict())

    def test_embedded_examples(self):
        embedded = runpy.run_path(str(ROOT / "circuitflow/web/api.py"))["Circuit"]
        self.assertEqual(embedded.examples(), Circuit.examples())
        for name in Circuit.examples():
            with self.subTest(name=name):
                self.assertEqual(embedded.example(name).to_dict(), Circuit.example(name).to_dict())
        source = 'from python_circuit import Circuit\nc = Circuit.example("read_mq2", board="esp32")\nc.show()'
        self.assertEqual(json.loads(parse_json(source))["project"], Circuit.example("read_mq2", board="esp32").to_dict())
        for expr in ['Circuit.example("read_mq2", board="esp8266_esp01")', 'Circuit.example("../x")',
                     'Circuit.example("read_dht11", mode="x")', 'Circuit.example("read_dht11", board=123)',
                     'Circuit.example("read_dht11")\nx=Circuit()', 'Circuit.open("read_dht11")']:
            self.assertIn("error", json.loads(parse_json("c="+expr)))

    def test_cached_templates_are_independent(self):
        c = Circuit.example("read_mq2", board="esp32")
        c.parts[1]["props"]["responsePct"] = 95
        c.wires.clear()
        other = Circuit.example("read_mq2")
        self.assertEqual(other.parts[0]["type"], "uno")
        self.assertEqual(other.parts[1]["props"]["responsePct"], 30)
        self.assertEqual(len(other.wires), 4)
        self.assertEqual(len(Circuit.compatible_boards("read_mq2")), 452)
        self.assertEqual(len(Circuit.compatible_boards("read_max31855")), 483)
        self.assertEqual(Circuit.compatible_boards("soundDemo"), [])

    def test_board_identifiers(self):
        boards = {k:v["controller"] for k,v in Circuit.catalog().items() if "controller" in v}
        targets = [(target,key) for key,b in boards.items() for target in b.get("targets",[])]
        self.assertEqual(len(targets),585)
        for target,key in targets:
            self.assertEqual(Circuit.resolve_board(target), key)
            self.assertEqual(Circuit.board_pins(target), Circuit.board_pins(key))
            self.assertEqual(Circuit.example("read_dht22",board=target).to_dict(),Circuit.example("read_dht22",board=key).to_dict())
        for invalid in ("esp32:esp32:lilygo_t3s3","esp8266:esp8266:sonoff","arduino:avr:missing",[],3):
            with self.assertRaises(ValueError):
                Circuit.resolve_board(invalid)
        for target,key in [("arduino:sam:arduino_due_x_dbg","due"), ("Intel:arc32:arduino_101","arduino101"),
                           ("arduino:renesas_uno:unor4wifi","uno_r4_wifi"),("esp8266:esp8266:arduino-esp8266:BoardModel=primo","esp8266_arduino_spi")]:
            self.assertEqual(Circuit.resolve_board(target),key)

    def test_shaft_settings(self):
        for invalid in (1, None, [], "M1<>", "a"*65):
            with self.assertRaises(ValueError):
                Circuit().as5600("S", shaftId=invalid)
        self.assertEqual(Circuit.catalog()["mt6701"]["ranges"]["address"], [6,70])
        for invalid in (7, 64):
            with self.assertRaises(ValueError):
                Circuit().mt6701("S", address=invalid)
        source = 'from python_circuit import Circuit\nc = Circuit()\nc.as5600("S", shaftId="M1")\nc.show()'
        self.assertEqual(json.loads(parse_json(source))["project"]["parts"][0]["props"]["shaftId"],"M1")

    def test_invalid_parameters(self):
        c = Circuit()
        with self.assertRaises(ValueError):
            c.pir("P", motion=1)
        with self.assertRaises(ValueError):
            c.led("L", color="unknown")
        with self.assertRaises(ValueError):
            c.gas("S", ppm=1001)
        with self.assertRaises(ValueError):
            c.motor("M", unknown=10)
        c.ground("G")
        c.motor("M")
        with self.assertRaises(ValueError):
            c.connect("G.gnd", "M.bad")
        self.assertFalse(c.wires)
        with self.assertRaisesRegex(ValueError, "integer"):
            c.ads1115("ADC", gainIndex=1.2)
        c.tmp36("T", celsius=-10)

    @unittest.skipUnless(shutil.which("node"), "Node.js required for exporting")
    def test_editor_generated_python_roundtrip(self):
        data = subprocess.check_output(["node", "-e", """
            global.window=global;
            for(const file of ['controllers','steppers','ports','i2c','smart-sensors','boards','parts','extra','discretes','modules','displays','instruments','lab','logic','catalog','geometry','examples'])
                require('./circuitflow/web/'+file);
            const types=Object.keys(CFGeometry.models);
            const docs=types.map(type=>({parts:[{type,id:'P'}],wires:[]}));
            docs.push(
                ...['mountDemo','wiringDemo','airDemo','driveDemo','wavesDemo','soundDemo','cooling','motionDemo','chargeDemo','scopeDemo','counterDemo','traffic','softLed','switchDemo','divider','lightDemo'].map(CFExample));
            console.log(JSON.stringify(docs.map(p=>{const doc=CFGeometry.normal(p);return [doc,CFGeometry.python(doc)]})));
        """], cwd=ROOT, encoding="utf-8")
        for doc, source in json.loads(data):
            # The Arduino program is kept independently by the UI.
            doc["sketch"] = ""
            parsed = json.loads(parse_json(source))
            self.assertNotIn("error", parsed)
            with patch.object(Circuit, "show"):
                local = {}
                exec(source, local)
            self.assertEqual(parsed["project"], local["c"].to_dict())
            for p in parsed["project"]["parts"]:
                p["props"].setdefault("rotation", 0)
            self.assertEqual(doc, parsed["project"])

    @unittest.skipUnless(shutil.which("node"), "Node.js required for solving")
    def test_all_catalog_through_python_solver(self):
        catalog = Circuit.catalog()
        others = [k for k in catalog if "controller" not in catalog[k]]
        groups = [[k] for k in catalog if "controller" in catalog[k]]
        groups.extend(others[i:i+100] for i in range(0,len(others),100))
        for group in groups:
            c = Circuit()
            for i, name in enumerate(group):
                getattr(c, name)("P" + str(i))
            result = c.simulate()
            self.assertEqual(result["warnings"], [])
            for p in c.parts:
                if p["type"] not in ("rgb", "spdt", "breadboard"):
                    self.assertIn(p["id"], result["currents"])

    @unittest.skipUnless(shutil.which("node"), "Node.js required for solving")
    def test_clock_and_capacitor_from_python(self):
        c = Circuit()
        c.generator("G", hz=1)
        c.supply("S", volts=5)
        c.counter4("N")
        c.connect("G.pos", "N.clk")
        c.connect("G.neg", "N.gnd")
        c.connect("S.pos", "N.vcc")
        c.connect("S.neg", "N.gnd")
        c.resistor("R", ohms=1000)
        c.capacitor("C", uf=1000)
        c.connect("S.pos", "R.a")
        c.connect("R.b", "C.a")
        c.connect("S.neg", "C.b")
        frames = c.simulate_series(range(0, 2501, 10))
        self.assertEqual([r["states"]["N"]["value"] for r in frames[::50]], [1,1,2,2,3,3])
        self.assertAlmostEqual(frames[100]["states"]["C"]["value"], 3.16, delta=.02)
        self.assertAlmostEqual(c.simulate()["states"]["C"]["value"], 5, delta=.01)
        for times in [[5,1], [-1], [1,1], range(1001)]:
            with self.assertRaises(ValueError):
                c.simulate_series(times)
