from circuitflow import Circuit

c = Circuit()
c.battery("B1", x=40, y=150, volts=9)
c.resistor("R1", x=217, y=90, ohms=10000)
c.ldr("LDR1", x=273, y=215, lux=200)
c.nmos("Q1", x=420, y=230, threshold=4)
c.lamp("L1", x=415, y=40, ohms=100)

c.connect("B1.pos", "R1.a", color="#ed384d", points=[[65,100]])
c.connect("B1.pos", "L1.a", color="#ed384d",
          points=[[16,155],[16,16],[400,16],[400,166],[441,166]])
c.connect("R1.b", "LDR1.a", color="#2388db",
          points=[[290,170],[230,170],[230,312],[290,312]])
c.connect("R1.b", "Q1.g", color="#2388db",
          points=[[370,100],[370,340],[434,340]])
c.connect("L1.b", "Q1.d", color="#f39c12",
          points=[[455,166],[520,166],[520,362],[448,362]])
c.connect("LDR1.b", "B1.neg", color="#333c4e",
          points=[[304,362],[180,362],[180,155]])
c.connect("Q1.s", "B1.neg", color="#333c4e",
          points=[[462,402],[154,402],[154,126],[107,126]])

c.show()