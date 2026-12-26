from python_circuit import Circuit

c = Circuit()

c.nano("U1", x=0, y=75)
c.ssd1306_32("M1", x=400, y=0, address=60)

c.connect("U1.5V", "M1.vcc", color="#ed384d")
c.connect("U1.GND", "M1.gnd", color="#333c4e")
c.connect("U1.A4", "M1.sda", color="#0aa978")
c.connect("U1.A5", "M1.scl", color="#2977eb")

c.show()
