from python_circuit import Circuit

c = Circuit()

c.esp32("U1", x=0, y=112)
c.vl53l5cx("S1", x=446, y=10, zone0Mm=1800, zone1Mm=1800, zone2Mm=1800, zone3Mm=1800, zone4Mm=1800, zone5Mm=1800, zone6Mm=1800, zone7Mm=1800, zone8Mm=1800, zone9Mm=1800, zone10Mm=1800, zone11Mm=1800, zone12Mm=1800, zone13Mm=1800, zone14Mm=1800, zone15Mm=1800, zone16Mm=1800, zone17Mm=1800, zone18Mm=450, zone19Mm=450, zone20Mm=450, zone21Mm=450, zone22Mm=1800, zone23Mm=1800, zone24Mm=1800, zone25Mm=1800, zone26Mm=450, zone27Mm=450, zone28Mm=450, zone29Mm=450, zone30Mm=1800, zone31Mm=1800, zone32Mm=1800, zone33Mm=1800, zone34Mm=450, zone35Mm=450, zone36Mm=450, zone37Mm=450, zone38Mm=1800, zone39Mm=1800, zone40Mm=1800, zone41Mm=1800, zone42Mm=450, zone43Mm=450, zone44Mm=450, zone45Mm=450, zone46Mm=1800, zone47Mm=1800, zone48Mm=1800, zone49Mm=1800, zone50Mm=1800, zone51Mm=1800, zone52Mm=1800, zone53Mm=1800, zone54Mm=1800, zone55Mm=1800, zone56Mm=1800, zone57Mm=1800, zone58Mm=1800, zone59Mm=1800, zone60Mm=1800, zone61Mm=1800, zone62Mm=1800, zone63Mm=1800, address=41)
c.ssd1306("M1", x=416, y=238, address=60)

c.connect("U1.3V3", "S1.vcc", color="#ed384d")
c.connect("U1.GND", "S1.gnd", color="#333c4e")
c.connect("U1.GPIO21", "S1.sda", color="#0aa978")
c.connect("U1.GPIO22", "S1.scl", color="#2977eb")
c.connect("U1.3V3", "M1.vcc", color="#ed384d")
c.connect("U1.GND", "M1.gnd", color="#333c4e")
c.connect("U1.GPIO21", "M1.sda", color="#0aa978")
c.connect("U1.GPIO22", "M1.scl", color="#2977eb")

c.show()
