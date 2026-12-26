#include <Wire.h>
#include <DHT.h>
#include <LiquidCrystal_I2C.h>
DHT sensor(4, DHT22);
LiquidCrystal_I2C lcd(0x27, 16, 2);
void setup() {
  Wire.begin();
  sensor.begin();
  lcd.init();
  lcd.backlight();
}
void loop() {
  lcd.clear();
  lcd.print("Temp   ");
  lcd.print(sensor.readTemperature(), 1);
  lcd.print(" C");
  lcd.setCursor(0, 1);
  lcd.print("RH     ");
  lcd.print(sensor.readHumidity(), 1);
  lcd.print(" %");
  delay(2000);
}
