from python_circuit import Circuit

c = Circuit()

c.uno("U1", x=0, y=106)
c.photodiode("S1", x=503, y=52, lux=200)
c.resistor("R1", x=533, y=237, ohms=10000)

c.connect("U1.5V", "S1.k", color="#ed384d")
c.connect("S1.a", "U1.A0", color="#0aa978")
c.connect("U1.A0", "R1.a", color="#0aa978")
c.connect("R1.b", "U1.GND", color="#333c4e")

c.show()
