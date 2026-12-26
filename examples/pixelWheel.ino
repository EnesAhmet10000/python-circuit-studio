#include <Adafruit_NeoPixel.h>
Adafruit_NeoPixel leds(24, 18, NEO_GRB + NEO_KHZ800);
int phase = 0;
void setup() {
  leds.begin();
  leds.setBrightness(128);
}
void loop() {
  leds.clear();
  for (int i=0; i<24; i++) {
    int v = (phase + i) % 24;
    if (v < 8) leds.setPixelColor(i, 240 - v * 30, v * 30, 0);
    else if (v < 16) leds.setPixelColor(i, 0, 480 - v * 30, v * 30 - 240);
    else leds.setPixelColor(i, v * 30 - 480, 0, 720 - v * 30);
  }
  leds.show();
  phase = (phase + 1) % 24;
  delay(150);
}
