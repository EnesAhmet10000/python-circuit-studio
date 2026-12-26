#include <Wire.h>
#include <Servo.h>
Servo arm;
void setup(){
  Serial.begin(9600);
  Wire.begin();
  arm.attach(9);
}
void loop(){
  Wire.beginTransmission(0x68);
  Wire.write(0x12);
  Wire.endTransmission(false);
  if (Wire.requestFrom(0x68,6) != 6) {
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
  float pitch=degrees(atan2(-float(x),sqrt(sq(float(y))+sq(float(z)))));
  int target=constrain(90+round(pitch),0,180);
  arm.write(target);
  Serial.print("Arm = ");
  Serial.println(target);
  delay(150);
}
