#include <Wire.h>
#include <LiquidCrystal_I2C.h>
LiquidCrystal_I2C lcd(0x27,16,2);
void setup(){
  Wire.begin(21,22);
  Serial.begin(9600);
  lcd.init();
  lcd.backlight();
}
void loop(){
  Wire.beginTransmission(0x45);
  Wire.write(0x24);
  Wire.write(0x00);
  Wire.endTransmission();
  Wire.beginTransmission(0x44);
  Wire.write(0xFD);
  Wire.endTransmission();
  delay(16);
  lcd.clear();
  int first = 0;
  for(int i=0; i<2; i++){
    if(Wire.requestFrom(0x45-i,3)!=3){
      lcd.print("Check wiring");
      delay(500);
      return;
    }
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
    int temp = round(-45.0 + word*175.0/65535.0);
    lcd.setCursor(0,i);
    if(i==0){
      first=temp;
      lcd.print("Room A: ");
    }else{
      lcd.print("Room B: ");
      Serial.print("A - B = ");
      Serial.println(first-temp);
    }
    lcd.print(temp);
    lcd.print(" C");
  }
  delay(484);
}
