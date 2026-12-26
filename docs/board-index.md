# Arduino board identifiers

The editor accepts these identifiers in board search. Each row points to an independent logical model or to the shared model for that hardware. Bootloader, CPU and debug selections do not create more virtual boards. See [board limitations](boards.md).

The Zephyr list includes Arduino-branded hardware. Third-party evaluation boards and the native host simulator are outside this table. The other seven tables include all board IDs in the listed revisions.

## [ArduinoCore-sam](https://github.com/arduino/ArduinoCore-sam/blob/790ff2c852bf159787a9966bddee4d9f55352d15/boards.txt)

| ID | Board | Python model |
|---|---|---|
| `arduino_due_x_dbg` | Arduino Due (Programming Port) | `due` |
| `arduino_due_x` | Arduino Due (Native USB Port) | `due` |

## [ArduinoCore-arc32](https://github.com/arduino/ArduinoCore-arc32/blob/9f2e5e1404649026c057a4128308cb20c413b021/boards.txt)

| ID | Board | Python model |
|---|---|---|
| `arduino_101` | Arduino/Genuino 101 | `arduino101` |

## [ArduinoCore-avr](https://github.com/arduino/ArduinoCore-avr/blob/11b9130371e8447920edb65a75706a6c951e51fc/boards.txt)

| ID | Board | Python model |
|---|---|---|
| `yun` | Arduino Yún | `yun` |
| `uno` | Arduino UNO | `uno` |
| `unomini` | Arduino UNO Mini | `uno_mini` |
| `diecimila` | Arduino Duemilanove or Diecimila | `diecimila` |
| `nano` | Arduino Nano | `nano` |
| `mega` | Arduino Mega or Mega 2560 | `mega` |
| `megaADK` | Arduino Mega ADK | `mega_adk` |
| `leonardo` | Arduino Leonardo | `leonardo` |
| `leonardoeth` | Arduino Leonardo ETH | `leonardo_eth` |
| `micro` | Arduino Micro | `micro` |
| `esplora` | Arduino Esplora | `esplora` |
| `mini` | Arduino Mini | `mini_05` |
| `ethernet` | Arduino Ethernet | `ethernet` |
| `fio` | Arduino Fio | `fio` |
| `bt` | Arduino BT | `arduino_bt` |
| `LilyPadUSB` | LilyPad Arduino USB | `lilypad_usb` |
| `lilypad` | LilyPad Arduino | `lilypad_main` |
| `pro` | Arduino Pro or Pro Mini | `pro_5v` |
| `atmegang` | Arduino NG or older | `ng` |
| `robotControl` | Arduino Robot Control | `robot_control` |
| `robotMotor` | Arduino Robot Motor | `robot_motor` |
| `gemma` | Arduino Gemma | `gemma` |
| `circuitplay32u4cat` | Adafruit Circuit Playground | `circuitplay32u4` |
| `yunmini` | Arduino Yún Mini | `yun_mini` |
| `chiwawa` | Arduino Industrial 101 | `industrial_101` |
| `one` | Linino One | `linino_one` |
| `unowifi` | Arduino UNO WiFi | `uno_wifi` |

## [ArduinoCore-mbed](https://github.com/arduino/ArduinoCore-mbed/blob/a7b3f94b985cf08ac0f3bd2932cec2e220f7dcf6/boards.txt)

| ID | Board | Python model |
|---|---|---|
| `edge_control` | Arduino Edge Control | `edge_control` |
| `envie_m7` | Arduino Portenta H7 | `portenta_h7` |
| `envie_m7_thread_debug` | Arduino Portenta H7 (ThreadDebug) | `portenta_h7` |
| `portenta_x8` | Arduino Portenta X8 | `portenta_x8` |
| `nano33ble` | Arduino Nano 33 BLE | `nano_33_ble` |
| `nanorp2040connect` | Arduino Nano RP2040 Connect | `nano_rp2040` |
| `pico` | Raspberry Pi Pico | `pico` |
| `nicla_sense` | Arduino Nicla Sense ME | `nicla_sense_me` |
| `nicla_voice` | Arduino Nicla Voice | `nicla_voice` |
| `nicla_vision` | Arduino Nicla Vision | `nicla_vision` |
| `opta` | Opta | `opta` |
| `giga` | Arduino Giga R1 | `giga_r1` |
| `stella` | Arduino Stella | `stella` |

