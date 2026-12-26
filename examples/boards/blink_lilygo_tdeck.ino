void setup() { pinMode(38, OUTPUT); }
void loop() {
  digitalWrite(38, HIGH);
  delay(500);
  digitalWrite(38, LOW);
  delay(500);
}
