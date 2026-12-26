#include <Adafruit_NeoPixel.h>
Adafruit_NeoPixel leds(16, 6, NEO_GRB + NEO_KHZ800);
int phase = 0;
void setup() {
  leds.begin();
  leds.setBrightness(128);
}
void loop() {
  leds.clear();
  for (int i=0; i<5; i++) {
    leds.setPixelColor((phase + 16 - i) % 16, 0, 240 - 54 * i, 255 - 52 * i);
  }
  leds.show();
  phase = (phase + 1) % 16;
  delay(150);
}
