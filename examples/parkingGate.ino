#include <Servo.h>
Servo gate;
void setup() {
  Serial.begin(9600);
  pinMode(5, OUTPUT);
  pinMode(4, INPUT);
  gate.attach(9);
  gate.write(0);
}
void loop() {
  digitalWrite(5, LOW);
  delayMicroseconds(2);
  digitalWrite(5, HIGH);
  delayMicroseconds(10);
  digitalWrite(5, LOW);
  unsigned long echo = pulseIn(4, HIGH, 30000);
  if (echo == 0) {
    Serial.println("No echo");
  } else {
    float cm = echo / 58.0;
    if (cm < 30) gate.write(90);
    if (cm > 40) gate.write(0);
    Serial.print(cm);
    Serial.print(" cm / ");
    Serial.println(gate.read());
  }
  delay(100);
}
