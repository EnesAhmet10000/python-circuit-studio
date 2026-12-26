void setup() {
  Serial.begin(9600);
  Serial1.begin(9600);
}
void loop() {
  Serial1.write(0x55);
  delay(100);
  if (Serial1.available() >= 2) {
    int mm = Serial1.read() << 8;
    mm += Serial1.read();
    Serial.print("rangeMm = ");
    Serial.println(mm);
  }
  Serial1.write(0x50);
  delay(100);
  if (Serial1.available()) {
    Serial.print("celsius = ");
    Serial.println(Serial1.read() - 45);
  }
  delay(300);
}
