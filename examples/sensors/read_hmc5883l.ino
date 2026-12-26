// sensorRead is a simulator extension for decoded readings.
void setup() { Serial.begin(9600); }
void loop() {
  Serial.print("mx = ");
  Serial.println(sensorRead(21, 0, 22));
  Serial.print("my = ");
  Serial.println(sensorRead(21, 1, 22));
  Serial.print("mz = ");
  Serial.println(sensorRead(21, 2, 22));
  delay(500);
}
