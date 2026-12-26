from python_circuit import Circuit

c = Circuit()

c.nano_33_ble_sense_rev2("U1", x=0, y=130)
c.lsm6dso("S1", x=480, y=16, ax=0, ay=0, az=1, gx=0, gy=0, gz=0, address=106)
c.resistor("R1", x=455, y=291, ohms=330)
c.led("L1", x=632, y=239, color="red")

c.connect("U1.3V3", "S1.vcc", color="#ed384d")
c.connect("U1.GND", "S1.gnd", color="#333c4e")
c.connect("U1.A4", "S1.sda", color="#0aa978")
c.connect("U1.A5", "S1.scl", color="#2977eb")
c.connect("U1.D6", "R1.a", color="#f1ac16")
c.connect("R1.b", "L1.a", color="#ed384d")
c.connect("L1.k", "U1.GND", color="#333c4e")

c.show()
