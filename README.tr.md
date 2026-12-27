# Python Circuit

İlk açılışta arayüz İngilizcedir. Üst çubuktaki **EN** düğmesine basıp Türkçe seçin. Dil tercihi bu tarayıcıda saklanır.

Kütüphanede 952 bileşen, 536 kart profili ve 865 düzenlenebilir örnek var. **OLED hava istasyonu** örneğinde BME280 sıcaklığını değiştirin. OLED ekranı yarım saniyede bir güncellenir. **I²C cihaz tarayıcı** örneğinde bağlı cihazların adreslerini seri monitörde görebilirsiniz.

### Birden çok parçayı seçme ve düzenleme

Simülasyonu durdurup ok aracını seçin. **Shift** tuşuna basılı tutarak parçaları tek tek seçin veya seçimden çıkarın. Bir grup seçmek için **Shift** ile sürükleyerek bir kutu çizin. Dokunmatik ekranda **Çoklu seçim** aracına, parçalara ve ardından **Grubu taşı** düğmesine dokunun.

Altı direnci seçip direnç değerini tek seferde değiştirin. Her alan yalnızca aynı türdeki seçili parçaları etkiler. Seçili parçaların birini sürükleyerek grubu taşıyın. Döndürmek için **R**, silmek için **Delete**, işlemi geri almak için **Ctrl + Z** kullanın. Yakınlaştırma düğmelerinin yanındaki **Hızlı rehber** bağlantı ve simülasyon adımlarını gösterir.

### Hava kalitesi istasyonunu deneyin

Kütüphaneden **Hava kalitesi istasyonu** örneğini açın. Simülasyonu başlatın ve sensör denetimlerindeki grafikten **PM2.5** seçin. **Toz** düğmesine basınca bir sonraki ölçümde ekranda 95 görünür ve kırmızı LED yanar. **Temiz** düğmesine basınca değer 4’e iner. Bu alıştırmadaki 50 eşiği yalnızca koşullu ifadeleri öğretmek için seçilmiştir.

**Nem göstergesi** örneğinde eşiği P1 ile ayarlayın. **İki odalı termometre** aynı hattaki iki sensörü okur. **CO₂ ölçer** ilk ölçümü beş saniye sonra gösterir.

### Dört kanalı deneyin

Kütüphanede **Dört kanallı SPI mikser** örneğini açın. Simülasyonu başlatıp sensör denetimlerinden P1 değerini %20’den %75’e çıkarın. CH0 değeri 205’ten 768’e yükselir ve OLED ekranındaki ilk çubuk uzar. CH1 değeri 819’da kalır. **Diferansiyel servo göstergesi** örneğinde iki sürgüyü de %75’e getirince kol 90° konumuna döner.

### Dijital su terazisini deneyin

Devre kütüphanesinden **Dijital su terazisi** örneğini açın. Simülasyonu başlatıp sensör denetimlerini seçin. Yatış açısı başlangıçta 30° olur. **Sol** ile eğimi tersine çevirin. **Düz** seçeneğine basıp yunuslama açısını değiştirin. OLED ekranındaki ufuk çizgisini göstergedeki çizgiyle karşılaştırın.

**Eğim uyarısı** örneğinde 25° aşıldığında LED yanar. **Eğimle servo kontrolü** örneğinde kolun konumu değişir. **Manyetik pusula** örneğinde yönü ayarlayarak LCD ekrandaki değeri kontrol edin.

Kart arama alanına `arduino:sam:arduino_due_x`, `esp32:esp32:m5stack_core2` veya `esp8266:esp8266:nodemcuv2` gibi bir kimlik yapıştırın. Python örneklerindeki `board` parametresi de aynı kimlikleri kabul eder.

### Tek kartla iki servoyu kontrol edin

**Zıt yönlü servolar** örneğini çalıştırın ve X1’i seçin. 0 ve 15 numaralı kanalların darbe süreleri değişirken iki kol da aynı anda 90° konumundan geçer. Hızı değiştirmek için koddaki `stepUs` değerini ayarlayın.

