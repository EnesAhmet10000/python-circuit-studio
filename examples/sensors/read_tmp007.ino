// sensorRead is a simulator extension for decoded readings.
void setup() { Serial.begin(9600); }
void loop() {
  Serial.print("surfaceC = ");
  Serial.println(sensorRead(21, 0, 22));
  Serial.print("celsius = ");
  Serial.println(sensorRead(21, 1, 22));
  delay(500);
}
