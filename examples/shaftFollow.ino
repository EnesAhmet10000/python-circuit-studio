#include <Wire.h>
#include <Adafruit_PWMServoDriver.h>
Adafruit_PWMServoDriver pwm(0x40);
int us = 1000;
int stepUs = 50;
void setup() {
  Wire.begin(21,22);
  Serial.begin(115200);
  pwm.begin();
  pwm.setPWMFreq(50);
}
void loop() {
  pwm.writeMicroseconds(0,us);
  delay(50);
  Wire.beginTransmission(0x36);
  Wire.write(0x0C);
  Wire.endTransmission(false);
  if (Wire.requestFrom(0x36,2) == 2) {
    int raw = Wire.read() * 256;
    raw += Wire.read();
    Serial.print("AS5600 deg = ");
    Serial.println(raw * 360.0 / 4096.0);
  }
  us += stepUs;
  if (us >= 2000 || us <= 1000) stepUs = -stepUs;
  delay(120);
}
