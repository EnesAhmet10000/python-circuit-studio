from python_circuit import Circuit

c = Circuit()

c.uno("U1", x=0, y=135)
c.ping("S1", x=435, y=28, rangeMm=450)

c.connect("U1.5V", "S1.vcc", color="#ed384d")
c.connect("U1.GND3", "S1.gnd", color="#333c4e")
c.connect("U1.D4", "S1.data", color="#2977eb")

c.show()
