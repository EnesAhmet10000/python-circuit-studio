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
  pwm.writeMicroseconds(15,3000-us);
  Serial.print("Pair us = ");
  Serial.print(us);
  Serial.print(" / ");
  Serial.println(3000-us);
  us += stepUs;
  if (us >= 2000 || us <= 1000) stepUs = -stepUs;
  delay(120);
}
