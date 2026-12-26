from python_circuit import Circuit

c = Circuit()

c.supply("V1", x=0, y=140, volts=12)
c.resistor("R1", x=264, y=84, ohms=1000)
c.resistor("R2", x=406, y=84, ohms=2000)
c.meter("M1", x=514, y=125)

c.connect("V1.pos", "R1.a", color="#ed384d", points=[[212,241],[212,94]])
c.connect("R1.b", "R2.a", color="#2977eb")
c.connect("R2.b", "V1.neg", color="#333c4e", points=[[505,94],[505,336],[96,336]])
c.connect("M1.neg", "R2.b", color="#333c4e", points=[[544,94]])
c.connect("M1.pos", "R1.b", color="#ed384d", points=[[614,38],[337,38]])

c.show()
