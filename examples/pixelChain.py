from python_circuit import Circuit

c = Circuit()

c.uno("U1", x=0, y=92)
c.strip8("P1", x=530, y=100)
c.supply("V1", x=398, y=393, volts=5)
c.resistor("R1", x=407, y=27, ohms=330)
c.ring12("P2", x=610, y=242)

c.connect("U1.D6", "R1.a", color="#0aa978")
c.connect("R1.b", "P1.din", color="#0aa978")
c.connect("U1.GND", "V1.neg", color="#333c4e")
c.connect("V1.pos", "P1.vcc", color="#ed384d")
c.connect("V1.neg", "P1.gnd", color="#333c4e")
c.connect("V1.pos", "P2.vcc", color="#ed384d")
c.connect("V1.neg", "P2.gnd", color="#333c4e")
c.connect("P1.dout", "P2.din", color="#2977eb")

c.show()
