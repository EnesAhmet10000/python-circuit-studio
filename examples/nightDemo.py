from python_circuit import Circuit

c = Circuit()

c.battery("B1", x=40, y=150, volts=9)
c.resistor("R1", x=220, y=40, ohms=10000)
c.ldr("LDR1", x=235, y=260, lux=200)
c.nmos("Q1", x=420, y=240, threshold=4)
c.lamp("L1", x=415, y=40, ohms=100)

c.connect("B1.pos", "R1.a", color="#ed384d")
c.connect("R1.b", "LDR1.a", color="#2977eb")
c.connect("R1.b", "Q1.g", color="#2977eb")
c.connect("LDR1.b", "B1.neg", color="#333c4e")
c.connect("B1.pos", "L1.a", color="#ed384d")
c.connect("L1.b", "Q1.d", color="#ef8c18")
c.connect("Q1.s", "B1.neg", color="#333c4e")

c.show()
