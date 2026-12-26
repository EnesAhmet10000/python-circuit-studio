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
  Serial.print("nc05 = ");
  Serial.println(sensorRead(21, 4, 22));
  Serial.print("nc1 = ");
  Serial.println(sensorRead(21, 5, 22));
  Serial.print("nc25 = ");
  Serial.println(sensorRead(21, 6, 22));
  Serial.print("nc4 = ");
  Serial.println(sensorRead(21, 7, 22));
  Serial.print("nc10 = ");
  Serial.println(sensorRead(21, 8, 22));
  Serial.print("sizeNm = ");
  Serial.println(sensorRead(21, 9, 22));
  delay(500);
}
