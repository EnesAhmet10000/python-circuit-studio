#include <SPI.h>
void setup() {
  Serial.begin(9600);
  pinMode(SS, OUTPUT);
  digitalWrite(SS, HIGH);
  SPI.begin();
}
void loop() {
  digitalWrite(SS, LOW);
  unsigned int raw = SPI.transfer16(0);
  digitalWrite(SS, HIGH);
  if (raw == 65535) Serial.println("No SPI data");
  else {
    Serial.print("probeC = ");
    Serial.println((raw >> 3) * 0.25);
  }
  delay(500);
}
