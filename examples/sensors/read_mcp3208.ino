#include <SPI.h>
void setup() {
  Serial.begin(9600);
  pinMode(SS, OUTPUT);
  digitalWrite(SS, HIGH);
  SPI.begin();
}
void loop() {
  for (int ch=0; ch<8; ch++) {
    digitalWrite(SS, LOW);
    SPI.transfer(6 | (ch >> 2));
    unsigned int hi = SPI.transfer((ch & 3) << 6);
    unsigned int lo = SPI.transfer(0);
    unsigned int raw = (hi << 8) | lo;
    digitalWrite(SS, HIGH);
    int code = raw & 4095;
    if (raw == 65535) code = -9999;
    if (code == -9999) {
      Serial.println("No SPI data");
      delay(500);
      return;
    }
    Serial.print("ch");
    Serial.print(ch);
    Serial.print(" = ");
    Serial.println(code);
  }
  delay(500);
}
