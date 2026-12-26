from python_circuit import Circuit

c = Circuit()

c.uno("U1", x=0, y=106)
c.pressure("S1", x=503, y=52, pressure=1013)

c.connect("U1.5V", "S1.vcc", color="#ed384d")
c.connect("U1.GND", "S1.gnd", color="#333c4e")
c.connect("S1.out", "U1.A0", color="#0aa978")

c.show()
