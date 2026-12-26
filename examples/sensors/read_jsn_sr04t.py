from python_circuit import Circuit

c = Circuit()

c.mega("U1", x=0, y=60)
c.jsn_sr04t("S1", x=824, y=20, rangeMm=450)

c.connect("U1.5V", "S1.vcc", color="#ed384d")
c.connect("U1.GND", "S1.gnd", color="#333c4e")
c.connect("U1.D4", "S1.echo", color="#0aa978")
c.connect("U1.D5", "S1.trig", color="#2977eb")

c.show()
