#include <Wire.h>
#include <Adafruit_BME280.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
Adafruit_BME280 weather;
Adafruit_SSD1306 display(128, 64, &Wire, -1);
void setup() {
  Wire.begin(21, 22);
  weather.begin(0x76);
  display.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  display.setTextColor(SSD1306_WHITE);
}
void loop() {
  display.clearDisplay();
  display.setTextSize(1);
  display.setCursor(2, 1);
  display.print("WEATHER   /   BME280");
  display.drawLine(0, 11, 127, 11, SSD1306_WHITE);
  display.setTextSize(2);
  display.setCursor(2, 16);
  display.print(weather.readTemperature(), 1);
  display.print(" C");
  display.setTextSize(1);
  display.setCursor(2, 37);
  display.print("Humidity    ");
  display.print(weather.readHumidity(), 0);
  display.print(" %");
  display.setCursor(2, 50);
  display.print("Pressure  ");
  display.print(weather.readPressure() / 100, 0);
  display.print(" hPa");
  display.display();
  delay(500);
}
