from python_circuit import Circuit

c = Circuit()

c.esp32("U1", x=0, y=114)
c.pca9685("X1", x=409, y=72, address=64)
c.resistor("R1", x=735, y=112, ohms=330)
c.led("L1", x=925, y=55, color="red")

c.connect("U1.3V3", "X1.vcc", color="#ed384d")
c.connect("U1.GND", "X1.gnd", color="#333c4e")
c.connect("U1.GPIO21", "X1.sda", color="#0aa978")
c.connect("U1.GPIO22", "X1.scl", color="#2977eb")
c.connect("X1.p0", "R1.a", color="#f1ac16")
c.connect("R1.b", "L1.a", color="#ed384d")
c.connect("L1.k", "U1.GND", color="#333c4e")

c.show()
