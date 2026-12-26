from python_circuit import Circuit

c = Circuit()

c.uno("U1", x=0, y=24)
c.breadboard("B1", x=432, y=0)
c.led("L1", x=522, y=59, color="red")
c.resistor("R1", x=515, y=163, ohms=220, rotation=90)
c.led("L2", x=648, y=59, color="yellow")
c.resistor("R2", x=641, y=163, ohms=220, rotation=90)
c.led("L3", x=774, y=59, color="green")
c.resistor("R3", x=767, y=163, ohms=220, rotation=90)

c.connect("U1.D11", "B1.a6", color="#ed384d", points=[[167,-32],[539,-32]])
c.connect("B1.j7", "B1.bn7", color="#333c4e")
c.connect("U1.D12", "B1.a15", color="#f1ac16", points=[[153,-51],[665,-51]])
c.connect("B1.j16", "B1.bn16", color="#333c4e")
c.connect("U1.D13", "B1.a24", color="#0aa978", points=[[139,-70],[791,-70]])
c.connect("B1.j25", "B1.bn25", color="#333c4e")
c.connect("U1.GND2", "B1.bn2", color="#333c4e", points=[[203,360],[483,360]])

c.show()
