#include <Wire.h>
#include <LiquidCrystal_I2C.h>
LiquidCrystal_I2C lcd(0x27, 16, 2);
void setup() {
  Wire.begin();
  Serial.begin(9600);
  lcd.init();
  lcd.backlight();
  lcd.print("WAITING FOR TEXT");
  Serial.println("Select LF and send a message");
}
void loop() {
  if (Serial.available()) {
    String message = Serial.readStringUntil('\n');
    lcd.clear();
    lcd.print("INBOX");
    lcd.setCursor(0, 1);
    lcd.print(message);
    Serial.println(message);
  }
  delay(20);
}