**Servo açısı ölçümü** örneğinde sensör denetimlerini açın. Mil ayarında M1 yerine **Elle** seçin. Açıyı 270° yapın ve seri monitördeki değeri kontrol edin. Servoyu yeniden izlemek için M1’i seçin. **Wire ile LED parlaklığı** örneği yazmaçlara doğrudan veri gönderir.

### Derinlik haritasını deneyin

Kütüphanede **8×8 derinlik haritası** örneğini açıp simülasyonu başlatın. Sensör kontrollerinde sağ alttaki 63 numaralı bölgeyi seçip 100 mm olarak ayarlayın. OLED üzerinde ilgili kare dolar. Bir metreden yakın bölgelerin sayısı 16'dan 17'ye çıkar.

**İki oda, tek adres** örneğinde X1'e tıklayıp iki sensör arasındaki kanal geçişini izleyin. Seri monitörde her odanın sıcaklık ve nem değerlerini karşılaştırın. Diğer örneklerde dört ölçüm arasından en kısa mesafeyi bulabilir veya aynı adresteki iki LCD ekranı kullanabilirsiniz.

### Akımı grafikte izleyin

Devre kütüphanesinde I²C sensörlerini açın. Arduino Uno R3 kartını seçip INA219 örneğini bulun. Simülasyonu başlatın ve sensör kontrollerini açın. RV1 değerini %50'den %25'e indirdiğinizde yük akımı 11 mA'dan 16,5 mA'a çıkar. Grafikte son on saniyeyi görebilirsiniz. Gerilimi veya gücü izlemek için kanalı değiştirin. Alttaki besleme akımı sensörün kendi tüketimidir.

Gerilimi sayısal değerle karşılaştırmak için ADS1115'i, enerji birikimini izlemek için INA228'i deneyin.

### Kartta pin bulun

**Arduino Nano XL Link** kartıyla BME280 örneğini açın. Karta ve ardından **I²C** düğmesine basın. Veri pini için D26'yı, saat pini için D27'yi seçin. Altın renkli halka seçtiğiniz pini gösterir.

### Kart arayın

Devre kütüphanesinde I²C sensörlerini seçin. Kart arama alanına `LilyGO T3 S3 SX1262`, örnek arama alanına `BME280` yazın. Bağlantılar GPIO18 ve GPIO17 olarak güncellenir. İstemi kopyalayabilir veya devreyi açıp seri monitörü çalıştırabilirsiniz. Çip ailesine göre aramak için `ESP32-S3` yazın.

### Renk çarkını çalıştırın

Devre kütüphanesinden **ESP32 renk çarkı** örneğini açıp simülasyonu başlatın. 24 piksellik halkayı yavaşlatmak için `delay(150)` yerine `delay(600)` yazıp yeniden başlatın. **NeoPixel zinciri** örneğinde iki nokta şeritten halkaya geçer. Simülasyonu durdurun ve OUT ile IN arasındaki mavi kabloyu çıkarıp tekrar başlatın. Yalnızca şerit yanar.

Dokuz örnek basitleştirilmiş bir eğitim modeli kullanır. Gerçek veri hattının zamanlaması ve gerilim uyumluluğu simüle edilmez.

### Analog ve dijital çıkışları karşılaştırın

Devre kütüphanesinden **AO + DO modülleri** ve **XIAO ESP32-C6** kartını seçin. MQ-2 örneğini açın ve simülasyonu başlatın. Sensör yanıtını %85, eşiği %55 yapın. AO yaklaşık 2,8 V olur ve DO, LOW durumuna geçer. Eşiği %90 yapınca DO tekrar HIGH olur. Bu yüzdelik değer yalnızca simülasyon içindir ve gaz yoğunluğu ölçmez.

268 sensör örneği için toplam 135.655 kart ve sensör birleşimi desteklenir. Aşağıdaki örneği Python sekmesine yapıştırıp uygulayabilirsiniz.

