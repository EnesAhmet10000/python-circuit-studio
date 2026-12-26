void setup() {
  Serial.begin(9600);
  Serial1.begin(115200);
}
void loop() {
  if (Serial1.available() >= 9 && Serial1.read() == 0x59 && Serial1.read() == 0x59) {
    int lo = Serial1.read();
    int hi = Serial1.read();
    int sum = 178 + lo + hi;
    sum += Serial1.read();
    sum += Serial1.read();
    int t0 = Serial1.read();
    int t1 = Serial1.read();
    if (((sum + t0 + t1) & 255) == Serial1.read()) {
      Serial.print("rangeMm = ");
      Serial.println((hi * 256 + lo) * 10);
      Serial.print("celsius = ");
      Serial.println((t1 * 256 + t0) / 8.0 - 256);
    }
  }
  delay(10);
}
