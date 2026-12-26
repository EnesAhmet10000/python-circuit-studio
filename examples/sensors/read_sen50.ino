// sensorRead is a simulator extension for decoded readings.
void setup() { Serial.begin(9600); }
void loop() {
  Serial.print("pm1 = ");
  Serial.println(sensorRead(21, 0, 22));
  Serial.print("pm25 = ");
  Serial.println(sensorRead(21, 1, 22));
  Serial.print("pm4 = ");
  Serial.println(sensorRead(21, 2, 22));
  Serial.print("pm10 = ");
  Serial.println(sensorRead(21, 3, 22));
  delay(500);
}
