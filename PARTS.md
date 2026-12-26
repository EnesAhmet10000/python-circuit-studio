# Python Circuit 0.13.0 · Python pin reference

Use the exact names shown with a unique ID, for example `c.tmp36("T1", celsius=30)`. All parts also accept x, y and rotation. Pin names are case sensitive. Default coordinates and parameter ranges are available through `Circuit.catalog()`.

| Helper | Pins | Defaults |
|---|---|---|
| `c.uno()` | SCL, SDA, AREF, GND, D13, D12, D11, D10, D9, D8, D7, D6, D5, D4, D3, D2, D1, D0, IOREF, RESET, 3V3, 5V, GND2, GND3, VIN, A0, A1, A2, A3, A4, A5 |  |
| `c.breadboard()` | a1…j30, tp1…tp30, tn1…tn30, bp1…bp30, bn1…bn30 |  |
| `c.led()` | a, k | color="red" |
| `c.resistor()` | a, b | ohms=220 |
| `c.diode()` | a, k |  |
| `c.battery()` | pos, neg | volts=9 |
| `c.switch()` | a, b | closed=False |
| `c.button()` | a, b | closed=False |
| `c.ldr()` | a, b | lux=200 |
| `c.pot()` | a, w, b | ohms=10000, value=50 |
| `c.lamp()` | a, b | ohms=100 |
| `c.meter()` | pos, neg |  |
| `c.buzzer()` | pos, neg | hz=1047, volume=55 |
| `c.uno_q()` | D0, D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, A0, A1, A2, A3, A4, A5, 3V3, GND, GND2, RESET |  |
| `c.uno_r3_smd()` | D0, D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, A0, A1, A2, A3, A4, A5, 5V, 3V3, GND, GND2, RESET |  |
| `c.uno_mini()` | D0, D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, A0, A1, A2, A3, A4, A5, 5V, 3V3, GND, GND2, RESET |  |
| `c.uno_wifi()` | D0, D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, A0, A1, A2, A3, A4, A5, 5V, 3V3, GND, GND2, RESET |  |
| `c.nano_r4()` | D0, D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, A0, A1, A2, A3, A4, A5, A6, A7, 5V, 3V3, GND, GND2, RESET |  |
| `c.nano_matter()` | D0, D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, A0, A1, A2, A3, A4, A5, A6, A7, 3V3, GND, GND2, RESET |  |
| `c.arduino101()` | D0, D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, A0, A1, A2, A3, A4, A5, 3V3, GND, GND2, RESET |  |
| `c.ethernet()` | D0, D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, A0, A1, A2, A3, A4, A5, 5V, 3V3, GND, GND2, RESET |  |
| `c.diecimila()` | D0, D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, A0, A1, A2, A3, A4, A5, 5V, 3V3, GND, GND2, RESET |  |
| `c.duemilanove()` | D0, D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, A0, A1, A2, A3, A4, A5, 5V, 3V3, GND, GND2, RESET |  |
| `c.mega_adk()` | D0, D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, D14, D15, D16, D17, D18, D19, D20, D21, D22, D23, D24, D25, D26, D27, D28, D29, D30, D31, D32, D33, D34, D35, D36, D37, D38, D39, D40, D41, D42, D43, D44, D45, D46, D47, D48, D49, D50, D51, D52, D53, A0, A1, A2, A3, A4, A5, A6, A7, A8, A9, A10, A11, A12, A13, A14, A15, 5V, 3V3, GND, GND2, RESET |  |
| `c.yun_rev2()` | D0, D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, A0, A1, A2, A3, A4, A5, 5V, 3V3, GND, GND2, RESET |  |
| `c.leonardo_eth()` | D0, D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, A0, A1, A2, A3, A4, A5, 5V, 3V3, GND, GND2, RESET |  |
| `c.m0()` | D0, D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, A0, A1, A2, A3, A4, A5, 3V3, GND, GND2, RESET |  |
| `c.m0_pro()` | D0, D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, A0, A1, A2, A3, A4, A5, 3V3, GND, GND2, RESET |  |
| `c.fio()` | D0, D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, A0, A1, A2, A3, A4, A5, A6, A7, 3V3, GND, GND2, RESET |  |
| `c.pro_5v()` | D0, D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, A0, A1, A2, A3, A4, A5, 5V, 3V3, GND, GND2, RESET |  |
| `c.pro_3v3()` | D0, D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, A0, A1, A2, A3, A4, A5, 3V3, GND, GND2, RESET |  |
| `c.mini_05()` | D0, D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, A0, A1, A2, A3, A4, A5, A6, A7, 5V, 3V3, GND, GND2, RESET |  |
| `c.arduino_bt()` | D0, D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, A0, A1, A2, A3, A4, A5, 5V, 3V3, GND, GND2, RESET |  |
| `c.lilypad_main()` | D0, D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, A0, A1, A2, A3, A4, A5, 3V3, GND, GND2, RESET |  |
| `c.uno_r4_minima()` | D0, D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, A0, A1, A2, A3, A4, A5, 5V, 3V3, GND, GND2, RESET |  |
| `c.uno_r4_wifi()` | D0, D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, A0, A1, A2, A3, A4, A5, 5V, 3V3, GND, GND2, RESET |  |
| `c.uno_wifi_rev2()` | D0, D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, A0, A1, A2, A3, A4, A5, 5V, 3V3, GND, GND2, RESET |  |
| `c.nano()` | D0, D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, A0, A1, A2, A3, A4, A5, A6, A7, 5V, 3V3, GND, GND2, RESET |  |
| `c.nano_every()` | D0, D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, A0, A1, A2, A3, A4, A5, A6, A7, 5V, 3V3, GND, GND2, RESET |  |
| `c.nano_33_iot()` | D0, D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, A0, A1, A2, A3, A4, A5, A6, A7, 3V3, GND, GND2, RESET |  |
| `c.nano_33_ble()` | D0, D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, A0, A1, A2, A3, A4, A5, A6, A7, 3V3, GND, GND2, RESET |  |
| `c.nano_33_ble_sense()` | D0, D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, A0, A1, A2, A3, A4, A5, A6, A7, 3V3, GND, GND2, RESET |  |
| `c.nano_33_ble_rev2()` | D0, D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, A0, A1, A2, A3, A4, A5, A6, A7, 3V3, GND, GND2, RESET |  |
| `c.nano_33_ble_sense_rev2()` | D0, D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, A0, A1, A2, A3, A4, A5, A6, A7, 3V3, GND, GND2, RESET |  |
| `c.nano_rp2040()` | D0, D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, A0, A1, A2, A3, A4, A5, A6, A7, 3V3, GND, GND2, RESET |  |
| `c.nano_esp32()` | D0, D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, A0, A1, A2, A3, A4, A5, A6, A7, 3V3, GND, GND2, RESET |  |
| `c.mega()` | D0, D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, D14, D15, D16, D17, D18, D19, D20, D21, D22, D23, D24, D25, D26, D27, D28, D29, D30, D31, D32, D33, D34, D35, D36, D37, D38, D39, D40, D41, D42, D43, D44, D45, D46, D47, D48, D49, D50, D51, D52, D53, A0, A1, A2, A3, A4, A5, A6, A7, A8, A9, A10, A11, A12, A13, A14, A15, 5V, 3V3, GND, GND2, RESET |  |
| `c.mega_1280()` | D0, D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, D14, D15, D16, D17, D18, D19, D20, D21, D22, D23, D24, D25, D26, D27, D28, D29, D30, D31, D32, D33, D34, D35, D36, D37, D38, D39, D40, D41, D42, D43, D44, D45, D46, D47, D48, D49, D50, D51, D52, D53, A0, A1, A2, A3, A4, A5, A6, A7, A8, A9, A10, A11, A12, A13, A14, A15, 5V, 3V3, GND, GND2, RESET |  |
| `c.due()` | D0, D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, D14, D15, D16, D17, D18, D19, D20, D21, D22, D23, D24, D25, D26, D27, D28, D29, D30, D31, D32, D33, D34, D35, D36, D37, D38, D39, D40, D41, D42, D43, D44, D45, D46, D47, D48, D49, D50, D51, D52, D53, A0, A1, A2, A3, A4, A5, A6, A7, A8, A9, A10, A11, 3V3, GND, GND2, RESET |  |
| `c.giga_r1()` | D0, D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, D14, D15, D16, D17, D18, D19, D20, D21, D22, D23, D24, D25, D26, D27, D28, D29, D30, D31, D32, D33, D34, D35, D36, D37, D38, D39, D40, D41, D42, D43, D44, D45, D46, D47, D48, D49, D50, D51, D52, D53, A0, A1, A2, A3, A4, A5, A6, A7, A8, A9, A10, A11, 3V3, GND, GND2, RESET |  |
| `c.leonardo()` | D0, D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, A0, A1, A2, A3, A4, A5, 5V, 3V3, GND, GND2, RESET |  |
| `c.micro()` | D0, D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, A0, A1, A2, A3, A4, A5, 5V, 3V3, GND, GND2, RESET |  |
| `c.zero()` | D0, D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, A0, A1, A2, A3, A4, A5, 3V3, GND, GND2, RESET |  |
| `c.yun()` | D0, D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, A0, A1, A2, A3, A4, A5, 5V, 3V3, GND, GND2, RESET |  |
| `c.pro_mini_5v()` | D0, D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, A0, A1, A2, A3, A4, A5, A6, A7, 5V, 3V3, GND, GND2, RESET |  |
| `c.pro_mini_3v3()` | D0, D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, A0, A1, A2, A3, A4, A5, A6, A7, 3V3, GND, GND2, RESET |  |
| `c.mkr_fox_1200()` | D0, D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, D14, A0, A1, A2, A3, A4, A5, A6, 3V3, GND, GND2, RESET |  |
| `c.mkr_zero()` | D0, D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, D14, A0, A1, A2, A3, A4, A5, A6, 3V3, GND, GND2, RESET |  |
| `c.mkr_1000()` | D0, D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, D14, A0, A1, A2, A3, A4, A5, A6, 3V3, GND, GND2, RESET |  |
| `c.mkr_wifi_1010()` | D0, D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, D14, A0, A1, A2, A3, A4, A5, A6, 3V3, GND, GND2, RESET |  |
| `c.mkr_wan_1300()` | D0, D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, D14, A0, A1, A2, A3, A4, A5, A6, 3V3, GND, GND2, RESET |  |
| `c.mkr_wan_1310()` | D0, D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, D14, A0, A1, A2, A3, A4, A5, A6, 3V3, GND, GND2, RESET |  |
| `c.mkr_gsm_1400()` | D0, D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, D14, A0, A1, A2, A3, A4, A5, A6, 3V3, GND, GND2, RESET |  |
| `c.mkr_nb_1500()` | D0, D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, D14, A0, A1, A2, A3, A4, A5, A6, 3V3, GND, GND2, RESET |  |
| `c.mkr_vidor_4000()` | D0, D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, D14, A0, A1, A2, A3, A4, A5, A6, 3V3, GND, GND2, RESET |  |
| `c.esp8266()` | GPIO0, GPIO1, GPIO2, GPIO3, GPIO4, GPIO5, GPIO12, GPIO13, GPIO14, GPIO15, GPIO16, A0, 3V3, GND, GND2, RESET |  |
| `c.esp8266_d1_mini()` | GPIO0, GPIO1, GPIO2, GPIO3, GPIO4, GPIO5, GPIO12, GPIO13, GPIO14, GPIO15, GPIO16, A0, 3V3, GND, GND2, RESET |  |
| `c.esp32()` | GPIO0, GPIO1, GPIO2, GPIO3, GPIO4, GPIO5, GPIO12, GPIO13, GPIO14, GPIO15, GPIO16, GPIO17, GPIO18, GPIO19, GPIO21, GPIO22, GPIO23, GPIO25, GPIO26, GPIO27, GPIO32, GPIO33, GPIO34, GPIO35, GPIO36, GPIO39, 3V3, GND, GND2, RESET |  |
| `c.esp32_cam()` | GPIO0, GPIO1, GPIO2, GPIO3, GPIO4, GPIO12, GPIO13, GPIO14, GPIO15, GPIO16, 3V3, GND, GND2, RESET |  |
| `c.esp32_s2()` | GPIO0, GPIO1, GPIO2, GPIO3, GPIO4, GPIO5, GPIO6, GPIO7, GPIO8, GPIO9, GPIO10, GPIO11, GPIO12, GPIO13, GPIO14, GPIO15, GPIO16, GPIO17, GPIO18, GPIO19, GPIO20, GPIO21, GPIO33, GPIO34, GPIO35, GPIO36, GPIO37, GPIO38, GPIO39, GPIO40, GPIO41, GPIO42, GPIO43, GPIO44, GPIO45, GPIO46, 3V3, GND, GND2, RESET |  |
| `c.esp32_s3()` | GPIO0, GPIO1, GPIO2, GPIO3, GPIO4, GPIO5, GPIO6, GPIO7, GPIO8, GPIO9, GPIO10, GPIO11, GPIO12, GPIO13, GPIO14, GPIO15, GPIO16, GPIO17, GPIO18, GPIO19, GPIO20, GPIO21, GPIO38, GPIO39, GPIO40, GPIO41, GPIO42, GPIO43, GPIO44, GPIO45, GPIO46, GPIO47, GPIO48, 3V3, GND, GND2, RESET |  |
| `c.esp32_c2()` | GPIO0, GPIO1, GPIO2, GPIO3, GPIO4, GPIO5, GPIO6, GPIO7, GPIO8, GPIO9, GPIO10, GPIO18, GPIO19, GPIO20, 3V3, GND, GND2, RESET |  |
| `c.esp32_c3()` | GPIO0, GPIO1, GPIO2, GPIO3, GPIO4, GPIO5, GPIO6, GPIO7, GPIO8, GPIO9, GPIO10, GPIO18, GPIO19, GPIO20, GPIO21, 3V3, GND, GND2, RESET |  |
| `c.esp32_c6()` | GPIO0, GPIO1, GPIO2, GPIO3, GPIO4, GPIO5, GPIO6, GPIO7, GPIO8, GPIO9, GPIO12, GPIO13, GPIO14, GPIO15, GPIO16, GPIO17, GPIO18, GPIO19, GPIO20, GPIO21, GPIO22, GPIO23, 3V3, GND, GND2, RESET |  |
| `c.esp32_h2()` | GPIO0, GPIO1, GPIO2, GPIO3, GPIO4, GPIO5, GPIO8, GPIO9, GPIO10, GPIO11, GPIO12, GPIO13, GPIO14, GPIO22, GPIO23, GPIO24, GPIO25, GPIO26, GPIO27, 3V3, GND, GND2, RESET |  |
| `c.esp8266_esp01()` | GPIO0, GPIO1, GPIO2, GPIO3, 3V3, GND, GND2, RESET |  |
| `c.esp32_pico()` | GPIO0, GPIO1, GPIO2, GPIO3, GPIO4, GPIO5, GPIO12, GPIO13, GPIO14, GPIO15, GPIO16, GPIO17, GPIO18, GPIO19, GPIO21, GPIO22, GPIO23, GPIO25, GPIO26, GPIO27, GPIO32, GPIO33, GPIO34, GPIO35, GPIO36, GPIO39, 3V3, GND, GND2, RESET |  |
| `c.esp32_c5()` | GPIO0, GPIO1, GPIO2, GPIO3, GPIO4, GPIO5, GPIO6, GPIO7, GPIO8, GPIO9, GPIO23, GPIO24, GPIO25, GPIO26, GPIO27, 3V3, GND, GND2, RESET |  |
| `c.esp32_c61()` | GPIO0, GPIO1, GPIO2, GPIO3, GPIO4, GPIO5, GPIO6, GPIO7, GPIO8, GPIO9, GPIO18, GPIO19, GPIO20, GPIO21, GPIO22, GPIO23, 3V3, GND, GND2, RESET |  |
| `c.esp32_p4()` | GPIO0, GPIO1, GPIO2, GPIO3, GPIO4, GPIO5, GPIO6, GPIO7, GPIO8, GPIO9, GPIO10, GPIO11, GPIO12, GPIO13, GPIO14, GPIO15, GPIO16, GPIO17, GPIO18, GPIO19, GPIO20, GPIO21, GPIO22, GPIO23, GPIO49, GPIO50, GPIO51, GPIO52, GPIO53, GPIO54, 3V3, GND, GND2, RESET |  |
| `c.esp32_h4()` | GPIO0, GPIO1, GPIO2, GPIO3, GPIO4, GPIO5, GPIO15, GPIO16, GPIO17, GPIO18, GPIO19, GPIO20, GPIO21, GPIO22, GPIO23, GPIO24, GPIO25, GPIO26, GPIO27, GPIO28, GPIO29, GPIO30, GPIO31, GPIO32, GPIO33, GPIO34, GPIO35, GPIO36, GPIO37, GPIO38, GPIO39, 3V3, GND, GND2, RESET |  |
| `c.esp32_s31()` | GPIO0, GPIO1, GPIO2, GPIO3, GPIO4, GPIO5, GPIO6, GPIO7, GPIO8, GPIO9, GPIO10, GPIO11, GPIO12, GPIO13, GPIO14, GPIO15, GPIO16, GPIO17, GPIO18, GPIO19, GPIO42, GPIO43, GPIO44, GPIO45, GPIO46, GPIO47, GPIO48, GPIO49, GPIO50, GPIO51, GPIO52, GPIO53, GPIO54, GPIO55, GPIO56, GPIO57, 3V3, GND, GND2, RESET |  |
| `c.esp8285()` | GPIO0, GPIO1, GPIO2, GPIO3, GPIO4, GPIO5, GPIO12, GPIO13, GPIO14, GPIO15, GPIO16, A0, 3V3, GND, GND2, RESET |  |
| `c.esp32_wrover()` | GPIO0, GPIO1, GPIO2, GPIO3, GPIO4, GPIO5, GPIO12, GPIO13, GPIO14, GPIO15, GPIO18, GPIO19, GPIO21, GPIO22, GPIO23, GPIO25, GPIO26, GPIO27, GPIO32, GPIO33, GPIO34, GPIO35, GPIO36, GPIO39, 3V3, GND, GND2, RESET |  |
| `c.esp32_feather_v2()` | GPIO4, GPIO12, GPIO13, GPIO14, GPIO15, GPIO20, GPIO22, GPIO25, GPIO26, GPIO27, GPIO32, GPIO33, GPIO34, GPIO36, GPIO37, GPIO39, 3V3, GND, GND2, RESET |  |
| `c.portenta_h7()` | D0, D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, D14, A0, A1, A2, A3, A4, A5, A6, 3V3, GND, GND2, RESET |  |
| `c.portenta_h7_lite()` | D0, D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, D14, A0, A1, A2, A3, A4, A5, A6, 3V3, GND, GND2, RESET |  |
| `c.portenta_h7_lite_connected()` | D0, D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, D14, A0, A1, A2, A3, A4, A5, A6, 3V3, GND, GND2, RESET |  |
| `c.portenta_c33()` | D0, D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, D14, A0, A1, A2, A3, A4, A5, A6, A7, 3V3, GND, GND2, RESET |  |
| `c.nicla_vision()` | D0, D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, A0, A1, A2, 3V3, GND, GND2, RESET |  |
| `c.yun_mini()` | D0, D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, A0, A1, A2, A3, A4, A5, 5V, 3V3, GND, GND2, RESET |  |
| `c.ng()` | D0, D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, A0, A1, A2, A3, A4, A5, 5V, 3V3, GND, GND2, RESET |  |
| `c.lilypad_simple()` | D5, D6, D9, D10, D11, A2, A3, A4, A5, 3V3, GND, GND2, RESET |  |
| `c.gemma()` | D0, D1, D2, 3V3, GND, GND2, RESET |  |
| `c.xiao_esp32c3()` | GPIO2, GPIO3, GPIO4, GPIO5, GPIO6, GPIO7, GPIO8, GPIO9, GPIO10, GPIO20, GPIO21, 3V3, GND, GND2, RESET |  |
| `c.xiao_esp32c5()` | GPIO0, GPIO1, GPIO2, GPIO3, GPIO4, GPIO5, GPIO7, GPIO8, GPIO9, GPIO10, GPIO11, GPIO12, GPIO23, GPIO24, GPIO25, GPIO27, 3V3, GND, GND2, RESET |  |
| `c.xiao_esp32c6()` | GPIO0, GPIO1, GPIO2, GPIO15, GPIO16, GPIO17, GPIO18, GPIO19, GPIO20, GPIO21, GPIO22, GPIO23, 3V3, GND, GND2, RESET |  |
| `c.xiao_esp32s3()` | GPIO1, GPIO2, GPIO3, GPIO4, GPIO5, GPIO6, GPIO7, GPIO8, GPIO9, GPIO21, GPIO43, GPIO44, 3V3, GND, GND2, RESET |  |
| `c.xiao_esp32s3_plus()` | GPIO1, GPIO2, GPIO3, GPIO4, GPIO5, GPIO6, GPIO7, GPIO8, GPIO9, GPIO10, GPIO11, GPIO12, GPIO13, GPIO21, GPIO38, GPIO39, GPIO40, GPIO41, GPIO42, GPIO43, GPIO44, 3V3, GND, GND2, RESET |  |
| `c.adafruit_feather_esp32c6()` | GPIO0, GPIO1, GPIO2, GPIO3, GPIO4, GPIO5, GPIO6, GPIO15, GPIO16, GPIO17, GPIO18, GPIO19, GPIO21, GPIO22, GPIO23, 3V3, GND, GND2, RESET |  |
| `c.adafruit_feather_esp32s2()` | GPIO3, GPIO4, GPIO8, GPIO13, GPIO14, GPIO15, GPIO16, GPIO17, GPIO18, GPIO35, GPIO36, GPIO37, GPIO38, GPIO39, GPIO42, 3V3, GND, GND2, RESET |  |
| `c.adafruit_feather_esp32s2_reversetft()` | GPIO3, GPIO4, GPIO8, GPIO13, GPIO14, GPIO15, GPIO16, GPIO17, GPIO18, GPIO35, GPIO36, GPIO37, GPIO38, GPIO39, GPIO42, 3V3, GND, GND2, RESET |  |
| `c.adafruit_feather_esp32s2_tft()` | GPIO1, GPIO2, GPIO7, GPIO8, GPIO13, GPIO14, GPIO15, GPIO16, GPIO17, GPIO18, GPIO35, GPIO36, GPIO37, GPIO41, GPIO42, 3V3, GND, GND2, RESET |  |
| `c.adafruit_feather_esp32s3()` | GPIO3, GPIO4, GPIO5, GPIO6, GPIO8, GPIO9, GPIO10, GPIO11, GPIO12, GPIO13, GPIO14, GPIO15, GPIO16, GPIO17, GPIO18, GPIO35, GPIO36, GPIO37, GPIO38, GPIO39, GPIO42, 3V3, GND, GND2, RESET |  |
| `c.adafruit_feather_esp32s3_reversetft()` | GPIO3, GPIO4, GPIO8, GPIO13, GPIO14, GPIO15, GPIO16, GPIO17, GPIO18, GPIO35, GPIO36, GPIO37, GPIO38, GPIO39, GPIO42, 3V3, GND, GND2, RESET |  |
| `c.adafruit_feather_esp32s3_tft()` | GPIO1, GPIO2, GPIO7, GPIO8, GPIO13, GPIO14, GPIO15, GPIO16, GPIO17, GPIO18, GPIO35, GPIO36, GPIO37, GPIO41, GPIO42, 3V3, GND, GND2, RESET |  |
| `c.adafruit_qtpy_esp32()` | GPIO4, GPIO7, GPIO12, GPIO13, GPIO14, GPIO15, GPIO25, GPIO26, GPIO27, GPIO32, GPIO33, 3V3, GND, GND2, RESET |  |
| `c.adafruit_qtpy_esp32c3()` | GPIO0, GPIO1, GPIO3, GPIO4, GPIO5, GPIO6, GPIO7, GPIO8, GPIO10, GPIO20, GPIO21, 3V3, GND, GND2, RESET |  |
| `c.adafruit_qtpy_esp32s2()` | GPIO5, GPIO6, GPIO7, GPIO8, GPIO9, GPIO16, GPIO17, GPIO18, GPIO35, GPIO36, GPIO37, GPIO42, 3V3, GND, GND2, RESET |  |
| `c.adafruit_qtpy_esp32s3_n4r2()` | GPIO5, GPIO6, GPIO7, GPIO8, GPIO9, GPIO16, GPIO17, GPIO18, GPIO35, GPIO36, GPIO37, GPIO42, 3V3, GND, GND2, RESET |  |
| `c.doitesp32devkitv1()` | GPIO0, GPIO1, GPIO2, GPIO3, GPIO4, GPIO5, GPIO12, GPIO13, GPIO14, GPIO15, GPIO18, GPIO19, GPIO21, GPIO22, GPIO23, GPIO25, GPIO26, GPIO27, GPIO32, GPIO33, GPIO34, GPIO35, GPIO36, GPIO39, 3V3, GND, GND2, RESET |  |
| `c.esp32s3_devkit_lipo()` | GPIO1, GPIO2, GPIO3, GPIO4, GPIO5, GPIO6, GPIO7, GPIO8, GPIO9, GPIO10, GPIO11, GPIO12, GPIO13, GPIO14, GPIO15, GPIO16, GPIO17, GPIO18, GPIO19, GPIO20, GPIO38, GPIO43, GPIO44, GPIO47, GPIO48, 3V3, GND, GND2, RESET |  |
| `c.esp32h2_devkit_lipo()` | GPIO0, GPIO1, GPIO2, GPIO3, GPIO4, GPIO5, GPIO10, GPIO11, GPIO12, GPIO22, GPIO23, GPIO24, GPIO25, 3V3, GND, GND2, RESET |  |
| `c.esp32c3_devkit_lipo()` | GPIO0, GPIO1, GPIO2, GPIO3, GPIO4, GPIO5, GPIO6, GPIO7, GPIO8, GPIO9, GPIO20, GPIO21, 3V3, GND, GND2, RESET |  |
| `c.feather_esp32()` | GPIO4, GPIO5, GPIO12, GPIO13, GPIO14, GPIO15, GPIO16, GPIO17, GPIO18, GPIO19, GPIO22, GPIO23, GPIO25, GPIO26, GPIO27, GPIO32, GPIO33, GPIO34, GPIO35, GPIO36, GPIO39, 3V3, GND, GND2, RESET |  |
| `c.lolin32_lite()` | GPIO0, GPIO1, GPIO2, GPIO3, GPIO4, GPIO5, GPIO12, GPIO13, GPIO14, GPIO15, GPIO18, GPIO19, GPIO22, GPIO23, GPIO25, GPIO26, GPIO27, GPIO32, GPIO33, GPIO34, GPIO35, GPIO36, GPIO39, 3V3, GND, GND2, RESET |  |
| `c.lolin32()` | GPIO0, GPIO1, GPIO2, GPIO3, GPIO4, GPIO5, GPIO12, GPIO13, GPIO14, GPIO15, GPIO18, GPIO19, GPIO21, GPIO22, GPIO23, GPIO25, GPIO26, GPIO27, GPIO32, GPIO33, GPIO34, GPIO35, GPIO36, GPIO39, 3V3, GND, GND2, RESET |  |
| `c.lolin_c3_mini()` | GPIO0, GPIO1, GPIO2, GPIO3, GPIO4, GPIO5, GPIO8, GPIO10, GPIO20, GPIO21, 3V3, GND, GND2, RESET |  |
| `c.lolin_c3_pico()` | GPIO0, GPIO1, GPIO2, GPIO3, GPIO4, GPIO5, GPIO8, GPIO10, GPIO20, GPIO21, 3V3, GND, GND2, RESET |  |
| `c.lolin_s2_mini()` | GPIO1, GPIO2, GPIO3, GPIO4, GPIO5, GPIO6, GPIO7, GPIO8, GPIO9, GPIO10, GPIO11, GPIO12, GPIO13, GPIO14, GPIO15, GPIO16, GPIO17, GPIO18, GPIO19, GPIO20, GPIO33, GPIO35, GPIO37, GPIO39, 3V3, GND, GND2, RESET |  |
| `c.lolin_s2_pico()` | GPIO1, GPIO2, GPIO3, GPIO4, GPIO5, GPIO6, GPIO7, GPIO8, GPIO9, GPIO10, GPIO11, GPIO12, GPIO13, GPIO14, GPIO15, GPIO16, GPIO17, GPIO18, GPIO19, GPIO20, GPIO33, GPIO34, GPIO35, GPIO36, GPIO37, GPIO38, 3V3, GND, GND2, RESET |  |
| `c.lolin_s3()` | GPIO1, GPIO2, GPIO3, GPIO4, GPIO5, GPIO6, GPIO7, GPIO8, GPIO9, GPIO10, GPIO11, GPIO12, GPIO13, GPIO14, GPIO15, GPIO16, GPIO17, GPIO18, GPIO41, GPIO42, GPIO43, GPIO44, 3V3, GND, GND2, RESET |  |
| `c.lolin_s3_mini()` | GPIO1, GPIO2, GPIO3, GPIO4, GPIO5, GPIO6, GPIO7, GPIO8, GPIO9, GPIO10, GPIO11, GPIO12, GPIO13, GPIO14, GPIO15, GPIO16, GPIO17, GPIO18, GPIO35, GPIO36, GPIO43, GPIO44, 3V3, GND, GND2, RESET |  |
| `c.lolin_s3_mini_pro()` | GPIO1, GPIO2, GPIO3, GPIO4, GPIO5, GPIO6, GPIO7, GPIO8, GPIO9, GPIO10, GPIO11, GPIO12, GPIO13, GPIO14, GPIO15, GPIO16, GPIO17, GPIO18, GPIO37, GPIO38, GPIO39, GPIO40, GPIO43, GPIO44, 3V3, GND, GND2, RESET |  |
| `c.lolin_s3_pro()` | GPIO0, GPIO1, GPIO2, GPIO3, GPIO4, GPIO5, GPIO6, GPIO7, GPIO8, GPIO9, GPIO10, GPIO11, GPIO12, GPIO13, GPIO14, GPIO15, GPIO16, GPIO17, GPIO18, GPIO43, GPIO44, 3V3, GND, GND2, RESET |  |
| `c.um_feathers2()` | GPIO1, GPIO2, GPIO3, GPIO4, GPIO5, GPIO6, GPIO7, GPIO8, GPIO9, GPIO10, GPIO11, GPIO12, GPIO13, GPIO14, GPIO15, GPIO16, GPIO17, GPIO18, GPIO19, GPIO20, GPIO34, GPIO35, GPIO36, GPIO37, GPIO43, GPIO44, 3V3, GND, GND2, RESET |  |
| `c.um_feathers2neo()` | GPIO1, GPIO3, GPIO5, GPIO6, GPIO7, GPIO8, GPIO9, GPIO10, GPIO11, GPIO12, GPIO14, GPIO17, GPIO18, GPIO34, GPIO35, GPIO36, GPIO37, GPIO43, GPIO44, 3V3, GND, GND2, RESET |  |
| `c.um_feathers3()` | GPIO1, GPIO2, GPIO3, GPIO4, GPIO5, GPIO6, GPIO7, GPIO8, GPIO9, GPIO10, GPIO11, GPIO12, GPIO13, GPIO35, GPIO36, GPIO37, GPIO43, GPIO44, 3V3, GND, GND2, RESET |  |
| `c.um_feathers3neo()` | GPIO1, GPIO3, GPIO5, GPIO6, GPIO7, GPIO8, GPIO9, GPIO10, GPIO11, GPIO12, GPIO13, GPIO14, GPIO17, GPIO18, GPIO35, GPIO36, GPIO37, GPIO43, GPIO44, 3V3, GND, GND2, RESET |  |
| `c.um_nanos3()` | GPIO1, GPIO2, GPIO3, GPIO4, GPIO5, GPIO6, GPIO7, GPIO8, GPIO9, GPIO34, GPIO35, GPIO36, GPIO37, GPIO43, GPIO44, 3V3, GND, GND2, RESET |  |
| `c.lcd1602()` | vcc, gnd, sda, scl | address=39 |
| `c.lcd2004()` | vcc, gnd, sda, scl | address=39 |
| `c.ssd1306()` | vcc, gnd, sda, scl | address=60 |
| `c.ssd1306_32()` | vcc, gnd, sda, scl | address=60 |
| `c.nema14()` | a1, a2, b1, b2 |  |
| `c.nema17()` | a1, a2, b1, b2 |  |
| `c.nema17_09()` | a1, a2, b1, b2 |  |
| `c.nema23()` | a1, a2, b1, b2 |  |
| `c.byj48()` | c1, c2, c3, c4, com |  |
| `c.a4988()` | step, dir, en, ms1, ms2, ms3, reset, sleep, vdd, vmot, gnd, a1, a2, b1, b2 |  |
| `c.drv8825()` | step, dir, en, ms1, ms2, ms3, reset, sleep, vmot, gnd, a1, a2, b1, b2 |  |
| `c.tmc2209()` | step, dir, en, ms1, ms2, vdd, vmot, gnd, a1, a2, b1, b2 |  |
| `c.uln2003()` | in1, in2, in3, in4, vcc, gnd, out1, out2, out3, out4 |  |
| `c.dht11()` | vcc, data, gnd | celsius=24, humidity=50 |
| `c.dht22()` | vcc, data, gnd | celsius=24, humidity=50 |
| `c.ds18b20()` | vcc, data, gnd | celsius=24 |
| `c.us100_uart()` | vcc, gnd, tx, rx | rangeMm=450, celsius=24 |
| `c.mhz19b()` | vcc, gnd, tx, rx | carbon=420 |
| `c.a02yyuw()` | vcc, gnd, tx | rangeMm=450 |
| `c.tfmini_plus()` | vcc, gnd, tx | rangeMm=450, celsius=24 |
| `c.pms5003()` | vcc, gnd, tx | pm1=8, pm25=15, pm10=22 |
| `c.sds011()` | vcc, gnd, tx | pm25=15, pm10=22 |
| `c.max6675()` | vcc, gnd, sck, miso, cs | probeC=125 |
| `c.max31855()` | vcc, gnd, sck, miso, cs | probeC=125, junctionC=25 |
| `c.hc_sr04()` | vcc, trig, echo, gnd | rangeMm=450 |
| `c.jsn_sr04t()` | vcc, trig, echo, gnd | rangeMm=450 |
| `c.us100()` | vcc, trig, echo, gnd | rangeMm=450 |
| `c.ping()` | vcc, data, gnd | rangeMm=450 |
| `c.urm09()` | vcc, data, gnd | rangeMm=450 |
| `c.vl53l0x()` | vcc, gnd, sda, scl | rangeMm=450, address=41 |
| `c.vl53l1x()` | vcc, gnd, sda, scl | rangeMm=450, address=41 |
| `c.bmp180()` | vcc, gnd, sda, scl | celsius=24, pressure=1013, address=119 |
| `c.bmp280()` | vcc, gnd, sda, scl | celsius=24, pressure=1013, address=118 |
| `c.bmp388()` | vcc, gnd, sda, scl | celsius=24, pressure=1013, address=119 |
| `c.bme280()` | vcc, gnd, sda, scl | celsius=24, humidity=50, pressure=1013, address=118 |
| `c.bme680()` | vcc, gnd, sda, scl | celsius=24, humidity=50, pressure=1013, gasKohm=100, address=119 |
| `c.sht30()` | vcc, gnd, sda, scl | celsius=24, humidity=50, address=68 |
| `c.sht31()` | vcc, gnd, sda, scl | celsius=24, humidity=50, address=68 |
| `c.sht40()` | vcc, gnd, sda, scl | celsius=24, humidity=50, address=68 |
| `c.aht10()` | vcc, gnd, sda, scl | celsius=24, humidity=50, address=56 |
| `c.aht20()` | vcc, gnd, sda, scl | celsius=24, humidity=50, address=56 |
| `c.si7021()` | vcc, gnd, sda, scl | celsius=24, humidity=50, address=64 |
| `c.tmp102()` | vcc, gnd, sda, scl | celsius=24, address=72 |
| `c.mlx90614()` | vcc, gnd, sda, scl | surfaceC=32, celsius=24, address=90 |
| `c.bh1750()` | vcc, gnd, sda, scl | lux=250, address=35 |
| `c.tsl2561()` | vcc, gnd, sda, scl | lux=250, address=57 |
| `c.veml7700()` | vcc, gnd, sda, scl | lux=250, address=16 |
| `c.tcs34725()` | vcc, gnd, sda, scl | redLevel=800, greenLevel=450, blueLevel=150, address=41 |
| `c.apds9960()` | vcc, gnd, sda, scl | proxValue=50, redLevel=800, greenLevel=450, blueLevel=150, address=57 |
| `c.mpu6050()` | vcc, gnd, sda, scl | ax=0, ay=0, az=1, gx=0, gy=0, gz=0, celsius=24, address=104 |
| `c.mpu9250()` | vcc, gnd, sda, scl | ax=0, ay=0, az=1, gx=0, gy=0, gz=0, mx=30, my=0, mz=0, address=104 |
| `c.lsm6ds3()` | vcc, gnd, sda, scl | ax=0, ay=0, az=1, gx=0, gy=0, gz=0, address=106 |
| `c.adxl345()` | vcc, gnd, sda, scl | ax=0, ay=0, az=1, address=83 |
| `c.lis3dh()` | vcc, gnd, sda, scl | ax=0, ay=0, az=1, address=24 |
| `c.hmc5883l()` | vcc, gnd, sda, scl | mx=30, my=0, mz=0, address=30 |
| `c.qmc5883l()` | vcc, gnd, sda, scl | mx=30, my=0, mz=0, address=13 |
| `c.sgp30()` | vcc, gnd, sda, scl | tvoc=80, eco2=500, address=88 |
| `c.ccs811()` | vcc, gnd, sda, scl | tvoc=80, eco2=500, address=90 |
| `c.scd30()` | vcc, gnd, sda, scl | carbon=420, celsius=24, humidity=50, address=97 |
| `c.scd40()` | vcc, gnd, sda, scl | carbon=420, celsius=24, humidity=50, address=98 |
| `c.mcp9808()` | vcc, gnd, sda, scl | celsius=24, address=24 |
| `c.pct2075()` | vcc, gnd, sda, scl | celsius=24, address=72 |
| `c.tmp117()` | vcc, gnd, sda, scl | celsius=24, address=72 |
| `c.adt7410()` | vcc, gnd, sda, scl | celsius=24, address=72 |
| `c.tmp006()` | vcc, gnd, sda, scl | surfaceC=32, celsius=24, address=64 |
| `c.tmp007()` | vcc, gnd, sda, scl | surfaceC=32, celsius=24, address=64 |
| `c.hdc1008()` | vcc, gnd, sda, scl | celsius=24, humidity=50, address=64 |
| `c.htu21d_f()` | vcc, gnd, sda, scl | celsius=24, humidity=50, address=64 |
| `c.htu31d()` | vcc, gnd, sda, scl | celsius=24, humidity=50, address=64 |
| `c.sht45()` | vcc, gnd, sda, scl | celsius=24, humidity=50, address=68 |
| `c.am2315()` | vcc, gnd, sda, scl | celsius=24, humidity=50, address=92 |
| `c.am2320()` | vcc, gnd, sda, scl | celsius=24, humidity=50, address=92 |
| `c.hts221()` | vcc, gnd, sda, scl | celsius=24, humidity=50, address=95 |
| `c.lps22()` | vcc, gnd, sda, scl | celsius=24, pressure=1013, address=92 |
| `c.lps25()` | vcc, gnd, sda, scl | celsius=24, pressure=1013, address=93 |
| `c.lps33hw()` | vcc, gnd, sda, scl | celsius=24, pressure=1013, address=93 |
| `c.lps35hw()` | vcc, gnd, sda, scl | celsius=24, pressure=1013, address=93 |
| `c.lis331()` | vcc, gnd, sda, scl | ax=0, ay=0, az=1, address=24 |
| `c.mma8451()` | vcc, gnd, sda, scl | ax=0, ay=0, az=1, address=29 |
| `c.adxl343()` | vcc, gnd, sda, scl | ax=0, ay=0, az=1, address=83 |
| `c.lis2mdl()` | vcc, gnd, sda, scl | mx=30, my=0, mz=0, address=30 |
| `c.lis3mdl()` | vcc, gnd, sda, scl | mx=30, my=0, mz=0, address=28 |
| `c.itg3200()` | vcc, gnd, sda, scl | gx=0, gy=0, gz=0, address=104 |
| `c.l3gd20h()` | vcc, gnd, sda, scl | gx=0, gy=0, gz=0, address=106 |
| `c.lsm6ds33()` | vcc, gnd, sda, scl | ax=0, ay=0, az=1, gx=0, gy=0, gz=0, address=106 |
| `c.lsm6dsox()` | vcc, gnd, sda, scl | ax=0, ay=0, az=1, gx=0, gy=0, gz=0, address=106 |
| `c.icm_20649()` | vcc, gnd, sda, scl | ax=0, ay=0, az=1, gx=0, gy=0, gz=0, address=104 |
| `c.bno055()` | vcc, gnd, sda, scl | ax=0, ay=0, az=1, gx=0, gy=0, gz=0, mx=30, my=0, mz=0, address=40 |
| `c.bno085()` | vcc, gnd, sda, scl | ax=0, ay=0, az=1, gx=0, gy=0, gz=0, mx=30, my=0, mz=0, address=74 |
| `c.isl29125()` | vcc, gnd, sda, scl | redLevel=800, greenLevel=450, blueLevel=150, address=68 |
| `c.vcnl4040()` | vcc, gnd, sda, scl | proxValue=50, lux=250, address=96 |
| `c.tsl2591()` | vcc, gnd, sda, scl | lux=250, address=41 |
| `c.vl6180x()` | vcc, gnd, sda, scl | rangeMm=100, address=41 |
| `c.vcnl4010()` | vcc, gnd, sda, scl | proxValue=50, lux=250, address=19 |
| `c.scd41()` | vcc, gnd, sda, scl | carbon=420, celsius=24, humidity=50, address=98 |
| `c.mlx90393()` | vcc, gnd, sda, scl | mx=30, my=0, mz=0, address=12 |
| `c.mag3110()` | vcc, gnd, sda, scl | mx=30, my=0, mz=0, address=14 |
| `c.veml6075()` | vcc, gnd, sda, scl | uvIndex=3, address=16 |
| `c.pmsa003i()` | vcc, gnd, sda, scl | pm1=8, pm25=15, pm10=22, address=18 |
| `c.mprls()` | vcc, gnd, sda, scl | pressure=1013, address=24 |
| `c.ags02ma()` | vcc, gnd, sda, scl | tvoc=80, address=26 |
| `c.fxos8700()` | vcc, gnd, sda, scl | ax=0, ay=0, az=1, mx=30, my=0, mz=0, address=31 |
| `c.as7262()` | vcc, gnd, sda, scl | violetLevel=100, blueLevel=150, greenLevel=450, yellowLevel=570, orangeLevel=690, redLevel=800, address=73 |
| `c.ltr390()` | vcc, gnd, sda, scl | uvCounts=310, ambientCounts=2400, address=83 |
| `c.sgp40()` | vcc, gnd, sda, scl | vocIndex=100, address=89 |
| `c.tlv493d()` | vcc, gnd, sda, scl | mx=30, my=0, mz=0, address=94 |
| `c.mcp9600()` | vcc, gnd, sda, scl | probeC=125, junctionC=25, address=96 |
| `c.mpl115a2()` | vcc, gnd, sda, scl | celsius=24, pressure=1013, address=96 |
| `c.mpl3115a2()` | vcc, gnd, sda, scl | celsius=24, pressure=1013, address=96 |
| `c.shtc3()` | vcc, gnd, sda, scl | celsius=24, humidity=50, address=112 |
| `c.dps310()` | vcc, gnd, sda, scl | celsius=24, pressure=1013, address=119 |
| `c.ms5607()` | vcc, gnd, sda, scl | celsius=24, pressure=1013, address=119 |
| `c.ms5611()` | vcc, gnd, sda, scl | celsius=24, pressure=1013, address=119 |
| `c.mq2()` | vcc, gnd, ao, do | responsePct=30, tripPct=55 |
| `c.mq3()` | vcc, gnd, ao, do | responsePct=30, tripPct=55 |
| `c.mq4()` | vcc, gnd, ao, do | responsePct=30, tripPct=55 |
| `c.mq5()` | vcc, gnd, ao, do | responsePct=30, tripPct=55 |
| `c.mq6()` | vcc, gnd, ao, do | responsePct=30, tripPct=55 |
| `c.mq7()` | vcc, gnd, ao, do | responsePct=30, tripPct=55 |
| `c.mq8()` | vcc, gnd, ao, do | responsePct=30, tripPct=55 |
| `c.mq9()` | vcc, gnd, ao, do | responsePct=30, tripPct=55 |
| `c.mq135()` | vcc, gnd, ao, do | responsePct=30, tripPct=55 |
| `c.ky024()` | vcc, gnd, ao, do | field=0, tripPct=55 |
| `c.ky025()` | vcc, gnd, ao, do | field=0, tripPct=55 |
| `c.ky026()` | vcc, gnd, ao, do | infraredPct=40, tripPct=55 |
| `c.ky028()` | vcc, gnd, ao, do | celsius=25, tripPct=55 |
| `c.ky036()` | vcc, gnd, ao, do | contactPct=30, tripPct=55 |
| `c.ky037()` | vcc, gnd, ao, do | level=25, tripPct=55 |
| `c.ky038()` | vcc, gnd, ao, do | level=25, tripPct=55 |
| `c.fc28()` | vcc, gnd, ao, do | moisture=45, tripPct=55 |
| `c.yl83()` | vcc, gnd, ao, do | wetness=35, tripPct=55 |
| `c.amplifier()` | vcc, gnd, plus, minus, out | voltageGain=100 |
| `c.rgb()` | r, k, g, b |  |
| `c.spdt()` | a, com, b | closed=False |
| `c.coin()` | pos, neg | volts=3 |
| `c.aa()` | pos, neg | volts=3 |
| `c.supply()` | pos, neg | volts=5 |
| `c.toggle()` | a, b | closed=False |
| `c.trim()` | a, w, b | ohms=10000, value=50 |
| `c.fuse()` | a, b | ohms=0.05, rating=1 |
| `c.bar()` | a, k | color="green" |
| `c.capacitor()` | a, b | uf=100 |
| `c.electrolytic()` | pos, neg | uf=470 |
| `c.inductor()` | a, b | mh=10, ohms=1 |
| `c.ntc()` | a, b | celsius=25, ohms=10000 |
| `c.ptc()` | a, b | celsius=25, ohms=1000 |
| `c.fsr()` | a, b | force=2 |
| `c.flex()` | a, b | angle=0 |
| `c.schottky()` | a, k |  |
| `c.zener()` | a, k | volts=5.1 |
| `c.photodiode()` | a, k | lux=200 |
| `c.npn()` | e, b, c | gain=100 |
| `c.pnp()` | e, b, c | gain=100 |
| `c.nmos()` | g, d, s | threshold=2 |
| `c.pmos()` | g, d, s | threshold=2 |
| `c.regulator()` | in, gnd, out | volts=5 |
| `c.bridge()` | pos, ac1, ac2, neg |  |
| `c.solar()` | pos, neg | lux=50000 |
| `c.lipo()` | pos, neg | volts=3.7 |
| `c.cell()` | pos, neg | volts=1.5 |
| `c.generator()` | pos, neg | volts=5, hz=1, duty=50 |
| `c.reed()` | a, b | closed=False |
| `c.tilt()` | a, b | closed=False |
| `c.limit()` | a, b | closed=False |
| `c.ncbutton()` | a, b | closed=False |
| `c.dpdt()` | com1, a1, b1, com2, a2, b2 | closed=False |
| `c.dip4()` | a1, b1, a2, b2, a3, b3, a4, b4 | s1=False, s2=False, s3=False, s4=False |
| `c.rheostat()` | a, b | ohms=1000, value=50 |
| `c.thermocouple()` | pos, neg | celsius=100 |
| `c.ground()` | gnd |  |
| `c.motor()` | pos, neg | volts=6 |
| `c.fan()` | pos, neg | volts=5 |
| `c.pump()` | pos, neg | volts=12 |
| `c.sg90()` | vcc, gnd, sig |  |
| `c.mg996r()` | vcc, gnd, sig |  |
| `c.servo()` | vcc, gnd, sig |  |
| `c.relay()` | coil1, coil2, com, no, nc | volts=5 |
| `c.speaker()` | pos, neg | ohms=8, volume=70 |
| `c.ammeter()` | pos, neg |  |
| `c.wattmeter()` | pos, neg, vp, vn |  |
| `c.sevensegment()` | a, b, c, d, e, f, g, dp, k | color="red" |
| `c.joystick()` | vcc, gnd, x, y, sw | horizontal=50, vertical=50, pressed=False |
| `c.tmp36()` | vcc, gnd, out | celsius=25 |
| `c.lm35()` | vcc, gnd, out | celsius=25 |
| `c.humidity()` | vcc, gnd, out | humidity=55 |
| `c.soil()` | vcc, gnd, out | moisture=40 |
| `c.rain()` | vcc, gnd, out | wetness=20 |
| `c.gas()` | vcc, gnd, out | ppm=300 |
| `c.sound()` | vcc, gnd, out | level=30 |
| `c.ir_distance()` | vcc, gnd, out | distance=30 |
| `c.uv()` | vcc, gnd, out | uvindex=3 |
| `c.hall()` | vcc, gnd, out | field=0 |
| `c.alcohol()` | vcc, gnd, out | ppm=50 |
| `c.pressure()` | vcc, gnd, out | pressure=1013 |
| `c.water()` | vcc, gnd, out | level=50 |
| `c.light()` | vcc, gnd, out | lux=200 |
| `c.rotary()` | vcc, gnd, out | value=50 |
| `c.pir()` | vcc, gnd, out | motion=False |
| `c.touch()` | vcc, gnd, out | pressed=False |
| `c.obstacle()` | vcc, gnd, out | detected=False |
| `c.flame()` | vcc, gnd, out | detected=False |
| `c.vibration()` | vcc, gnd, out | detected=False |
| `c.line()` | vcc, gnd, out | detected=False |
| `c.matrix8()` | r0, r1, r2, r3, r4, r5, r6, r7, c0, c1, c2, c3, c4, c5, c6, c7 | color="red" |
| `c.bargraph10()` | a0, a1, a2, a3, a4, a5, a6, a7, a8, a9, k0, k1, k2, k3, k4, k5, k6, k7, k8, k9 |  |
| `c.dual_led()` | a, k |  |
| `c.rgb_anode()` | a, r, g, b |  |
| `c.seven_anode()` | a, b, c, d, e, f, g, dp, com | color="red" |
| `c.dual_digit()` | a, b, c, d, e, f, g, dp, k1, k2 | color="red" |
| `c.keypad()` | r0, r1, r2, r3, c0, c1, c2, c3 | key=-1 |
| `c.rotary_encoder()` | com, a, b, sw | position=0, pressed=False |
| `c.ws2812b()` | vcc, din, gnd, dout |  |
| `c.strip8()` | vcc, din, gnd, dout |  |
| `c.strip16()` | vcc, din, gnd, dout |  |
| `c.strip30()` | vcc, din, gnd, dout |  |
| `c.ring12()` | vcc, din, gnd, dout |  |
| `c.ring16()` | vcc, din, gnd, dout |  |
| `c.ring24()` | vcc, din, gnd, dout |  |
| `c.pixel_matrix8()` | vcc, din, gnd, dout |  |
| `c.scope()` | a, b, gnd | seconds=4, volts=5 |
| `c.logic_probe()` | sig, gnd | volts=5 |
| `c.sine()` | pos, neg | volts=4, hz=1, offset=0 |
| `c.triangle()` | pos, neg | volts=4, hz=1, offset=0 |
| `c.sawtooth()` | pos, neg | volts=4, hz=1, offset=0 |
| `c.slider()` | a, w, b | ohms=10000, value=50 |
| `c.h_bridge()` | vcc, gnd, en, a, b, out1, out2 |  |
| `c.traffic_led()` | r, y, g, gnd |  |
| `c.haptic()` | pos, neg | volts=3 |
| `c.solenoid()` | pos, neg | volts=5 |
| `c.heater()` | a, b | ohms=25 |
| `c.ph_sensor()` | vcc, out, gnd | acidity=7 |
| `c.co2()` | vcc, out, gnd | carbon=420 |
| `c.conductivity()` | vcc, out, gnd | ec=3 |
| `c.turbidity()` | vcc, out, gnd | ntu=150 |
| `c.wind()` | vcc, out, gnd | speed=8 |
| `c.light_gate()` | vcc, out, gnd | blocked=False |
| `c.proximity()` | vcc, out, gnd | detected=False |
| `c.and_gate()` | vcc, y, a, b, gnd |  |
| `c.or_gate()` | vcc, y, a, b, gnd |  |
| `c.nand_gate()` | vcc, y, a, b, gnd |  |
| `c.nor_gate()` | vcc, y, a, b, gnd |  |
| `c.xor_gate()` | vcc, y, a, b, gnd |  |
| `c.xnor_gate()` | vcc, y, a, b, gnd |  |
| `c.inverter()` | vcc, y, a, gnd |  |
| `c.buffer_gate()` | vcc, y, a, gnd |  |
| `c.majority()` | vcc, y, a, b, c, gnd |  |
| `c.tristate()` | vcc, y, a, en, gnd |  |
| `c.mux2()` | vcc, y, a, b, s, gnd |  |
| `c.mux4()` | vcc, y, a, b, c, d, s0, s1, gnd |  |
| `c.demux()` | vcc, y0, y1, y2, y3, a, s0, s1, gnd |  |
| `c.decoder()` | vcc, y0, y1, y2, y3, a, b, gnd |  |
| `c.decoder3()` | vcc, y0, y1, y2, y3, y4, y5, y6, y7, a, b, c, gnd |  |
| `c.encoder()` | vcc, y0, y1, ok, d0, d1, d2, d3, gnd |  |
| `c.bcd7()` | vcc, a, b, c, d, e, f, g, d0, d1, d2, d3, gnd |  |
| `c.half_adder()` | vcc, sum, cy, a, b, gnd |  |
| `c.full_adder()` | vcc, sum, cy, a, b, cin, gnd |  |
| `c.adder4()` | vcc, s0, s1, s2, s3, cy, a0, a1, a2, a3, b0, b1, b2, b3, cin, gnd |  |
| `c.compare2()` | vcc, lt, eq, gt, a0, a1, b0, b1, gnd |  |
| `c.comparator()` | vcc, out, plus, minus, gnd |  |
| `c.adc4()` | vcc, d0, d1, d2, d3, vin, gnd |  |
| `c.dac4()` | vcc, out, d0, d1, d2, d3, gnd |  |
| `c.schmitt()` | vcc, y, a, gnd |  |
| `c.sr_latch()` | vcc, q, nq, set, rst, gnd |  |
| `c.d_latch()` | vcc, q, nq, d, en, rst, gnd |  |
| `c.dff()` | vcc, q, nq, d, clk, rst, gnd |  |
| `c.tff()` | vcc, q, nq, t, clk, rst, gnd |  |
| `c.jkff()` | vcc, q, nq, j, k, clk, rst, gnd |  |
| `c.counter4()` | vcc, q0, q1, q2, q3, clk, rst, gnd |  |
| `c.decade()` | vcc, q0, q1, q2, q3, q4, q5, q6, q7, q8, q9, clk, rst, gnd |  |
| `c.shift8()` | vcc, q0, q1, q2, q3, q4, q5, q6, q7, d, clk, rst, gnd |  |
| `c.window_comp()` | vcc, out, lo, vin, hi, gnd |  |
| `c.half_sub()` | vcc, diff, br, a, b, gnd |  |
| `c.full_sub()` | vcc, diff, br, a, b, bin, gnd |  |
| `c.mul2()` | vcc, y0, y1, y2, y3, a0, a1, b0, b1, gnd |  |
| `c.bin_gray()` | vcc, y0, y1, y2, y3, d0, d1, d2, d3, gnd |  |
| `c.gray_bin()` | vcc, y0, y1, y2, y3, d0, d1, d2, d3, gnd |  |
| `c.parity8()` | vcc, odd, even, d0, d1, d2, d3, d4, d5, d6, d7, gnd |  |
| `c.updown()` | vcc, q0, q1, q2, q3, clk, down, en, rst, gnd |  |
| `c.register4()` | vcc, q0, q1, q2, q3, d0, d1, d2, d3, clk, en, rst, gnd |  |