```python
from python_circuit import Circuit
c = Circuit.example("read_mq2", board="xiao_esp32c6")
c.show()
```

### Sensör için kart seçin

Devre kütüphanesinde **I²C sensörleri** seçeneğini açın. Kartı seçip BME280 arayın. XIAO ESP32-C6 ve Arduino Uno R3 arasında geçiş yaptığınızda SDA ve SCL uçları, bağlantılar, kod ve kopyalanan istek değişir. Bağlantı uçlarını ve tanımlı pin adlarını görmek için devredeki karta tıklayın.

536 kart modelinden 517'si bu listede 185 sensörle kullanılabilir. Her sensör örneği yalnızca bir kez sayılır.

### Adım motorunu deneyin

**A4988 çeyrek tur** örneğini açıp simülasyonu başlatın. Gösterge 50 darbeden sonra 90° değerine ulaşır ve sıfıra döner. Simülasyonu durdurun, bir sargının uçlarını ters bağlayın ve yönü kontrol edin. DRV8825, TMC2209 ve ULN2003 ile çalışan 28BYJ-48 örneklerini de deneyin.

![Adım motoru devresi](docs/axis.png)

AS7262 örneğinde mor ışık değerini değiştirip seri monitörde altı kanalı izleyin. Parçacık değerlerini görmek için PMSA003I örneğini açın.

**Ultrasonik otopark kapısı** örneğini çalıştırın. Sensör kontrollerinden mesafeyi 50 mm yaparak kapıyı açın. 1500 mm seçerek kapatın. Servo kolunu ve yankı darbesinin genişliğini izleyin.

**Seri LED kontrolü** örneğini çalıştırın. Seri monitöre 1 yazıp Enter tuşuna basarak LED’i açın, 0 göndererek kapatın. **Seri servo kontrolü** örneğinde 0 ile 180 arasında bir açı gönderin. **Seri mesaj panosu** örneğinde metni LCD üzerinde görebilirsiniz.

Kütüphanede altı UART ve on üç SPI modeli bulunur. SPI modellerinin on biri analog-dijital dönüştürücüdür. MH-Z19B örneğinde CO₂ seviyesini değiştirin. Sensör panelindeki son baytları seri monitördeki ölçümle karşılaştırın.

## İlk deneme

1. Windows uygulamasını açın ve küçük başlatıcı penceresini açık bırakın.
2. **Devre kütüphanesi** içinde BME280 arayın. ESP32 örneğini açın.
3. **Simülasyonu başlat** ve **Seri monitör** düğmelerine basın.
4. **Sensör kontrolleri** üzerinden sıcaklığı değiştirin. Yeni ölçüm bir sonraki satırda görünür.
5. Simülasyonu durdurup kablonun ortasından sürükleyin. **Bu kabloyu düzenle** yalnızca seçtiğiniz kabloyu yeniden çizer.

## Yapay zekâ ile devre oluşturma

**İstemleri dene** sekmesinde bir kart seçin. **Kılavuzla kopyala** komutu devre isteğinizi ve desteklenen Python komutlarını birlikte kopyalar. Metni ChatGPT'ye yapıştırın. İsterseniz doğrudan **Devreyi aç** düğmesiyle hazır örneği çalıştırın.

Python bağlantı kodunu Kod → Python sekmesine yapıştırıp devreyi oluşturun. Arduino kodunu ayrı Arduino C++ sekmesine yapıştırın. Çalışmanızı JSON olarak indirin.

Bu sürüm eğitim amaçlıdır. Kartların mantıksal bağlantıları ve belirli Arduino komutları desteklenir. 193 sensör örneğindeki sensorRead simülatöre özeldir. Gerçek kartta ilgili donanım kütüphaneleri gerekir.

[Python API](PYTHON.md) · [Bileşenler](PARTS.md) · [Model sınırları](docs/boards.md)
