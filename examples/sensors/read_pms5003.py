from python_circuit import Circuit

c = Circuit()

c.mega("U1", x=0, y=56)
c.pms5003("S1", x=810, y=10, pm1=8, pm25=15, pm10=22)

c.connect("U1.5V", "S1.vcc", color="#ed384d")
c.connect("U1.GND", "S1.gnd", color="#333c4e")
c.connect("U1.D19", "S1.tx", color="#2977eb")

c.show()
