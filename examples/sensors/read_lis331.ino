// sensorRead is a simulator extension for decoded readings.
void setup() { Serial.begin(9600); }
void loop() {
  Serial.print("ax = ");
  Serial.println(sensorRead(21, 0, 22));
  Serial.print("ay = ");
  Serial.println(sensorRead(21, 1, 22));
  Serial.print("az = ");
  Serial.println(sensorRead(21, 2, 22));
  delay(500);
}
