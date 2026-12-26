from python_circuit import Circuit

c = Circuit()

c.uno("U1", x=0, y=90)
c.uln2003("D1", x=470, y=98)
c.byj48("M1", x=738, y=114)
c.supply("V1", x=467, y=382, volts=5)

c.connect("U1.GND2", "D1.gnd", color="#333c4e")
c.connect("D1.gnd", "V1.neg", color="#333c4e")
c.connect("V1.pos", "D1.vcc", color="#ed384d")
c.connect("U1.D8", "D1.in1", color="#0aa978")
c.connect("D1.out1", "M1.c1", color="#0aa978")
c.connect("U1.D9", "D1.in2", color="#2977eb")
c.connect("D1.out2", "M1.c2", color="#2977eb")
c.connect("U1.D10", "D1.in3", color="#f1ac16")
c.connect("D1.out3", "M1.c3", color="#f1ac16")
c.connect("U1.D11", "D1.in4", color="#af59d0")
c.connect("D1.out4", "M1.c4", color="#af59d0")
c.connect("D1.vcc", "M1.com", color="#ed384d")

c.show()
