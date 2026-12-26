from python_circuit import Circuit

c = Circuit()

c.generator("G1", x=0, y=82, volts=5, hz=1, duty=50)
c.resistor("R1", x=235, y=156, ohms=1000)
c.electrolytic("C1", x=349, y=93, uf=220)
c.scope("M1", x=438, y=0, seconds=4, volts=6)

c.connect("G1.pos", "R1.a", color="#ed384d")
c.connect("R1.b", "C1.pos", color="#2977eb")
c.connect("G1.pos", "M1.a", color="#f1ac16", points=[[145,224],[651,224]])
c.connect("C1.pos", "M1.b", color="#10a8cb", points=[[365,245],[693,245]])
c.connect("G1.neg", "C1.neg", color="#333c4e", points=[[117,270],[379,270]])
c.connect("C1.neg", "M1.gnd", color="#333c4e", points=[[379,270],[735,270]])

c.show()
