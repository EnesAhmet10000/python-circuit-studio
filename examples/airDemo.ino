// Change the CO2 sensor slider. Thresholds are for this demo.
void setup() {
  pinMode(6, OUTPUT);
  pinMode(7, OUTPUT);
  pinMode(8, OUTPUT);
  Serial.begin(9600);
}
void loop() {
  int ppm = map(analogRead(A0), 0, 1023, 0, 5000);
  digitalWrite(8, ppm >= 1500);
  digitalWrite(7, ppm >= 800 && ppm < 1500);
  digitalWrite(6, ppm < 800);
  Serial.println(ppm);
  delay(100);
}
