// Adjust T1. Fan starts at 30 °C and stops at 27 °C.
void setup() {
  pinMode(9, OUTPUT);
  Serial.begin(9600);
}
void loop() {
  int celsius = int(analogRead(A0) * 500.0 / 1023.0 + 0.5) - 50;
  if (celsius >= 30) {
    digitalWrite(9, HIGH);
  }
  if (celsius <= 27) {
    digitalWrite(9, LOW);
  }
  Serial.println(celsius);
  delay(100);
}
