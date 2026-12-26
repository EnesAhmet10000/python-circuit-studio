from python_circuit import Circuit

c = Circuit()

c.esp32("U1", x=0, y=106)
c.sen66("S1", x=450, y=24, pm1=8, pm25=15, pm4=18, pm10=22, humidity=50, celsius=24, vocIndex=100, noxIndex=5, carbon=420, address=107)
c.resistor("R1", x=665, y=78, ohms=330)
c.led("L1", x=835, y=38, color="red")
c.ssd1306("M1", x=448, y=252, address=60)

c.connect("U1.3V3", "S1.vcc", color="#ed384d")
c.connect("U1.GND", "S1.gnd", color="#333c4e")
c.connect("U1.GPIO21", "S1.sda", color="#0aa978")
c.connect("U1.GPIO22", "S1.scl", color="#2977eb")
c.connect("U1.GPIO25", "R1.a", color="#f1ac16")
c.connect("R1.b", "L1.a", color="#ed384d")
c.connect("L1.k", "U1.GND", color="#333c4e")
c.connect("U1.3V3", "M1.vcc", color="#ed384d")
c.connect("U1.GND", "M1.gnd", color="#333c4e")
c.connect("U1.GPIO21", "M1.sda", color="#0aa978")
c.connect("U1.GPIO22", "M1.scl", color="#2977eb")

c.show()
