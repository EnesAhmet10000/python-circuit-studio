#include <Adafruit_NeoPixel.h>
Adafruit_NeoPixel leds(16, 6, NEO_GRB + NEO_KHZ800);
int phase = 0;
void setup() {
  leds.begin();
  leds.setBrightness(128);
}
void loop() {
  leds.clear();
  for (int i=0; i<16; i++) {
    int v = (phase + i) % 16;
    leds.setPixelColor(i, 12 * v, 0, 240 - 14 * v);
  }
  leds.show();
  phase = (phase + 1) % 16;
  delay(150);
}
