#include <Wire.h>
void setup(){
  Serial.begin(9600);
  Wire.begin();
  Wire.beginTransmission(0x6A);
  Wire.write(0x10);
  Wire.write(0x40);
  Wire.endTransmission();
  pinMode(6,OUTPUT);
}
void loop(){
  Wire.beginTransmission(0x6A);
  Wire.write(0x28);
  Wire.endTransmission(false);
  if (Wire.requestFrom(0x6A,6) != 6) {
    Serial.println("No sample");
    delay(150);
    return;
  }
  int16_t x = Wire.read();
  x = x | (Wire.read() << 8);
  int16_t y = Wire.read();
  y = y | (Wire.read() << 8);
  int16_t z = Wire.read();
  z = z | (Wire.read() << 8);
  float tilt=degrees(atan2(sqrt(sq(float(x))+sq(float(y))),z));
  digitalWrite(6,tilt>25);
  Serial.print("Tilt = ");
  Serial.println(round(tilt));
  delay(150);
}
