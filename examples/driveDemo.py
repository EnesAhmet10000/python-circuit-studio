from python_circuit import Circuit

c = Circuit()

c.uno("U1", x=0, y=90)
c.h_bridge("H1", x=460, y=164)
c.motor("M1", x=654, y=32, volts=5)
c.supply("V1", x=618, y=230, volts=5)

c.connect("H1.out1", "M1.pos", color="#ed384d", points=[[513,50]])
c.connect("H1.out2", "M1.neg", color="#333c4e", points=[[541,92]])
c.connect("H1.en", "U1.D9", color="#f1ac16", points=[[527,311],[420,311],[420,15],[195,15]])
c.connect("H1.a", "U1.D8", color="#0aa978", points=[[541,330],[440,330],[440,37],[209,37]])
c.connect("H1.b", "U1.D7", color="#2977eb", points=[[555,349],[458,349],[458,59],[232,59]])
c.connect("V1.pos", "H1.vcc", color="#ed384d", points=[[756,404],[499,404]])
c.connect("V1.neg", "H1.gnd", color="#333c4e", points=[[714,377],[513,377]])
c.connect("H1.gnd", "U1.GND2", color="#333c4e", points=[[513,377],[203,377]])

c.show()
