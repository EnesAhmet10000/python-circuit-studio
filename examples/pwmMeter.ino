void setup() {
  Serial.begin(9600);
  pinMode(2, INPUT);
  analogWrite(9, 64);
}
void loop() {
  unsigned long highTime = pulseIn(2, HIGH, 10000);
  unsigned long lowTime = pulseIn(2, LOW, 10000);
  Serial.print("High us = ");
  Serial.println(highTime);
  Serial.print("Low us = ");
  Serial.println(lowTime);
  delay(500);
}
