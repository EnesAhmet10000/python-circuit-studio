#include <Adafruit_NeoPixel.h>
Adafruit_NeoPixel leds(12, 6, NEO_GRB + NEO_KHZ800);
int phase = 0;
void setup() {
  leds.begin();
  leds.setBrightness(128);
}
void loop() {
  leds.clear();
  leds.setPixelColor(phase, 255, 90, 10);
  leds.show();
  phase = (phase + 1) % 12;
  delay(1000);
}
