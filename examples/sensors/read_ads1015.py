from python_circuit import Circuit

c = Circuit()

c.esp32("U1", x=0, y=60)
c.ads1015("S1", x=410, y=20, zeroMv=0, gainIndex=2, address=72)
c.pot("P1", x=658, y=20, ohms=10000, value=50)
c.pot("P2", x=658, y=180, ohms=10000, value=25)

c.connect("U1.3V3", "S1.vcc", color="#ed384d")
c.connect("U1.GND", "S1.gnd", color="#333c4e")
c.connect("U1.GPIO21", "S1.sda", color="#0aa978")
c.connect("U1.GPIO22", "S1.scl", color="#2977eb")
c.connect("U1.3V3", "P1.a", color="#ed384d")
c.connect("U1.GND", "P1.b", color="#333c4e")
c.connect("P1.w", "S1.a0", color="#0aa978")
c.connect("U1.GND", "S1.a1", color="#333c4e")
c.connect("U1.3V3", "P2.a", color="#ed384d")
c.connect("U1.GND", "P2.b", color="#333c4e")
c.connect("P2.w", "S1.a2", color="#f1ac16")
c.connect("U1.GND", "S1.a3", color="#333c4e")

c.show()
