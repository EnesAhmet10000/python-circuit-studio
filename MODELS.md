# Electrical models

The editor and the local Node solver use the same educational models. Values below define the simulation. For engineering work, check the exact component datasheets, ratings, tolerances and operating limits separately.

## Reading a result

- `volts["part.pin"]` is the node potential in V. A voltage across a device is the difference between its two pin potentials. Ground symbols join one shared net. Otherwise each isolated island uses a local reference.
- `currents[id]` is in A. Sources report current delivered, loads generally report current into the first terminal, transistors report collector or drain current, modules report supply current, and relays report coil current.
- `states[id]` adds a numeric `value` and an `active` flag for the extended catalog. The tables below explain their meaning. For legacy lamps and LEDs, read `brightness[id]` from 0 to 1.
- An ordinary DC solve treats a capacitor as open (10 GΩ) and an inductor as its winding resistance. Time-stepped solves retain capacitor voltage, inductor current, fuse trips and sequential logic between steps in the same run. Restarting clears this history.
- The JavaScript call `CFEngine.solve(project, outputs, {timeMs, memory})` takes elapsed milliseconds and a shared mutable object initially set to `{}`. A fresh memory starts at zero time. Voltage and current storage use backward Euler, with a minimum timestep of 1 µs. For accurate curves use a timestep well below the shortest time constant or signal pulse. The display samples only the times actually simulated.
- Drivers, transistors and contacts settle iteratively. A feedback warning means that the output is uncertain. Off contacts and disabled drivers may retain a tiny leakage path to keep the numerical solution stable. Warnings cover selected conditions only.

## Passive components and switches

| Part | Simulation |
|---|---|
| capacitor, electrolytic | Capacitance in µF. State is terminal voltage. The polarized model warns below −0.5 V. |
| inductor | Inductance in mH and series winding resistance in Ω. State is current in A. |
| ntc, ptc | Resistance at 25 °C in Ω with a 3950 K beta law or a linear +0.385%/°C slope. |
| fsr, flex | A force sensor uses 20 kΩ divided by force in N with a 10 MΩ ceiling. Flex ranges from 10 to 40 kΩ over 0–180°. |
| rheostat | Resistance set to the selected percentage of full scale with a numerical floor of 0.1 mΩ. These five variable-resistance models report Ω. |
| reed, tilt, limit, ncbutton | Closed contacts conduct through 10 mΩ. The normally closed button opens when pressed. |
| dpdt, dip4 | The two poles select A or B together. The four DIP contacts switch independently. State is the throw index or a bit mask, with switch 1 in the least significant bit. |
| fuse | Opens above its rating in A. The tripped state latches until restart. There is no thermal delay. |
| relay | Isolated coil and SPDT contacts. Coil resistance is rated voltage squared divided by 0.36 W. Pickup occurs above 70% of nominal voltage in either polarity. |

## Sources and semiconductors

| Part | Simulation |
|---|---|
| lipo, cell | DC sources with fixed series resistances of 80 and 150 mΩ. No state of charge or chemistry. |
| solar | Light-dependent open-circuit voltage up to 6 V and source resistance down to 20 Ω at 100 klux. |
| generator | Square wave from zero to the chosen voltage through 50 Ω. Starts at the high phase when duty is positive. |
| thermocouple | 41 µV per °C relative to a 25 °C reference junction with 5 Ω source resistance. |
| schottky, zener, photodiode | Piecewise-linear forward drop of 0.28 V for Schottky or 0.65 V otherwise. The Zener also conducts in reverse above its setting. The photodiode contributes 0.1 µA/lux up to 500 µA with a 1 MΩ shunt. |
| bridge | Four 0.65 V junctions rectify either input polarity. |
| npn, pnp | A 0.67 V base junction controls collector current limited by the gain, a 0.12 V saturation threshold and a 10 A numerical ceiling. |
| nmos, pmos | Threshold-controlled 80 mΩ channel, intrinsic body diode and a 10 MΩ gate-to-source leakage path. |
| regulator | Fixed output voltage, 1 V dropout, 0.12 Ω output resistance and a warning above 1 A. |

## Actuators, displays and instruments

| Part | Simulation |
|---|---|
| motor, fan, pump | Resistive loads scaled to 0.12, 0.10 and 0.25 A at rated voltage. Steady speed in RPM scales linearly above 10% voltage up to 9000, 3800 and 3000 RPM respectively. Only the motor reverses. Inertia and stall torque are omitted. |
| servo | Mean signal voltage of 0–5 V maps to 0–180°. Use average PWM such as Arduino `analogWrite`. The supply must reach 3 V. Pulse widths are not decoded. |
| speaker | Resistive load. State reports dissipated watts. The cone and audio respond to changes in voltage. |
| buzzer | A 150 Ω active buzzer uses its configured pitch above 1 V under DC drive and follows an external tone. |
| ammeter, wattmeter | Use pos and neg in series with the load. Shunt resistance is 10 mΩ. The wattmeter also measures vp minus vn across a 10 MΩ input. The displayed values are signed A or W. |
| sevensegment | Common cathode k, one LED junction for each pin in a, b, c, d, e, f, g, dp order. Use one resistor per lit segment. State contains the lit mask and eight normalized brightness values in `segments`. |
| joystick | Two 10 kΩ potentiometers and an active-low switch to ground. Use a pull-up on sw. State x and y are in V. |
| keypad | One of 16 row-to-column contacts. A key index from 0 to 15 selects row then column in row-major order. −1 releases every contact. |
| rotary_encoder | Each position advances the contacts through open, A, A+B, B in quadrature. The pushbutton shorts sw to com independently. Connect com to ground and use pull-ups on a, b and sw. |
| matrix8 | 64 individual junctions. Rows are anodes and columns are cathodes. State reports the number lit and all 64 brightness values in row-major order. |
| bargraph10 | Ten separate anode and cathode pairs. Five green, three yellow and two red LEDs in that order. |
| dual_led, rgb_anode | Two opposing LEDs in red and green order, or three RGB junctions fed from a common anode. |
| seven_anode, dual_digit | Drive com high for the common-anode digit. The dual common-cathode package shares segment pins and reports k1 then k2 in a through g and dp order. |
| scope | Two 1 MΩ inputs. State channels contains A and B voltages relative to the ground pin at the time of each solve. The browser plots sampled values. |
| logic_probe | A 1 MΩ input relative to gnd. State level is low at or below 30% of the reference, high at or above 70%, and mid between these thresholds. |

