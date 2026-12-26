void setup() { Serial.begin(9600); }
void loop() {
  Serial.print("ADC = ");
  Serial.println(analogRead(A0));
  Serial.print("DO = ");
  Serial.println(digitalRead(4));
  delay(500);
}
