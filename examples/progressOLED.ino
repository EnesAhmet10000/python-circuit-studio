#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
Adafruit_SSD1306 screen(128, 32, &Wire, -1);
int percent = 0;
void setup() {
  Wire.begin();
  screen.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  screen.setTextColor(SSD1306_WHITE);
}
void loop() {
  screen.clearDisplay();
  screen.setCursor(12, 3);
  screen.print("PROGRESS  ");
  screen.print(percent);
  screen.print(" %");
  screen.drawRect(12, 16, 104, 12, SSD1306_WHITE);
  screen.fillRect(14, 18, percent, 8, SSD1306_WHITE);
  screen.display();
  percent = (percent + 5) % 105;
  delay(200);
}
