import json
import shutil
import unittest
from pathlib import Path
from python_circuit import Circuit
from circuitflow import Circuit as Legacy
from circuitflow.web.parse import parse_json


class ControllerTests(unittest.TestCase):
    def test_esp_index(self):
        boards = {name: item["controller"] for name, item in Circuit.catalog().items() if "controller" in item}
        self.assertEqual(len({b["variant"] for b in boards.values() if b.get("core") == "esp32"}), 418)
        self.assertIn("WeMosBat", boards["pocket_32"]["boardNames"])
        self.assertEqual(boards["arduino_nesso_n1"]["numbers"]["D2"], 2)
        self.assertNotIn("RX", boards["arduino_nesso_n1"]["numbers"])
        self.assertNotIn("TX", boards["arduino_nesso_n1"]["numbers"])
        self.assertNotIn("alfredo_nou3", Circuit.compatible_boards("read_hc_sr04"))
        self.assertNotIn("esp32_poe", Circuit.compatible_boards("read_bme280"))
        self.assertNotIn("m5stack_atoms3", Circuit.compatible_boards("read_max31855"))
        self.assertIn("GPIO38", boards["m5stack_core2"]["readonly"])
        self.assertEqual(boards["ozobot_drvkit"]["numbers"]["D0"], 35)

    def test_distance_zones_and_switches(self):
        catalog = Circuit.catalog()
        self.assertEqual(sum("i2cSwitch" in v for v in catalog.values()), 12)
        for key in ("vl53l5cx","vl53l7cx","vl53l8cx","vl53l8ch"):
            self.assertEqual(catalog[key]["sensor"]["channels"], [f"zone{i}Mm" for i in range(64)])
            with self.assertRaises(ValueError):
                getattr(Circuit(),key)("S", zone62Mm=4100)
            with self.assertRaises(ValueError):
                getattr(Circuit(),key)("S", zone64Mm=120)
        with self.assertRaises(ValueError):
            Circuit().vl53l7cx("S", zone1Mm=3501)
        if shutil.which("node"):
            c = Circuit.example("depthOLED")
            c.parts[1]["props"]["zone63Mm"]=70
            self.assertEqual(c.run_sketch([0])[0]["serial"], ["Nearest mm = 70"])
            self.assertEqual(Circuit.example("rangeMux").run_sketch([0])[0]["serial"][-1], "Nearest mm = 250")

    def test_pin_guide(self):
        catalog = Circuit.catalog()
        boards = {k: v["controller"] for k,v in catalog.items() if "controller" in v}
        self.assertEqual(sum(len(b.get("arduinoIds", [])) for b in boards.values()), 79)
        esp = [b for b in boards.values() if b.get("core") == "esp8266" and "variant" in b]
        self.assertEqual(len(esp), 30)
        self.assertEqual(len({b["variant"] for b in esp}), 27)
        self.assertEqual(boards["xinabox"]["core"], "esp32")
        self.assertEqual(boards["esp8266_xinabox"]["core"], "esp8266")
        for key, pair in [("nano_xl_link", ["D26", "D27"]), ("ventuno_q", ["D20", "D21"]),
                          ("esp8266_thing", ["GPIO2", "GPIO14"]), ("esp8266_sonoff_sv", ["GPIO4", "GPIO5"]),
                          ("esp8266_sonoff_th", ["GPIO4", "GPIO14"])]:
            self.assertEqual(set(Circuit.board_pins(key, "i²c")), set(pair))
            for pin, signal in zip(pair, ["SDA", "SCL"]):
                self.assertIn(pin, Circuit.board_pins(key, signal))
        self.assertEqual(Circuit.board_pins("esp8266_sonoff_basic", "I2C"), {})
        for key in boards:
            pins = Circuit.board_pins(key)
            self.assertEqual(set(pins), set(catalog[key]["pins"]), key)
        Circuit.board_pins("ventuno_q")["D20"].clear()
        self.assertIn("D20", Circuit.board_pins("ventuno_q", "SDA"))
        with self.assertRaises(ValueError):
            Circuit.board_pins("led")

    def test_i2c_templates(self):
        catalog = Circuit.catalog()
        for name in ("esp8266_thing","ventuno_q","nano_xl_link","m5stack_core2","arduino_nesso_n1","lilygo_t3_s3_sx1262","mega","gemma","xiao_esp32c6","portenta_h7","lolin_s3_mini","uno","esp32_c6","nicla_vision"):
            board = catalog[name]["controller"]
            c = Circuit.example("read_bme280", board=name)
            self.assertEqual(c.parts[0]["type"], name)
            self.assertEqual([w["from"] for w in c.wires[-2:]], ["U1." + p for p in board["i2c"]])
            self.assertGreater(c.parts[1]["x"], catalog[name]["width"])
            if shutil.which("node"):
                self.assertEqual(c.run_sketch([0])[0]["serial"], ["celsius = 24", "humidity = 50", "pressure = 1013"])
        self.assertEqual(Circuit.example("read_bme280").parts[0]["type"], "esp32")
        for name, board in [("read_max6675","gemma"),("read_bme280","ghost"),("read_bme280","esp32_cam"),("blink_mega","esp32")]:
            with self.assertRaisesRegex(ValueError,"compatible"):
                Circuit.example(name,board=board)

    @unittest.skipUnless(shutil.which("node"), "Node.js required")
    def test_sensor_board_routes(self):
        for sensor, board, at, expected in [
            ("ina219", "nano_xl_link", 0, "currentMa = 11"),
            ("ads1115", "esp8266_thing", 0, "code01 = 26400"),
            ("ina3221", "uno", 0, "currentMa3 = 7.2"),
            ("mq2", "xiao_esp32c6", 0, "DO = 1"),
            ("dht22", "gemma", 0, "humidity = 50"),
            ("thermocouple", "uno", 0, "ADC = 189"),
            ("us100_uart", "nano", 200, "celsius = 24"),
            ("mhz19b", "esp32_c3", 100, "carbon = 420"),
            ("max31855", "portenta_h7", 0, "probeC = 125"),
            ("ping", "esp32", 0, "rangeMm = 450"),
            ("hc_sr04", "lilypad_simple", 0, "rangeMm = 450"),
            ("tilt", "esp8266_esp01", 0, "Digital = 0"),
        ]:
            with self.subTest(sensor=sensor, board=board):
                c = Circuit.example("read_" + sensor, board=board)
                self.assertIn(expected, c.run_sketch([at])[0]["serial"])
        with self.assertRaises(ValueError):
            Circuit.example("read_mq2", board="esp8266_esp01")

    def test_catalog(self):
        self.assertIs(Legacy, Circuit)
        catalog = Circuit.catalog()
        self.assertEqual(len([m for m in catalog.values() if "controller" in m]), 534)
        self.assertEqual(len([m for m in catalog.values() if "sensor" in m]), 121)
        self.assertEqual(len(Circuit.examples()), 759)
        c = Circuit()
        c.esp32("U")
        with self.assertRaises(ValueError):
            c.nano("N")
        with self.assertRaises(ValueError):
            c.run_sketch([0])

    @unittest.skipUnless(shutil.which("node"), "Node.js required")
    def test_stepper_motion(self):
        for name, mid, end in [("stepperDrive", 550, 1750), ("gearedStepper", 1300, 3200),
                               ("microstepDrive", 900, 2400), ("quietDrive", 900, 2400)]:
            frames = Circuit.example(name).run_sketch([0, mid, end])
            self.assertEqual([s["states"]["M1"]["angle"] for s in frames[1:]], [90, 0])

    @unittest.skipUnless(shutil.which("node"), "Node.js required")
    def test_screens(self):
        c = Circuit.example("weatherOLED")
        self.assertEqual(c.run_sketch([0])[0]["states"]["M1"]["screen"]["ops"][2]["text"], "24.0")
        c = Circuit.example("scanI2C")
        self.assertEqual(c.run_sketch([0])[0]["serial"], ["0x23", "0x76"])
        for value in (7, 120, 32.5):
            with self.assertRaises(ValueError):
                Circuit().lcd1602("M", address=value)

    @unittest.skipUnless(shutil.which("node"), "Node.js required")
    def test_ultrasonic_gate(self):
        gate = Circuit.example("parkingGate")
        next(q for q in gate.parts if q["id"] == "S1")["props"]["rangeMm"] = 50
        before, after = gate.run_sketch([0, 5])
        self.assertFalse(before["serial"])
        self.assertEqual(after["serial"], ["5 cm / 90"])
        self.assertEqual(after["states"]["S1"]["echoUs"], 290)
        self.assertEqual(after["states"]["M1"]["value"], 90)

    @unittest.skipUnless(shutil.which("node"), "Node.js required")
    def test_monitor_and_wire_protocols(self):
        lamp = Circuit.example("serialLamp")
        frames = lamp.run_sketch([0, 100, 200], serial_input={200: "0", 100: "1"})
        self.assertEqual([f["outputs"]["D5"] for f in frames], [0, 5, 0])
        self.assertEqual([f["serial"][0] for f in frames[1:]], ["LED ON", "LED OFF"])
        lcd = Circuit.example("serialLCD")
        frame = lcd.run_sketch([0, 50], serial_input={20: "سلام\n"})[1]
        self.assertEqual(frame["states"]["M1"]["screen"]["lines"][1].strip(), "سلام")
        for invalid in ({-1:"1"}, {0:1}, {True:"x"}, ["a"], {0:"a" * 4097}):
            with self.assertRaises(ValueError):
                lamp.run_sketch([0], serial_input=invalid)
        sensor = Circuit.example("read_mhz19b")
        f = sensor.run_sketch([0, 100])[1]
        self.assertEqual(f["serial"], ["carbon = 420"])
        self.assertEqual(f["states"]["S1"]["received"], [255,134,1,164,0,0,0,0,213])
        probe = Circuit.example("read_max6675")
        self.assertEqual(probe.run_sketch([0])[0]["serial"], ["probeC = 125"])

    def test_every_export(self):
        root = Path(__file__).resolve().parents[1] / "examples"
        for key in Circuit.examples():
            with self.subTest(key=key):
                c = Circuit.example(key)
                folder = "boards" if key.startswith("blink_") else "sensors" if key.startswith("read_") else ""
                path = root / folder / key
                self.assertEqual(json.loads(path.with_suffix(".json").read_text("utf8")), c.to_dict())
                if c.sketch:
                    self.assertEqual(path.with_suffix(".ino").read_text("utf8").rstrip(), c.sketch.rstrip())
                parsed = json.loads(parse_json(path.with_suffix(".py").read_text("utf8")))
                self.assertNotIn("error", parsed)
                doc = parsed["project"]
                for part in doc["parts"]:
                    part["props"].setdefault("rotation", 0)
                self.assertEqual(doc["parts"], c.parts)
                self.assertEqual([(w["from"],w["to"],w["color"]) for w in doc["wires"]],
                                 [(w["from"],w["to"],w["color"]) for w in c.wires])

    @unittest.skipUnless(shutil.which("node"), "Node.js required")
    def test_sketch(self):
        c = Circuit.example("blink_esp32")
        frames = c.run_sketch([0, 500, 1000])
        self.assertEqual([x["outputs"]["GPIO4"] for x in frames], [3.3,0,3.3])
        self.assertEqual([x["brightness"]["L1"]>0 for x in frames], [True,False,True])
        c = Circuit.example("read_bme280")
        self.assertEqual(c.run_sketch([0])[0]["serial"], ["celsius = 24","humidity = 50","pressure = 1013"])
        with self.assertRaises(ValueError):
            c.run_sketch([10, 9])
