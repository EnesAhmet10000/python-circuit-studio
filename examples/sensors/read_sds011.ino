void setup() {
  Serial.begin(9600);
  Serial1.begin(9600);
}
void loop() {
  if (Serial1.available() >= 10 && Serial1.read() == 0xAA && Serial1.read() == 0xC0) {
    int a = Serial1.read();
    int b = Serial1.read();
    int c = Serial1.read();
    int d = Serial1.read();
    int sum = a + b + c + d;
    sum += Serial1.read();
    sum += Serial1.read();
    if ((sum & 255) == Serial1.read() && Serial1.read() == 0xAB) {
      Serial.print("pm25 = ");
      Serial.println((b * 256 + a) / 10.0);
      Serial.print("pm10 = ");
      Serial.println((d * 256 + c) / 10.0);
    }
  }
  delay(10);
}
