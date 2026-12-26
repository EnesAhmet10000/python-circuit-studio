#include <Wire.h>
#include <LiquidCrystal_I2C.h>
LiquidCrystal_I2C lcd(0x27,16,2);
void setup(){
  Wire.begin(21,22);
  Serial.begin(9600);
  lcd.init();
  lcd.backlight();
  lcd.print("Sampling...");
  Wire.beginTransmission(0x62);
  Wire.write(0x21);
  Wire.write(0xB1);
  Wire.endTransmission();
  delay(5000);
}
void loop(){
  Wire.beginTransmission(0x62);
  Wire.write(0xEC);
  Wire.write(0x05);
  Wire.endTransmission();
  delay(1);
  if(Wire.requestFrom(0x62,9)!=9){
    delay(5000);
    return;
  }
  lcd.clear();
  for(int i=0;i<3;i++){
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
    if(i==0){
      lcd.print("CO2 ");
      lcd.print(word);
      lcd.print(" ppm");
      Serial.print("CO2 = ");
      Serial.println(word);
    }
    if(i==1){
      lcd.setCursor(0,1);
      lcd.print(round(-45.0+175.0*word/65535.0));
      lcd.print(" C / ");
    }
    if(i==2){
      lcd.print(round(100.0*word/65535.0));
      lcd.print("% RH");
    }
  }
  delay(4999);
}
