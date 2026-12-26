from python_circuit import Circuit

c = Circuit()

c.esp32("U1", x=0, y=60)
c.ads1014("S1", x=410, y=20, zeroMv=0, gainIndex=2, address=72)
c.pot("P1", x=658, y=20, ohms=10000, value=50)

c.connect("U1.3V3", "S1.vcc", color="#ed384d")
c.connect("U1.GND", "S1.gnd", color="#333c4e")
c.connect("U1.GPIO21", "S1.sda", color="#0aa978")
c.connect("U1.GPIO22", "S1.scl", color="#2977eb")
c.connect("U1.3V3", "P1.a", color="#ed384d")
c.connect("U1.GND", "P1.b", color="#333c4e")
c.connect("P1.w", "S1.p", color="#0aa978")
c.connect("U1.GND", "S1.n", color="#333c4e")

c.show()
