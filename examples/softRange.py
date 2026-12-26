from python_circuit import Circuit

c = Circuit()

c.nano("U1", x=0, y=55)
c.us100_uart("S1", x=425, y=24, rangeMm=450, celsius=24)

c.connect("U1.5V", "S1.vcc", color="#ed384d")
c.connect("U1.GND", "S1.gnd", color="#333c4e")
c.connect("U1.D10", "S1.tx", color="#2977eb")
c.connect("U1.D11", "S1.rx", color="#0aa978")

c.show()
