#include <Wire.h>
// sensorRead is a simulator extension. Each branch uses address 0x29.
void setup() {
  Serial.begin(9600);
  Wire.begin(21,22);
}
void loop() {
  int nearest=6001;
  for(int ch=0;ch<4;ch++){
    Wire.beginTransmission(0x70);
    Wire.write(1 << ch);
    Wire.endTransmission();
    int mm=sensorRead(21,0,22,0x29);
    if(mm < nearest) nearest=mm;
    Serial.print(ch);
    Serial.print(" = ");
    Serial.println(mm);
  }
  Serial.print("Nearest mm = ");
  Serial.println(nearest);
  delay(500);
}
