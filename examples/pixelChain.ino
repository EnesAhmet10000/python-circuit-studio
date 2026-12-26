#include <Adafruit_NeoPixel.h>
Adafruit_NeoPixel leds(20, 6, NEO_GRB + NEO_KHZ800);
int phase = 0;
void setup() {
  leds.begin();
  leds.setBrightness(128);
}
void loop() {
  leds.clear();
  leds.setPixelColor(phase, 255, 130, 10);
  leds.setPixelColor((phase + 10) % 20, 0, 145, 255);
  leds.show();
  phase = (phase + 1) % 20;
  delay(150);
}
