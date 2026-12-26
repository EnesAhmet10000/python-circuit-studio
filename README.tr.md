# Python Circuit

İlk açılışta arayüz İngilizcedir. Üst çubuktaki **EN** düğmesine basıp Türkçe seçin. Dil tercihi bu tarayıcıda saklanır.

Kütüphanede 337 bileşen, 73 kart profili ve 208 düzenlenebilir örnek var. **OLED hava istasyonu** örneğinde BME280 sıcaklığını değiştirin. OLED ekranı yarım saniyede bir güncellenir. **I²C cihaz tarayıcı** örneğinde bağlı cihazların adreslerini seri monitörde görebilirsiniz.

### Adım motorunu deneyin

**A4988 çeyrek tur** örneğini açıp simülasyonu başlatın. Gösterge 50 darbeden sonra 90° değerine ulaşır ve sıfıra döner. Simülasyonu durdurun, bir sargının uçlarını ters bağlayın ve yönü kontrol edin. DRV8825, TMC2209 ve ULN2003 ile çalışan 28BYJ-48 örneklerini de deneyin.

![Adım motoru devresi](docs/axis.png)

AS7262 örneğinde mor ışık değerini değiştirip seri monitörde altı kanalı izleyin. Parçacık değerlerini görmek için PMSA003I örneğini açın.

**Ultrasonik otopark kapısı** örneğini çalıştırın. Sensör kontrollerinden mesafeyi 50 mm yaparak kapıyı açın. 1500 mm seçerek kapatın. Servo kolunu ve yankı darbesinin genişliğini izleyin.

**Seri LED kontrolü** örneğini çalıştırın. Seri monitöre 1 yazıp Enter tuşuna basarak LED’i açın, 0 göndererek kapatın. **Seri servo kontrolü** örneğinde 0 ile 180 arasında bir açı gönderin. **Seri mesaj panosu** örneğinde metni LCD üzerinde görebilirsiniz.

Altı UART ve iki SPI sensör modeli eklendi. MH-Z19B örneğinde CO₂ seviyesini değiştirin. Sensör panelindeki son baytları seri monitördeki ölçümle karşılaştırın.

## İlk deneme

1. Windows uygulamasını açın ve küçük başlatıcı penceresini açık bırakın.
2. **Devre kütüphanesi** içinde BME280 arayın. ESP32 örneğini açın.
3. **Simülasyonu başlat** ve **Seri monitör** düğmelerine basın.
4. **Sensör kontrolleri** üzerinden sıcaklığı değiştirin. Yeni ölçüm bir sonraki satırda görünür.
5. Simülasyonu durdurup kablonun ortasından sürükleyin. **Bu kabloyu düzenle** yalnızca seçtiğiniz kabloyu yeniden çizer.

## Yapay zekâ ile devre oluşturma

**İstemleri dene** sekmesinde bir kart seçin. **Kılavuzla kopyala** komutu devre isteğinizi ve desteklenen Python komutlarını birlikte kopyalar. Metni ChatGPT'ye yapıştırın. İsterseniz doğrudan **Devreyi aç** düğmesiyle hazır örneği çalıştırın.

Python bağlantı kodunu Kod → Python sekmesine yapıştırıp devreyi oluşturun. Arduino kodunu ayrı Arduino C++ sekmesine yapıştırın. Çalışmanızı JSON olarak indirin.

Bu sürüm eğitim amaçlıdır. Kartların mantıksal bağlantıları ve belirli Arduino komutları desteklenir. 92 sensör örneğindeki sensorRead simülatöre özeldir. Gerçek kartta ilgili donanım kütüphaneleri gerekir.

[Python API](PYTHON.md) · [Bileşenler](PARTS.md) · [Model sınırları](docs/boards.md)
