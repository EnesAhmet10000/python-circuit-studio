#include <SPI.h>
void setup() {
  Serial.begin(9600);
  pinMode(SS, OUTPUT);
  digitalWrite(SS, HIGH);
  SPI.begin();
}
void loop() {
  for (int ch=0; ch<1; ch++) {
    digitalWrite(SS, LOW);
    unsigned int raw = SPI.transfer16(0);
    digitalWrite(SS, HIGH);
    int code = raw & 8191;
    if (code >= 4096) code -= 8192;
    if (raw == 65535) code = -9999;
    if (code == -9999) {
      Serial.println("No SPI data");
      delay(500);
      return;
    }
    Serial.print("diff");
    Serial.print(" = ");
    Serial.println(code);
  }
  delay(500);
}
