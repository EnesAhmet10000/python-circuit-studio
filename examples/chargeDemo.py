from python_circuit import Circuit

c = Circuit()

c.supply("V1", x=0, y=15, volts=5)
c.resistor("R1", x=232, y=106, ohms=4700)
c.electrolytic("C1", x=340, y=43, uf=1000)
c.meter("M1", x=480, y=0)

c.connect("V1.pos", "R1.a", color="#ed384d")
c.connect("R1.b", "C1.pos", color="#2977eb")
c.connect("C1.pos", "M1.pos", color="#2977eb", points=[[356,174],[580,174]])
c.connect("V1.neg", "C1.neg", color="#333c4e", points=[[96,211],[370,211]])
c.connect("C1.neg", "M1.neg", color="#333c4e", points=[[370,211],[510,211]])

c.show()
