// sensorRead is a simulator extension for decoded readings.
void setup() { Serial.begin(9600); }
void loop() {
  Serial.print("busV1 = ");
  Serial.println(sensorRead(21, 0, 22));
  Serial.print("currentMa1 = ");
  Serial.println(sensorRead(21, 1, 22));
  Serial.print("powerMw1 = ");
  Serial.println(sensorRead(21, 2, 22));
  Serial.print("busV2 = ");
  Serial.println(sensorRead(21, 3, 22));
  Serial.print("currentMa2 = ");
  Serial.println(sensorRead(21, 4, 22));
  Serial.print("powerMw2 = ");
  Serial.println(sensorRead(21, 5, 22));
  Serial.print("busV3 = ");
  Serial.println(sensorRead(21, 6, 22));
  Serial.print("currentMa3 = ");
  Serial.println(sensorRead(21, 7, 22));
  Serial.print("powerMw3 = ");
  Serial.println(sensorRead(21, 8, 22));
  delay(500);
}
