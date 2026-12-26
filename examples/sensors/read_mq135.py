from python_circuit import Circuit

c = Circuit()

c.uno("U1", x=0, y=106)
c.mq135("S1", x=503, y=52, responsePct=30, tripPct=55)

c.connect("U1.5V", "S1.vcc", color="#ed384d")
c.connect("U1.GND", "S1.gnd", color="#333c4e")
c.connect("S1.ao", "U1.A0", color="#0aa978")
c.connect("S1.do", "U1.D4", color="#2977eb")

c.show()
