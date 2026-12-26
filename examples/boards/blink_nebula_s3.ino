void setup() { pinMode(44, OUTPUT); }
void loop() {
  digitalWrite(44, HIGH);
  delay(500);
  digitalWrite(44, LOW);
  delay(500);
}
