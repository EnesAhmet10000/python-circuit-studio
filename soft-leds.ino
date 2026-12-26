// Soft LEDs • hold the button on D7 to light all six.
void setup() {
  pinMode(7, INPUT_PULLUP);
  for (int pin = 8; pin <= 13; pin++) {
    pinMode(pin, OUTPUT);
  }
}

void loop() {
  int index = (millis() / 500) % 6;
  for (int i = 0; i < 6; i++) {
    if (digitalRead(7) == LOW || i == index) {
      digitalWrite(13 - i, HIGH);
    } else {
      digitalWrite(13 - i, LOW);
    }
  }
  delay(10);
}
