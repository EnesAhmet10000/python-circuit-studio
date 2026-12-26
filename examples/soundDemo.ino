// Uno: D9 speaker, D8 buzzer. Edit frequency in Hz and duration in ms.
const int speaker = 9;
const int buzzer = 8;

void setup() {
  pinMode(speaker, OUTPUT);
  pinMode(buzzer, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  Serial.println("Speaker - D9");
  tone(speaker, 440, 360);
  delay(440);
  tone(speaker, 554, 360);
  delay(440);
  tone(speaker, 659, 480);
  delay(680);

  Serial.println("Buzzer - D8");
  tone(buzzer, 880);
  delay(300);
  noTone(buzzer);
  delay(160);
  digitalWrite(buzzer, HIGH);
  delay(320);
  digitalWrite(buzzer, LOW);
  delay(900);
}
