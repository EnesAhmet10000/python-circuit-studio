from python_circuit import Circuit

c = Circuit()

c.supply("V1", x=0, y=39, volts=5)
c.pir("P1", x=227, y=0, motion=True)
c.resistor("R1", x=405, y=143, ohms=330)
c.led("L1", x=525, y=88, color="green")

c.connect("V1.pos", "P1.vcc", color="#ed384d", points=[[138,189],[279,189]])
c.connect("V1.neg", "P1.gnd", color="#333c4e", points=[[96,223],[293,223]])
c.connect("P1.out", "R1.a", color="#0aa978")
c.connect("R1.b", "L1.a", color="#0aa978")
c.connect("L1.k", "P1.gnd", color="#333c4e", points=[[556,223],[293,223]])

c.show()
