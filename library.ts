// Each prompt opens an actual, editable example. Keep the three translations together.
export const tasks = {
  nightDemo:
    'صمّم مصباحًا يعمل في الظلام ببطارية 9 فولت وحساس ضوء وترانزستور NMOS.|Build a 9 V night light with a photoresistor and an NMOS. Switch the lamp on in darkness.|9 V pil, fotodirenç ve NMOS ile karanlıkta yanan bir lamba yap.',
  pixelPulse:
    'ارفع سطوع بكسل في 32 خطوة عبر D6.|Fade one WS2812B up in 32 steps on Uno D6.|Uno D6 üzerinden bir WS2812B pikselini 32 adımda aydınlat.',
  pixelMeter:
    'املأ شريطًا من ثماني لمبات تدريجيًا ولوّن الأخيرة بالبرتقالي.|Fill eight pixels in stages and turn the last one orange.|Sekiz pikseli sırayla doldur ve sonuncuyu turuncu yap.',
  pixelWave:
    'حرّك تدرّجًا من الأزرق إلى البنفسجي عبر 16 لمبة.|Move a blue to violet gradient along a 16 pixel strip.|16 piksellik bir şeritte mavi ve mor renkleri kaydır.',
  pixelChase:
    'أضئ كل ثالث لمبة وحرّك النمط على شريط من 30 لمبة.|Light every third pixel and shift the pattern along a 30 pixel strip.|30 piksellik şeritte her üçüncü ışığı yak ve deseni kaydır.',
  pixelClock:
    'حرّك نقطة برتقالية خطوة كل ثانية على حلقة NeoPixel من 12 لمبة.|Advance an orange dot once per second on a 12 pixel NeoPixel ring.|12 piksellik NeoPixel halkasında turuncu noktayı saniyede bir ilerlet.',
  pixelOrbit:
    'ارسم مذنّبًا فيروزيًا بذيل متدرّج على حلقة من 16 لمبة.|Animate a teal comet with a fading tail around a 16 pixel ring.|16 piksellik halkada kuyruğu solan turkuaz bir kuyruklu yıldız oluştur.',
  pixelWheel:
    'استخدم GPIO18 لتحريك ألوان الطيف حول حلقة من 24 لمبة.|Rotate a spectrum around 24 NeoPixels using ESP32 GPIO18.|ESP32 GPIO18 ile 24 piksellik halkada renk çarkını döndür.',
  pixelGrid:
    'حرّك خطين مائلين بلونين على مصفوفة 8×8.|Scroll two colored diagonals across an 8×8 matrix in row order.|8×8 matriste iki renkli köşegeni satır sırasıyla kaydır.',
  pixelChain:
    'صِل خرج الشريط بمدخل الحلقة وحرّك نقطتين عبر اللمبات العشرين.|Link an eight pixel strip to a 12 pixel ring and move two dots through all 20 pixels.|Sekiz piksellik şeridin çıkışını 12 piksellik halkaya bağla ve iki noktayı 20 piksel boyunca kaydır.',
  weatherOLED:
    'وصّل BME280 وشاشة OLED على GPIO21 وGPIO22 للوحة ESP32 واعرض الحرارة والرطوبة والضغط كل نصف ثانية.|Share GPIO21 and GPIO22 between a BME280 and an OLED on ESP32. Show temperature, humidity and pressure every 500 ms.|ESP32 üzerinde GPIO21 ve GPIO22 hatlarını BME280 ve OLED arasında paylaş. Sıcaklık, nem ve basıncı 500 ms arayla göster.',
  climateLCD:
    'اقرأ DHT22 على D4 من Uno واعرض الحرارة والرطوبة على شاشة LCD مقاس 16×2.|Read a DHT22 on Uno D4 and show temperature and humidity on a 16×2 LCD.|Uno D4 üzerinden DHT22 oku. Sıcaklık ve nemi 16×2 LCD ekranda göster.',
  megaLCD:
    'اعرض عدد الثواني منذ تشغيل Mega على شاشة 20×4 موصولة بالمنفذين 20 و21.|Connect a 20×4 LCD to Mega pins 20 and 21. Show elapsed seconds since startup.|20×4 LCD ekranı Mega kartının 20 ve 21 numaralı pinlerine bağla. Geçen saniyeleri göster.',
  progressOLED:
    'ارسم شريط تقدّم متحركًا على شاشة 128×32 باستخدام Nano.|Animate a progress bar on a 128×32 OLED with a Nano.|Nano ile 128×32 OLED üzerinde hareketli bir ilerleme çubuğu çiz.',
  airStation:
    'اقرأ 27 بايت من SEN66 عبر Wire على ESP32 وتحقق من CRC لكل كلمة. اعرض الجسيمات ومؤشر VOC وثاني أكسيد الكربون على OLED وأضئ المؤشر إذا تجاوزت قراءة PM2.5 الرقم 50.|Read 27 bytes from SEN66 on ESP32 over Wire. Check each CRC and show PM2.5, VOC and CO₂ on an OLED. Light an LED above a demo PM2.5 value of 50.|ESP32 ile SEN66 üzerinden 27 bayt oku. Her CRC değerini denetle. OLED üzerinde PM2.5, VOC ve CO₂ göster. PM2.5 örnek eşiği 50’yi geçince LED yak.',
  humidityAlert:
    'اقرأ رطوبة SHT41 باستخدام الأمر 0xFD على Uno واضبط العتبة من المقاومة A0 وأضئ LED على D6 عند تجاوزها.|Read SHT41 humidity using command 0xFD on Uno. Set the threshold with an A0 knob and light the LED on D6 above it.|Uno ile SHT41 nemini 0xFD komutuyla oku. Eşiği A0 üzerinden ayarla ve aşılırsa D6 üzerindeki LED’i yak.',
  roomCompare:
    'قارن درجة الحرارة من SHT35 وSHT45 بعنوانين مختلفين على ESP32. اعرضهما على LCD واطبع الفرق.|Use SHT35 and SHT45 with separate I²C addresses on ESP32. Show both temperatures on an LCD and print their difference.|ESP32 ile farklı adreslerde SHT35 ve SHT45 kullan. Sıcaklıkları LCD üzerinde göster ve farkı yazdır.',
  carbonMeter:
    'ابدأ القياس الدوري على SCD43 واعرض ثاني أكسيد الكربون والحرارة والرطوبة كل خمس ثوانٍ على LCD.|Start periodic measurements on SCD43 and display CO₂, temperature and humidity every five seconds on an LCD.|SCD43 ile sürekli ölçümü başlat. LCD üzerinde beş saniyede bir CO₂, sıcaklık ve nemi göster.',
  spiMixer:
    'اقرأ أربع مقاومات متغيّرة عبر MCP3008 باستخدام SPI.transfer على ESP32 وارسم أربعة أشرطة على OLED.|Read four potentiometers with an ESP32 and MCP3008 using SPI.transfer. Plot four independent bars on an OLED.|ESP32 ve MCP3008 ile dört potansiyometreyi SPI.transfer kullanarak oku. OLED üzerinde dört ayrı çubuk göster.',
  bridgeMeter:
    'اقرأ فرق الجهد بين CH0 وCH1 عبر MCP3304 على Uno ووجّه سيرفو إلى المنتصف عندما يتساوى الجهدان.|Read a signed CH0 minus CH1 conversion on the MCP3304 with Uno. Center a servo when the two voltages match.|Uno ile MCP3304 üzerinden işaretli CH0 ve CH1 farkını oku. Gerilimler eşit olduğunda servoyu ortala.',
  imuLevel:
    'اقرأ تسارع MPU6886 عبر Wire على ESP32 وارسم خط الأفق وزاويتي الميل على شاشة OLED.|Read MPU6886 acceleration over Wire with an ESP32. Draw the horizon and show pitch and roll on an OLED.|ESP32 ile Wire üzerinden MPU6886 ivme verilerini oku. OLED ekrana ufuk çizgisi ile yunuslama ve yatış açılarını çiz.',
  tiltGuard:
    'استخدم LSM6DSO مع Nano 33 BLE Sense Rev2 لإضاءة مؤشر أحمر عندما يتجاوز الميل 25 درجة.|Use an external LSM6DSO with Nano 33 BLE Sense Rev2. Light a red LED when tilt exceeds 25 degrees.|Nano 33 BLE Sense Rev2 ve harici LSM6DSO ile eğim 25 dereceyi aştığında kırmızı LED yak.',
  imuCompass:
    'احسب الاتجاه من مركبتي المجال المغناطيسي في ICM20948 واعرضه على شاشة LCD.|Compute a flat compass heading from ICM20948 magnetic X and Y values. Show the heading on an LCD.|ICM20948 manyetik X ve Y değerlerinden yatay pusula açısını hesapla. Yönü LCD ekranda göster.',
  balanceArm:
    'حرّك ذراع سيرفو باستخدام ميل حساس BMI160 على أردوينو أونو.|Use BMI160 pitch to position a servo arm with Arduino Uno.|Arduino Uno ile BMI160 eğimine göre servo kolunu konumlandır.',
  servoBank:
    'حرّك سيرفوين باتجاهين متعاكسين على القناتين 0 و15 من PCA9685 بواسطة ESP32.|Use an ESP32 and PCA9685 to sweep two servos in opposite directions on channels 0 and 15.|ESP32 ve PCA9685 ile 0 ve 15 numaralı kanallarda iki servoyu zıt yönde hareket ettir.',
  shaftFollow:
    'اربط حساس AS5600 بمحور السيرفو واقرأ زاويته عبر Wire واعرضها بالدرجات.|Link an AS5600 to the servo shaft. Read its angle with Wire and print degrees.|AS5600 sensörünü servo miline bağla. Açıyı Wire ile oku ve derece olarak yazdır.',
  pwmFader:
    'غيّر سطوع LED عبر سجلات القناة الأولى في PCA9685 باستخدام Wire.|Fade a red LED by writing to the PCA9685 channel 0 registers with Wire.|Wire ile PCA9685 kanal 0 yazmaçlarını kullanarak kırmızı LED parlaklığını değiştir.',
  twinWeather:
    'بدّل بين حسّاسي BME280 لهما العنوان نفسه باستخدام TCA9548A على ESP32 واعرض حرارة ورطوبة كل غرفة.|Alternate two BME280 sensors at 0x76 through a TCA9548A on ESP32. Print each room’s temperature and humidity.|ESP32 ve TCA9548A ile 0x76 adresli iki BME280 arasında geçiş yap. Odaların sıcaklık ve nemini yazdır.',
  rangeMux:
    'اقرأ أربعة حساسات VL53L4CX عبر PCA9546A واعرض أقرب مسافة.|Read four VL53L4CX sensors through a PCA9546A and print the nearest distance.|PCA9546A üzerinden dört VL53L4CX sensörünü oku ve en yakın mesafeyi yazdır.',
  dualLCD:
    'شغّل شاشتين بعنوان 0x27 عبر PCA9542A واعرض رقم القطار والوقت لكل رصيف.|Use a PCA9542A to drive two LCDs at 0x27. Show a train number and timer per platform.|PCA9542A ile 0x27 adresli iki LCD ekranda peron, tren ve süreyi göster.',
  depthOLED:
    'اعرض على OLED شبكة VL53L5CX. لوّن المناطق الأقرب من متر واعرض أقصر مسافة.|Map the VL53L5CX grid on an OLED. Fill cells closer than one metre and display the shortest distance.|VL53L5CX ızgarasını OLED ekranda göster. Bir metreden yakın hücreleri doldur ve en kısa mesafeyi yaz.',
  scanI2C:
    'افحص عناوين حساسَي BH1750 وBME280 على خط واحد واطبعها بالنظام الست عشري.|Scan one ESP32 bus for a BH1750 and a BME280. Print detected addresses in hexadecimal.|Aynı ESP32 hattında BH1750 ve BME280 adreslerini tara ve onaltılık biçimde yazdır.',
  parkingGate:
    'استخدم HC-SR04 وسيرفو SG90 مع Uno لفتح البوابة لأقل من 30 سم وإغلاقها فوق 40 سم. اعرض المسافة في المراقب التسلسلي.|Use an Uno, HC-SR04 and SG90. Open the gate below 30 cm and close it above 40 cm. Print distance to Serial.|Uno, HC-SR04 ve SG90 ile mesafe 30 cm altındayken kapıyı aç, 40 cm üzerindeyken kapat. Mesafeyi seri monitöre yazdır.',
  knobServo:
    'حوّل قراءة المقاومة المتغيرة على A0 إلى زاوية بين 0 و180 درجة لمحرك MG996R مع تغذية منفصلة وأرضي مشترك.|Map the A0 potentiometer to 0–180 degrees on a separately powered MG996R with a common ground.|A0 üzerindeki potansiyometreyi ayrı beslemeli ve ortak topraklı MG996R için 0–180 dereceye dönüştür.',
  sonarLCD:
    'اعرض مسافة حساس JSN-SR04T على شاشة LCD واستبدلها برسالة عند انقطاع الصدى.|Show the JSN-SR04T distance on an LCD. Display a message if the echo times out.|JSN-SR04T mesafesini LCD ekranda göster. Yankı gelmezse uyarı yazdır.',
  onePinSonar:
    'بدّل D4 بين الإرسال والاستقبال لقياس المسافة بحساس PING))) واطبع المسافة بالسنتيمتر.|Switch D4 between output and input for a PING))) sensor and print the distance in cm.|PING))) sensörü için D4 pinini çıkış ve giriş arasında değiştirip mesafeyi cm olarak yazdır.',
  pwmMeter:
    'صل D9 بـ D2 وقس مدد HIGH وLOW بالميكروثانية ثم اعرضها في المراقب التسلسلي.|Wire D9 to D2 and measure the HIGH and LOW durations of PWM in microseconds. Print both values to Serial.|D9 ile D2 pinlerini bağla. PWM sinyalinin HIGH ve LOW sürelerini mikrosaniye olarak ölç ve seri monitöre yazdır.',
  stepperDrive:
    'حرّك NEMA 17 ربع دورة بواسطة A4988 ثم أعده إلى موضع البداية.|Drive a NEMA 17 a quarter turn with an A4988, then reverse back to zero.|A4988 ile NEMA 17 motorunu çeyrek tur döndür ve başlangıca geri getir.',
  microstepDrive:
    'جرّب DRV8825 بربع خطوة على محرك بدقة 0.9 درجة. افصل MS2 وقارن الزاوية.|Try quarter steps on a 0.9° motor with a DRV8825. Disconnect MS2 and compare the angle.|DRV8825 ile 0,9° motorda çeyrek adımı dene. MS2 bağlantısını çıkar ve açıyı karşılaştır.',
  quietDrive:
    'أرسل 400 نبضة إلى TMC2209 بدقة ثُمن خطوة، ثم اعكس الاتجاه.|Send 400 pulses to a TMC2209 at 1/8 step, then reverse direction.|TMC2209 sürücüsüne 1/8 adımda 400 darbe gönder ve yönü tersine çevir.',
  gearedStepper:
    'استخدم Stepper.h لتدوير 28BYJ-48 بمقدار 512 خطوة ثم العودة عبر ULN2003.|Use Stepper.h and a ULN2003 to move a 28BYJ-48 forward 512 steps and back.|Stepper.h ve ULN2003 ile 28BYJ-48 motorunu 512 adım ileri ve geri döndür.',
  serialLamp:
    'شغّل LED على D5 عند إرسال 1 من المراقب التسلسلي وأطفئه عند إرسال 0.|Use an Uno and a 330 Ω resistor. Send 1 or 0 in Serial monitor to turn the LED on D5 on or off.|Uno ve 330 Ω direnç kullan. Seri monitörden 1 veya 0 göndererek D5 üzerindeki LED’i aç veya kapat.',
  serialArm:
    'أرسل زاوية بين 0 و180 من المراقب التسلسلي لتدوير المحرك MG996R وعرض الزاوية.|Send an angle from 0 to 180 in Serial monitor to move the MG996R. Print the new angle.|MG996R motorunu döndürmek için seri monitörden 0 ile 180 arasında bir açı gönder ve yeni açıyı yazdır.',
  serialLCD:
    'اختر LF وأرسل سطرًا من المراقب التسلسلي لعرضه على شاشة 16×2.|Select LF and send a line in Serial monitor. Show the message on a 16×2 LCD.|Seri monitörde LF seçip bir satır gönder. Mesajı 16×2 LCD ekranda göster.',
  softRange:
    'استخدم SoftwareSerial على D10 وD11 في Nano لقراءة المسافة والحرارة من US-100 بوضع UART.|Read US-100 distance and temperature in UART mode using SoftwareSerial on Nano pins D10 and D11.|Nano D10 ve D11 pinlerinde SoftwareSerial ile US-100 uzaklığını ve sıcaklığını UART modunda oku.',
  cooling:
    'شغّل مروحة عند 30 درجة وأوقفها عند 27 باستخدام Uno وTMP36.|Use an Uno and TMP36 to switch a fan on at 30 °C and off at 27 °C.|Uno ve TMP36 ile fanı 30 °C’de aç, 27 °C’de kapat.',
  airDemo:
    'اعرض قراءة حساس ثاني أكسيد الكربون في المراقب التسلسلي وغيّر لون الإشارة حسبها.|Read a CO₂ sensor, print the reading and change a traffic light as the level rises.|CO₂ ölçümünü seri monitöre yazdır ve seviyeye göre trafik ışığını değiştir.',
  wiringDemo:
    'جهّز بطارية ومقاومة ولمبة LED من دون توصيلها لأتدرّب على رسم الأسلاك.|Set out a battery, resistor and LED. Leave them unwired so I can practice connecting them.|Kablo bağlantısı çalışmam için pil, direnç ve LED’i bağlamadan yerleştir.',
  mountDemo:
    'جهّز لوحة تجارب بها مقاومة ومصدر طاقة واترك لي تركيب LED في c14 وc15.|Prepare a powered breadboard with a resistor. Leave the LED for me to fit in c14 and c15.|Direnç ve güç kaynağı bağlı bir deney tahtası hazırla. LED’i c14 ve c15’e ben takayım.',
  driveDemo:
    'اعكس اتجاه محرك تيار مستمر بجسر H مع توقّف بين الاتجاهين.|Drive a DC motor through an H-bridge. Pause before reversing direction.|H köprüsüyle bir DC motoru döndür. Yönü değiştirmeden önce durdur.',
  wavesDemo:
    'قارن موجة جيبية بتردد 1 هرتز وموجة مثلثية بتردد 2 هرتز على راسم الإشارة.|Compare a 1 Hz sine wave with a 2 Hz triangle wave on the same oscilloscope.|Aynı osiloskopta 1 Hz sinüs ile 2 Hz üçgen dalgayı karşılaştır.',
  soundDemo:
    'اختبر السماعة على D9 والطنّان على D8 بالتناوب باستخدام tone.|Alternate a speaker on D9 and a buzzer on D8 using tone and noTone.|D9’daki hoparlör ve D8’deki buzzer’ı tone ve noTone ile sırayla dene.',
  softLed:
    'شغّل ست لمبات بالتتابع واجعلها تضيء معًا عند الضغط على الزر.|Sequence six LEDs and light them all together while I hold a button.|Altı LED’i sırayla yak. Düğmeye bastığımda hepsi yansın.',
  motionDemo:
    'اجعل لمبة تضيء عند اكتشاف الحركة بحساس PIR.|Use a PIR sensor to light an LED when it detects motion.|PIR sensörü hareket algıladığında bir LED yak.',
  counterDemo:
    'اعرض عدّادًا ثنائيًا بأربع لمبات ومولّد نبضات.|Show a binary counter on four LEDs driven by a clock signal.|Saat sinyaliyle çalışan bir ikili sayacı dört LED ile göster.',
  scopeDemo:
    'قارن نبضات المولّد بجهد المكثّف على قناتين.|Compare the input pulse and capacitor voltage on two scope channels.|İki kanalda giriş darbesini ve kondansatör gerilimini karşılaştır.',
  chargeDemo:
    'اعرض شحن مكثّف عبر مقاومة لأجرّب تغيير زمن الشحن.|Charge a capacitor through a resistor and let me change the charging time.|Bir kondansatörü dirençle şarj et. Şarj süresini değiştirebileyim.',
  traffic:
    'برمج إشارة مرور بثلاث لمبات باستخدام Arduino.|Program an Arduino traffic light with red, yellow and green LEDs.|Arduino ile kırmızı, sarı ve yeşil LED’lerden bir trafik ışığı programla.',
  switchDemo:
    'استخدم مفتاحًا للتحكم بإضاءة لمبة.|Use a switch to control a light.|Bir anahtarla ışığı açıp kapat.',
  divider:
    'صمّم مقسّم جهد بمقاومتين وقِس جهد الخرج.|Build a two-resistor voltage divider and measure the output voltage.|İki dirençli bir gerilim bölücü kur ve çıkış gerilimini ölç.',
  lightDemo:
    'اقرأ حساس الضوء على A0 وشغّل LED على D13 عند انخفاض الإضاءة.|Read a photoresistor on A0 and switch on an LED on D13 in low light.|A0’daki fotodirenci oku, ışık azaldığında D13’teki LED’i yak.',
};
