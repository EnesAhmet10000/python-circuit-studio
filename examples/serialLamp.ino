void setup() {
  pinMode(5, OUTPUT);
  Serial.begin(9600);
  Serial.println("Send 1 for ON or 0 for OFF");
}
void loop() {
  if (Serial.available()) {
    int cmd = Serial.read();
    if (cmd == '1' || cmd == '0') {
      digitalWrite(5, cmd == '1');
      if (cmd == '1') Serial.println("LED ON");
      else Serial.println("LED OFF");
    }
  }
  delay(10);
}
