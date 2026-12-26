#include <Servo.h>
Servo arm;
void setup() {
  Serial.begin(9600);
  arm.attach(9, 1000, 2000);
}
void loop() {
  int angle = map(analogRead(A0), 0, 1023, 0, 180);
  arm.write(angle);
  Serial.println(arm.read());
  delay(100);
}
