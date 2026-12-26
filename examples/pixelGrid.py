from python_circuit import Circuit

c = Circuit()

c.uno("U1", x=0, y=92)
c.pixel_matrix8("P1", x=530, y=100)
c.supply("V1", x=398, y=393, volts=5)
c.resistor("R1", x=407, y=27, ohms=330)

c.connect("U1.D6", "R1.a", color="#0aa978")
c.connect("R1.b", "P1.din", color="#0aa978")
c.connect("U1.GND", "V1.neg", color="#333c4e")
c.connect("V1.pos", "P1.vcc", color="#ed384d")
c.connect("V1.neg", "P1.gnd", color="#333c4e")

c.show()
