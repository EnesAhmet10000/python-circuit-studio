from python_circuit import Circuit

c = Circuit()

c.nano("U1", x=0, y=60)
c.dht22("S1", x=392, y=20, celsius=24, humidity=50)

c.connect("U1.5V", "S1.vcc", color="#ed384d")
c.connect("U1.GND", "S1.gnd", color="#333c4e")
c.connect("U1.D4", "S1.data", color="#0aa978")

c.show()
