from python_circuit import Circuit

c = Circuit()

c.uno("U1", x=0, y=106)
c.sht41("S1", x=450, y=24, celsius=24, humidity=50, address=68)
c.resistor("R1", x=665, y=78, ohms=330)
c.led("L1", x=835, y=38, color="red")
c.pot("P1", x=480, y=265, ohms=10000, value=60)

c.connect("U1.3V3", "S1.vcc", color="#ed384d")
c.connect("U1.GND", "S1.gnd", color="#333c4e")
c.connect("U1.A4", "S1.sda", color="#0aa978")
c.connect("U1.A5", "S1.scl", color="#2977eb")
c.connect("U1.D6", "R1.a", color="#f1ac16")
c.connect("R1.b", "L1.a", color="#ed384d")
c.connect("L1.k", "U1.GND", color="#333c4e")
c.connect("U1.5V", "P1.a", color="#ed384d")
c.connect("U1.GND", "P1.b", color="#333c4e")
c.connect("P1.w", "U1.A0", color="#9366d3")

c.show()
