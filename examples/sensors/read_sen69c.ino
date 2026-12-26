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
  Serial.print("humidity = ");
  Serial.println(sensorRead(21, 4, 22));
  Serial.print("celsius = ");
  Serial.println(sensorRead(21, 5, 22));
  Serial.print("vocIndex = ");
  Serial.println(sensorRead(21, 6, 22));
  Serial.print("noxIndex = ");
  Serial.println(sensorRead(21, 7, 22));
  Serial.print("hchoPpb = ");
  Serial.println(sensorRead(21, 8, 22));
  Serial.print("carbon = ");
  Serial.println(sensorRead(21, 9, 22));
  delay(500);
}
