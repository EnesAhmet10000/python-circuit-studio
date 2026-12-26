#include <Wire.h>
#include <LiquidCrystal_I2C.h>
LiquidCrystal_I2C lcd(0x27,16,2);
void choose(int ch) {
  Wire.beginTransmission(0x70);
  Wire.write(4+ch);
  Wire.endTransmission();
}
void setup() {
  Wire.begin(21,22);
  for(int i=0;i<2;i++){
    choose(i);
    lcd.init();
    lcd.backlight();
    lcd.print("Platform ");
    lcd.print(i+1);
  }
}
void loop() {
  for(int i=0;i<2;i++){
    choose(i);
    lcd.setCursor(0,1);
    lcd.print("Train ");
    lcd.print(10+i);
    lcd.print("  ");
    lcd.print(millis()/1000,0);
    lcd.print(" s");
    delay(500);
  }
}
