#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
Adafruit_SSD1306 display(128,64,&Wire,-1);
void setup() {
  Wire.begin(21,22);
  Serial.begin(9600);
  display.begin(SSD1306_SWITCHCAPVCC,0x3C);
  display.setTextColor(SSD1306_WHITE);
}
void loop() {
  display.clearDisplay();
  int nearest=4001;
  int count=0;
  for(int row=0;row<8;row++){
    for(int col=0;col<8;col++){
      int mm=sensorRead(21,row*8+col,22,0x29);
      if(mm < nearest) nearest=mm;
      if(mm < 1000) {
        display.fillRect(col*8,row*8,7,7,SSD1306_WHITE);
        count++;
      } else display.drawRect(col*8,row*8,7,7,SSD1306_WHITE);
    }
  }
  display.setCursor(69,4);
  display.print("Near (mm)");
  display.setCursor(69,17);
  display.print(nearest);
  display.setCursor(69,36);
  display.print("Under 1m");
  display.setCursor(69,49);
  display.print(count);
  display.display();
  Serial.print("Nearest mm = ");
  Serial.println(nearest);
  delay(500);
}
