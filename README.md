# Python Circuit Studio

Build circuits with Python, edit their wiring visually and run educational Arduino sketches in the browser.

[العربية](README.ar.md) · [Türkçe](README.tr.md) · [Python API](PYTHON.md) · [Pin reference](PARTS.md) · [Simulation models](MODELS.md)

[![PyPI version](https://img.shields.io/pypi/v/python-circuit-studio.svg)](https://pypi.org/project/python-circuit-studio/)

## Install and run

Requires **Python 3.10 or later**. Install [Python Circuit Studio from PyPI](https://pypi.org/project/python-circuit-studio/):

```sh
python -m pip install python-circuit-studio
```

Open the local circuit editor in your browser:

```sh
python-circuit
```

You can also start it with `python -m circuitflow`. Press **Ctrl+C** in the terminal to stop the local server.

## Your first circuit

Save this as `divider.py`. It creates a 12 V battery and two resistors connected as a voltage divider, then opens the circuit in the editor:

```python
from python_circuit import Circuit

circuit = Circuit()
circuit.battery("V1", volts=12)
circuit.resistor("R1", ohms=1000)
circuit.resistor("R2", ohms=2000)
circuit.connect("V1.pos", "R1.a")
circuit.connect("R1.b", "R2.a")
circuit.connect("R2.b", "V1.neg")
circuit.show()
```

Run it from the directory where you saved the file:

```sh
python divider.py
```

The installed package includes the browser editor. Optional headless simulation methods such as `circuit.simulate()` also require **Node.js on PATH**. See the [Python API guide](PYTHON.md) for more examples and the [simulation models](MODELS.md) for model limits.

## Select and edit several parts

Stop the simulation and choose the arrow. Hold **Shift** and click to add or remove individual parts, or hold **Shift** and drag a box around a group. On a touchscreen, choose **Multi-select**, tap the parts, then tap **Move group**.

Try selecting the six resistors and setting their resistance once. Each field affects only selected parts of that type. Drag any selected part to move the group. Press **R** to rotate, **Delete** to remove or **Ctrl + Z** to undo the whole edit. Open **Quick guide** next to the zoom controls for wiring and simulation tips.

## Try the air quality station

Open **Circuit library → Air quality station**, start the simulation and open **Sensor controls**. Select **PM2.5** in the chart, then press **Dust**. Within the next sample the OLED shows 95 µg/m³, the red LED lights and the graph steps up. Press **Clear** to return to 4 µg/m³. The switch point of 50 is an arbitrary example for learning conditional logic.

![ESP32 with a SEN66, an OLED and the live particle concentration graph](docs/air.png)

The [environmental sensor guide](docs/boards.md#environmental-sensors) covers 38 models with byte-level Wire commands. **Humidity indicator** compares the SHT41 sample with a knob on A0. **Two-room thermometer** reads two sensors with different addresses. **CO₂ monitor** takes its first sample after five seconds.

## Read four voltages over SPI

Open **Circuit library → Four-channel SPI mixer**. Start the simulation and choose **Sensor controls**. Drag P1 from 20% to 75%. The first OLED bar grows as CH0 goes from 205 to 768. Switch the graph to CH1 and check that P2 still reads 819. **Differential servo gauge** uses two knobs instead. Set both to 75% to center the arm at 90°.

![ESP32 and MCP3008 with interactive voltage readings and four OLED bars](docs/spi-lab.png)

The [SPI converter guide](docs/boards.md#spi-converters) covers the eleven ADC models, reference wiring, signed conversions and packet formats.

## Try the digital spirit level

Open **Circuit library → Digital spirit level**, press **Start simulation** and choose **Sensor controls**. The MPU-6886 starts at 30° roll. Press **Left** to reverse the slope. Press **Level**, then move **Pitch** to change the horizon height. The sketch reads six signed acceleration bytes from the ESP32 bus and draws the result on the OLED.

![Digital spirit level on the ESP32 with interactive pitch and roll](docs/imu-level.png)

**Tilt warning** lights the LED above 25°. **Tilt-controlled servo** maps pitch to an arm position. **Magnetic compass** lets you change the heading independently of pitch and roll. These examples use a simplified [motion sensor model](docs/boards.md#motion-and-orientation).

Paste a board identifier such as `arduino:sam:arduino_due_x`, `esp32:esp32:m5stack_core2` or `esp8266:esp8266:nodemcuv2` into **Find a board**. The same identifiers work in Python and in the `board` parameter of a sensor link.

## Drive two servos with one ESP32

Open **Mirrored servos** in **Circuit library**, start the simulation and select X1. Watch channels 0 and 15 exchange pulse widths as the arms turn. Both pass through 90° together. Change `stepUs` in **Code** to adjust the sweep speed.

![Mirrored servos with the channel inspector](docs/servo-bank.png)

In **Servo angle feedback**, open **Sensor controls** and switch **Shaft** from M1 to **Manual**. Choose 270° and check the serial monitor. Switch back to M1 to follow the motor again. **LED fade with Wire** uses direct register writes. See [sensor addresses and model limits](docs/boards.md#servos-and-shaft-angles).

## Explore an 8×8 depth map

In **Circuit library**, open **8×8 depth map** and press **Start simulation → Sensor controls**. Choose zone 63 in the lower right corner. Set it to 100 mm. Its square fills on the OLED, the count rises from 16 to 17 and the minimum distance changes from 450 to 100 mm. Switch zones to compare their recent readings.

![VL53L5CX with individually adjustable zones and an OLED preview](docs/depth-map.png)

**Two rooms, one address** reads two BME280 modules through a TCA9548A. Select X1 during simulation to see the active port. **Four-way range finder** compares four distances. **Two platform displays** drives two LCDs at the same address. See [switch commands and zone numbering](docs/boards.md#channel-selection).

## Watch a live measurement

Open **Circuit library → I²C sensors**, choose **Arduino Uno R3** and search for **INA219**. Start the simulation, open **Sensor controls** and move RV1 from 50% to 25%. The simulated load current rises from 11 mA to 16.5 mA. Switch the plot to power and compare it with the serial monitor. The supply reading at the bottom is the module's own consumption.

![A rising and falling current trace on an Arduino Uno circuit](docs/current-trace.png)

The graph shows the last ten seconds for any of the 212 decoded devices. Try **ADS1115** to compare the voltage at P1 with the signed digital code, or **INA228** to watch energy accumulate. See the [measurement model](docs/boards.md#electrical-measurements).

## Locate a pin

Open the BME280 example with **Arduino Nano XL Link**. Select the board, press **I²C** and choose **D26**. The gold ring marks SDA. Try D27 for the clock line. You can also search by alias or function, such as SPI or PWM. The [board index](docs/board-index.md) lists Arduino search names.

![Nano XL Link with the data pin highlighted](docs/pin-guide.png)

## Find a controller

Choose **Circuit library → I²C sensors**. Type `M5Stack Core2` in **Find a board** and `BME280` in the experiment search. The data and clock labels change to GPIO32 and GPIO33. Select **Try prompts** for the matching instructions or open the circuit and start **Serial monitor**. Search for `ESP32-S3` to narrow the board menu by chip.

![BME280 running on a simulated M5Core2](docs/core2.png)

The [board reference](docs/boards.md#reproducing-the-esp32-index) explains which signals are modeled and where the pin assignments come from.

## Animate addressable LEDs

Open **ESP32 color wheel** in **Circuit library** and press **Start simulation**. A spectrum moves around 24 pixels. In **Code**, change `delay(150)` to `delay(600)` and restart to slow it down. Open **NeoPixel chain** to see one Uno pin send two dots through a strip and a ring. Stop and disconnect the blue wire from OUT to IN. On restart only the strip receives data.

![ESP32 driving a 24 pixel ring](docs/pixels.png)

Search for `NeoPixel` or `WS2812B` in **Try prompts**. The nine experiments include a single pixel, three strips, three rings, a matrix and a linked pair. Read the [model limits](MODELS.md#addressable-rgb-pixels) before adapting a schematic for hardware.

## Compare a sensor with its threshold

In **Circuit library**, select **AO + DO modules**, pick **XIAO ESP32-C6** and open **MQ-2**. Start the simulation and open **Sensor controls** and **Serial monitor**. Raise the sensor response to 85% and keep the threshold at 55%. AO rises to about 2.8 V and DO switches to LOW. Increase the threshold to 90% to see DO return to HIGH at the same input.

![MQ-2 response and comparator on a XIAO ESP32-C6](docs/threshold.png)

You can also paste this into the Python tab and apply it.

```python
from python_circuit import Circuit
c = Circuit.example("read_mq2", board="xiao_esp32c6")
c.show()
```

All 268 interactive sensor experiments have a board selector under the corresponding signal or bus category. The 135,655 supported combinations reuse those templates. Each template counts once. These are educational readings. MQ response is a simulated percentage with no calibration for gas concentration.

## Choose the board for an I²C sensor

Open **Circuit library**, choose **I²C sensors** and select a board. Search for **BME280**. Switch between **XIAO ESP32-C6** and **Arduino Uno R3** to see the SDA and SCL pins change. Open the circuit to load the wiring and sketch, or use **Try prompts** to copy the matching instructions. Select a controller on the canvas to inspect bus pins and available aliases.

![Choosing an I²C board in Try prompts](docs/board-picker.png)

The selector supports 185 I²C templates across 517 of 536 logical board profiles. The 95,645 combinations reuse those templates. The example files count each template once. See the [board table](docs/boards.md#controller-profiles) for available pins and limitations.

## Try a moving axis

Open **A4988 quarter turn** and start the simulation. The dial shows 90° after 50 pulses and returns to zero. Reverse the leads of one winding to reverse the motion. Open **DRV8825 microstepping** to see the effect of the mode inputs. Two more examples cover the TMC2209 and a geared 28BYJ-48 with a ULN2003.

![Arduino Uno driving a stepper motor through an A4988](docs/axis.png)

For an I²C experiment, open **AS7262**, change the violet level and watch the six channels in the serial monitor. Try **PMSA003I** for three particulate readings. The controls provide simulated readings.

## Try it

Download the [release](https://github.com/EnesAhmet10000/python-circuit-studio/releases). On Windows, open the portable executable and leave its small launcher running. The editor opens on your computer. English is the default. Choose Arabic or Turkish from the language control. Arabic uses bundled Amiri fonts.

1. Open **Circuit library**. Search for `BME280` and open the ESP32 example.
2. Select **Start simulation** and **Serial monitor**. Choose **Sensor controls** and change the temperature. The next reading reflects your change.
3. Stop the simulation and drag a wire segment. Select **Route this wire** to recompute just that path. The other routes stay in place.
4. Select **Try prompts** in the library. Copy a request together with the API guide into your preferred assistant, or open the included example directly. The editor does not send your circuit to an AI service.

### Send a command

Open **Serial LED control** or use `/?demo=serialLamp`. Press **Start simulation**. Type `1` and press Enter to turn the LED on. Send `0` to turn it off. **Serial servo control** accepts angles from 0 to 180. **Serial message board** displays one line of text.

![Serial monitor controlling an LED](docs/serial.png)

To inspect a sensor packet, open **Mega 2560 · MH-Z19B** and start the simulation. Open **Sensor controls** and **Serial monitor**, choose **High**, then compare the hexadecimal response with the CO₂ value. See [UART and SPI examples](docs/boards.md#serial-monitor-and-peripherals).

### Other experiments

Try **Ultrasonic parking gate**. Select **Sensor controls** and change the distance from 450 to 50 mm. The gate opens, and the echo trace shrinks to 290 µs. Select 1500 mm to close it again. [See the five pulse and motion experiments](docs/boards.md#pulse-timing-and-motion).

![Ultrasonic gate and echo measurement](docs/gate.png)

Try **OLED weather station** to see the sensor and a display share the same two ESP32 data lines. Change the temperature in **Sensor controls**. The OLED updates every half second. See the [I²C examples and supported calls](docs/boards.md#shared-i²c-and-display-examples).

![Live ESP32 weather station in Python Circuit](docs/weather.png)

The library contains **865 editable examples** with prompts in three languages. The 61 projects include two hands-on wiring exercises. Another 536 examples blink an external LED using different board profiles, 193 read decoded sensor channels, 19 decode UART or SPI data and 56 measure electrical signals. Use `/#library`, `/#prompts`, `/?demo=read_bme280` or `/?demo=blink_mega` on the local editor.

## Install the Python library

Download the wheel from the release. Use Python 3.10 or newer in a clean virtual environment. The packaged editor works offline. Headless solving and sketch sampling also require Node.js on PATH.

```sh
python -m pip install --no-index python_circuit_studio-0.21.1-py3-none-any.whl
python -m python_circuit
```

```python
from python_circuit import Circuit

c = Circuit.example("read_bme280")
print(c.run_sketch([0, 500])[0]["serial"])
c.show()
```

The original `from circuitflow import Circuit` import remains supported. Use `Circuit.examples()` to list projects and `Circuit.catalog()` for component specifications. In the browser, use the declarative Python subset to create parts and connections. Put the sketch in the separate Arduino C++ tab. The desktop library also exposes headless functions that are unavailable in the browser parser.

## Build from source

Use Node.js 24 with npm and Python 3.10 or newer. Run the build before launching the app or packaging a wheel. It bundles the interpreter, fonts, JavaScript and license notices from the locked dependencies.

```sh
npm ci
npm run build
python -B -m python_circuit --no-browser --port 48173
```

Open [the local editor](http://127.0.0.1:48173/). Browser storage is tied to the exact origin. Export a JSON project before changing ports or machines. Keep any custom Python source separately.

```sh
npm test
npm run test:python
npx playwright install chromium
npm run test:browser
python build-web.py
python -m pip wheel --no-deps --wheel-dir dist .
```

For the Windows executable, install PyInstaller and run `./build-desktop.ps1` in PowerShell. The build performs a local self-test. The web ZIP is a static bundle. Serve its extracted directory over HTTP with WebAssembly MIME support. Clipboard access requires localhost or HTTPS.

## What the models cover

The catalog includes 952 components and 268 types with interactive environment controls. A project supports one programmable board, up to 200 parts and 500 wires. Board profiles expose a logical subset of pins, voltages, ADC readings and averaged PWM. They share a bounded sketch interpreter. Pin positions are schematic. Timing, radios, CPU instructions, camera hardware, full peripheral protocols, complete vendor libraries and the complete C++ language are outside this model.

The 193 decoded sensor modules require power, common ground and their data connections. Their `sensorRead` function is an editor extension. It does not exist in Arduino firmware. Use the manufacturer's documentation and drivers when moving to real hardware. See [board and sensor notes](docs/boards.md) before adapting examples.
