from python_circuit import Circuit

c = Circuit()

c.sine("S1", x=0, y=0, volts=4, hz=1, offset=0)
c.triangle("T1", x=202, y=0, volts=3, hz=2, offset=0)
c.scope("OSC", x=425, y=0, seconds=3, volts=5)

c.connect("S1.pos", "OSC.a", color="#f1ac16", points=[[111,226],[638,226]])
c.connect("T1.pos", "OSC.b", color="#2977eb", points=[[313,255],[680,255]])
c.connect("S1.neg", "T1.neg", color="#333c4e", points=[[132,154],[334,154]])
c.connect("T1.neg", "OSC.gnd", color="#333c4e", points=[[334,285],[722,285]])

c.show()