## Sensor and logic outputs

Powered modules require at least 2 V between vcc and gnd. The analog sensor outputs model conditioned signals through 100 Ω, bounded between ground and the supply V. The sensor state reports actual output voltage when powered. The input properties are independent environmental settings.

| Type | Open-circuit output |
|---|---|
| tmp36, lm35 | 0.5 V + 10 mV/°C, or 10 mV/°C |
| humidity, soil, rain, sound, water, rotary | V × respective percentage / 100 |
| gas, alcohol | V × ppm / 1000 |
| ir_distance | V × 5 / distance in cm, starting at 5 cm |
| uv | V × UV index / 12 |
| hall | V × (0.5 + field in mT / 200) |
| pressure | V × (hPa − 300) / 800 |
| light | V × lux / 1000 |
| pir, touch, obstacle, flame, vibration, line | Active high through 25 Ω when the corresponding event is true, otherwise low |

Logic inputs have 1 MΩ pull-downs. Digital gates use a half-supply threshold. The Schmitt trigger uses 35% and 65%. Enabled logic outputs drive through 25 Ω. High impedance represents an inactive tri-state buffer or loss of power. Sequential parts commit state once per simulation step and sample rising clock edges. The ADC and DAC levels are referenced to the supply. Gate delays and bus protocols are outside these models.

## Audio

The local editor uses Web Audio. The Uno interpreter recognizes [tone](https://docs.arduino.cc/language-reference/en/functions/advanced-io/tone/) with an optional duration in milliseconds, [noTone](https://docs.arduino.cc/language-reference/en/functions/advanced-io/noTone/), and [analogWrite](https://docs.arduino.cc/language-reference/en/functions/analog-io/analogWrite/). A single tone can be retuned. Requests on another pin are ignored while a tone is active. The model omits hardware timer conflicts. Pin voltage readings show the mean during a tone. At audio frequencies, high and low probe solves determine the actual swing across each load. Probe solves use separate state, leaving the circuit clock and fuse history unchanged.

The speaker synthesizes the fundamental and responds to a DC edge with a short click. The buzzer uses a square wave. Level is normalized for listening. Neither loudness nor timbre predicts physical sound pressure. Voices above 20 kHz are silent. Browser control steps target 10 ms with sound loads, subject to browser scheduling. Very short notes may be missed. The PCM exporter uses 5 ms control steps and a 44.1 kHz sample rate. The meter-only simulate methods continue to use explicit board pin voltages. Live audio and render_audio execute the actual sketch.

## Lab additions in 0.4.0

| Parts | Behaviour |
|---|---|
| sine, triangle, sawtooth | 50 Ω source with peak amplitude volts and DC offset, capped at ±1000 V. At t = 0 the sine crosses zero upward and the other two start at negative peak. A speaker can play these waveforms from 20 Hz to 20 kHz. The oscilloscope samples at the UI update rate, so use low frequencies or sample with simulate_series to avoid aliasing. |
| slider | Three-terminal resistive divider. With a high and b low, w spans 0 to 100% of the voltage. |
| solenoid, haptic, heater | Steady-state load models. Solenoid pulls at 70% of rated voltage and draws 250 mA at rating. Vibration motor uses 65 mA at rating and reports signed rpm. Heater reports electrical watts with no thermal history. |
| traffic_led | Common ground. Each input includes 220 Ω plus the LED model. The state mask uses bits 0, 1, 2 for red, yellow and green. |
| h_bridge | VCC powers the motor and circuitry. EN, A and B switch at 2 V. With EN high each output follows its input through 0.25 Ω. Equal inputs brake electrically. EN low releases both outputs. No inertia, flyback spikes or internal PWM decoding. |
| ph_sensor, co2, conductivity, wind | Conditioned analog voltage equals supply times the fraction of full scale. Full scales are pH 14, 5000 ppm, 20 mS/cm and 50 m/s respectively. |
| turbidity | Output decreases linearly from supply to zero over 0 to 1000 NTU. |
| light_gate, proximity | Active high on blocked beam or detected object. |
| window_comp | Inclusive analog comparison, lo ≤ vin ≤ hi. |
| half_sub, full_sub, mul2 | Single-bit difference and borrow with optional borrow input, or unsigned 2 × 2 bit multiplication. |
| bin_gray, gray_bin, parity8 | Reflected binary Gray code conversion on four bits. Odd and even parity outputs count ones on d0 through d7. |
| register4, updown | Active-high reset clears asynchronously. Enabled rising edges capture the 4-bit input or count modulo 16 with down selecting decrement. |

Pin reads in a sketch probe the current network after pin changes without advancing stored state. There are at most 64 distinct consecutive read configurations per interpreter step. The Uno uses averaged PWM on D3, D5, D6, D9, D10 and D11. Other pins switch at 128.

## Board profiles and decoded inputs

See [the board and sensor reference](docs/boards.md) for the supported virtual connections and channels.
