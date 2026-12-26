void setup() {
  Serial.begin(9600);
}
void loop() {
  pinMode(4, OUTPUT);
  digitalWrite(4, LOW);
  delayMicroseconds(2);
  digitalWrite(4, HIGH);
  delayMicroseconds(5);
  digitalWrite(4, LOW);
  pinMode(4, INPUT);
  unsigned long width = pulseIn(4, HIGH, 25000);
  if (width) Serial.println(width / 58.0);
  else Serial.println("No echo");
  delay(100);
}
