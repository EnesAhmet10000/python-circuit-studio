from python_circuit import Circuit

c = Circuit()

c.uno("U1", x=0, y=48)
c.tmp36("T1", x=490, y=321, celsius=35)
c.nmos("Q1", x=404, y=58, threshold=2)
c.diode("D1", x=470, y=227, rotation=90)
c.relay("K1", x=546, y=188, volts=5)
c.supply("V1", x=747, y=276, volts=5)
c.fan("F1", x=751, y=30, volts=5)

c.connect("U1.5V", "D1.k", color="#ed384d", points=[[189,451],[602,451],[602,300],[508,300]])
c.connect("U1.GND3", "T1.gnd", color="#333c4e", points=[[217,427],[527,427]])
c.connect("U1.A0", "T1.out", color="#2977eb", points=[[260,402],[513,402]])
c.connect("U1.D9", "Q1.g", color="#0aa978", points=[[195,24],[380,24],[380,140]])
c.connect("U1.GND", "Q1.s", color="#333c4e", points=[[125,0],[490,0],[490,140]])
c.connect("Q1.d", "D1.a", color="#f1ac16", points=[[432,202]])
c.connect("D1.a", "K1.coil1", color="#f1ac16", points=[[528,202],[528,216]])
c.connect("T1.vcc", "D1.k", color="#ed384d", points=[[463,380],[463,272]])
c.connect("D1.k", "K1.coil2", color="#ed384d", points=[[528,272],[528,258]])
c.connect("V1.pos", "K1.com", color="#ed384d", points=[[885,412],[947,412],[947,237]])
c.connect("K1.no", "F1.pos", color="#f87a23", points=[[793,209]])
c.connect("V1.neg", "F1.neg", color="#333c4e", points=[[843,435],[970,435],[970,182],[821,182]])

c.show()