## [ArduinoCore-megaavr](https://github.com/arduino/ArduinoCore-megaavr/blob/e8edb4ef2e8ab5c98544c3884a653f0b9c1318dc/boards.txt)

| ID | Board | Python model |
|---|---|---|
| `uno2018` | Arduino UNO WiFi Rev2 | `uno_wifi_rev2` |
| `nona4809` | Arduino Nano Every | `nano_every` |

## [ArduinoCore-renesas](https://github.com/arduino/ArduinoCore-renesas/blob/2eb1683185e823d38e43f11c124cab74755863d1/boards.txt)

| ID | Board | Python model |
|---|---|---|
| `portenta_c33` | Arduino Portenta C33 | `portenta_c33` |
| `minima` | Arduino UNO R4 Minima | `uno_r4_minima` |
| `unor4wifi` | Arduino UNO R4 WiFi | `uno_r4_wifi` |
| `nanor4` | Arduino Nano R4 | `nano_r4` |
| `opta_digital` | Arduino OPTA DIGITAL | `opta_digital` |
| `opta_analog` | Arduino OPTA ANALOG | `opta_analog` |
| `muxto` | Science Kit R3 Audio Module | `muxto` |

## [ArduinoCore-samd](https://github.com/arduino/ArduinoCore-samd/blob/6cecaad43b1ecab694b9f53048e7fa0f7a8ce84e/boards.txt)

| ID | Board | Python model |
|---|---|---|
| `arduino_zero_edbg` | Arduino Zero (Programming Port) | `zero` |
| `arduino_zero_native` | Arduino Zero (Native USB Port) | `zero` |
| `mkr1000` | Arduino MKR 1000 WiFi | `mkr_1000` |
| `mkrzero` | Arduino MKR Zero | `mkr_zero` |
| `mkrwifi1010` | Arduino MKR WiFi 1010 | `mkr_wifi_1010` |
| `nano_33_iot` | Arduino NANO 33 IoT | `nano_33_iot` |
| `mkrfox1200` | Arduino MKR FOX 1200 | `mkr_fox_1200` |
| `mkrwan1300` | Arduino MKR WAN 1300 | `mkr_wan_1300` |
| `mkrwan1310` | Arduino MKR WAN 1310 | `mkr_wan_1310` |
| `mkrgsm1400` | Arduino MKR GSM 1400 | `mkr_gsm_1400` |
| `mkrnb1500` | Arduino MKR NB 1500 | `mkr_nb_1500` |
| `mkrvidor4000` | Arduino MKR Vidor 4000 | `mkr_vidor_4000` |
| `adafruit_circuitplayground_m0` | Adafruit Circuit Playground Express | `circuitplay_m0` |
| `mzero_pro_bl_dbg` | Arduino M0 Pro (Programming Port) | `m0_pro` |
| `mzero_pro_bl` | Arduino M0 Pro (Native USB Port) | `m0_pro` |
| `mzero_bl` | Arduino M0 | `m0` |
| `tian` | Arduino Tian | `tian` |
| `tian_cons` | Arduino Tian (MIPS Console port) | `tian` |

## [ArduinoCore-zephyr](https://github.com/arduino/ArduinoCore-zephyr/blob/0e58ce8cfebb2b9ed16a3918479d54f36284732f/boards.txt)

| ID | Board | Python model |
|---|---|---|
| `giga` | Arduino Giga R1 | `giga_r1` |
| `nano33ble` | Arduino Nano 33 BLE | `nano_33_ble` |
| `portentah7` | Arduino Portenta H7 | `portenta_h7` |
| `nicla_vision` | Arduino Nicla Vision | `nicla_vision` |
| `nicla_sense` | Arduino Nicla Sense ME | `nicla_sense_me` |
| `portentac33` | Arduino Portenta C33 | `portenta_c33` |
| `opta` | Arduino Opta | `opta` |
| `nano_matter` | Arduino Nano Matter | `nano_matter` |
| `unoq` | Arduino UNO Q | `uno_q` |
| `nano_connect` | Arduino Nano RP2040 Connect | `nano_rp2040` |
| `ventunoq` | Arduino Ventuno Q | `ventuno_q` |
| `nanoxllink` | Arduino Nano XL Link | `nano_xl_link` |
