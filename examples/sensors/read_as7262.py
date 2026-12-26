from python_circuit import Circuit

c = Circuit()

c.esp32("U1", x=0, y=60)
c.as7262("S1", x=410, y=20, violetLevel=100, blueLevel=150, greenLevel=450, yellowLevel=570, orangeLevel=690, redLevel=800, address=73)

c.connect("U1.3V3", "S1.vcc", color="#ed384d")
c.connect("U1.GND", "S1.gnd", color="#333c4e")
c.connect("U1.GPIO21", "S1.sda", color="#0aa978")
c.connect("U1.GPIO22", "S1.scl", color="#2977eb")

c.show()
