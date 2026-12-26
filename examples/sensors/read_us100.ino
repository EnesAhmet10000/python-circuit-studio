// sensorRead is a simulator extension for decoded readings.
void setup() { Serial.begin(9600); }
void loop() {
  Serial.print("rangeMm = ");
  Serial.println(sensorRead(4, 0, 5));
  delay(500);
}
