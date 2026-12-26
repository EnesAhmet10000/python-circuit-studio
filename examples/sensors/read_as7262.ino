// sensorRead is a simulator extension for decoded readings.
void setup() { Serial.begin(9600); }
void loop() {
  Serial.print("violetLevel = ");
  Serial.println(sensorRead(21, 0, 22));
  Serial.print("blueLevel = ");
  Serial.println(sensorRead(21, 1, 22));
  Serial.print("greenLevel = ");
  Serial.println(sensorRead(21, 2, 22));
  Serial.print("yellowLevel = ");
  Serial.println(sensorRead(21, 3, 22));
  Serial.print("orangeLevel = ");
  Serial.println(sensorRead(21, 4, 22));
  Serial.print("redLevel = ");
  Serial.println(sensorRead(21, 5, 22));
  delay(500);
}
