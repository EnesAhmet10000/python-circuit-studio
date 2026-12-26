from python_circuit import Circuit

c = Circuit()

c.mega("U1", x=0, y=75)
c.lcd2004("M1", x=832, y=0, address=39)

c.connect("U1.5V", "M1.vcc", color="#ed384d")
c.connect("U1.GND", "M1.gnd", color="#333c4e")
c.connect("U1.D20", "M1.sda", color="#0aa978")
c.connect("U1.D21", "M1.scl", color="#2977eb")

c.show()
