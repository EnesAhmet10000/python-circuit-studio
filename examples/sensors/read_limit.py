from python_circuit import Circuit

c = Circuit()

c.uno("U1", x=0, y=106)
c.limit("S1", x=503, y=52, closed=False)
c.resistor("R1", x=553, y=261, ohms=10000)

c.connect("U1.5V", "S1.a", color="#ed384d")
c.connect("S1.b", "U1.D4", color="#0aa978")
c.connect("S1.b", "R1.a", color="#0aa978")
c.connect("R1.b", "U1.GND", color="#333c4e")

c.show()
