from python_circuit import Circuit

c = Circuit()

c.uno("U1", x=0, y=106)
c.ntc("S1", x=503, y=52, celsius=25, ohms=10000)
c.resistor("R1", x=533, y=237, ohms=10000)

c.connect("U1.5V", "S1.a", color="#ed384d")
c.connect("S1.b", "U1.A0", color="#0aa978")
c.connect("U1.A0", "R1.a", color="#0aa978")
c.connect("R1.b", "U1.GND", color="#333c4e")

c.show()
