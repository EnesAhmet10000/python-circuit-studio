// H-bridge with a separate 5 V motor supply and shared ground.
void setup() {
  pinMode(9, OUTPUT);
  pinMode(8, OUTPUT);
  pinMode(7, OUTPUT);
}
void loop() {
  digitalWrite(8, HIGH);
  digitalWrite(7, LOW);
  digitalWrite(9, HIGH);
  delay(1800);
  digitalWrite(9, LOW);
  delay(600);
  digitalWrite(8, LOW);
  digitalWrite(7, HIGH);
  digitalWrite(9, HIGH);
  delay(1800);
  digitalWrite(9, LOW);
  delay(600);
}
