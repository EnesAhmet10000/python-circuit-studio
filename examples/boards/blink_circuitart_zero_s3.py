from python_circuit import Circuit

c = Circuit()

c.circuitart_zero_s3("U1", x=0, y=55)
c.resistor("R1", x=448, y=22, ohms=330)
c.led("L1", x=553, y=85, color="red")

c.connect("U1.GPIO2", "R1.a", color="#0aa978")
c.connect("R1.b", "L1.a", color="#ed384d")
c.connect("L1.k", "U1.GND", color="#333c4e")

c.show()
