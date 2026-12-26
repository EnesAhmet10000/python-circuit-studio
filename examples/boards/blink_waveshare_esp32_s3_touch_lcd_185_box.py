from python_circuit import Circuit

c = Circuit()

c.waveshare_esp32_s3_touch_lcd_185_box("U1", x=0, y=55)
c.resistor("R1", x=394, y=22, ohms=330)
c.led("L1", x=499, y=85, color="red")

c.connect("U1.GPIO1", "R1.a", color="#0aa978")
c.connect("R1.b", "L1.a", color="#ed384d")
c.connect("L1.k", "U1.GND", color="#333c4e")

c.show()
