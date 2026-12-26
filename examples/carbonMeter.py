from python_circuit import Circuit

c = Circuit()

c.esp32("U1", x=0, y=106)
c.scd43("S1", x=450, y=24, carbon=420, celsius=24, humidity=50, address=98)
c.lcd1602("M1", x=448, y=252, address=39)

c.connect("U1.3V3", "S1.vcc", color="#ed384d")
c.connect("U1.GND", "S1.gnd", color="#333c4e")
c.connect("U1.GPIO21", "S1.sda", color="#0aa978")
c.connect("U1.GPIO22", "S1.scl", color="#2977eb")
c.connect("U1.3V3", "M1.vcc", color="#ed384d")
c.connect("U1.GND", "M1.gnd", color="#333c4e")
c.connect("U1.GPIO21", "M1.sda", color="#0aa978")
c.connect("U1.GPIO22", "M1.scl", color="#2977eb")

c.show()
