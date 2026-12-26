#include <SoftwareSerial.h>
SoftwareSerial sonar(10, 11);
void setup() {
  Serial.begin(9600);
  sonar.begin(9600);
}
void loop() {
  sonar.write(0x55);
  delay(100);
  if (sonar.available() >= 2) {
    int mm = sonar.read() << 8;
    mm += sonar.read();
    Serial.print("rangeMm = ");
    Serial.println(mm);
  }
  sonar.write(0x50);
  delay(100);
  if (sonar.available()) {
    Serial.print("celsius = ");
    Serial.println(sonar.read() - 45);
  }
  delay(300);
}
