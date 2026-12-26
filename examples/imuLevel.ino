#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
Adafruit_SSD1306 display(128,64,&Wire,-1);
void setup(){
  Serial.begin(115200);
  Wire.begin(21,22);
  Wire.beginTransmission(0x68);
  Wire.write(0x6B);
  Wire.write(0);
  Wire.endTransmission();
  display.begin(SSD1306_SWITCHCAPVCC,0x3C);
  display.setTextColor(SSD1306_WHITE);
}
void loop(){
  Wire.beginTransmission(0x68);
  Wire.write(0x3B);
  Wire.endTransmission(false);
  if (Wire.requestFrom(0x68,6) != 6) {
    Serial.println("No sample");
    delay(150);
    return;
  }
  int16_t x = Wire.read();
  x = (x << 8) | Wire.read();
  int16_t y = Wire.read();
  y = (y << 8) | Wire.read();
  int16_t z = Wire.read();
  z = (z << 8) | Wire.read();
  float roll = atan2(y,z);
  float pitch = atan2(-float(x),sqrt(sq(float(y))+sq(float(z))));
  int dx = round(25*cos(roll));
  int dy = round(25*sin(roll));
  int h = 31+round(12*sin(pitch));
  display.clearDisplay();
  display.drawRect(0,0,64,64,WHITE);
  display.drawLine(3,31,10,31,WHITE);
  display.drawLine(53,31,60,31,WHITE);
  display.drawLine(31-dx,h+dy,31+dx,h-dy,WHITE);
  display.fillRect(29,29,5,5,WHITE);
  display.setCursor(70,4);
  display.print("Roll deg");
  display.setCursor(70,17);
  display.print(round(degrees(roll)));
  display.setCursor(70,35);
  display.print("Pitch deg");
  display.setCursor(70,48);
  display.print(round(degrees(pitch)));
  display.display();
  Serial.print("Roll = ");
  Serial.print(round(degrees(roll)));
  Serial.print(" / Pitch = ");
  Serial.println(round(degrees(pitch)));
  delay(150);
}
