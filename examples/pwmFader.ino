#include <Wire.h>
int ticks = 2400;
int delta = 80;
void setup() {
  Wire.begin(21,22);
  Wire.beginTransmission(0x40);
  Wire.write(0);
  Wire.write(0x21); // MODE1, auto-increment
  Wire.endTransmission();
}
void loop() {
  Wire.beginTransmission(0x40);
  Wire.write(6); // LED0_ON_L through LED0_OFF_H
  Wire.write(0);
  Wire.write(0);
  Wire.write(ticks & 255);
  Wire.write(ticks >> 8);
  Wire.endTransmission();
  ticks += delta;
  if (ticks >= 4000 || ticks <= 2400) delta = -delta;
  delay(90);
}
