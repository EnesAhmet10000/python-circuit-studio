// sensorRead is a simulator extension for decoded readings.
void setup() { Serial.begin(9600); }
void loop() {
  Serial.print("pressure = ");
  Serial.println(sensorRead(21, 0, 22));
  delay(500);
}
