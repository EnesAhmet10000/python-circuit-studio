from python_circuit import Circuit

c = Circuit()

c.esp32("U1", x=0, y=60)
c.sen69c("S1", x=410, y=20, pm1=8, pm25=15, pm4=18, pm10=22, humidity=50, celsius=24, vocIndex=100, noxIndex=5, hchoPpb=18, carbon=420, address=107)

c.connect("U1.3V3", "S1.vcc", color="#ed384d")
c.connect("U1.GND", "S1.gnd", color="#333c4e")
c.connect("U1.GPIO21", "S1.sda", color="#0aa978")
c.connect("U1.GPIO22", "S1.scl", color="#2977eb")

c.show()
