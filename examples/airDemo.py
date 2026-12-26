from python_circuit import Circuit

c = Circuit()

c.uno("U1", x=0, y=65)
c.co2("S1", x=411, y=168, carbon=420)
c.traffic_led("L1", x=572, y=80)

c.connect("U1.5V", "S1.vcc", color="#ed384d", points=[[189,397],[439,397]])
c.connect("U1.GND2", "S1.gnd", color="#333c4e", points=[[203,370],[467,370]])
c.connect("U1.A0", "S1.out", color="#2977eb", points=[[260,345],[453,345]])
c.connect("U1.GND3", "L1.gnd", color="#333c4e", points=[[217,424],[628,424]])
c.connect("U1.D8", "L1.r", color="#ed384d", points=[[209,4],[548,4],[548,290],[586,290]])
c.connect("U1.D7", "L1.y", color="#f1ac16", points=[[232,26],[531,26],[531,310],[600,310]])
c.connect("U1.D6", "L1.g", color="#0aa978", points=[[246,48],[514,48],[514,330],[614,330]])

c.show()
