from python_circuit import Circuit

c = Circuit()

c.uno("U1", x=0, y=106)
c.thermocouple("S1", x=503, y=52, celsius=100)
c.amplifier("A1", x=479, y=224, voltageGain=300)

c.connect("S1.pos", "A1.plus", color="#f1ac16")
c.connect("S1.neg", "A1.minus", color="#2977eb")
c.connect("A1.minus", "U1.GND", color="#333c4e")
c.connect("A1.vcc", "U1.5V", color="#ed384d")
c.connect("A1.gnd", "U1.GND", color="#333c4e")
c.connect("A1.out", "U1.A0", color="#0aa978")

c.show()
