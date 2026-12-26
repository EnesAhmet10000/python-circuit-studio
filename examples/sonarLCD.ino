#include <Wire.h>
#include <LiquidCrystal_I2C.h>
LiquidCrystal_I2C lcd(0x27, 16, 2);
void setup() {
  pinMode(5, OUTPUT);
  pinMode(4, INPUT);
  Wire.begin();
  lcd.init();
  lcd.backlight();
}
void loop() {
  digitalWrite(5, LOW);
  delayMicroseconds(3);
  digitalWrite(5, HIGH);
  delayMicroseconds(20);
  digitalWrite(5, LOW);
  unsigned long width = pulseIn(4, HIGH, 40000);
  lcd.clear();
  lcd.print("DISTANCE");
  lcd.setCursor(0, 1);
  if (width == 0) lcd.print("NO ECHO");
  else {
    lcd.print(width / 58.0, 1);
    lcd.print(" cm");
  }
  delay(200);
}
