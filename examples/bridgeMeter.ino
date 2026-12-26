#include <Servo.h>
Servo arm;
#include <SPI.h>
void setup() {
  Serial.begin(9600);
  pinMode(SS, OUTPUT);
  digitalWrite(SS, HIGH);
  SPI.begin();
  arm.attach(9);
}

void loop() {
  int ch = 0;
  digitalWrite(SS, LOW);
  SPI.transfer(8 | (ch >> 1));
  unsigned int hi = SPI.transfer((ch & 1) << 7);
  unsigned int lo = SPI.transfer(0);
  unsigned int raw = (hi << 8) | lo;
  digitalWrite(SS, HIGH);
  int code = raw & 8191;
  if (code >= 4096) code -= 8192;
  if (raw == 65535) code = -9999;
  int delta = code;
  if (delta == -9999) Serial.println("No SPI data");
  else {
    arm.write(map(delta,-4096,4095,0,180));
    Serial.print("CH0 - CH1 = ");
    Serial.println(delta);
  }
  delay(150);
}
