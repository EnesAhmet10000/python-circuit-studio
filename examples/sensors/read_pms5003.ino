void setup() {
  Serial.begin(9600);
  Serial1.begin(9600);
}
void loop() {
  if (Serial1.available() >= 32 && Serial1.read() == 0x42 && Serial1.read() == 0x4D) {
    int sum = 0x42 + 0x4D;
    for (int i = 0; i < 8; i++) sum += Serial1.read();
    int a = Serial1.read();
    int b = Serial1.read();
    int c = Serial1.read();
    int d = Serial1.read();
    int e = Serial1.read();
    int f = Serial1.read();
    sum += a + b + c + d + e + f;
    for (int j = 0; j < 14; j++) sum += Serial1.read();
    int check = Serial1.read() << 8;
    check += Serial1.read();
    if (sum == check) {
      Serial.print("pm1 = ");
      Serial.println(a * 256 + b);
      Serial.print("pm25 = ");
      Serial.println(c * 256 + d);
      Serial.print("pm10 = ");
      Serial.println(e * 256 + f);
    }
  }
  delay(10);
}
