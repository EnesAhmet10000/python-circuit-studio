// TMC2209 · 400 pulses per quarter turn
void setup() {
  pinMode(2, OUTPUT);
  pinMode(3, OUTPUT);
  pinMode(4, OUTPUT);
  digitalWrite(4, LOW);
}
void turn(int direction) {
  digitalWrite(3, direction);
  for (int i = 0; i < 400; i++) {
    digitalWrite(2, HIGH);
    delayMicroseconds(10);
    digitalWrite(2, LOW);
    delayMicroseconds(1990);
  }
  delay(600);
}
void loop() {
  turn(HIGH);
  turn(LOW);
}
