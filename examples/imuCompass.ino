#include <Wire.h>
#include <LiquidCrystal_I2C.h>
// sensorRead supplies decoded magnetic field components in microteslas.
// Keep the board flat. This heading uses the horizontal field only.
LiquidCrystal_I2C lcd(0x27,16,2);
void setup(){
  Serial.begin(9600);
  Wire.begin(21,22);
  lcd.init();
  lcd.backlight();
}
void loop(){
  float mx=sensorRead(21,6,22,0x69);
  float my=sensorRead(21,7,22,0x69);
  lcd.clear();
  lcd.setCursor(0,0);
  lcd.print("Heading");
  lcd.setCursor(0,1);
  if(mx==0 && my==0){
    lcd.print("No field");
    Serial.println("No field");
  }else{
    int angle=(round(degrees(atan2(my,mx)))+360)%360;
    lcd.print(angle);
    lcd.print(" deg");
    Serial.println(angle);
  }
  delay(200);
}
