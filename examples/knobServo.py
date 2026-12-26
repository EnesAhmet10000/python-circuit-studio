from python_circuit import Circuit

c = Circuit()

c.uno("U1", x=0, y=135)
c.mg996r("M1", x=-245, y=0)
c.supply("V1", x=-255, y=238, volts=5)
c.pot("P1", x=458, y=223, ohms=10000, value=50)

c.connect("V1.pos", "M1.vcc", color="#ed384d")
c.connect("V1.neg", "M1.gnd", color="#333c4e")
c.connect("V1.neg", "U1.GND2", color="#333c4e")
c.connect("U1.D9", "M1.sig", color="#f1ac16")
c.connect("U1.5V", "P1.b", color="#ed384d")
c.connect("U1.GND3", "P1.a", color="#333c4e")
c.connect("U1.A0", "P1.w", color="#0aa978")

c.show()
