// sensorRead is a simulator extension for decoded readings.
void setup() { Serial.begin(9600); }
void loop() {
  Serial.print("celsius = ");
  Serial.println(sensorRead(21, 0, 22));
  Serial.print("humidity = ");
  Serial.println(sensorRead(21, 1, 22));
  Serial.print("pressure = ");
  Serial.println(sensorRead(21, 2, 22));
  Serial.print("gasKohm = ");
  Serial.println(sensorRead(21, 3, 22));
  delay(500);
}
