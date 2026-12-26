// sensorRead is a simulator extension for decoded readings.
void setup() { Serial.begin(9600); }
void loop() {
  Serial.print("celsius = ");
  Serial.println(sensorRead(4, 0));
  Serial.print("humidity = ");
  Serial.println(sensorRead(4, 1));
  delay(500);
}
