from python_circuit import Circuit

c = Circuit()

c.esp32("U1", x=0, y=114)
c.pca9685("X1", x=409, y=72, address=64)
c.supply("V1", x=738, y=421, volts=5)
c.sg90("M1", x=774, y=12)
c.mg996r("M2", x=774, y=217)

c.connect("U1.3V3", "X1.vcc", color="#ed384d")
c.connect("U1.GND", "X1.gnd", color="#333c4e")
c.connect("U1.GPIO21", "X1.sda", color="#0aa978")
c.connect("U1.GPIO22", "X1.scl", color="#2977eb")
c.connect("V1.neg", "U1.GND", color="#333c4e")
c.connect("X1.p0", "M1.sig", color="#f1ac16")
c.connect("V1.pos", "M1.vcc", color="#ed384d")
c.connect("V1.neg", "M1.gnd", color="#333c4e")
c.connect("X1.p15", "M2.sig", color="#0aa978")
c.connect("V1.pos", "M2.vcc", color="#ed384d")
c.connect("V1.neg", "M2.gnd", color="#333c4e")

c.show()
