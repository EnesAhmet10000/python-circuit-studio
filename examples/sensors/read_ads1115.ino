// sensorRead is a simulator extension for decoded readings.
void setup() { Serial.begin(9600); }
void loop() {
  Serial.print("a0Mv = ");
  Serial.println(sensorRead(21, 0, 22));
  Serial.print("a1Mv = ");
  Serial.println(sensorRead(21, 1, 22));
  Serial.print("a2Mv = ");
  Serial.println(sensorRead(21, 2, 22));
  Serial.print("a3Mv = ");
  Serial.println(sensorRead(21, 3, 22));
  Serial.print("diff01Mv = ");
  Serial.println(sensorRead(21, 4, 22));
  Serial.print("diff23Mv = ");
  Serial.println(sensorRead(21, 5, 22));
  Serial.print("code01 = ");
  Serial.println(sensorRead(21, 6, 22));
  Serial.print("code23 = ");
  Serial.println(sensorRead(21, 7, 22));
  delay(500);
}
