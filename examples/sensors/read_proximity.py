from python_circuit import Circuit

c = Circuit()

c.uno("U1", x=0, y=106)
c.proximity("S1", x=503, y=52, detected=False)

c.connect("U1.5V", "S1.vcc", color="#ed384d")
c.connect("U1.GND", "S1.gnd", color="#333c4e")
c.connect("S1.out", "U1.D4", color="#0aa978")

c.show()
