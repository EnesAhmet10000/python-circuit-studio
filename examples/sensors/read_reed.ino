void setup() { Serial.begin(9600); }
void loop() {
  Serial.print("Digital = ");
  Serial.println(digitalRead(4));
  delay(500);
}
