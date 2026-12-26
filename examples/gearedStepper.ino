#include <Stepper.h>
// IN1, IN3, IN2, IN4 on the ULN2003
Stepper axis(2048, 8, 10, 9, 11);
void setup() {
  axis.setSpeed(12);
}
void loop() {
  axis.step(512);
  delay(600);
  axis.step(-512);
  delay(600);
}
