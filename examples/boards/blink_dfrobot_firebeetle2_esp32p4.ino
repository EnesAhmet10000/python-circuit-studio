void setup() { pinMode(20, OUTPUT); }
void loop() {
  digitalWrite(20, HIGH);
  delay(500);
  digitalWrite(20, LOW);
  delay(500);
}
