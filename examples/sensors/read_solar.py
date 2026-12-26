from python_circuit import Circuit

c = Circuit()

c.uno("U1", x=0, y=106)
c.solar("S1", x=503, y=52, lux=50000)
c.resistor("R1", x=510, y=240, ohms=47000)
c.resistor("R2", x=510, y=329, ohms=10000)

c.connect("S1.pos", "R1.a", color="#ed384d")
c.connect("R1.b", "R2.a", color="#0aa978")
c.connect("R1.b", "U1.A0", color="#0aa978")
c.connect("R2.b", "U1.GND", color="#333c4e")
c.connect("S1.neg", "U1.GND", color="#333c4e")

c.show()
