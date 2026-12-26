// sensorRead is a simulator extension for decoded readings.
void setup() { Serial.begin(9600); }
void loop() {
  Serial.print("uvCounts = ");
  Serial.println(sensorRead(21, 0, 22));
  Serial.print("ambientCounts = ");
  Serial.println(sensorRead(21, 1, 22));
  delay(500);
}
