from python_circuit import Circuit

c = Circuit()

c.esp32("U1", x=0, y=56)
c.mcp3008("S1", x=396, y=10, zeroMv=0)
c.pot("P1", x=469, y=250, ohms=10000, value=50)

c.connect("U1.3V3", "S1.vcc", color="#ed384d")
c.connect("U1.GND", "S1.gnd", color="#333c4e")
c.connect("U1.GPIO18", "S1.sck", color="#2977eb")
c.connect("U1.GPIO19", "S1.miso", color="#0aa978")
c.connect("U1.GPIO5", "S1.cs", color="#f1ac16")
c.connect("U1.GPIO23", "S1.mosi", color="#9968ed")
c.connect("U1.3V3", "S1.vref", color="#ed384d")
c.connect("U1.3V3", "P1.a", color="#ed384d")
c.connect("U1.GND", "P1.b", color="#333c4e")
c.connect("P1.w", "S1.ch0", color="#0aa978")
c.connect("U1.GND", "S1.ch1", color="#333c4e")
c.connect("U1.GND", "S1.ch2", color="#333c4e")
c.connect("U1.GND", "S1.ch3", color="#333c4e")
c.connect("U1.GND", "S1.ch4", color="#333c4e")
c.connect("U1.GND", "S1.ch5", color="#333c4e")
c.connect("U1.GND", "S1.ch6", color="#333c4e")
c.connect("U1.GND", "S1.ch7", color="#333c4e")

c.show()
