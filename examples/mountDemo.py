from python_circuit import Circuit

c = Circuit()

c.breadboard("B1", x=0, y=0)
c.resistor("R1", x=181, y=163, ohms=220, rotation=90)
c.aa("V1", x=560, y=168, volts=3)
c.led("L1", x=575, y=14, color="red")

c.connect("B1.a15", "B1.tn15", color="#333c4e")
c.connect("B1.j14", "B1.bp14", color="#ed384d")
c.connect("V1.neg", "B1.tn30", color="#333c4e", points=[[638,42]])
c.connect("V1.pos", "B1.bp30", color="#ed384d", points=[[582,144],[518,144],[518,276]])

c.show()
