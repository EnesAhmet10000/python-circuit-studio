from python_circuit import Circuit

c = Circuit()

c.uno("U1", x=0, y=24)
c.ldr("A", x=478, y=23, lux=200)
c.resistor("R1", x=460, y=164, ohms=10000, rotation=90)
c.led("L1", x=654, y=16, color="red")
c.resistor("R2", x=647, y=164, ohms=220, rotation=90)

c.connect("U1.5V", "A.a", color="#ed384d", points=[[189,342],[430,342],[430,82]])
c.connect("A.b", "R1.a", color="#2977eb", points=[[498,102]])
c.connect("U1.A0", "R1.a", color="#2977eb", points=[[260,318],[466,318],[466,139]])
c.connect("R1.b", "U1.GND2", color="#333c4e", points=[[498,379],[203,379]])
c.connect("U1.D13", "L1.a", color="#0aa978", points=[[139,-35],[623,-35],[623,81]])
c.connect("L1.k", "R2.a", color="#f1ac16")
c.connect("R2.b", "R1.b", color="#333c4e", points=[[685,379],[498,379]])

c.show()
