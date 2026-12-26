from python_circuit import Circuit

c = Circuit()

c.battery("V1", x=30, y=120, volts=9)
c.toggle("S1", x=195, y=10, closed=True)
c.resistor("R1", x=351, y=48, ohms=470)
c.led("L1", x=505, y=99, color="blue")

c.connect("V1.pos", "S1.a", color="#ed384d", points=[[55,58]])
c.connect("S1.b", "R1.a", color="#ed384d")
c.connect("R1.b", "L1.a", color="#2977eb", points=[[466,58],[466,164]])
c.connect("L1.k", "V1.neg", color="#333c4e", points=[[536,292],[150,292],[150,125]])

c.show()
