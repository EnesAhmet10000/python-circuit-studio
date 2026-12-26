from python_circuit import Circuit

c = Circuit()

c.esp32("U1", x=0, y=112)
c.tca9548a("X1", x=408, y=46, address=112)
c.bme280("S1", x=742, y=12, celsius=21, humidity=45, pressure=1013, address=118)
c.bme280("S2", x=742, y=242, celsius=32, humidity=76, pressure=1013, address=118)

c.connect("U1.3V3", "X1.vcc", color="#ed384d")
c.connect("U1.GND", "X1.gnd", color="#333c4e")
c.connect("U1.GPIO21", "X1.sda", color="#0aa978")
c.connect("U1.GPIO22", "X1.scl", color="#2977eb")
c.connect("U1.3V3", "S1.vcc", color="#ed384d")
c.connect("U1.GND", "S1.gnd", color="#333c4e")
c.connect("X1.sd0", "S1.sda", color="#0aa978")
c.connect("X1.sc0", "S1.scl", color="#2977eb")
c.connect("U1.3V3", "S2.vcc", color="#ed384d")
c.connect("U1.GND", "S2.gnd", color="#333c4e")
c.connect("X1.sd1", "S2.sda", color="#0aa978")
c.connect("X1.sc1", "S2.scl", color="#2977eb")

c.show()
