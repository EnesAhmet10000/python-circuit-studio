"""Package and editor regression checks for the lab parts."""
import json
import shutil
import unittest

from circuitflow import Circuit
from circuitflow.web.parse import parse_json


class LabTests(unittest.TestCase):
    def test_portable_ids(self):
        for key in ["a" * 65, "valueOf", "toString", "hasOwnProperty", "prototype"]:
            with self.assertRaises(ValueError):
                Circuit().slider(key)
        Circuit().slider("a" * 64)
        for pair in [("spdt", "_a"), ("rgb", "_g")]:
            for rev in (False, True):
                c = Circuit()
                parts = [("X", pair[0]), ("X" + pair[1], "resistor")]
                if rev:
                    parts.reverse()
                c.add(*parts[0])
                with self.assertRaises(ValueError):
                    c.add(*parts[1])
                self.assertEqual(len(c.parts), 1)

    def test_editor_limits(self):
        c = Circuit()
        c.uno("U")
        with self.assertRaises(ValueError):
            c.uno("U2")
        with self.assertRaises(ValueError):
            c.slider("S", 1000001, 0)
        c.slider("S", 1000000, 0)
        for points in [[[1000001, 0]], [[0, 1]] * 151]:
            with self.assertRaises(ValueError):
                c.connect("U.A0", "S.w", points=points)
        self.assertEqual(c.wires, [])
        for i in range(198):
            c.heater("H" + str(i))
        with self.assertRaises(ValueError):
            c.heater("overflow")
        for i in range(500):
            c.connect("U.A0", "S.w")
        with self.assertRaises(ValueError):
            c.connect("U.A0", "S.w")

    def test_all_property_bounds(self):
        for kind, spec in Circuit.catalog().items():
            for key, (lo, hi) in spec["ranges"].items():
                for v in (lo, hi):
                    Circuit().add("X", kind, **{key: v})
                for v in (lo-1, hi+1):
                    with self.subTest(kind=kind, key=key, value=v):
                        with self.assertRaises(ValueError):
                            Circuit().add("X", kind, **{key: v})

    def test_editor_new_models(self):
        result = json.loads(parse_json("""from circuitflow import Circuit
c=Circuit()
c.sawtooth("W", offset=-2, hz=1)
c.scope("O")
c.connect("W.pos","O.a")
c.connect("W.neg","O.gnd")
c.show()"""))
        self.assertEqual(len(result["project"]["wires"]), 2)

    @unittest.skipUnless(shutil.which("node"), "Node.js required")
    def test_drive(self):
        c = Circuit.example("driveDemo")
        for a, b, direction in [(0, 5, -1), (5, 0, 1), (5, 5, 0)]:
            rpm = c.simulate({"D9": 5, "D8": a, "D7": b})["states"]["M1"]["value"]
            self.assertEqual((rpm > 0) - (rpm < 0), direction)

    @unittest.skipUnless(shutil.which("node"), "Node.js required")
    def test_scope(self):
        c = Circuit.example("wavesDemo")
        frames = c.simulate_series([0, 125, 250, 500, 750])
        for frame, expected in zip(frames, [-3, 0, 3, -3, 3]):
            self.assertAlmostEqual(frame["states"]["OSC"]["channels"][1], expected, places=3)
