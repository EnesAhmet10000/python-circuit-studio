#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
Adafruit_SSD1306 display(128,64,&Wire,-1);
void setup(){
  Serial.begin(115200);
  Wire.begin(21,22);
  pinMode(25,OUTPUT);
  display.begin(SSD1306_SWITCHCAPVCC,0x3C);
  display.setTextColor(WHITE);
  Wire.beginTransmission(0x6B);
  Wire.write(0x00);
  Wire.write(0x21);
  Wire.endTransmission();
  delay(1000);
}
void loop(){
  Wire.beginTransmission(0x6B);
  Wire.write(0x03);
  Wire.write(0x00);
  Wire.endTransmission();
  delay(20);
  if(Wire.requestFrom(0x6B,27)!=27){
    Serial.println("No SEN66 data");
    delay(1000);
    return;
  }
  int dust = 0;
  int voc = 0;
  int ppm = 0;
  for(int i=0; i<9; i++){
    unsigned int word = Wire.read() << 8;
    word += Wire.read();
    int checksum = Wire.read();
    int crc = 255;
    for (int j=0; j<2; j++) {
      if (j==0) crc = crc ^ (word >> 8);
      else crc = crc ^ (word & 255);
      for (int k=0; k<8; k++) {
        if (crc & 128) crc = ((crc << 1) ^ 49) & 255;
        else crc = (crc << 1) & 255;
      }
    }
    if (checksum != crc) {
      Serial.println("CRC error");
      delay(500);
      return;
    }
    if(i==1) dust=word/10;
    if(i==6) voc=word/10;
    if(i==8) ppm=word;
  }
  display.clearDisplay();
  display.setCursor(0,0);
  display.print("PM2.5  ");
  display.print(dust);
  display.print(" ug/m3");
  display.setCursor(0,20);
  display.print("VOC    ");
  display.print(voc);
  display.setCursor(0,40);
  display.print("CO2    ");
  display.print(ppm);
  display.print(" ppm");
  display.drawRect(0,10,128,6,WHITE);
  display.drawRect(0,30,128,6,WHITE);
  display.drawRect(0,50,128,6,WHITE);
  if(dust>0) display.fillRect(2,12,constrain(dust,1,124),2,WHITE);
  display.fillRect(2,32,constrain(voc/4,1,124),2,WHITE);
  if(ppm>0) display.fillRect(2,52,constrain(ppm/25,1,124),2,WHITE);
  display.display();
  // Demonstration set point.
  digitalWrite(25,dust>50);
  Serial.print("PM2.5 = ");
  Serial.print(dust);
  Serial.print(" / VOC = ");
  Serial.print(voc);
  Serial.print(" / CO2 = ");
  Serial.println(ppm);
  delay(980);
}
