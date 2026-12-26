from python_circuit import Circuit

c = Circuit()

c.mega("U1", x=0, y=56)
c.mhz19b("S1", x=810, y=10, carbon=420)

c.connect("U1.5V", "S1.vcc", color="#ed384d")
c.connect("U1.GND", "S1.gnd", color="#333c4e")
c.connect("U1.D19", "S1.tx", color="#2977eb")
c.connect("U1.D18", "S1.rx", color="#0aa978")

c.show()
