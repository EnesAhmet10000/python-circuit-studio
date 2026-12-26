#include <Wire.h>
void setup(){
  Serial.begin(9600);
  Wire.begin();
  pinMode(6,OUTPUT);
}
void loop(){
  Wire.beginTransmission(0x44);
  Wire.write(0xFD);
  Wire.endTransmission();
  delay(10);
  if(Wire.requestFrom(0x44,6)!=6){
    digitalWrite(6,LOW);
    delay(500);
    return;
  }
  Wire.read();
  Wire.read();
  Wire.read();
  unsigned int word = Wire.read() << 8;
  word += Wire.read();
  int checksum = Wire.read();
  int crc = 255;
  for (int j=0; j<2; j++) {
    if (j==0) crc = crc ^ (word >> 8);
    else crc = crc ^ (word & 255);
    for (int k=0; k<8; k++) {
      if (crc & 128) crc = ((crc << 1) ^ 49) & 255;
      else crc = (crc << 1) & 255;
    }
  }
  if (checksum != crc) {
    Serial.println("CRC error");
    delay(500);
    return;
  }
  int rh = constrain(round(-6.0 + word*125.0/65535.0),0,100);
  int limit = round(analogRead(A0)*100.0/1023.0);
  digitalWrite(6,rh>limit);
  Serial.print("RH = ");
  Serial.print(rh);
  Serial.print(" / Limit = ");
  Serial.println(limit);
  delay(240);
}
