from python_circuit import Circuit

c = Circuit()

c.esp32("U1", x=0, y=56)
c.max31855("S1", x=396, y=10, probeC=125, junctionC=25)

c.connect("U1.3V3", "S1.vcc", color="#ed384d")
c.connect("U1.GND", "S1.gnd", color="#333c4e")
c.connect("U1.GPIO18", "S1.sck", color="#2977eb")
c.connect("U1.GPIO19", "S1.miso", color="#0aa978")
c.connect("U1.GPIO5", "S1.cs", color="#f1ac16")

c.show()
