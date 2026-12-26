from python_circuit import Circuit

c = Circuit()

c.led("L1", x=100, y=0, color="red")
c.resistor("R1", x=79, y=175, ohms=220, rotation=90)
c.aa("B1", x=95, y=297, volts=3)


c.show()
