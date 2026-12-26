#include <SPI.h>
void setup() {
  Serial.begin(9600);
  pinMode(SS, OUTPUT);
  digitalWrite(SS, HIGH);
  SPI.begin();
}
void loop() {
  digitalWrite(SS, LOW);
  int raw = SPI.transfer16(0);
  int local = SPI.transfer16(0);
  digitalWrite(SS, HIGH);
  if (raw == 65535 && local == 65535) Serial.println("No SPI data");
  else {
    int probe = raw >> 2;
    if (probe >= 8192) probe -= 16384;
    int cold = local >> 4;
    if (cold >= 2048) cold -= 4096;
    Serial.print("probeC = ");
    Serial.println(probe * 0.25);
    Serial.print("junctionC = ");
    Serial.println(cold * 0.0625);
  }
  delay(500);
}
