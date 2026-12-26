#include <Adafruit_NeoPixel.h>
Adafruit_NeoPixel leds(30, 6, NEO_GRB + NEO_KHZ800);
int phase = 0;
void setup() {
  leds.begin();
  leds.setBrightness(128);
}
void loop() {
  leds.clear();
  for (int i=phase % 3; i<30; i+=3) leds.setPixelColor(i, 255, 100, 5);
  leds.show();
  phase = (phase + 1) % 30;
  delay(150);
}
