#include <Wire.h>
#include <LiquidCrystal_I2C.h>
LiquidCrystal_I2C lcd(0x27, 20, 4);
int seconds = 0;
void setup() {
  Wire.begin();
  lcd.init();
  lcd.backlight();
  lcd.print("ARDUINO MEGA 2560");
  lcd.setCursor(0, 1);
  lcd.print("--------------------");
  lcd.setCursor(0, 2);
  lcd.print("Seconds running");
}
void loop() {
  lcd.setCursor(0, 3);
  lcd.print(seconds);
  seconds++;
  delay(1000);
}
