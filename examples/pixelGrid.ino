#include <Adafruit_NeoPixel.h>
Adafruit_NeoPixel leds(64, 6, NEO_GRB + NEO_KHZ800);
int phase = 0;
void setup() {
  leds.begin();
  leds.setBrightness(128);
}
void loop() {
  leds.clear();
  for (int i=0; i<8; i++) {
    leds.setPixelColor(i * 8 + (phase + i) % 8, 180, 30, 255);
    leds.setPixelColor(i * 8 + (phase + i + 4) % 8, 0, 235, 165);
  }
  leds.show();
  phase = (phase + 1) % 64;
  delay(150);
}
