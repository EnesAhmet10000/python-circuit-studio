from python_circuit import Circuit

c = Circuit()

c.uno("U1", x=0, y=135)
c.jsn_sr04t("S1", x=435, y=28, rangeMm=450)
c.lcd1602("M1", x=444, y=235, address=39)

c.connect("U1.5V", "S1.vcc", color="#ed384d")
c.connect("U1.GND3", "S1.gnd", color="#333c4e")
c.connect("U1.D4", "S1.echo", color="#2977eb")
c.connect("U1.D5", "S1.trig", color="#0aa978")
c.connect("U1.5V", "M1.vcc", color="#ed384d")
c.connect("U1.GND2", "M1.gnd", color="#333c4e")
c.connect("U1.A4", "M1.sda", color="#0aa978")
c.connect("U1.A5", "M1.scl", color="#f1ac16")

c.show()
