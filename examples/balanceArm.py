from python_circuit import Circuit

c = Circuit()

c.uno("U1", x=0, y=130)
c.bmi160("S1", x=480, y=16, ax=0, ay=0, az=1, gx=0, gy=0, gz=0, address=104)
c.sg90("M1", x=-236, y=0)
c.supply("V1", x=-248, y=231, volts=5)

c.connect("U1.3V3", "S1.vcc", color="#ed384d")
c.connect("U1.GND", "S1.gnd", color="#333c4e")
c.connect("U1.A4", "S1.sda", color="#0aa978")
c.connect("U1.A5", "S1.scl", color="#2977eb")
c.connect("V1.pos", "M1.vcc", color="#ed384d")
c.connect("V1.neg", "M1.gnd", color="#333c4e")
c.connect("V1.neg", "U1.GND2", color="#333c4e")
c.connect("U1.D9", "M1.sig", color="#f1ac16")

c.show()
