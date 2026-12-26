from python_circuit import Circuit

c = Circuit()

c.uno("U1", x=0, y=90)
c.drv8825("D1", x=470, y=98)
c.nema17_09("M1", x=738, y=114)
c.supply("V1", x=467, y=382, volts=12)

c.connect("U1.GND2", "D1.gnd", color="#333c4e")
c.connect("D1.gnd", "V1.neg", color="#333c4e")
c.connect("V1.pos", "D1.vmot", color="#ed384d")
c.connect("D1.a1", "M1.a1", color="#0aa978")
c.connect("D1.a2", "M1.a2", color="#2977eb")
c.connect("D1.b1", "M1.b1", color="#f1ac16")
c.connect("D1.b2", "M1.b2", color="#af59d0")
c.connect("U1.D2", "D1.step", color="#0aa978")
c.connect("U1.D3", "D1.dir", color="#2977eb")
c.connect("U1.D4", "D1.en", color="#f1ac16")
c.connect("U1.5V", "D1.reset", color="#ed384d")
c.connect("D1.reset", "D1.sleep", color="#ed384d")
c.connect("D1.reset", "D1.ms2", color="#ed384d")

c.show()
