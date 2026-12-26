from python_circuit import Circuit

c = Circuit()

c.uno("U1", x=0, y=135)

c.connect("U1.D9", "U1.D2", color="#2977eb")

c.show()
