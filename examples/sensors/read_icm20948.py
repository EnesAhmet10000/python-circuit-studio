from python_circuit import Circuit

c = Circuit()

c.esp32("U1", x=0, y=60)
c.icm20948("S1", x=410, y=20, ax=0, ay=0, az=1, gx=0, gy=0, gz=0, mx=30, my=0, mz=0, address=105)

c.connect("U1.3V3", "S1.vcc", color="#ed384d")
c.connect("U1.GND", "S1.gnd", color="#333c4e")
c.connect("U1.GPIO21", "S1.sda", color="#0aa978")
c.connect("U1.GPIO22", "S1.scl", color="#2977eb")

c.show()
