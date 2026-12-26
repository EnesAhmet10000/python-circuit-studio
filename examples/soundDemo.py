from python_circuit import Circuit

c = Circuit()

c.uno("U1", x=0, y=84)
c.speaker("SP1", x=468, y=30, ohms=8, volume=70)
c.buzzer("BZ1", x=608, y=65, hz=1047, volume=55)
c.resistor("R1", x=463, y=196, ohms=220, rotation=90)
c.resistor("R2", x=589, y=196, ohms=100, rotation=90)

c.connect("U1.D9", "R1.b", color="#2977eb", points=[[195,30],[408,30],[408,264],[501,264]])
c.connect("R1.a", "SP1.pos", color="#2977eb")
c.connect("U1.D8", "R2.b", color="#0aa978", points=[[209,55],[381,55],[381,290],[627,290]])
c.connect("R2.a", "BZ1.pos", color="#0aa978")
c.connect("SP1.neg", "U1.GND2", color="#333c4e", points=[[529,389],[203,389]])
c.connect("BZ1.neg", "U1.GND3", color="#333c4e", points=[[655,415],[217,415]])

c.show()
