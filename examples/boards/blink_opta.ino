void setup() { pinMode(24, OUTPUT); }
void loop() {
  digitalWrite(24, HIGH);
  delay(500);
  digitalWrite(24, LOW);
  delay(500);
}
