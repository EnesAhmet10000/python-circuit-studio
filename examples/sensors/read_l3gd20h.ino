// sensorRead is a simulator extension for decoded readings.
void setup() { Serial.begin(9600); }
void loop() {
  Serial.print("gx = ");
  Serial.println(sensorRead(21, 0, 22));
  Serial.print("gy = ");
  Serial.println(sensorRead(21, 1, 22));
  Serial.print("gz = ");
  Serial.println(sensorRead(21, 2, 22));
  delay(500);
}
