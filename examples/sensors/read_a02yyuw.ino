void setup() {
  Serial.begin(9600);
  Serial1.begin(9600);
}
void loop() {
  if (Serial1.available() >= 4 && Serial1.read() == 0xFF) {
    int hi = Serial1.read();
    int lo = Serial1.read();
    if (((255 + hi + lo) & 255) == Serial1.read()) {
      Serial.print("rangeMm = ");
      Serial.println((hi << 8) | lo);
    }
  }
  delay(10);
}
