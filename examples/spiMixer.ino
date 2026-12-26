#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
Adafruit_SSD1306 display(128,64,&Wire,-1);
#include <SPI.h>
void setup() {
  Serial.begin(9600);
  pinMode(SS, OUTPUT);
  digitalWrite(SS, HIGH);
  SPI.begin();
  Wire.begin(21,22);
  display.begin(SSD1306_SWITCHCAPVCC,0x3C);
  display.setTextColor(WHITE);
}

void loop() {
  display.clearDisplay();
  for (int ch=0; ch<4; ch++) {
    int i = ch;
    digitalWrite(SS, LOW);
    SPI.transfer(1);
    unsigned int hi = SPI.transfer(128 | (ch << 4));
    unsigned int lo = SPI.transfer(0);
    unsigned int raw = (hi << 8) | lo;
    digitalWrite(SS, HIGH);
    int code = raw & 1023;
    if (raw == 65535) code = -9999;
    display.setCursor(0,16*i+3);
    display.print(i);
    if (code < 0) {
      display.print(" No SPI data");
    } else {
      display.drawRect(13,16*i,114,13,WHITE);
      int width = map(code,0,1023,0,110);
      if (width > 0) display.fillRect(15,16*i+2,width,9,WHITE);
      Serial.print("CH");
      Serial.print(i);
      Serial.print(" = ");
      Serial.println(code);
    }
  }
  display.display();
  delay(150);
}
