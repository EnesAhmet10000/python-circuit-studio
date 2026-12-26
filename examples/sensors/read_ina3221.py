from python_circuit import Circuit

c = Circuit()

c.esp32("U1", x=0, y=60)
c.ina3221("S1", x=410, y=20, zeroMa=0, address=64)
c.resistor("R1", x=730, y=32, ohms=100)
c.rheostat("RV1", x=920, y=32, ohms=400, value=50)
c.resistor("R2", x=730, y=142, ohms=220)
c.resistor("R3", x=730, y=252, ohms=470)

c.connect("U1.3V3", "S1.vcc", color="#ed384d")
c.connect("U1.GND", "S1.gnd", color="#333c4e")
c.connect("U1.GPIO21", "S1.sda", color="#0aa978")
c.connect("U1.GPIO22", "S1.scl", color="#2977eb")
c.connect("U1.3V3", "S1.p1", color="#ed384d")
c.connect("S1.n1", "R1.a", color="#f1ac16")
c.connect("R1.b", "RV1.a", color="#2977eb")
c.connect("RV1.b", "U1.GND", color="#333c4e")
c.connect("U1.3V3", "S1.p2", color="#ed384d")
c.connect("S1.n2", "R2.a", color="#f1ac16")
c.connect("R2.b", "U1.GND", color="#333c4e")
c.connect("U1.3V3", "S1.p3", color="#ed384d")
c.connect("S1.n3", "R3.a", color="#f1ac16")
c.connect("R3.b", "U1.GND", color="#333c4e")

c.show()
