from python_circuit import Circuit

c = Circuit()

c.esp32("U1", x=0, y=106)
c.sht35("S1", x=450, y=24, celsius=24, humidity=50, address=69)
c.sht45("S2", x=675, y=24, celsius=18, humidity=50, address=68)
c.lcd1602("M1", x=448, y=252, address=39)

c.connect("U1.3V3", "S1.vcc", color="#ed384d")
c.connect("U1.GND", "S1.gnd", color="#333c4e")
c.connect("U1.GPIO21", "S1.sda", color="#0aa978")
c.connect("U1.GPIO22", "S1.scl", color="#2977eb")
c.connect("U1.3V3", "S2.vcc", color="#ed384d")
c.connect("U1.GND", "S2.gnd", color="#333c4e")
c.connect("U1.GPIO21", "S2.sda", color="#0aa978")
c.connect("U1.GPIO22", "S2.scl", color="#2977eb")
c.connect("U1.3V3", "M1.vcc", color="#ed384d")
c.connect("U1.GND", "M1.gnd", color="#333c4e")
c.connect("U1.GPIO21", "M1.sda", color="#0aa978")
c.connect("U1.GPIO22", "M1.scl", color="#2977eb")

c.show()
