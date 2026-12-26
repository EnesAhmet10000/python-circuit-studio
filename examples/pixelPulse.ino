#include <Adafruit_NeoPixel.h>
Adafruit_NeoPixel leds(1, 6, NEO_GRB + NEO_KHZ800);
int phase = 0;
void setup() {
  leds.begin();
  leds.setBrightness(128);
}
void loop() {
  leds.clear();
  leds.setPixelColor(0, 0, phase * 8, phase * 5);
  leds.show();
  phase = (phase + 1) % 32;
  delay(150);
}
