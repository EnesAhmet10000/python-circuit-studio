# Python Circuit library

Use Python 3.10 or later. The installed package includes the browser editor and
uses the Python standard library. The optional headless solver also needs Node.js
on your PATH. No account, API token or cloud runtime is required.

## Board identifiers and motion

```python
from python_circuit import Circuit

target = "esp32:esp32:m5stack_core2"
assert Circuit.resolve_board(target) == "m5stack_core2"
assert set(Circuit.board_pins(target, "I2C")) == {"GPIO32", "GPIO33"}
c = Circuit.example("read_bmi270", board=target)
print(c.run_sketch([0])[0]["serial"])
level = Circuit.example("imuLevel")
assert level.run_sketch([0])[0]["serial"] == ["Roll = 30 / Pitch = 0"]
```

`Circuit.resolve_board` accepts a model key or a case-insensitive indexed identifier. Browse the aliases in `Circuit.catalog()[key]["controller"].get("targets", [])`. Include the revision for boards with different pin layouts, for example `esp32:esp32:lilygo_t3s3:Revision=Radio_SX1262`. Arbitrary build flags are outside the lookup. The editor stores the resolved model key.

For a stationary accelerometer at 30° roll, use `c.mpu6886("IMU", ax=0, ay=0.5, az=0.866025)`. The pose controls edit the same acceleration channels. A static tilt leaves the angular velocity channels unchanged. Set `gx`, `gy` and `gz` separately in degrees per second. See [the motion register table](docs/boards.md#motion-and-orientation).

## Servo and shaft readings

```python
from python_circuit import Circuit

pair = Circuit.example("servoBank")
for frame in pair.run_sketch([0, 1200]):
    states = frame["states"]
    print(states["M1"]["value"], states["M2"]["value"])
    print(states["X1"]["widths"][0], states["X1"]["widths"][15])

angle = Circuit.example("shaftFollow")
print(angle.run_sketch([0, 50])[1]["serial"])  # ['AS5600 deg = 45']
```

On X1, `widths` holds 16 pulse durations in microseconds and `duties` holds fractions between 0 and 1. A powered encoder reports degrees in `value` and an integer in `raw`. Use `c.as5600("S1", shaftId="M1")` for a mechanical link to a servo or stepper in the same project. The link follows the simulated angle. With no link, set `shaftDeg` between 0 and 359.99. Connect power and I²C separately in both cases.

## Automatic wiring and environment controls

Try `Circuit.example("nightDemo").show()`. Start the simulation and use Night / Day for all light inputs or Sensor controls for individual presets. These change the component properties in the editor. The original Python file stays unchanged.

When drawing in the editor, omit `points` in `connect` for automatic routing. Pass explicit corners to keep your hand-routed geometry or `points=[]` for a manual straight line. The editor computes routes after placing parts. Headless simulation uses the same pin connections without needing the drawing paths.

Dragging a segment now moves both bends at right angles. Editing a route by hand pins its shape in the editor. Use Alt-drag for a free waypoint, or Esc to cancel a drag.

## Start the editor

Install the local wheel from the project folder:

```sh
python -m pip install --no-index dist/python_circuit_studio-0.21.0-py3-none-any.whl
python -m python_circuit
```

From the complete project folder, you can also run `python -m python_circuit`
directly. To open a saved document on a fixed local port, use
`python -m python_circuit divider.json --port 8421 --no-browser` and visit the
printed address. Ctrl+C stops the server. The launcher only listens on
127.0.0.1. Download changes from the editor before closing it. The original
Python and JSON files stay unchanged.

## Play a real Arduino-controlled sound example

```python
from python_circuit import Circuit

c = Circuit.example("soundDemo")
c.show()
```

Press Start simulation in the browser. SP1 plays three notes from D9. BZ1 plays a tone and a DC buzz from D8. The demo includes its own editable Uno sketch, wiring and current-limiting resistors. No Node.js is needed for live playback. Keep the tab visible and use the toolbar to mute the circuit. Both parts have a volume from 0 to 100. The buzzer's hz property sets its DC pitch. An Arduino tone takes priority while active.

```python
from python_circuit import Circuit

c = Circuit.example()
c.sketch = "void setup(){ tone(9, 523, 400); } void loop(){}"
c.render_audio("note.wav", seconds=1)
```

Local Python can export 0–60 seconds (positive duration only) of mono 44.1 kHz PCM with Node.js on PATH. Each export starts a new simulation. The browser code panel accepts the wiring calls in examples/soundDemo.py. Paste examples/soundDemo.ino into the separate Arduino tab. Circuit.example and render_audio are local Python utilities.

## Build a voltage divider

```python
from python_circuit import Circuit

c = Circuit()
c.battery("V1", volts=12)
c.resistor("R1", ohms=1000)
c.resistor("R2", ohms=2000)
c.connect("V1.pos", "R1.a", color="#df3344")
c.connect("R1.b", "R2.a")
c.connect("R2.b", "V1.neg", color="#310733")
c.save("divider.json")
c.show()
```

- `c.add("R1", "resistor", x=100, y=150, ohms=220, rotation=90)` returns
  the part ID. A named helper such as `c.resistor("R1", ohms=220)` is equivalent
  to an add call with that part type. Omit both coordinates for auto-placement.
  Give each part a unique ID. Rotate in 90-degree steps.
- `c.connect("U.D13", "R1.a", color="#16a34a", points=[[123, 48]])` adds
  a wire. Color and waypoints are optional. Pin names are case-sensitive.
- `c.sketch` holds separate Arduino C++ text. The Python launcher sends it to
  the editor as data. You can also paste it in the Arduino editor.
- `c.to_dict()` returns the live parts, wires and sketch as a document.
  `c.save(path)` writes that document as UTF-8 JSON.
- `c.show(port=0, open_browser=True)` opens a snapshot of the document on a
  free local port and waits until you press Ctrl+C.
- `c.simulate()` returns a single DC solution with `volts` keyed by pin,
  `currents` in amperes keyed by part ID, `brightness` and `warnings`.
  For the example above, `c.simulate()["currents"]["R1"]` is about 0.004 A.
  Pass `c.simulate({"D13": 5})` to drive a virtual Arduino pin directly.
  Run time-based Arduino sketches in the browser.

## Lab examples

Use `Circuit.example("airDemo").show()` for the CO₂ indicator, `Circuit.example("driveDemo").show()` for the H-bridge or `Circuit.example("wavesDemo").show()` for the oscilloscope. The local API loads the corresponding sketch when present. With Node.js installed, `Circuit.example("wavesDemo").simulate_series([0,125,250,375,500])` exposes both channels in each frame under `frame["states"]["OSC"]["channels"]`.

## Check a grid or a switched bus

Run in installed Python with Node.js available for the sketch interpreter.

```python
from python_circuit import Circuit

depth = Circuit.example("depthOLED")
sensor = next(part for part in depth.parts if part["id"] == "S1")
sensor["props"]["zone63Mm"] = 100
assert depth.run_sketch([0])[0]["serial"] == ["Nearest mm = 100"]

rooms = Circuit.example("twinWeather")
frames = rooms.run_sketch([0, 750])
assert [f["states"]["X1"]["mask"] for f in frames] == [1, 2]
```

For the editor, enter `c = Circuit.example("depthOLED")` followed by `c.show()`. All four grid models support individual keyword arguments from `zone0Mm` to `zone63Mm`. A reading at row 2 and column 3 uses `zone19Mm` and channel 19. Indexing starts at zero. See the [bus reference](docs/boards.md#channel-selection).

## Measure a changing load

Run this example with the installed library and Node.js. The web editor can open the same circuit with `c.show()` after the first two lines.

```python
from python_circuit import Circuit
c = Circuit.example("read_ina219", board="uno")
for value in (50, 25):
    next(p for p in c.parts if p["id"] == "RV1")["props"]["value"] = value
    frame = c.run_sketch([0])[0]
    print(frame["serial"][1])  # currentMa = 11, then currentMa = 16.5
```

Channel order is available in `Circuit.catalog()["ina219"]["sensor"]["channels"]`. For ADS1115 the default gain index is 2. The list of accepted ranges is in the [meter notes](docs/boards.md#electrical-measurements).

## Find a pin by function

```python
from python_circuit import Circuit

print(Circuit.board_pins("nano_xl_link", "I²C"))
# {'D26': ['I2C', 'SDA'], 'D27': ['I2C', 'SCL']}
print(Circuit.board_pins("esp8266_thing", "SDA"))
```

Omit the signal to see all contacts. The filter accepts an exact pin name, alias or role and ignores case. An unavailable function returns an empty dictionary. See the [board reference](docs/boards.md) for profile limits.

## Inspect environmental sensor frames

```python
from python_circuit import Circuit

c = Circuit.example("airStation")
frame = c.run_sketch([1020])[0]
print(frame["serial"])
assert len(frame["states"]["S1"]["received"]) == 27
assert Circuit.example("roomCompare").run_sketch([16])[0]["serial"] == ["A - B = 6"]
```

The sample time is expressed in milliseconds. The first SEN66 frame arrives after a one-second sampling period and a 20 ms read delay. The 27 bytes contain nine words with a CRC after each pair of bytes. For a quick decoded reading, use `Circuit.example("read_sen66", board="uno")`. The [sensor table](docs/boards.md#decoded-sensor-modules) lists channel order.

## Sample SPI inputs

```python
from python_circuit import Circuit

c = Circuit.example("read_mcp3202", board="uno")
frame = c.run_sketch([0])[0]
assert frame["serial"] == ["ch0 = 2048", "ch1 = 0"]
assert len(Circuit.compatible_boards("read_mcp3202")) == 483
print(Circuit.example("bridgeMeter").run_sketch([0])[0]["serial"])
```

The last line reports a signed difference of −2048. Open `spiMixer` to compare four channels on the OLED. Each example uses an editable SPI sketch. See [SPI converters](docs/boards.md#spi-converters) for the input and command conventions.

## Explore all 952 components

`Circuit.catalog()` returns a copy of the model definitions. Each entry includes
dimensions, a mapping of pin names to local coordinates, default properties and
special ranges. Every type has a matching builder method. The editor generates
the same calls when you move a part or change a value.

```python
from python_circuit import Circuit

print(Circuit.catalog()["tmp36"])
c = Circuit()
c.supply("V", volts=5)
c.tmp36("T", celsius=35)
c.connect("V.pos", "T.vcc")
c.connect("V.neg", "T.gnd")
print(c.simulate()["volts"]["T.out"])  # About 0.85 V
```

Use local Python for headless measurements. A fresh call to
`c.simulate_series(times_ms, outputs=None)` starts an independent run.
Supply up to 1000 increasing, non-negative sample times in milliseconds.
Every sample advances the solver once. Use small intervals to resolve the
shortest pulse. The optional board output voltages stay fixed throughout a run.
Use run_sketch for time-sampled sketches or open the editor for interactive simulation.

```python
from python_circuit import Circuit

c = Circuit()
c.generator("G", volts=5, hz=1, duty=50)
c.resistor("R", ohms=1000)
c.capacitor("C", uf=220)
c.scope("M", seconds=4, volts=6)
c.connect("G.pos", "R.a")
c.connect("R.b", "C.a")
c.connect("G.neg", "C.b")
c.connect("M.gnd", "G.neg")
c.connect("M.a", "G.pos")
c.connect("M.b", "C.a")
for frame in c.simulate_series(range(0, 2001, 10)):
    print(frame["timeMs"], frame["states"]["M"]["channels"])
```

The Windows source bundle includes the complete pin table in PARTS.md and
model assumptions in MODELS.md. The wheel includes the machine-readable pin
table and the editor. Browser Python accepts circuit construction statements.
Methods for querying the catalog and running measurements are for local Python.

## Common parts and pins

| Helper | Pins | Common properties |
| --- | --- | --- |
| uno | D0–D13, A0–A5, 5V, 3V3, GND, GND2, GND3 | |
| breadboard | a1–j30, tp1–tp30, tn1–tn30, bp1–bp30, bn1–bn30 | |
| battery, coin, aa, supply | pos, neg | volts |
| resistor, lamp | a, b | ohms |
| fuse | a, b | ohms, rating (A) |
| led, bar | a, k | color |
| rgb | r, k, g, b | |
| diode | a, k | |
| switch, button, toggle | a, b | closed |
| spdt | a, com, b | closed |
| ldr | a, b | lux |
| pot, trim | a, w, b | ohms, value (percent) |
| meter | pos, neg | |
| buzzer | pos, neg | hz, volume |
| speaker | pos, neg | ohms, volume |

On a breadboard, a–e share one contact strip per column and f–j share
another. Each power rail is continuous. Use explicit pin connections when
creating circuits without assigned positions.

## Python in the browser

Paste the voltage divider above without the `c.save(...)` line. The editor
reads a restricted subset of Python for building circuits. It understands
`from python_circuit import Circuit`, a single `Circuit()`, the part helpers,
`add`, `connect`, `show()`, and assignment to `c.sketch`. Variables, numeric
arithmetic, lists, indexes, simple f-strings and bounded loops are supported.
For example, start a new project and paste:

```python
from python_circuit import Circuit

c = Circuit()
c.uno("U")
c.breadboard("B")
colors = ["red", "yellow", "green"]
for i in range(3):
    c.resistor(f"R{i}", ohms=330)
    c.led(f"L{i}", color=colors[i])
    c.connect(f"U.D{11+i}", f"R{i}.a", color=["#ed384d", "#f1ac16", "#0aa978"][i])
    c.connect(f"R{i}.b", f"L{i}.a")
    c.connect(f"L{i}.k", "U.GND2")
c.auto_layout("B")
c.show()
```

Drive pins 11–13 in the separate Arduino tab to light these LEDs. The editor
accepts at most 200 parts and 500 wires. Each loop may iterate up to 500
times. Use local Python for trusted scripts that require more Python features,
file I/O or headless simulation. The browser does not run arbitrary Python.

## Breadboard placement

Call `c.auto_layout("B")` once after describing your logical connections.
It places all components, replaces existing coordinates, rotations and wire
routes, and plugs small parts into the 30-column breadboard. It needs one
board with no manual wiring. Legs on the same contact strip are connected
without an extra wire. Shared ground uses the lower negative rail.

The layout supports up to six groups. Each group can contain a single LED,
light bar or LDR paired with a resistor or diode. Each of these can also
occupy a group alone. Other devices stay outside the board. You can edit
the resulting physical circuit and its jumpers directly. For larger or
custom layouts, assign positions and connect the desired holes manually.

## Run board sketches from the installed library

```python
from python_circuit import Circuit

print(len(Circuit.examples()))
blink = Circuit.example("blink_esp32")
print([frame["outputs"]["GPIO4"] for frame in blink.run_sketch([0, 500, 1000])])
weather = Circuit.example("read_bme280")
print(weather.run_sketch([0])[0]["serial"])
```

The first list contains 3.3, 0 and 3.3. The second example prints temperature, humidity and pressure. Use a strictly increasing sequence of up to 1,000 non-negative timestamps in milliseconds. The program runs in a fresh bounded interpreter per call. Each sample returns outputs, serial lines, signals, voltages, currents, warnings and component states. The solver samples electrical state at the requested times. Choose short steps for transient behavior.

Use `Circuit.catalog()["esp32"]["controller"]` for virtual pin metadata. The [model reference](docs/boards.md) documents sensorRead and supported channels. The local library and browser parser accept the old `from circuitflow import Circuit` form. The Python distribution is named `python-circuit-studio`. Install the wheel in a fresh environment to avoid mixing versions.

## Inspect a simulated screen

```python
from python_circuit import Circuit

weather = Circuit.example("weatherOLED")
screen = weather.run_sketch([0])[0]["states"]["M1"]["screen"]
print([item["text"] for item in screen["ops"] if item["kind"] == "text"])
lcd = Circuit.example("climateLCD")
print(lcd.run_sketch([0])[0]["states"]["M1"]["screen"]["lines"])
```

A powered display has a screen snapshot after initialization for LCD or after the first flush for OLED. See [shared bus examples](docs/boards.md) for wiring and supported commands.

## Run the ultrasonic gate

```python
from python_circuit import Circuit

gate = Circuit.example("parkingGate")
sensor = next(part for part in gate.parts if part["id"] == "S1")
sensor["props"]["rangeMm"] = 50
frame = gate.run_sketch([0, 5])[1]
print(frame["states"]["S1"]["echoUs"])  # 290
print(frame["states"]["M1"]["value"])   # 90 degrees
```

This example uses the local Node.js-backed sketch simulator. Sample once after the trigger and echo have completed to obtain the new measurement.

## Send serial commands on the simulation clock

```python
from python_circuit import Circuit

lamp = Circuit.example("serialLamp")
frames = lamp.run_sketch([0, 100, 200], serial_input={100: "1", 200: "0"})
print([f["outputs"]["D5"] for f in frames])  # [0, 5, 0]

co2 = Circuit.example("read_mhz19b").run_sketch([0, 100])[1]
print(co2["states"]["S1"]["received"])
print(co2["serial"])  # ['carbon = 420']
```

Input keys are nonnegative timestamps in milliseconds. Each value is a string, with explicit line endings if needed. Up to 4096 UTF-8 bytes may be scheduled per run. An entry becomes available when the sketch reaches its timestamp. Each frame has complete output lines in `serial` and the current unfinished line in `partial`. The last received sensor packet is available in the powered sensor's state after a successful read.

## Sample the motor position

```python
from python_circuit import Circuit

axis = Circuit.example("stepperDrive")
for frame in axis.run_sketch([0, 550, 1750]):
    shaft = frame["states"]["M1"]
    print(frame["timeMs"], shaft["steps"], shaft["angle"])
```

At 550 ms the motor is at 50 full steps and 90°. At 1750 ms both values are zero. The driver's `pulses` field counts accepted edges in either direction. The three other examples are `microstepDrive`, `quietDrive` and `gearedStepper`. See [model limits](MODELS.md#stepper-motion).

## Load a ready-made circuit

Paste this into the editor's Python tab or run it with the installed package. Applying it in the editor opens both the circuit and its sketch.

```python
from python_circuit import Circuit
c = Circuit.example("read_mq2", board="xiao_esp32c6")
c.show()
```

The editor accepts one `Circuit.example(name, board=...)` or `Circuit()` per project. The name is a bundled example ID. You can append components, connect pins, or assign a new sketch. Omit the optional board to use the original template. Selecting a board is supported for all 268 sensor templates. Unsupported selections raise `ValueError`. Use `/?demo=read_mq2&board=xiao_esp32c6` to share a local editor link with its own saved state.

### Explore boards in installed Python

```python
from python_circuit import Circuit
print(Circuit.compatible_boards("read_max31855"))
for board in ("uno", "portenta_h7", "xiao_esp32c6"):
    circuit = Circuit.example("read_bme280", board=board)
    print(board, circuit.wires[-2:], circuit.run_sketch([0])[0]["serial"])
```

The local API returns an independent copy of an example on each call. `Circuit.compatible_boards(name)` lists board IDs for a sensor example. Other bundled projects return an empty list. See the [signal categories](docs/boards.md#sensor-example-coverage) for the full breakdown.

## Follow a light through two modules

```python
from python_circuit import Circuit

c = Circuit.example("pixelChain")
for frame in c.run_sketch([0, 1200]):
    for part in ("P1", "P2"):
        state = frame["states"][part]
        print(frame["timeMs"], part, [f"#{p:06X}" for p in state["pixels"] if p])
```

At 0 ms each module has one lit pixel. At 1200 ms both lights are on the ring. Each `pixels` list contains packed RGB integers, including zeros for dark positions. The `value` field counts lit pixels. Use `powered` and `receiving` to distinguish an all-black frame from missing power or missing data.

Try `pixelPulse`, `pixelMeter`, `pixelWave`, `pixelChase`, `pixelClock`, `pixelOrbit`, `pixelWheel` and `pixelGrid` for the other eight examples.

## Look up ESP32 profiles by chip and sensor

```python
from python_circuit import Circuit

catalog = Circuit.catalog()
for name in Circuit.compatible_boards("read_bme280"):
    profile = catalog[name]["controller"]
    if profile.get("chip") == "esp32s3":
        print(name, profile["variant"], profile["i2c"])

c = Circuit.example("read_bme280", board="m5stack_core2")
print(c.run_sketch([0])[0]["serial"])
```

Use the Python helper ID for the `board` argument. Profiles linked to the Espressif board index also expose the release's variant name, chip and searchable `boardNames`. The model covers selected logical signals. Consult [the board reference](docs/boards.md) for exclusions.
