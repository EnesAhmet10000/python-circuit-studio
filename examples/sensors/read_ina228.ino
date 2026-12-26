// sensorRead is a simulator extension for decoded readings.
void setup() { Serial.begin(9600); }
void loop() {
  Serial.print("busV = ");
  Serial.println(sensorRead(21, 0, 22));
  Serial.print("currentMa = ");
  Serial.println(sensorRead(21, 1, 22));
  Serial.print("powerMw = ");
  Serial.println(sensorRead(21, 2, 22));
  Serial.print("energyMj = ");
  Serial.println(sensorRead(21, 3, 22));
  Serial.print("chargeMc = ");
  Serial.println(sensorRead(21, 4, 22));
  delay(500);
}
