#include <Adafruit_NeoPixel.h>
Adafruit_NeoPixel leds(8, 6, NEO_GRB + NEO_KHZ800);
int phase = 0;
void setup() {
  leds.begin();
  leds.setBrightness(128);
}
void loop() {
  leds.clear();
  leds.fill(leds.Color(0, 195, 75), 0, 1 + phase % 8);
  if (phase % 8 == 7) leds.setPixelColor(7, 255, 65, 0);
  leds.show();
  phase = (phase + 1) % 8;
  delay(150);
}
