#include <Wire.h>
#include <Adafruit_BME280.h>
Adafruit_BME280 air;
void selectPort(int ch) {
  Wire.beginTransmission(0x70);
  Wire.write(1 << ch);
  Wire.endTransmission();
}
void setup() {
  Serial.begin(9600);
  Wire.begin(21,22);
}
void loop() {
  for (int ch=0; ch<2; ch++) {
    selectPort(ch);
    if (air.begin(0x76)) {
      Serial.print("Room ");
      Serial.print(ch+1);
      Serial.print(" = ");
      Serial.print(air.readTemperature(),1);
      Serial.print(" C / ");
      Serial.print(air.readHumidity(),0);
      Serial.println(" %");
    }
    delay(750);
  }
}
