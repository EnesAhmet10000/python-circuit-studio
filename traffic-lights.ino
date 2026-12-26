// Traffic light • pins 11, 12 and 13
void setup() {
  pinMode(11, OUTPUT);
  pinMode(12, OUTPUT);
  pinMode(13, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  digitalWrite(11, HIGH);
  Serial.println("Red");
  delay(2200);
  digitalWrite(11, LOW);
  digitalWrite(13, HIGH);
  Serial.println("Green");
  delay(2200);
  digitalWrite(13, LOW);
  digitalWrite(12, HIGH);
  Serial.println("Yellow");
  delay(1000);
  digitalWrite(12, LOW);
}
