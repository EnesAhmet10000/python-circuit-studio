// sensorRead is a simulator extension for decoded readings.
void setup() { Serial.begin(9600); }
void loop() {
  Serial.print("tvoc = ");
  Serial.println(sensorRead(21, 0, 22));
  Serial.print("eco2 = ");
  Serial.println(sensorRead(21, 1, 22));
  delay(500);
}
