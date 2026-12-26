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
        self.assertEqual(len(catalog), 337)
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
