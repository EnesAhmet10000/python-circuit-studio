void setup() {
  Serial.begin(9600);
  Serial1.begin(9600);
}
void loop() {
  Serial1.write(0xFF);
  Serial1.write(0x01);
  Serial1.write(0x86);
  for (int i = 0; i < 5; i++) Serial1.write(0x00);
  Serial1.write(0x79);
  delay(100);
  if (Serial1.available() >= 9 && Serial1.read() == 0xFF) {
    int cmd = Serial1.read();
    int hi = Serial1.read();
    int lo = Serial1.read();
    int sum = cmd + hi + lo;
    for (int i = 0; i < 5; i++) sum += Serial1.read();
    if (cmd == 0x86 && (sum & 255) == 0) {
      Serial.print("carbon = ");
      Serial.println((hi << 8) | lo);
    }
  }
  delay(400);
}
