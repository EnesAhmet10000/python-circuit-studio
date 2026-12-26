// sensorRead is a simulator extension for decoded readings.
void setup() { Serial.begin(9600); }
void loop() {
  Serial.print("ax = ");
  Serial.println(sensorRead(21, 0, 22));
  Serial.print("ay = ");
  Serial.println(sensorRead(21, 1, 22));
  Serial.print("az = ");
  Serial.println(sensorRead(21, 2, 22));
  Serial.print("gx = ");
  Serial.println(sensorRead(21, 3, 22));
  Serial.print("gy = ");
  Serial.println(sensorRead(21, 4, 22));
  Serial.print("gz = ");
  Serial.println(sensorRead(21, 5, 22));
  Serial.print("mx = ");
  Serial.println(sensorRead(21, 6, 22));
  Serial.print("my = ");
  Serial.println(sensorRead(21, 7, 22));
  Serial.print("mz = ");
  Serial.println(sensorRead(21, 8, 22));
  delay(500);
}
