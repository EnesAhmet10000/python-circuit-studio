#include <Servo.h>
Servo arm;
void setup() {
  Serial.begin(9600);
  arm.attach(9, 1000, 2000);
  arm.write(90);
  Serial.println("Enter an angle (0-180)");
}
void loop() {
  if (Serial.available()) {
    int next = Serial.peek();
    if (next == '-' || (next >= '0' && next <= '9')) {
      int angle = Serial.parseInt();
      if (angle >= 0 && angle <= 180) {
        arm.write(angle);
        Serial.print("Angle = ");
        Serial.println(arm.read());
      } else Serial.println("Out of range");
    } else Serial.read();
  }
  delay(10);
}
