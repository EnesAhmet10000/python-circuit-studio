from python_circuit import Circuit

c = Circuit()

c.uno("U1", x=0, y=75)
c.lcd1602("M1", x=476, y=0, address=39)
c.dht22("S1", x=492, y=234, celsius=24, humidity=50)

c.connect("U1.5V", "M1.vcc", color="#ed384d")
c.connect("U1.GND", "M1.gnd", color="#333c4e")
c.connect("U1.A4", "M1.sda", color="#0aa978")
c.connect("U1.A5", "M1.scl", color="#2977eb")
c.connect("U1.5V", "S1.vcc", color="#ed384d")
c.connect("U1.GND", "S1.gnd", color="#333c4e")
c.connect("U1.D4", "S1.data", color="#0aa978")

c.show()
