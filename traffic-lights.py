from circuitflow import Circuit

c = Circuit()
c.uno("U1")
c.breadboard("B1")
colors = ["red", "yellow", "green"]
wires = ["#ed384d", "#f1ac16", "#0aa978"]

for i in range(3):
    c.led(f"L{i}", color=colors[i])
    c.resistor(f"R{i}", ohms=220)
    c.connect(f"U1.D{11+i}", f"L{i}.a", color=wires[i])
    c.connect(f"L{i}.k", f"R{i}.a")
    c.connect(f"R{i}.b", "U1.GND2", color="#333c4e")

c.auto_layout("B1")
c.show()
