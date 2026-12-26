from python_circuit import Circuit

c = Circuit()

c.esp32("U1", x=0, y=112)
c.pca9542a("X1", x=408, y=138, address=112)
c.lcd1602("M1", x=720, y=0, address=39)
c.lcd1602("M2", x=720, y=252, address=39)

c.connect("U1.3V3", "X1.vcc", color="#ed384d")
c.connect("U1.GND", "X1.gnd", color="#333c4e")
c.connect("U1.GPIO21", "X1.sda", color="#0aa978")
c.connect("U1.GPIO22", "X1.scl", color="#2977eb")
c.connect("U1.3V3", "M1.vcc", color="#ed384d")
c.connect("U1.GND", "M1.gnd", color="#333c4e")
c.connect("X1.sd0", "M1.sda", color="#0aa978")
c.connect("X1.sc0", "M1.scl", color="#2977eb")
c.connect("U1.3V3", "M2.vcc", color="#ed384d")
c.connect("U1.GND", "M2.gnd", color="#333c4e")
c.connect("X1.sd1", "M2.sda", color="#0aa978")
c.connect("X1.sc1", "M2.scl", color="#2977eb")

c.show()
