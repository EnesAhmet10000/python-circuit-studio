from circuitflow import Circuit

c = Circuit()
c.aa("B1", x=95, y=297, volts=3)
c.resistor("R1", x=79, y=175, ohms=220, rotation=90)
c.led("L1", x=100, y=0, color="red")

c.connect("B1.pos", "R1.b", color="#ed384d")
c.connect("R1.a", "L1.a")
c.connect("L1.k", "B1.neg", color="#333c4e", points=[[131,94],[173,94]])
c.show()