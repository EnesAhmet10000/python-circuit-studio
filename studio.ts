import { tasks } from './library';
import Wire from './wire-edit.cjs';
import './circuitflow/web/controllers.js';
import './circuitflow/web/steppers.js';
import './circuitflow/web/ports.js';
import './circuitflow/web/i2c.js';
import './circuitflow/web/smart-sensors.js';
import './circuitflow/web/boards.js';
import './circuitflow/web/parts.js';
import './circuitflow/web/extra.js';
import './circuitflow/web/discretes.js';
import './circuitflow/web/modules.js';
import './circuitflow/web/displays.js';
import './circuitflow/web/instruments.js';
import './circuitflow/web/lab.js';
import './circuitflow/web/logic.js';
import './circuitflow/web/catalog.js';
import './circuitflow/web/geometry.js';
import './circuitflow/web/routing.js';
import { sensors, luxToSlider, sliderToLux } from './sensors';
import './circuitflow/web/engine.js';
import './circuitflow/web/audio.js';
import './circuitflow/web/examples.js';
import { basicSetup } from 'codemirror';
import { EditorView } from '@codemirror/view';
import { python } from '@codemirror/lang-python';
import { cpp } from '@codemirror/lang-cpp';
import {
  SquareDashedMousePointer,
  Route,
  Sun,
  Moon,
  Sunset,
  SlidersHorizontal,
  Undo2,
  Redo2,
  MousePointer2,
  Hand,
  Cable,
  RotateCw,
  Trash2,
  Minus,
  Plus,
  Maximize,
  ChevronDown,
  ChevronUp,
  Boxes,
  Search,
  X,
  Languages,
  Play,
  Square,
  Code2,
  FolderOpen,
  FilePlus2,
  Download,
  Copy,
  Check,
  Terminal,
  Sparkles,
  Save,
  PanelRight,
  Upload,
  CloudOff,
  HardDrive,
  FileCode2,
  Pencil,
  BookOpen,
  CheckCheck,
  CircleHelp,
  Clipboard,
  TriangleAlert,
  Activity,
  Box,
  FileJson,
  Volume2,
  VolumeX,
} from 'lucide';
const icons = {
  SquareDashedMousePointer,
  Route,
  Sun,
  Moon,
  Sunset,
  SlidersHorizontal,
  Undo2,
  Redo2,
  MousePointer2,
  Hand,
  Cable,
  RotateCw,
  Trash2,
  Minus,
  Plus,
  Maximize,
  ChevronDown,
  ChevronUp,
  Boxes,
  Search,
  X,
  Languages,
  Play,
  Square,
  Code2,
  FolderOpen,
  FilePlus2,
  Download,
  Copy,
  Check,
  Terminal,
  Sparkles,
  Save,
  PanelRight,
  Upload,
  CloudOff,
  HardDrive,
  FileCode2,
  Pencil,
  BookOpen,
  CheckCheck,
  CircleHelp,
  Clipboard,
  TriangleAlert,
  Activity,
  Box,
  FileJson,
  Volume2,
  VolumeX,
};
const icon = (k: string) => {
  let [tag, attrs, sub] = icons[k];
  return (
    '<svg class="i" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    sub
      .map(
        ([el, a]) =>
          '<' +
          el +
          ' ' +
          Object.keys(a)
            .map((i) => i + '="' + a[i] + '"')
            .join(' ') +
          '/>',
      )
      .join('') +
    '</svg>'
  );
};
const $ = (s: string): any => document.getElementById(s);
const G = window.CFGeometry,
  M = G.models,
  E = window.CFEngine;
const esc = (v: any) =>
  String(v)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
let lang = ['ar', 'en', 'tr'].includes(localStorage.cfLang) ? localStorage.cfLang : 'en';
const C = window.CFCatalog;
const isBoard = (q) => CFControllers.has(q.type);
const dict = {
  ...C.titles,
  sonarTrigger:
    'أرسل نبضة HIGH على TRIG ثم قِس الصدى على ECHO.|Send a HIGH pulse on TRIG and measure the pulse on ECHO.|TRIG pinine HIGH darbesi gönderip ECHO süresini ölçün.',
  sonarSingle:
    'أرسل نبضة HIGH على DATA ثم بدّل الطرف إلى INPUT لقراءة الصدى.|Pulse DATA high, then switch the pin to INPUT to read the echo.|DATA pinine HIGH darbesi gönderin, sonra yankı için INPUT moduna geçin.',
  servoHint:
    'وصّل التغذية والأرضي المشترك وسلك الإشارة، ثم حدّد الزاوية.|Connect power, common ground and signal, then set the angle.|Beslemeyi, ortak toprağı ve sinyali bağlayın, ardından açıyı ayarlayın.',
  echoWidth: 'عرض نبضة الصدى|Echo pulse width|Yankı darbe genişliği',
  packetLabel: 'آخر بيانات مستلمة|Last received bytes|Son alınan baytlar',
  uartHint:
    'وصّل TX بمدخل RX في اللوحة. طابق سرعة الاتصال.|Connect TX to the board RX pin. Match the baud rate.|TX pinini kartın RX pinine bağlayın. Baud hızını eşleştirin.',
  spiHint:
    'وصّل SCK وMISO وCS. اخفض CS لبدء القراءة وارفعه بعد آخر بايت.|Wire SCK, MISO and CS. Pull CS low to read, then high after the last byte.|SCK, MISO ve CS pinlerini bağlayın. Okumadan önce CS pinini LOW, son bayttan sonra HIGH yapın.',
  virtualRead:
    'قراءة افتراضية للمحاكي فقط. استخدم أرقام الأطراف ورقم القناة.|Simulator-only decoded reading. Use pin numbers and a channel index.|Simülatöre özel okuma. Pin numaralarını ve kanal sırasını kullanın.',
  library: 'مكتبة الدوائر|Circuit library|Devre kütüphanesi',
  templates: 'دوائر جاهزة|Ready-made circuits|Hazır devreler',
  prompts: 'جرّبني|Try prompts|İstemleri dene',
  copyTask: 'نسخ مع تعليمات المكتبة|Copy with API guide|Kılavuzla kopyala',
  openLab: 'فتح الدائرة|Open circuit|Devreyi aç',
  analogLab: 'حساسات تناظرية|Analog sensors|Analog sensörler',
  dualLab: 'خرج تناظري ورقمي|AO + DO modules|AO + DO modülleri',
  inputLab: 'مداخل ومنبهات|Digital inputs|Dijital girişler',
  digitalLab: 'حساسات خط واحد|Single data line|Tek veri hattı',
  pingLab: 'مسافة بطرف واحد|One-pin sonar|Tek pinli sonar',
  echoLab: 'مسافة بطرفين|Trigger and echo|Tetik ve yankı',
  uartLab: 'حساسات UART|UART sensors|UART sensörleri',
  spiLab: 'حساسات SPI|SPI sensors|SPI sensörleri',
  i2cLab: 'حساسات I²C|I²C sensors|I²C sensörleri',
  labFind: 'ابحث باسم الدائرة أو القطعة|Search circuits or parts|Devre veya parça ara',
  projects: 'مشاريع|Projects|Projeler',
  labIntro:
    'افتح دائرة لتجربتها أو تعديلها.|Open a circuit to run it or make your own version.|Denemek veya değiştirmek için bir devre açın.',
  taskIntro:
    'انسخ الطلب إلى مساعدك أو افتح الدائرة لتجربة النتيجة مباشرة.|Paste a prompt into your AI assistant or open the working example here.|İstemi yapay zekâ asistanınıza yapıştırın veya örneği burada açın.',

  nightDemo: 'مصباح ليلي تلقائي|Automatic night light|Otomatik gece lambası',
  routeOne: 'ترتيب هذا السلك|Route this wire|Bu kabloyu düzenle',
  fixWire: 'تثبيت المسار|Keep this path|Yolu sabitle',
  manualPath: 'يدوي|Manual|Elle',
  autoPath: 'تلقائي|Automatic|Otomatik',
  blockedWire:
    'تعذّر ترتيب السلك. بقي مساره كما هو.|No route found. The path is unchanged.|Yol bulunamadı. Kablo değişmedi.',
  arrange: 'ترتيب جميع الأسلاك|Route all wires|Kabloları düzenle',
  routed:
    'تم ترتيب الأسلاك. يمكنك التراجع.|Wires arranged. Undo is available.|Kablolar düzenlendi. Geri alabilirsiniz.',
  routeLimit:
    'تعذّر ترتيب بعض الأسلاك، جرّب إبعاد القطع.|Some wires could not be routed. Space the parts farther apart.|Bazı kablolar düzenlenemedi. Parçaları birbirinden uzaklaştırın.',
  day: 'نهار|Day|Gündüz',
  night: 'ليل|Night|Gece',
  dayHint: 'نهار لجميع حساسات الضوء|Day for all light sensors|Tüm ışık sensörleri için gündüz',
  nightHint: 'ليل لجميع حساسات الضوء|Night for all light sensors|Tüm ışık sensörleri için gece',
  sensors: 'التحكم بالحساسات|Sensor controls|Sensör kontrolleri',
  mountDemo: 'ركّب LED في c14 وc15|Place LED at c14 and c15|LED’i c14 ve c15’e tak',
  wiringDemo: 'تدريب توصيل الأسلاك|Wiring practice|Kablo bağlantı alıştırması',
  airDemo: 'حساس CO₂ وإشارة المرور|CO₂ indicator|CO₂ göstergesi',
  driveDemo: 'عكس اتجاه المحرك|Motor reversal|Motor yön kontrolü',
  wavesDemo: 'مقارنة الموجات|Wave comparison|Dalga karşılaştırma',
  soundDemo: 'السماعة والطنّان|Speaker and buzzer|Hoparlör ve buzzer',
  muteAudio: 'كتم صوت الدائرة|Mute circuit|Devre sesini kapat',
  playAudio: 'تفعيل صوت الدائرة|Enable circuit audio|Devre sesini aç',
  noAudio:
    'تعذّر تشغيل الصوت. جرّب زر الصوت أو افتح التطبيق بمتصفح آخر.|Audio unavailable. Try the audio button or another browser.|Ses açılamadı. Ses düğmesini veya farklı bir tarayıcıyı deneyin.',
  speakerHint:
    'استخدم tone على طرف Arduino. الجهد الثابت يعطي نقرة فقط.|Use tone on an Arduino pin. DC produces a click.|Arduino pininde tone kullanın. DC yalnızca tık sesi verir.',
  buzzerHint:
    'شغّله بجهد مستمر أو اختر النغمة بأمر tone.|Supply DC or choose a pitch using tone.|DC ile çalıştırın veya tone ile frekans seçin.',
  cooling: 'مروحة تلقائية بالحرارة|Temperature-controlled fan|Sıcaklık kontrollü fan',
  motionDemo: 'إضاءة بالحركة|Motion light|Hareketle aydınlatma',
  counterDemo: 'عدّاد باللمبات|Binary LED counter|LED sayacı',
  scopeDemo: 'مشاهدة نبضات الشحن|Pulse & RC trace|Darbe ve RC grafiği',
  chargeDemo: 'شحن مكثّف|Capacitor charging|Kondansatör şarjı',
  softLed: 'تتابع اللمبات الست|Six LED chase|Altı LED sıralaması',
  allLEDs: 'تطبيق على كل اللمبات|Apply to all LEDs|Tüm LED’lere uygula',
  pixelPulse: 'تدرّج بكسل واحد|WS2812B fade|WS2812B parlaklık',
  pixelMeter: 'مؤشّر ضوئي|NeoPixel level bar|NeoPixel seviye çubuğu',
  pixelWave: 'موجة بنفسجية|NeoPixel violet wave|NeoPixel mor dalga',
  pixelChase: 'أضواء متتابعة|NeoPixel marquee|NeoPixel kayan ışık',
  pixelClock: 'مؤقّت دائري|12 second timer|12 saniyelik sayaç',
  pixelOrbit: 'مذنّب في حلقة|NeoPixel comet|NeoPixel kuyruklu yıldız',
  pixelWheel: 'حلقة ألوان ESP32|ESP32 color wheel|ESP32 renk çarkı',
  pixelGrid: 'أقطار متحرّكة|NeoPixel diagonals|NeoPixel köşegenleri',
  pixelChain: 'شريط وحلقة|NeoPixel chain|NeoPixel zinciri',
  weatherOLED: 'طقس على شاشة OLED|OLED weather station|OLED hava istasyonu',
  climateLCD: 'مقياس الحرارة والرطوبة|DHT22 climate monitor|DHT22 iklim ekranı',
  megaLCD: 'عداد وقت التشغيل|Mega uptime counter|Mega çalışma süresi',
  progressOLED: 'شريط تقدّم OLED|OLED progress bar|OLED ilerleme çubuğu',
  airStation: 'محطة جودة الهواء|Air quality station|Hava kalitesi istasyonu',
  humidityAlert: 'مؤشّر الرطوبة|Humidity indicator|Nem göstergesi',
  roomCompare: 'حرارة غرفتين|Two-room thermometer|İki odalı termometre',
  carbonMeter: 'قياس ثاني أكسيد الكربون|CO₂ monitor|CO₂ ölçer',
  spiMixer: 'مستويات أربع قنوات|Four-channel SPI mixer|Dört kanallı SPI mikser',
  bridgeMeter: 'ذراع فرق الجهد|Differential servo gauge|Diferansiyel servo göstergesi',
  imuLevel: 'ميزان ميل رقمي|Digital spirit level|Dijital su terazisi',
  tiltGuard: 'تنبيه الميل|Tilt warning|Eğim uyarısı',
  imuCompass: 'بوصلة مغناطيسية|Magnetic compass|Manyetik pusula',
  balanceArm: 'ذراع تستجيب للميل|Tilt-controlled servo|Eğimle servo kontrolü',
  servoBank: 'سيرفوان متعاكسان|Mirrored servos|Zıt yönlü servolar',
  shaftFollow: 'قياس زاوية السيرفو|Servo angle feedback|Servo açısı ölçümü',
  pwmFader: 'تدرّج إضاءة LED|LED fade with Wire|Wire ile LED parlaklığı',
  shaftId: 'المحور|Shaft|Mil',
  twinWeather: 'غرفتان بعنوان واحد|Two rooms, one address|İki oda, tek adres',
  rangeMux: 'أقرب جسم بأربعة حساسات|Four-way range finder|Dört yönlü mesafe',
  dualLCD: 'شاشتا محطة القطار|Two platform displays|İki peron ekranı',
  depthOLED: 'خريطة مسافة 8×8|8×8 depth map|8×8 derinlik haritası',
  scanI2C: 'استكشاف عناوين I²C|I²C device scanner|I²C cihaz tarayıcı',
  parkingGate: 'بوابة بحساس مسافة|Ultrasonic parking gate|Ultrasonik otopark kapısı',
  knobServo: 'تحريك السيرفو بمقاومة متغيرة|Servo position knob|Potansiyometre ile servo',
  sonarLCD: 'قياس المسافة بشاشة LCD|Waterproof sonar display|Su geçirmez sonar ekranı',
  onePinSonar: 'حساس صدى بسلك إشارة واحد|Single-pin sonar|Tek pinli sonar',
  pwmMeter: 'قياس عرض النبضة|PWM pulse meter|PWM darbe ölçer',
  stepperDrive: 'ربع دورة مع A4988|A4988 quarter turn|A4988 çeyrek tur',
  microstepDrive: 'تقسيم الخطوة مع DRV8825|DRV8825 microstepping|DRV8825 mikro adım',
  quietDrive: 'ثُمن خطوة مع TMC2209|TMC2209 eighth steps|TMC2209 sekizde bir adım',
  gearedStepper: 'محرك بتروس 28BYJ-48|28BYJ-48 geared motor|28BYJ-48 redüktörlü motor',
  serialLamp: 'مصباح بالأوامر|Serial LED control|Seri LED kontrolü',
  serialArm: 'سيرفو بالأوامر|Serial servo control|Seri servo kontrolü',
  serialLCD: 'رسالة على شاشة LCD|Serial message board|Seri mesaj panosu',
  softRange: 'قياس المسافة عبر UART|SoftwareSerial sonar|SoftwareSerial sonar',
  traffic: 'إشارة المرور|Traffic lights|Trafik ışıkları',
  divider: 'مقسّم الجهد|Voltage divider|Gerilim bölücü',
  switchDemo: 'دائرة مفتاح ولمبة|Switch & LED|Anahtar ve LED',
  lightDemo: 'حساس الضوء|Light sensor|Işık sensörü',
  blank: 'دائرة جديدة|New circuit|Yeni devre',
  saved: 'محفوظ محليًا|Saved locally|Yerel kayıt',
  parts: 'القطع الإلكترونية|Components|Bileşenler',
  code: 'الكود|Code|Kod',
  play: 'تشغيل المحاكاة|Start simulation|Simülasyonu başlat',
  stop: 'إيقاف|Stop|Durdur',
  find: 'ابحث عن قطعة|Search components|Bileşen ara',
  all: 'الكل|All|Tümü',
  basic: 'أساسية|Basic|Temel',
  power: 'طاقة|Power|Güç',
  io: C.titles.io,
  none: 'لا توجد نتائج|No results|Sonuç yok',
  uno: 'Arduino Uno R3',
  occupiedHole: 'ثقب مشغول|Hole occupied|Delik dolu',
  partialFit: 'بعض الأرجل خارج الثقوب|Unseated pins|Bazı uçlar boşta',
  sharedStrip: 'طرفان متصلان معًا|Pins share a connection|Uçlar birbirine bağlı',
  fitPins: 'مواضع الأرجل|Pin placement|Uç yerleşimi',
  breadboard: 'لوحة تجارب|Breadboard|Breadboard',
  led: 'ضوء LED|LED|LED',
  resistor: 'مقاومة|Resistor|Direnç',
  battery: 'بطارية 9V|9V battery|9V pil',
  button: 'زر ضغط|Pushbutton|Buton',
  switch: 'مفتاح منزلق|Slide switch|Sürgülü anahtar',
  ldr: 'حساس ضوء|Photoresistor|Fotodirenç',
  lamp: 'مصباح|Light bulb|Ampul',
  buzzer: 'طنّان|Buzzer|Buzzer',
  meter: 'فولتميتر|Voltmeter|Voltmetre',
  pot: 'مقاومة متغيرة|Potentiometer|Potansiyometre',
  diode: 'دايود|Diode|Diyot',
  rgb: 'RGB LED',
  bar: 'شريط ضوئي|Bar LED|Çubuk LED',
  spdt: 'مفتاح SPDT|SPDT switch|SPDT anahtar',
  coin: 'بطارية زرية|Coin cell|Düğme pil',
  aa: 'حامل بطاريات|AA holder|Pil yuvası',
  supply: 'مزوّد طاقة|DC supply|Güç kaynağı',
  toggle: 'مفتاح سكين|Knife switch|Bıçaklı anahtar',
  trim: 'مقاومة ضبط|Trimmer|Trimpot',
  fuse: 'فيوز|Fuse|Sigorta',
  select: 'تحديد وتحريك|Select and move|Seç ve taşı',
  multi: 'تحديد متعدد|Multi-select|Çoklu seçim',
  guide: 'دليل سريع|Quick guide|Hızlı rehber',
  groupMove: 'تحريك المجموعة|Move group|Grubu taşı',
  hand: 'تحريك اللوحة|Pan|Kaydır',
  positivePin: 'موجب (+)|Positive (+)|Pozitif (+)',
  negativePin: 'سالب (−)|Negative (−)|Negatif (−)',
  firstPin: 'الطرف 1|Terminal 1|Uç 1',
  secondPin: 'الطرف 2|Terminal 2|Uç 2',
  powerPin: 'التغذية|Supply|Besleme',
  anodePin: 'الأنود (+)|Anode (+)|Anot (+)',
  cathodePin: 'الكاثود (−)|Cathode (−)|Katot (−)',
  bendLimit:
    'وصلت لحدّ نقاط السلك أو مساحة الرسم|Wire bend or coordinate limit reached|Kablo köşe veya koordinat sınırına ulaşıldı',
  wireLimit: 'الحد الأقصى 500 سلك|Maximum 500 wires|En fazla 500 kablo',
  wire: 'توصيل سلك|Wire|Kablo',
  rotate: 'تدوير|Rotate|Döndür',
  del: 'حذف|Delete|Sil',
  undo: 'تراجع|Undo|Geri al',
  redo: 'إعادة|Redo|Yinele',
  out: 'تصغير|Zoom out|Uzaklaştır',
  in: 'تكبير|Zoom in|Yakınlaştır',
  fit: 'احتواء الدائرة|Fit to view|Ekrana sığdır',
  command: 'أدخل أمرًا|Enter a command|Komut girin',
  startSerial: 'ابدأ محاكاة لوحة|Run a board sketch|Kartı çalıştırın',
  sendSerial: 'إرسال|Send|Gönder',
  clearSerial: 'مسح|Clear|Temizle',
  noEnding: 'بدون|None|Yok',
  lineEnding: 'نهاية السطر|Line ending|Satır sonu',
  monitor: 'المراقب التسلسلي|Serial monitor|Seri monitör',
  close: 'إغلاق|Close|Kapat',
  download: 'تنزيل|Download|İndir',
  open: 'فتح ملف|Open file|Dosya aç',
  rename: 'إعادة التسمية|Rename|Yeniden adlandır',
  examples: 'أمثلة|Examples|Örnekler',
  ai: 'نسخ تعليمات الذكاء الاصطناعي|Copy AI instructions|YZ talimatlarını kopyala',
  copied: 'تم النسخ|Copied|Kopyalandı',
  build: 'بناء الدائرة|Build circuit|Devreyi oluştur',
  copy: 'نسخ|Copy|Kopyala',
  check: 'تحقق|Check|Kontrol et',
  valid: 'تم التحقق بنجاح|Check passed|Kontrol başarılı',
  building: 'جارٍ بناء الدائرة…|Building…|Oluşturuluyor…',
  color: 'اللون|Color|Renk',
  volts: 'الجهد V|Voltage V|Gerilim V',
  ohms: 'المقاومة Ω|Resistance Ω|Direnç Ω',
  lux: 'الإضاءة lx|Light lx|Işık lx',
  closed: 'إغلاق المفتاح|Closed|Kapalı',
  value: 'الموضع %|Position %|Konum %',
  red: 'أحمر|Red|Kırmızı',
  green: 'أخضر|Green|Yeşil',
  blue: 'أزرق|Blue|Mavi',
  yellow: 'أصفر|Yellow|Sarı',
  white: 'أبيض|White|Beyaz',
  orange: 'برتقالي|Orange|Turuncu',
  choose:
    'اسحب مقطعًا لتحريكه بزاوية 90°. اضغط Alt واسحب لإضافة نقطة حرة.|Drag a segment to keep right angles. Alt-drag to add a free point.|Dik açıları korumak için kabloyu sürükle. Serbest nokta için Alt ile sürükle.',
  lang: 'اللغة|Language|Dil',
  replace:
    'استبدال الدائرة الحالية؟ يمكنك التراجع.|Replace the current circuit? You can undo.|Devre değiştirilsin mi? Geri alınabilir.',
  nothing: 'لا توجد بيانات بعد|No output yet|Henüz veri yok',
  moved:
    'تم تحديث الرسم. مسودة بايثون محفوظة.|Circuit changed. Your Python draft is saved.|Devre değişti. Python taslağı kaydedildi.',
  old: 'مسودتي|My draft|Taslağım',
  pyHelp:
    'الصق كود المكتبة أو عدّله ثم اضغط بناء الدائرة.|Paste or edit Python Circuit code, then build.|Python Circuit kodunu yapıştırıp devreyi oluşturun.',
  arduinoHelp:
    'محاكاة تعليمية لأوامر Arduino على اللوحة المختارة.|Educational Arduino subset for the selected board.|Seçili kart için sınırlı Arduino komutları.',
  aiHint:
    'الصق التعليمات في مساعدك، ثم صف الدائرة التي تريدها.|Paste into your AI assistant, then describe your circuit.|Asistanınıza yapıştırıp devrenizi tarif edin.',
  save: 'حفظ المشروع|Save project|Projeyi kaydet',
  local: 'ملف المشروع|Project file|Proje dosyası',
  noBoard: 'أضف لوحة لتشغيل هذا البرنامج.|Add a board to run this sketch.|Kod için bir kart ekleyin.',
  busy: 'أوقف المحاكاة للتعديل|Stop simulation to edit|Düzenlemek için durdurun',
  wireColor: 'لون السلك|Wire color|Kablo rengi',
  changed:
    'تغيّرت الدائرة أثناء البناء. أعد المحاولة.|Circuit changed during build. Try again.|Devre değişti. Tekrar deneyin.',
  timeout:
    'تعذر تشغيل بايثون. افتح الموقع من المشغّل المحلي.|Python unavailable. Use the local launcher.|Python için yerel sunucuyu kullanın.',
  unoLimit: 'لوحة برمجية واحدة لكل دائرة|One programmable board per circuit|Devre başına bir kart',
};
const t = (k) => {
  const a = (dict[k] || k).split('|');
  return a[lang === 'ar' ? 0 : lang === 'en' ? 1 : 2] || a[0];
};
const dir = () => (lang === 'ar' ? 'rtl' : 'ltr');
const btn = (a, k, title, html = '', cl = '') =>
  `<button data-action="${a}" id="${a}" class="${cl}" title="${esc(t(title))}" aria-label="${esc(t(title))}">${k ? icon(k) : ''}${html}</button>`;
const sep = '<div class="sep"></div>',
  fill = '<div class="fill"></div>';
const sorts = [
  'uno',
  'breadboard',
  'led',
  'resistor',
  'battery',
  'button',
  'pot',
  'ldr',
  'switch',
  'buzzer',
  'meter',
  'rgb',
  'diode',
  'lamp',
  'aa',
  'supply',
  'spdt',
  'coin',
  'bar',
  'toggle',
  'trim',
  'fuse',
  ...Object.keys(C.libraries),
];
const colors = ['#ed384d', '#f1ac16', '#39be42', '#2977eb', '#8054ec', '#ef7b28', '#333c4e'];
const baseDemos = Object.keys(tasks);
const boardDemos = Object.keys(CFControllers.profiles).map((type) => 'blink_' + type);
const sensorDemos = Object.keys(CFSensorLab.experiments).map((type) => 'read_' + type);
for (const key of boardDemos) {
  const b = CFControllers.profiles[key.slice(6)],
    pin = b.pins[b.blink];
  dict[key] = b.name + ' · LED';
  tasks[key] =
    'اجعل لمبة خارجية على ' +
    b.name +
    ' تومض كل نصف ثانية باستخدام ' +
    pin +
    ' ومقاومة 330 أوم.|Blink an external LED on ' +
    b.name +
    ' using ' +
    pin +
    ' and a 330 Ω resistor. Toggle every 500 ms.|' +
    b.name +
    ' kartında ' +
    pin +
    ' ve 330 Ω direnç ile LED durumunu 500 ms aralıklarla değiştir.';
}
for (const key of sensorDemos) {
  const type = key.slice(5),
    sensor = CFSmart.specs[type];
  if (!sensor) {
    const labels = (CFCatalog.titles[type] || dict[type] || type).split('|');
    const kind = CFSensorLab.kindFor(key);
    const readings =
      kind === 'input' ? 'digitalRead' : kind === 'dual' ? 'analogRead + digitalRead' : 'analogRead';
    const names = [0, 1, 2].map((i) => labels[i] || labels[0]);
    dict[key] = names.map((n) => 'Arduino Uno R3 · ' + n).join('|');
    tasks[key] = [
      'وصّل ' + names[0] + ' بلوحة Arduino Uno R3 واطبع قراءة ' + readings + ' كل نصف ثانية.',
      'Wire ' + names[1] + ' to Arduino Uno R3. Print ' + readings + ' readings every 500 ms.',
      names[2] + ' ile Arduino Uno R3 bağlantısını kur. ' + readings + ' değerlerini her 500 ms yazdır.',
    ].join('|');
    continue;
  }
  const board = sensor.kind === 'i2c' ? 'ESP32' : sensor.kind === 'echo' ? 'Mega 2560' : 'Nano';
  if (['uart', 'spi'].includes(sensor.kind)) {
    const target = sensor.kind === 'uart' ? 'Mega 2560' : 'ESP32',
      protocol = sensor.kind === 'uart' ? 'Serial1 · ' + sensor.baud + ' baud' : 'SPI';
    dict[key] = target + ' · ' + sensor.name;
    tasks[key] =
      'وصّل ' +
      sensor.name +
      ' بلوحة ' +
      target +
      ' واقرأ البيانات عبر ' +
      protocol +
      ' واعرض القياسات في المراقب التسلسلي.|Connect ' +
      sensor.name +
      ' to ' +
      target +
      ' using ' +
      protocol +
      '. Decode the bytes and print the measurements to Serial.|' +
      sensor.name +
      ' sensörünü ' +
      target +
      ' kartına bağla. ' +
      protocol +
      ' ile verileri oku ve ölçümleri seri monitöre yazdır.';
    continue;
  }
  dict[key] = board + ' · ' + sensor.name;
  if (sensor.grid) {
    tasks[key] =
      sensor.name +
      ' · ' +
      board +
      ' اعرض المسافة في كل منطقة من الشبكة 8×8 بالملّيمتر.|Read all 64 distance zones of ' +
      sensor.name +
      ' on ' +
      board +
      ' in millimetres, row by row.|' +
      board +
      ' ve ' +
      sensor.name +
      ' ile 64 bölgenin mesafesini satır satır milimetre olarak oku.';
    continue;
  }
  if (sensor.meter) {
    const pair = board + ' · ' + sensor.name;
    tasks[key] = sensor.meter.bits
      ? 'وصّل ' +
        pair +
        ' وراقب أثر تدوير P1 على الجهد والقراءة الرقمية كل نصف ثانية.|Connect ' +
        pair +
        '. Turn P1 and compare the input millivolts and ADC code every 500 ms.|' +
        pair +
        ' bağlantısını kur. P1 değiştikçe giriş gerilimini ve ADC kodunu 500 ms aralıklarla karşılaştır.'
      : 'وصّل ' +
        pair +
        ' وغيّر المقاومة RV1. اعرض التيار والجهد والقدرة كل نصف ثانية.|Connect ' +
        pair +
        '. Vary RV1 and print current, voltage and power every 500 ms.|' +
        pair +
        ' bağlantısını kur. RV1 direncini değiştirerek akım, gerilim ve gücü 500 ms aralıklarla yazdır.';
    continue;
  }
  tasks[key] =
    'اعرض قراءات ' +
    sensor.name +
    ' على ' +
    board +
    ' في المراقب التسلسلي كل نصف ثانية باستخدام sensorRead.|Connect ' +
    sensor.name +
    ' to ' +
    board +
    ' and print all channels to Serial every 500 ms with sensorRead.|' +
    sensor.name +
    ' sensörünü ' +
    board +
    ' kartına bağla. sensorRead ile tüm kanalları 500 ms aralıklarla seri monitöre yazdır.';
}
const demos = [...baseDemos, ...boardDemos, ...sensorDemos];
const sensorGroups = {
  i2cLab: 'i2c',
  analogLab: 'analog',
  dualLab: 'dual',
  inputLab: 'input',
  digitalLab: 'digital',
  echoLab: 'echo',
  pingLab: 'ping',
  uartLab: 'uart',
  spiLab: 'spi',
};
const queryDemo = new URLSearchParams(location.search).get('demo');
const demo = queryDemo === 'soft-led' ? 'softLed' : demos.includes(queryDemo) ? queryDemo : null;
const requestedBoard = CFControllers.resolveBoard(new URLSearchParams(location.search).get('board'));
const demoBoard = CFSensorLab.supports(demo, requestedBoard) ? requestedBoard : undefined;
const saveKey =
  demo === 'softLed'
    ? 'cfSoftLedDemo'
    : demo
      ? 'cfDemo_' + demo + (demoBoard ? '@' + demoBoard : '')
      : 'cfProject';
let project,
  name = demo || 'softLed',
  custom = '',
  side = innerWidth > 740 ? 'parts' : '',
  tab = 'python',
  wireIdx = -1,
  tool = 'select',
  color = colors[2],
  drawing = null,
  category = 'all';
let z = 1,
  ox = 0,
  oy = 0,
  mode = null,
  frame = null,
  serial = '',
  serialPartial = '',
  serialEnding = 'none',
  timer = 0,
  sim = null;
let editor = null,
  worker = null,
  draft = null,
  prior = null,
  dirty = false,
  version = 0,
  history = [],
  future = [],
  external = false;
const selected = new Set<string>();
const selectedParts = () => project.parts.filter((p) => selected.has(p.id));
const active = () => (selected.size === 1 ? project.parts.find((p) => selected.has(p.id)) : null);
const snapshot = () => JSON.stringify({ project, name, custom, draft, prior, dirty });
function save() {
  try {
    localStorage[external ? 'cfExternal' : saveKey] = snapshot();
  } catch {
    $('saved').innerHTML = icon('TriangleAlert');
  }
}
function remember(before = snapshot()) {
  history.push(before);
  if (history.length > 80) history.shift();
  future = [];
}
function hydrate(raw) {
  let s = JSON.parse(raw);
  project = G.normal(s.project);
  name = s.name;
  custom = s.custom;
  draft = s.draft;
  prior = s.prior;
  dirty = s.dirty;
  version++;
}
function clear() {
  $('ports').style.display = '';
  $('boardPorts').style.display = '';
  $('work').classList.remove('placing');
  selected.clear();
  $('work').classList.remove('selecting');
  wireIdx = -1;
  drawing = null;
  mode = null;
  $('draft').innerHTML = '';
  $('tip').hidden = true;
}
function restore(undo) {
  const [a, b] = undo ? [history, future] : [future, history];
  if (!a.length) return;
  stop();
  b.push(snapshot());
  hydrate(a.pop());
  clear();
  refresh();
  fit();
}
function update(before, geometry = true, reroute = false) {
  if (reroute && window.CFRoute(project)) toast(t('routeLimit'));
  if (before) remember(before);
  version++;
  if (geometry && draft !== null && !dirty) {
    prior = draft;
    draft = null;

    dirty = false;
  }
  paint();
  tools();
  inspect();
  save();
  if (geometry && editor && tab === 'python' && !dirty) panel();
}
function toast(s) {
  const e = $('notice');
  e.dir = 'auto';
  e.textContent = s;
  e.hidden = false;
  clearTimeout(timer);
  timer = setTimeout(() => (e.hidden = true), 3500);
}
let mixer = null,
  muted = localStorage.cfMuted === '1';
function startAudio() {
  try {
    if (!mixer || mixer.ctx.state === 'closed') mixer = new CFAudio.Mixer(new AudioContext());
    mixer.mute(muted);
    if (mixer.ctx.state !== 'running') mixer.ctx.resume().catch(() => toast(t('noAudio')));
  } catch {
    toast(t('noAudio'));
  }
}
window.addEventListener('pagehide', () => {
  stop();
  mixer?.ctx.close();
  mixer = null;
});
document.addEventListener('visibilitychange', () => mixer?.mute(document.hidden || muted));
function header() {
  document.documentElement.lang = lang;
  $('project').innerHTML =
    '<span dir="auto">' +
    esc(
      custom ||
        (CFSensorLab.kindFor(name) && isBoard(project.parts[0] ?? {})
          ? CFControllers.profiles[project.parts[0].type].name +
            ' · ' +
            t(name).split(' · ').slice(1).join(' · ')
          : t(name)),
    ) +
    '</span>' +
    icon('ChevronDown');
  $('project').dataset.action = 'menu';
  $('saved').innerHTML = icon('CheckCheck') + '<span>' + t('saved') + '</span>';
  document.querySelector('.actions').innerHTML =
    btn('library', 'BookOpen', 'library', '<span class="label">' + t('library') + '</span>', 'lav') +
    btn('lang', 'Languages', 'lang', lang.toUpperCase()) +
    (sim?.audio
      ? btn(
          'soundToggle',
          muted ? 'VolumeX' : 'Volume2',
          muted ? 'playAudio' : 'muteAudio',
          '',
          'square ' + (muted ? 'border' : 'on'),
        )
      : '') +
    btn('download', 'Download', 'save', '', 'square border') +
    sep +
    btn('parts', 'Boxes', 'parts', '', 'square ' + (side === 'parts' ? 'on' : 'border')) +
    btn(
      'code',
      'Code2',
      'code',
      '<span class="label">' + t('code') + '</span>',
      side === 'code' ? 'on' : 'border',
    ) +
    btn(
      'run',
      sim ? 'Square' : 'Play',
      sim ? 'stop' : 'play',
      '<span>' + t(sim ? 'stop' : 'play') + '</span>',
      'play ' + (sim ? 'stop' : ''),
    );
}
const isSensor = (q) => Object.hasOwn(sensors, q.type);
const isLight = (q) => isSensor(q) && Object.hasOwn(q.props, 'lux');
const local = (s) => s.split('|')[{ ar: 0, en: 1, tr: 2 }[lang]] || s;
function syncLight() {
  const lamps = project.parts.filter(isLight);
  const night = lamps.length > 0 && lamps.every((q) => q.props.lux <= 2);
  const day = lamps.length > 0 && lamps.every((q) => q.props.lux >= 200);
  $('work').classList.toggle('at-night', night);
  for (const [key, state] of [
    ['day', day],
    ['night', night],
  ])
    $(key)?.setAttribute('aria-pressed', String(state));
}
// One zone is editable at a time. The other 63 values stay in the part and in exported projects.
const zoneChoices = new Map();
function zoneOf(q) {
  return zoneChoices.get(q.id) ?? 0;
}
function sensorControl(q) {
  const spec = CFSmart.specs[q.type];
  return spec?.grid ? { ...sensors[q.type], key: spec.channels[zoneOf(q)] } : sensors[q.type];
}
function zoneStyle(mm) {
  const d = Math.min(1, mm / 4000);
  return (
    'background:hsl(' +
    (mm < 1000 ? 32 : 215) +
    ' 80% ' +
    (mm < 1000 ? 70 - mm / 60 : 52 - d * 26) +
    '%);color:' +
    (mm < 1000 ? '#2c1a08' : 'white')
  );
}
function poseFromFields({ ax, ay, az, mx, my }) {
  const deg = 180 / Math.PI;
  const roll = Math.round(deg * Math.atan2(ay, az));
  const pitch = Math.round(deg * Math.atan2(-ax, Math.hypot(ay, az)));
  const heading = (Math.round(deg * Math.atan2(my, mx)) + 360) % 360;
  return { roll, pitch, heading };
}
function motionPanel(q) {
  const angles = poseFromFields(q.props);
  const controls = [
    ['roll', local('الميل الجانبي|Roll|Yatış'), -180, 180],
    ['pitch', local('الميل الطولي|Pitch|Yunuslama'), -90, 90],
  ];
  if (q.props.mx !== undefined) controls.push(['heading', local('الاتجاه|Heading|Yön'), 0, 359]);
  return `<div id="imuPose">
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <defs><clipPath id="poseLimit"><circle cx="50" cy="50" r="40"/></clipPath></defs>
      <circle cx="50" cy="50" r="48" fill="#142440" stroke="#3a5273" stroke-width="2"/>
      <g clip-path="url(#poseLimit)">
        <g id="poseHorizon">
          <path d="M-30 -30H130V50H-30Z" fill="#2382c4"/>
          <path d="M-30 50H130V130H-30Z" fill="#986039"/>
          <path d="M-30 50H130M38 40H62M44 30H56M38 60H62M44 70H56" fill="none" stroke="white" stroke-width="1.6"/>
        </g>
      </g>
      <path d="M50 8l-4 7h8z" fill="#ffe08b"/>
      <path d="M17 50H34L38 55M83 50H66L62 55" fill="none" stroke="#172c43" stroke-width="6"/>
      <path d="M17 50H34L38 55M83 50H66L62 55" fill="none" stroke="#ffce60" stroke-width="3"/>
      <circle cx="50" cy="50" r="3.5" fill="#ffcf61" stroke="#1c2d45" stroke-width="1.5"/>
    </svg>
    <div>${controls.map(([key, label, min, max]) => `<label><span>${label}</span><output dir="ltr" id="imu-${key}">${angles[key]}°</output><input dir="ltr" type="range" aria-label="${label}" min="${min}" max="${max}" value="${angles[key]}" data-angle="${key}"></label>`).join('')}</div>
    <div class="orientations">${[
      ['left', local('يسار|Left|Sol')],
      ['flat', local('مستوٍ|Level|Düz')],
      ['right', local('يمين|Right|Sağ')],
      ['flip', local('مقلوب|Flip|Ters')],
    ]
      .map(([key, text]) => `<button type="button" data-pose="${key}">${text}</button>`)
      .join('')}</div>
  </div>`;
}
function refreshPose(props) {
  const horizon = $('poseHorizon');
  if (!horizon) return;
  const values = poseFromFields(props);
  horizon.setAttribute(
    'transform',
    'rotate(' + -values.roll + ' 50 50) translate(0 ' + values.pitch * 0.36 + ')',
  );
  for (const node of $('imuPose').querySelectorAll('input')) {
    const key = node.dataset.angle;
    node.value = values[key];
    $('imu-' + key).textContent = (
      key === 'heading' ? Math.hypot(props.mx, props.my) : Math.hypot(props.ax, props.ay, props.az)
    )
      ? values[key] + '°'
      : '—';
  }
}
function poseEdit(q, key, angle) {
  const props = q.props,
    values = poseFromFields(props),
    unit = Math.PI / 180;
  const trim = (n) => Number(n.toFixed(6));
  if (key === 'heading') {
    const mag = Math.min(800, Math.hypot(props.mx, props.my) || 30);
    props.mx = trim(mag * Math.cos(angle * unit));
    props.my = trim(mag * Math.sin(angle * unit));
  } else {
    if (key === 'roll' || key === 'pitch') values[key] = angle;
    else {
      values.roll = { left: -30, flat: 0, right: 30, flip: 180 }[key];
      values.pitch = 0;
    }
    const p = values.pitch * unit,
      r = values.roll * unit;
    props.ax = trim(-Math.sin(p));
    props.ay = trim(Math.sin(r) * Math.cos(p));
    props.az = trim(Math.cos(r) * Math.cos(p));
  }
  for (const k of ['ax', 'ay', 'az', 'mx', 'my']) {
    if (props[k] === undefined) continue;
    const field = $('inspector').querySelector('[data-field="' + k + '"] input');
    if (field) field.value = props[k];
    const control = $('inspector').querySelector('[data-prop="' + k + '"]');
    if (control) control.value = props[k];
  }
  refreshPose(props);
}
function zonePanel(q, spec) {
  const near = local('أقل من متر|Under 1 m|1 m altı');
  const far = local('متر فأكثر|1 m or more|1 m ve üstü');
  let result =
    '<div class="depthKey"><span>' +
    near +
    '</span><span>' +
    far +
    '</span></div><div id="depthGrid" dir="ltr">';
  for (const [i, k] of spec.channels.entries()) {
    const label = local(CFSmart.fields[k][0]) + ' · ' + q.props[k];
    result +=
      '<button type="button" data-zone="' +
      i +
      '" aria-label="' +
      esc(label) +
      '" title="' +
      esc(label) +
      '" aria-pressed="' +
      (i === zoneOf(q)) +
      '" style="' +
      zoneStyle(q.props[k]) +
      '">' +
      i +
      '</button>';
  }
  return result + '</div>';
}
function selectZone(q, index) {
  zoneChoices.set(q.id, index);
  sim?.traceChoices.set(q.id, index);
  const scrolled = $('inspector').scrollTop;
  inspect();
  $('inspector').scrollTop = scrolled;
  $('depthGrid')?.querySelector('[aria-pressed=true]')?.focus({ preventScroll: true });
}
function hubControls(q, hub) {
  const intro = hub.enable
    ? local('اختر قناة واحدة|Select one channel|Bir kanal seçin')
    : local('قناع القنوات|Channel mask|Kanal maskesi');
  const code = hub.enable ? hub.enable + ' + n' : '1 << n';
  let rows = '';
  for (let i = 0; i < hub.count; i++) {
    rows +=
      '<div data-lane="' +
      i +
      '"><strong>' +
      i +
      '</strong> SD' +
      i +
      ' · SC' +
      i +
      ' <code>0x' +
      (hub.enable ? hub.enable + i : 1 << i).toString(16).toUpperCase().padStart(2, '0') +
      '</code></div>';
  }
  return (
    '<div class="port-title">' +
    intro +
    '</div><div class="sensor-read" dir="ltr">Wire.write(' +
    esc(code) +
    ')</div><div id="muxLanes" dir="ltr">' +
    rows +
    '</div>'
  );
}
function presetButtons(q) {
  const { key, values, labels } = sensorControl(q);
  const options = values.map((v, i) => {
    const symbol = key === 'lux' ? icon(['Moon', 'Sunset', 'Sun'][i]) : '';
    return (
      '<button type="button" data-action="sensorPreset" data-preset="' +
      i +
      '" aria-pressed="' +
      (q.props[key] === v) +
      '" title="' +
      esc(local(labels[i])) +
      '">' +
      symbol +
      '<span>' +
      esc(local(labels[i])) +
      '</span>' +
      (typeof v === 'number' ? '<small dir="ltr">' + v + '</small>' : '') +
      '</button>'
    );
  });
  return (
    (CFSmart.specs[q.type]?.ambient ? '<div class="sub">' + esc(traceTitle(key)) + '</div>' : '') +
    '<div class="presets" role="group" aria-label="' +
    esc(t(q.type)) +
    '">' +
    options.join('') +
    '</div>'
  );
}
function sensorHeader(q) {
  const all = project.parts.filter(isSensor);
  if (all.length < 2) return '';
  return (
    '<select id="sensorPick" aria-label="' +
    t('sensors') +
    '">' +
    all
      .map(
        (v) =>
          '<option value="' +
          v.id +
          '" ' +
          (v === q ? 'selected' : '') +
          '>' +
          v.id +
          ' · ' +
          esc(t(v.type)) +
          '</option>',
      )
      .join('') +
    '</select>'
  );
}
function chooseSensor(q) {
  if (!q) return;
  clear();
  selected.add(q.id);
  if (innerWidth <= 740 && side) {
    side = '';
    header();
    panel();
  }
  paint();
  tools();
  inspect();
}
function applyEnvironment(which) {
  const list = project.parts.filter(isLight);
  if (!list.length) return;
  const before = snapshot();
  for (const q of list) {
    const presets = sensors[q.type].key === 'lux' ? sensors[q.type] : sensors.light;
    q.props.lux = presets.values[which === 'night' ? 0 : 2];
  }
  if (snapshot() !== before) update(before);
  if (sim) step();
}
function routed(p, infer = false) {
  const next = G.normal(p);
  if (infer) for (const w of next.wires) if (!w.points.length && w.auto === undefined) w.auto = true;
  if (window.CFRoute(next)) toast(t('routeLimit'));
  return next;
}
function rearrange() {
  if (sim || drawing || mode) return;
  const before = snapshot(),
    missing = window.CFRoute(project, true);
  if (snapshot() !== before) {
    clear();
    update(before, true, false);
    fit();
  }
  toast(t(missing ? 'routeLimit' : 'routed'));
}

function editRoute(action) {
  const w = project.wires[wireIdx];
  if (!w || sim || drawing || mode) return;
  const before = snapshot();
  if (action === 'fixWire') w.auto = false;
  else if (window.CFRoute(project, false, w)) return toast(t('blockedWire'));
  if (snapshot() !== before) update(before);
}

function wireActions() {
  const bar = $('wireActions'),
    w = project.wires[wireIdx];
  bar.hidden = !w || !!sim || !!drawing;
  if (bar.hidden) return;
  bar.dir = dir();
  const label = esc(w.from) + ' ↔ ' + esc(w.to);
  bar.innerHTML =
    '<div class="wire-info"><b dir="ltr" title="' +
    label +
    '">' +
    label +
    '</b>' +
    '<span>' +
    t(w.auto ? 'autoPath' : 'manualPath') +
    '</span></div>' +
    (w.auto ? btn('fixWire', '', 'fixWire', t('fixWire')) : '') +
    btn('routeOne', 'Route', 'routeOne', t('routeOne'), 'lav');
}
$('tools').insertAdjacentHTML(
  'afterend',
  '<div id="wireActions" class="float" hidden></div><div id="hintText" role="status"></div>',
);
function hintText() {
  if (drawing)
    return local(
      'اختر الطرف الثاني أو اضغط Esc للإلغاء|Pick another pin or press Esc to cancel|Diğer pini seçin veya Esc ile iptal edin',
    );
  if (tool === 'hand')
    return local('اسحب لتحريك مساحة العمل|Drag to pan the workspace|Çalışma alanını sürükleyin');
  if (sim)
    return local(
      'أوقف المحاكاة لتعديل الدائرة|Stop the simulation to edit|Düzenlemek için simülasyonu durdurun',
    );
  if (tool === 'multi')
    return local(
      'حدّد القطع، ثم اختر السهم لتحريكها|Pick parts, then use the arrow to move them|Parçaları seçin, sonra okla taşıyın',
    );
  if (tool === 'wire')
    return local('انقر طرفًا لبدء السلك|Click a pin to start a wire|Kablo için bir pine tıklayın');
  if (selected.size > 1)
    return local(
      'اسحب قطعة لتحريك المجموعة|Drag a part to move the group|Grubu taşımak için bir parçayı sürükleyin',
    );
  if (!project.parts.length)
    return local('اسحب قطعة من قائمة القطع|Drag a part from the parts list|Listeden bir parça sürükleyin');
  return local(
    'للتحديد المتعدد، اضغط <kbd>Shift</kbd> وانقر أو اسحب|<kbd>Shift</kbd> Click or drag to select multiple parts|Çoklu seçim için <kbd>Shift</kbd> ile tıklayın veya sürükleyin',
  );
}
function showGuide() {
  const box = document.createElement('dialog');
  box.id = 'quickGuide';
  box.dir = dir();
  box.setAttribute('aria-labelledby', 'guideTitle');
  const rows = [
    [
      'BookOpen',
      'library',
      'افتح مثالًا جاهزًا أو اسحب قطعة من قائمة القطع إلى اللوحة.|Open an example or drag a part from the parts list onto the canvas.|Bir örnek açın veya listeden çalışma alanına bir parça sürükleyin.',
    ],
    [
      'MousePointer2',
      'select',
      'انقر قطعة لتغيير خصائصها، واسحبها لتحريكها. اسحب مساحة فارغة لتحريك اللوحة.|Click a part to edit its properties. Drag it to move it, or drag empty space to pan.|Özellikleri düzenlemek için parçaya tıklayın. Parçayı ya da boş alanı sürükleyerek taşıyın.',
    ],
    [
      'SquareDashedMousePointer',
      'multi',
      'اضغط <kbd>Shift</kbd> وانقر لإضافة قطعة أو إزالتها، أو اسحب مستطيلًا حول عدة قطع. باللمس، اختر زر التحديد المتعدد ثم ارجع للسهم للتحريك. غيّر القيمة مرة واحدة لكل نوع.|Hold <kbd>Shift</kbd> and click to add or remove a part, or drag a box around several. On touch, use multi-select, then the arrow to move. Edit one value per type.|<kbd>Shift</kbd> ile tıklayarak seçime ekleyin veya seçimden çıkarın. Birden çok parça için kutu çizin. Dokunmatik ekranda çoklu seçimi, taşımak için oku kullanın. Aynı türü birlikte düzenleyin.',
    ],
    [
      'Cable',
      'wire',
      'انقر الطرف الأول ثم الثاني. انقر بينهما لإضافة زاوية. اضغط <kbd>Esc</kbd> للإلغاء.|Click the first pin, then the second. Click between them to add a bend. Press <kbd>Esc</kbd> to cancel.|İki pine sırayla tıklayın. Köşe eklemek için araya tıklayın. <kbd>Esc</kbd> ile iptal edin.',
    ],
    [
      'Code2',
      'code',
      'ابنِ الدائرة في تبويب Python واكتب برنامج اللوحة في تبويب Arduino.|Build your circuit in the Python tab and write the sketch in the Arduino tab.|Devreyi Python sekmesinde kurun. Kart programını Arduino sekmesinde yazın.',
    ],
    [
      'Play',
      'play',
      'شغّل المحاكاة وجرّب الأزرار والحساسات. أوقفها لتعديل التوصيلات.|Run the simulation and try the buttons and sensors. Stop it to edit wiring.|Simülasyonu başlatın, düğmeleri ve sensörleri deneyin. Kabloları değiştirmek için durdurun.',
    ],
  ];
  box.innerHTML =
    '<div class="row"><h2 id="guideTitle">' +
    t('guide') +
    '</h2>' +
    btn('guideClose', 'X', 'close', '', 'square') +
    '</div>' +
    rows
      .map(
        ([symbol, label, detail]) =>
          '<section>' +
          icon(symbol) +
          '<div><b>' +
          t(label) +
          '</b><p>' +
          local(detail) +
          '</p></div></section>',
      )
      .join('') +
    '<footer><kbd>R</kbd> ' +
    t('rotate') +
    ' · <kbd>Del</kbd> ' +
    t('del') +
    ' · <kbd>Ctrl + Z</kbd> ' +
    t('undo') +
    '</footer>';
  box.addEventListener('close', () => box.remove(), { once: true });
  box.onclick = (ev) => {
    if (ev.target === box || ev.target.closest('#guideClose')) box.close();
  };
  document.body.append(box);
  box.showModal();
}
function tools() {
  wireActions();
  $('tools').innerHTML =
    btn(
      'select',
      'MousePointer2',
      'select',
      '<span class="toolLabel">' + local('تحديد|Select|Seç') + '</span>',
    ) +
    btn('multi', 'SquareDashedMousePointer', 'multi', '<span>' + t('multi') + '</span>') +
    btn('hand', 'Hand', 'hand', '<span class="toolLabel">' + t('hand') + '</span>') +
    btn('wire', 'Cable', 'wire', '<span class="toolLabel">' + t('wire') + '</span>') +
    btn('arrange', 'Route', 'arrange') +
    btn(
      'palette',
      '',
      'wireColor',
      '<span id="swatch" style="background:' + (project.wires[wireIdx]?.color ?? color) + '"></span>',
    ) +
    sep +
    btn('undo', 'Undo2', 'undo') +
    btn('redo', 'Redo2', 'redo') +
    sep +
    btn('rotate', 'RotateCw', 'rotate') +
    btn('del', 'Trash2', 'del') +
    (project.parts.some(isSensor)
      ? sep + btn('sensors', 'SlidersHorizontal', 'sensors', '', active() && isSensor(active()) ? 'on' : '')
      : '') +
    (project.parts.some(isLight)
      ? '<div class="sky" dir="' +
        dir() +
        '">' +
        btn('day', 'Sun', 'dayHint', '<span>' + t('day') + '</span>') +
        btn('night', 'Moon', 'nightHint', '<span>' + t('night') + '</span>') +
        '</div>'
      : '');
  $('arrange').disabled = !!sim || !!drawing || !project.wires.length;
  syncLight();
  $(tool).classList.add('on');
  $('multi').disabled = !!sim || !!drawing;
  $('multi').setAttribute('aria-pressed', String(tool === 'multi'));
  $('sheet').classList.toggle('multi', tool === 'multi');
  $('undo').disabled = !history.length;
  $('redo').disabled = !future.length;
  $('rotate').disabled = !selected.size || !!sim;
  $('del').disabled = (!selected.size && wireIdx < 0) || !!sim;
  $('sheet').style.cursor = tool === 'hand' ? 'grab' : drawing || tool === 'wire' ? 'crosshair' : 'default';
  $('sheet').classList.toggle('wiring', !!drawing);
  $('zoom').innerHTML =
    btn('out', 'Minus', 'out') +
    '<span id="scale">' +
    Math.round(z * 100) +
    '%</span>' +
    btn('in', 'Plus', 'in') +
    sep +
    btn('fit', 'Maximize', 'fit') +
    sep +
    btn('guide', 'CircleHelp', 'guide', '<span>' + t('guide') + '</span>');
  $('hintText').dir = dir();
  $('hintText').innerHTML = hintText();
  $('hintText').hidden = wireIdx >= 0 || !$('console').hidden;
  $('consoleBtn').innerHTML = btn(
    'monitor',
    'Terminal',
    'monitor',
    t('monitor') + icon($('console').hidden ? 'ChevronUp' : 'ChevronDown'),
  );
}
function art(q, prefix) {
  const { type, id } = q,
    b = frame?.brightness || {},
    v = frame?.volts || {};
  const on =
    type === 'rgb' ? ['r', 'g', 'b'].map((c) => b[id + '_' + c] || 0) : type === 'uno' ? !!sim : b[id] || 0;
  const lib = C.libraries[type];
  if (lib) {
    const state = frame?.states?.[id] || {};
    return lib.art(
      q,
      prefix,
      type === 'scope' ? { ...state, history: sim?.traces.get(id) } : state,
      sim?.time || 0,
    );
  }
  return (CFExtra.models[type] ? CFExtra : CFParts).art(
    q,
    prefix,
    on,
    frame ? (v[id + '.pos'] || 0) - (v[id + '.neg'] || 0) : null,
  );
}
const normalizeSearch = (text) =>
  text.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/[_-]/g, ' ');
const boardKeywords = (k) => {
  const b = CFControllers.profiles[k];
  return b ? [b.type, b.name, b.variant, b.chip, ...(b.boardNames ?? [])].filter(Boolean).join(' ') : '';
};
const boardMatch = (k, query) => {
  if (query.includes(':')) {
    const target = CFControllers.resolveBoard(query);
    if (target) return k === target;
    return !!CFControllers.profiles[k]?.targets?.some((id) =>
      id.toLowerCase().startsWith(query.trim().toLowerCase()),
    );
  }
  const terms = normalizeSearch(boardKeywords(k)).replace(/[^a-z0-9]/g, '');
  const compact = normalizeSearch(query).replace(/[^a-z0-9]/g, '');
  return !!terms && !!compact && terms.includes(compact);
};
// Avoid creating thousands of SVG nodes outside the scroll viewport.
function previewObserver(container, id) {
  const mount = (node) => {
    const type = node.dataset.preview;
    node.innerHTML = art({ type, id, props: M[type][3] }, node.dataset.prefix);
  };
  const nodes = container.querySelectorAll('svg[data-preview]');
  if (!('IntersectionObserver' in window)) {
    nodes.forEach(mount);
    return null;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting || !target.isConnected) continue;
        mount(target);
        observer.unobserve(target);
      }
    },
    { root: container, rootMargin: '320px 0px' },
  );
  for (const node of nodes) observer.observe(node);
  return observer;
}
let thumbnails = null;
function shelf() {
  thumbnails?.disconnect();
  const list = $('catalog'),
    query = normalizeSearch($('search').value.trim());
  list.scrollTop = 0;
  list.innerHTML =
    sorts
      .filter(
        (k) =>
          (category === 'all' || C.groups[category]?.includes(k)) &&
          (normalizeSearch(k + ' ' + dict[k].replaceAll('₂', '2') + ' ' + dict[k]).includes(query) ||
            boardMatch(k, $('search').value.trim())),
      )
      .map((k, i) => {
        const [w, h, , props] = M[k],
          margin = k === 'uno' || k === 'breadboard' ? 8 : Math.max(4, h * 0.11);
        const viewBox =
          k === 'led' ? '3 24 42 46' : `${-margin} ${-margin} ${w + 2 * margin} ${h + 2 * margin}`;
        return `<button class="card" aria-label="${esc(t(k))}" title="c.${k}()" draggable="true" data-kind="${k}"><span class="add">${icon('Plus')}</span><span class="grabPart" aria-hidden="true"></span><svg class="art" viewBox="${viewBox}" data-preview="${k}" data-prefix="tm${i}"></svg><span>${t(k)}</span></button>`;
      })
      .join('') || '<div class="empty">' + t('none') + '</div>';
  thumbnails = previewObserver(list, 'thumb');
}
function panel() {
  thumbnails?.disconnect();
  thumbnails = null;
  const e = $('side');
  e.dir = dir();
  e.className = side === 'code' ? 'coding' : '';
  e.hidden = !side;
  editor?.destroy();
  editor = null;
  e.innerHTML = '';
  if (!side) return;
  const close = btn('close', 'X', 'close', '', 'square');
  const heading = (k, ico) =>
    '<div class="row"><h2 class="row">' +
    icon(ico) +
    t(k) +
    '</h2>' +
    (k === 'parts' ? '<span class="badge">' + sorts.length + '</span>' : '') +
    fill +
    close +
    '</div>';
  if (side === 'parts') {
    e.innerHTML =
      '<div class="sidehead">' +
      heading('parts', 'Boxes') +
      '<label class="search row">' +
      icon('Search') +
      '<input type="search" id="search" placeholder="' +
      t('find') +
      '"></label><div class="filters">' +
      ['all', ...Object.keys(C.groups)]
        .map((k) =>
          btn(
            'cat-' + k,
            '',
            k,
            k === 'sensors' ? local(C.titles.sensors) : t(k),
            category === k ? 'on' : '',
          ),
        )
        .join('') +
      '</div></div><div class="catalog" id="catalog"></div><div class="foot">' +
      btn('ai', 'Sparkles', 'ai', t('ai')) +
      '</div>';
    $('search').oninput = shelf;
    shelf();
  } else {
    e.innerHTML =
      '<div class="sidehead">' +
      heading('code', 'Code2') +
      '<div class="tabs" dir="ltr">' +
      btn('python', 'FileCode2', 'Python', 'Python', tab === 'python' ? 'on' : '') +
      btn('arduino', 'Code2', 'Arduino C++', 'Arduino C++', tab === 'arduino' ? 'on' : '') +
      '</div><div class="sub">' +
      t(tab === 'python' ? 'pyHelp' : 'arduinoHelp') +
      '</div></div><div id="editor"></div><div id="log"></div><div class="row codefoot">' +
      btn(
        'apply',
        'Play',
        tab === 'python' ? 'build' : 'check',
        t(tab === 'python' ? 'build' : 'check'),
        'primary',
      ) +
      btn('copy', 'Copy', 'copy', '', 'border square') +
      btn('downcode', 'Download', 'download', '', 'border square') +
      fill +
      (tab === 'python'
        ? btn('ai', 'Sparkles', 'ai', '', 'lav square') +
          (prior !== null ? btn('old', 'Undo2', 'old', t('old')) : '')
        : '') +
      '</div>';
    makeEditor();
  }
}
function source() {
  return tab === 'python' ? (draft ?? G.python(project)) : project.sketch;
}
let saveTimer;
function makeEditor() {
  editor?.destroy();
  editor = new EditorView({
    parent: $('editor'),
    doc: source(),
    extensions: [
      basicSetup,
      tab === 'python' ? python() : cpp(),
      EditorView.updateListener.of((s) => {
        if (!s.docChanged) return;
        if (sim) stop();
        if (tab === 'python') {
          draft = s.state.doc.toString();
          dirty = true;
        } else project.sketch = s.state.doc.toString();
        version++;
        clearTimeout(saveTimer);
        saveTimer = setTimeout(save, 240);
      }),
    ],
  });
}

// Scene graph. Electrical contacts live in the same local coordinates as the artwork.
function partTransform(q) {
  const [w, h] = M[q.type];
  return `translate(${q.x} ${q.y}) rotate(${q.props.rotation || 0} ${w / 2} ${h / 2})`;
}
function partOutline(q) {
  const [w, h] = M[q.type];
  const box =
    q.type === 'led'
      ? 'x="7" y="25" width="34" height="47"'
      : `x="-5" y="-5" width="${w + 10}" height="${h + 10}"`;
  return `<rect ${box} rx="7" stroke="#7954ed" stroke-width="1.7" fill="#7755ff0e" stroke-dasharray="5 3" vector-effect="non-scaling-stroke"/>`;
}
function shape(q) {
  const [w] = M[q.type],
    led = q.type === 'led';
  const outline = selected.has(q.id) ? partOutline(q) : '';
  return `<g data-id="${q.id}" transform="${partTransform(q)}">${outline}<g class="physical" style="filter:${led ? 'none' : `drop-shadow(0px ${w > 220 ? 5 : 2}px ${w > 220 ? 5 : 1.5}px #19234538)`}">${art(q, 'pt_' + q.id + '_')}</g></g>`;
}
function path(pts) {
  let d = 'M' + pts[0];
  for (let n = 1; n < pts.length - 1; n++) {
    const a = pts[n],
      p = pts[n - 1],
      b = pts[n + 1];
    const corner = ([x, y]) => {
      const u = x - a[0],
        v = y - a[1],
        s = Math.min(0.45, 12 / (Math.hypot(u, v) || 1));
      return [a[0] + u * s, a[1] + v * s];
    };
    d += ' L' + corner(p) + ' Q' + a + ' ' + corner(b);
  }
  return d + ' L' + pts.at(-1);
}
// A manual wire has exactly the corners the user placed. The endpoints
// are always resolved from terminal IDs, including during a part drag.
let endpoints = new Map();
const wirePoints = (w) => [endpoints.get(w.from), ...w.points, endpoints.get(w.to)];
const handleRadius = () => Math.min(10, Math.max(4, 6 / z));
function handles(pts, ink, active = -1) {
  const r = handleRadius();
  return pts
    .map(([x, y], i) => {
      const end = i === 0 || i === pts.length - 1;
      return `<g transform="translate(${x} ${y})" data-joint="${i}" class="joint${i === active ? ' held' : ''}"><circle r="${r + Math.min(3, 2 / z)}" fill="transparent"/><circle r="${r}" fill="${ink}" stroke="#fff" stroke-width="${1.25 / z}"/><circle r="${r * (i === active ? 0.68 : end ? 0.45 : 0.23)}" fill="white"/></g>`;
    })
    .join('');
}
function links() {
  const edit = mode?.wire;
  $('links').innerHTML = project.wires
    .map((w, i) => {
      const points = wirePoints(w);
      const d = wirePath(points, w.auto === false),
        picked = i === wireIdx;
      return `<g data-wire="${i}" class="wire ${picked ? 'selected' : ''}"><path d="${d}" stroke="transparent" stroke-width="${Math.max(8, 13 / z)}"/><path class="under" d="${d}" stroke="var(--wire-gap,#f5f6f8)" stroke-opacity="1" stroke-width="7"/><path d="${d}" stroke="${w.color}" stroke-width="3.65"/>${[points[0], points.at(-1)].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.65" fill="${w.color}"/>`).join('')}</g>`;
    })
    .join('');
  const w = project.wires[wireIdx];
  const layer = $('joints');
  if (!w || sim || drawing) {
    layer.innerHTML = '';
    return;
  }
  const pts = wirePoints(w);
  layer.innerHTML = handles(pts, w.color, edit?.end ? edit.index : -1);
}
function nearestSegment(pts, x, y) {
  let best = Infinity,
    index = 1;
  for (let i = 1; i < pts.length; i++) {
    const [a, b] = pts[i - 1],
      dx = pts[i][0] - a,
      dy = pts[i][1] - b;
    const ratio = Math.max(0, Math.min(1, ((x - a) * dx + (y - b) * dy) / (dx * dx + dy * dy || 1)));
    const dist = Math.hypot(x - a - dx * ratio, y - b - dy * ratio);
    if (dist < best) {
      best = dist;
      index = i;
    }
  }
  return index;
}
function nearbyPin(e, x, y, exclude = '') {
  const direct = e.target.dataset?.pin;
  if (direct && direct !== exclude) return direct;
  let best = e.pointerType === 'touch' ? 16 : 8,
    found = '';
  for (const [pin, [cx, cy]] of endpoints) {
    const delta = Math.hypot(cx - x, cy - y) * z;
    if (pin !== exclude && delta < best) {
      best = delta;
      found = pin;
    }
  }
  return found;
}
function align(x, y, neighbors, free = false) {
  const pt = [x, y];
  let guides = '';
  if (!free)
    for (const axis of [0, 1]) {
      let distance = 7 / z,
        snapped = false;
      for (const neighbor of neighbors) {
        if (!neighbor) continue;
        const delta = Math.abs(neighbor[axis] - (axis ? y : x));
        if (delta < distance) {
          distance = delta;
          pt[axis] = neighbor[axis];
          snapped = true;
        }
      }
      if (snapped) {
        const d = axis
          ? `M${-ox / z} ${pt[1]}h${$('work').clientWidth / z}`
          : `M${pt[0]} ${-oy / z}v${$('work').clientHeight / z}`;
        guides += `<path class="alignment" d="${d}" stroke="#14b9e8" stroke-width="${1.25 / z}" opacity=".88"/>`;
      }
    }
  return { pt, guides };
}
function pinLabel(pin) {
  const [id, k] = pin.split('.'),
    type = project.parts.find((q) => q.id === id)?.type;
  let label = { pos: 'positivePin', neg: 'negativePin', k: 'cathodePin', gnd: 'ground', vcc: 'powerPin' }[k];
  if (k === 'a' && Object.hasOwn(M[type][2], 'k')) label = 'anodePin';
  if (type === 'resistor') label = k === 'a' ? 'firstPin' : 'secondPin';
  return label ? t(label) + '  ·  ' + pin : pin;
}
function previewWire(e, x, y, pin) {
  const start = endpoints.get(drawing.from);
  const corners = [start, ...drawing.points];
  const { pt, guides } = align(x, y, [corners.at(-1)], e.altKey);
  const tip = pin ? endpoints.get(pin) : pt;
  const leg = e.altKey ? [tip] : Wire.extend(corners, tip);
  const d = wirePath([...corners, ...leg], true);
  $('draft').innerHTML =
    (pin ? '' : guides) +
    `<path d="${d}" fill="none" stroke="${color}" stroke-width="3.65" stroke-linecap="round"/><circle cx="${tip[0]}" cy="${tip[1]}" r="${4 / z}" stroke="#fff" stroke-width="${1 / z}" fill="${color}"/>`;
  return tip;
}
function startWire(pin) {
  clear();
  drawing = { from: pin, points: [], steps: [] };
  paint();
  tools();
  inspect();
}
function finishWire(pin, free = false) {
  if (drawing.from === pin) {
    clear();
    tools();
    return;
  }
  if (project.wires.length >= 500) {
    toast(t('wireLimit'));
    return;
  }
  const corners = [endpoints.get(drawing.from), ...drawing.points];
  const tip = endpoints.get(pin);
  const auto = !drawing.points.length && !free;
  const points = auto
    ? []
    : Wire.simplify([...corners, ...(free ? [tip] : Wire.extend(corners, tip))]).slice(1, -1);
  if (points.length > 150) return toast(t('bendLimit'));
  remember();
  const w = { from: drawing.from, to: pin, points, color, auto };
  clear();
  wireIdx = project.wires.push(w) - 1;
  update(null, true, true);
}
// Cursor and handle indicate which axis a whole run can move on.
function gripMarkup([a, b], held = false) {
  const vertical = a[0] === b[0];
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]) * z;
  if (length < 20) return '';
  const x = (a[0] + b[0]) / 2,
    y = (a[1] + b[1]) / 2;
  return `<g class="segment-grip" pointer-events="none" transform="translate(${x} ${y}) rotate(${vertical ? 90 : 0}) scale(${1 / z})"><rect x="-11" y="-6" width="22" height="12" rx="5" fill="${held ? '#4934ba' : '#fff'}" stroke="#6245df" stroke-width="1.5"/><path d="M-5 -1.5h10 M-5 1.5h10" fill="none" stroke="${held ? 'white' : '#6245df'}" stroke-width="1.5" stroke-linecap="round"/><path d="M-4 -10l4 -4 4 4 M-4 10l4 4 4 -4" stroke="#6245df" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g>`;
}
function hoverRun(e, x, y) {
  const line = e.target.closest?.('[data-wire]');
  const overlay = $('draft');
  if (!line || sim || tool === 'hand' || tool === 'multi' || e.altKey || e.shiftKey) {
    if (overlay.querySelector('.segment-grip')) overlay.replaceChildren();
    if (line) line.style.cursor = '';
    return;
  }
  const pts = wirePoints(project.wires[Number(line.dataset.wire)]);
  const { left, right, axis } = Wire.segment(pts, nearestSegment(pts, x, y));
  line.style.cursor = axis ? 'ns-resize' : 'ew-resize';
  overlay.innerHTML = gripMarkup([pts[left], pts[right]]);
}
function wirePath(pts, manual) {
  return manual && Wire.orthogonal(pts) ? 'M' + pts.join(' L') : path(pts);
}
function displayEdit(edit, pts, ink, grip = null, guides = '') {
  const group = $('links').querySelector('[data-wire="' + wireIdx + '"]');
  const d = wirePath(pts, true);
  for (const el of group.querySelectorAll('path')) el.setAttribute('d', d);
  const circles = group.querySelectorAll('circle');
  [pts[0], pts.at(-1)].forEach(([x, y], i) => {
    circles[i].setAttribute('cx', x);
    circles[i].setAttribute('cy', y);
  });
  $('joints').innerHTML = handles(
    pts,
    ink,
    edit.end === 'to' ? pts.length - 1 : edit.end === 'from' ? 0 : -1,
  );
  $('draft').innerHTML = guides + (grip ? gripMarkup(grip, true) : '');
}
function dragWire(e, x, y) {
  const edit = mode.wire,
    w = project.wires[wireIdx];
  if (!mode.changed && Math.hypot(e.clientX - mode.screenX, e.clientY - mode.screenY) < 3) return '';
  const { base, index, end, span } = edit;
  const mark = [x, y];
  let next = null,
    grip = null,
    guides = '',
    pin = '';
  if (end) {
    pin = nearbyPin(e, x, y, end === 'from' ? w.to : w.from);
    const target = pin ? endpoints.get(pin) : mark;
    next = Wire.attach(base, end === 'from' ? target : base[0], end === 'to' ? target : base.at(-1));
  } else if (span) {
    const { axis, left, right } = span;
    const delta = mark[axis] - edit.origin[axis];
    if (!mode.changed && Math.abs(delta) * z < 2) return '';
    const origin = base[left][axis];
    let value = origin + delta;
    if (base[left][axis] !== base[right][axis]) value = mark[axis];
    // Snap to a neighboring lane so pulling a step flat removes its elbows.
    if (!e.altKey) {
      const candidates = [base[left - 1], base[right + 1]].filter(Boolean);
      if (base[left][axis] === base[right][axis]) candidates.push(base[left]);
      const requested = value;
      let gap = 5 / z;
      for (const p of candidates) {
        const d = Math.abs(requested - p[axis]);
        if (d < gap) {
          gap = d;
          value = p[axis];
        }
      }
    }
    if (value === origin && base[left][axis] === base[right][axis]) next = base;
    else ({ path: next, grip } = Wire.slide(base, span, value));
  } else if (edit.insert) {
    next = [...base.slice(0, index), mark, ...base.slice(index)];
  } else {
    const snap = align(x, y, [base[index - 1], base[index + 1]], e.altKey);
    guides = snap.guides;
    next = Wire.corner(base, index, snap.pt);
  }
  mode.changed = true;
  edit.pin = pin;
  edit.invalid =
    next.length > 152 || next.some((p) => p.some((v) => !Number.isFinite(v) || Math.abs(v) > 1e6));
  edit.preview = edit.invalid ? base : next;
  displayEdit(edit, edit.preview, w.color, edit.invalid ? null : grip, guides);
  return pin;
}
function finishEdit(cancel = false) {
  const { wire: edit, before, changed } = mode,
    w = project.wires[wireIdx];
  mode = null;
  $('sheet').classList.remove('drag-row', 'drag-column', 'drag-bend');
  $('draft').replaceChildren();
  $('tip').hidden = true;
  if (!cancel && edit.invalid) toast(t('bendLimit'));
  if (!cancel && changed && !edit.invalid && edit.preview && (!edit.end || edit.pin)) {
    if (edit.end) w[edit.end] = edit.pin;
    w.points = edit.preview.slice(1, -1);
    if (snapshot() !== before) {
      if (!edit.end) w.auto = false;
      update(before, true, !!edit.end && !!w.auto);
      return;
    }
  }
  if (changed) links();
}
function deleteCorner(w, i) {
  const before = snapshot();
  w.points = Wire.removeCorner(wirePoints(w), i).slice(1, -1);
  w.auto = false;
  update(before);
}
// Rebuild from the original corners for every drag frame. Never accumulate
// rounding or lose a bend merely because the pointer briefly aligned two pins.
function manualConnections(parts) {
  const moving = new Set(parts.map((p) => p.id));
  const moved = (k) => moving.has(k.split('.')[0]);
  return project.wires
    .filter((w) => !w.auto && moved(w.from) !== moved(w.to))
    .map((w) => ({ w, base: wirePoints(w) }))
    .filter(({ base }) => Wire.orthogonal(base));
}
function followParts(saved, pins = endpoints) {
  for (const { w, base } of saved) {
    w.points = Wire.attach(base, pins.get(w.from), pins.get(w.to)).slice(1, -1);
  }
}
function paint() {
  syncLight();
  resetHighlights();
  board = G.boardLayout(project);
  endpoints = new Map(project.parts.flatMap(G.pins));
  const base = (q) => q.type === 'breadboard' || isBoard(q);
  $('bases').innerHTML = project.parts.filter(base).map(shape).join('');
  $('objects').innerHTML = project.parts
    .filter((q) => !base(q))
    .map(shape)
    .join('');
  const holes = [],
    ports = [];
  for (const [k, [x, y]] of endpoints) {
    const layer = board?.positions.has(k) ? holes : ports;
    layer.push(`<circle class="pin" cx="${x}" cy="${y}" r="5.8" data-pin="${k}"/>`);
  }
  $('boardPorts').innerHTML = holes.join('');
  $('ports').innerHTML = ports.join('');
  if ($('pinExplorer')) markPin();
  links();
  $('draft').innerHTML = '';
  hoverBoard(drawing?.from);
}
function adjust() {
  $('world').setAttribute('transform', `translate(${ox} ${oy}) scale(${z})`);
  const step = z < 0.65 ? 42 * z : 21 * z;
  $('grid').setAttribute('patternTransform', `translate(${ox} ${oy}) scale(${step / 21})`);
  if ($('scale')) $('scale').textContent = Math.round(z * 100) + '%';
}
function bounds(parts = null) {
  const xs = [],
    ys = [];
  const point = ([x, y]) => {
    xs.push(x);
    ys.push(y);
  };
  for (const q of parts ?? project.parts) {
    const [w, h] = M[q.type];
    point(G.world(q, [0, 0]));
    point(G.world(q, [w, h]));
  }
  if (!parts) for (const w of project.wires) w.points.forEach(point);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
}
function sensorInset() {
  const inspector = $('inspector');
  return innerWidth <= 740 && sim && !inspector.hidden && inspector.classList.contains('sensor-mode')
    ? inspector.offsetHeight + 28
    : 0;
}
function desktopPanelSpace() {
  const show =
    sim && innerWidth > 740 && !$('inspector').hidden && $('inspector').classList.contains('sensor-mode');
  return show ? Math.min($('work').clientWidth * 0.4, $('inspector').offsetWidth + 25) : 0;
}
function fit(locatePin = false) {
  const locating = locatePin === true && $('pinExplorer');
  const margin = locating && innerWidth > 740 ? $('inspector').offsetWidth + 25 : desktopPanelSpace(),
    offset = margin && !$('inspector').classList.contains('opposite') ? margin : 0;
  const monitor =
    sim && innerWidth > 740 && !$('console').hidden ? Math.min(272, $('work').clientHeight * 0.34) : 0;
  const w = $('work').clientWidth - margin,
    h = Math.max(
      208,
      $('work').clientHeight -
        (locating && innerWidth <= 740 ? $('inspector').offsetHeight + 48 : sensorInset()) -
        monitor,
    );
  if (!project.parts.length) {
    z = 1;
    ox = w / 2;
    oy = h / 2;
  } else {
    const [a, b, c, d] = bounds();
    z = Math.max(0.06, Math.min(1.55, (w - 40) / (c - a + 44), (h - 155) / (d - b + 26)));
    ox = offset + (w - z * (a + c)) / 2;
    oy = (h - z * (b + d)) / 2;
  }
  adjust();
  links();
}
function zoom(f, x = $('work').clientWidth / 2, y = $('work').clientHeight / 2) {
  const next = Math.max(0.06, Math.min(4, z * f));
  ox = x - ((x - ox) * next) / z;
  oy = y - ((y - oy) * next) / z;
  z = next;
  adjust();
  links();
}
function pos(e) {
  const r = $('sheet').getBoundingClientRect();
  return [Math.round((e.clientX - r.left - ox) / z), Math.round((e.clientY - r.top - oy) / z)];
}
// Dragging, hovering and circuit simulation share the same terminal groups.
let board = null,
  paletteDrag = null,
  highlightKey = '';
const traceColors = ['#008a66', '#3368e8', '#a345da', '#ca6800', '#098aa5', '#ca3572'];
function resetHighlights() {
  highlightKey = '';
  $('strips').replaceChildren();
  $('sockets').replaceChildren();
  $('mountInfo').hidden = true;
}
function showContacts(layout, hits, stage = 'hover', blocked = false) {
  if (!layout || !hits.some((h) => h.hole)) {
    if (highlightKey) resetHighlights();
    return;
  }
  const key = [stage, blocked, ...hits.map((h) => h.pin + '@' + h.hole)].join(':');
  if (highlightKey === key) return;
  highlightKey = key;
  const bands = [],
    marks = [],
    labels = [],
    seen = new Set(),
    nets = new Map();
  const primary = new Set(hits.map((h) => layout.strips.get(h.hole)));
  let shared = false;
  for (const hit of hits) {
    const { pin, hole, pt } = hit;
    const net = hole ? layout.connected(hole) : null;
    if (net && nets.has(net)) shared = true;
    if (net && !nets.has(net)) nets.set(net, traceColors[nets.size % traceColors.length]);
    const conflict = blocked && layout.occupied.has(hole);
    const ink = conflict ? '#d32840' : net ? nets.get(net) : '#bc5b00';
    const terminal = pin.split('.')[1];
    if (stage !== 'hover')
      labels.push(
        `<span style="--ink:${ink}" dir="ltr">${esc(terminal)} → ${hole ? esc(hole.split('.')[1]) : '–'}</span>`,
      );
    if (net)
      for (const strip of net) {
        if (seen.has(strip)) continue;
        seen.add(strip);
        const native = primary.has(strip);
        const a = layout.positions.get(strip[0]),
          b = layout.positions.get(strip.at(-1));
        const color = nets.get(net);
        bands.push(
          `<g data-strip="${strip[0]}" data-direct="${native}" stroke="${color}" fill="none"><path d="M${a}L${b}" stroke-width="12.4" stroke-linecap="round" opacity="${native ? 0.24 : 0.11}"/>`,
        );
        for (const name of strip) {
          const [x, y] = layout.positions.get(name);
          bands.push(
            `<circle data-hole="${name}" cx="${x}" cy="${y}" r="4.65" stroke-width="${native ? 1.6 : 1.25}" opacity="${native ? 1 : 0.82}" ${native ? '' : 'stroke-dasharray="3 1.5"'}/>`,
          );
        }
        bands.push('</g>');
      }
    if (pt && (hole || stage === 'drag')) {
      marks.push(
        `<g transform="translate(${pt})" data-leg="${pin}" data-socket="${hole || ''}"><circle r="6" fill="${ink}" fill-opacity=".24" stroke="white" stroke-width="2.8"/><circle r="5.75" fill="none" stroke="${ink}" stroke-width="1.75"/>${conflict || !hole ? '<path d="M-3 -3L3 3M3 -3L-3 3" stroke="' + ink + '" stroke-width="2"/>' : ''}</g>`,
      );
    }
  }
  $('strips').innerHTML = bands.join('');
  $('sockets').innerHTML = marks.join('');
  const info = $('mountInfo');
  info.hidden = stage !== 'drag';
  if (!info.hidden) {
    const status = blocked
      ? 'occupiedHole'
      : hits.some((h) => !h.hole)
        ? 'partialFit'
        : shared
          ? 'sharedStrip'
          : 'fitPins';
    info.dataset.status = status;
    info.dir = dir();
    info.innerHTML =
      '<b>' +
      t(status) +
      '</b>' +
      labels.slice(0, 4).join('') +
      (hits.length > 4 ? '<b dir="ltr">+' + (hits.length - 4) + '</b>' : '');
  }
}
function hoverBoard(pin, body = '') {
  if (!board) return;
  if (pin) {
    const hole = board.placed.get(pin) ?? pin;
    if (board.positions.has(hole)) {
      showContacts(board, [{ pin, hole, pt: board.positions.get(hole) }]);
      return;
    }
    // A jumper ending at a remote terminal also reveals its breadboard net.
    const remote = board.connected(pin)[0]?.[0];
    if (remote) {
      showContacts(board, [{ pin, hole: remote }]);
      return;
    }
  }
  const q = body ? project.parts.find((p) => p.id === body) : active();
  if (!drawing && q && G.mountable(q)) showContacts(board, board.contactsAt(q), 'selected');
  else if (highlightKey) resetHighlights();
}
function placement(q, layout) {
  if (!layout || !G.mountable(q)) return null;
  let result = layout.snap(q, Math.max(10, Math.min(15, 15 / z)));
  if (result?.partial) {
    const better = layout.snap(q, 16);
    if (better && !better.partial && !better.blocked) result = better;
  }
  if (result) {
    q.x = result.x;
    q.y = result.y;
  }
  return result;
}
function mountPreview(q, layout) {
  const result = placement(q, layout);
  showContacts(layout, result?.hits ?? [], 'drag', !!result?.blocked);
  return result;
}
function palettePart(type, at) {
  const [w, h, ps, props] = M[type];
  const q = {
    id: 'preview',
    type,
    props: { rotation: 0, ...props },
    x: Math.round(at[0] - w / 2),
    y: Math.round(at[1] - h / 2),
  };
  // A header follows the pointer by its first leg over a board, so the drop
  // target is the hole under the pointer, even for a tall sensor body.
  if (board && G.mountable(q)) {
    const [px, py] = Object.values(ps)[0];
    const candidate = { ...q, x: at[0] - px, y: at[1] - py };
    if (board.snap(candidate, 10)) return candidate;
  }
  return q;
}
function endPalette() {
  paletteDrag = null;
  $('side').classList.remove('pulling');
  $('ghost').replaceChildren();
  $('work').classList.remove('placing');
  resetHighlights();
  hoverBoard(null);
}
function moveGroup(q, group, dx, dy) {
  for (const part of [q, ...group]) {
    part.x += dx;
    part.y += dy;
    const el = document.querySelector('[data-id="' + part.id + '"]');
    el?.setAttribute(
      'transform',
      el.getAttribute('transform').replace(/^translate\([^)]+\)/, 'translate(' + part.x + ' ' + part.y + ')'),
    );
    for (const [k, v] of G.pins(part)) endpoints.set(k, v);
  }
}
function movement(q) {
  // Include mounted parts just once, even when both they and their board were selected.
  const moving = new Set(selectedParts());
  for (const p of moving) if (p.type === 'breadboard') for (const child of mounted(p)) moving.add(child);
  const ids = new Set([...moving].map((p) => p.id));
  const internal = project.wires.filter((w) => [w.from, w.to].every((k) => ids.has(k.split('.')[0])));
  return {
    group: [...moving].filter((p) => p !== q),
    internal,
    following: manualConnections([...moving]),
    layout:
      board && ![...moving].some((p) => p.type === 'breadboard') ? G.boardLayout(project, moving) : null,
  };
}
function groupBlocked(moving, layout) {
  if (!layout) return false;
  const occupied = new Set(layout.occupied);
  for (const p of moving) {
    if (!G.mountable(p)) continue;
    for (const { hole } of layout.contactsAt(p)) {
      if (!hole) continue;
      if (occupied.has(hole)) return true;
      occupied.add(hole);
    }
  }
  return false;
}
function rotateSelection() {
  const before = snapshot();
  const parts = selectedParts();
  const q = parts[0];
  const { group, internal, following, layout } = movement(q);
  const [x0, y0, x1, y1] = bounds(parts);
  const cx = (x0 + x1) / 2,
    cy = (y0 + y1) / 2;
  const turn = ([x, y]) => [cx - (y - cy), cy + (x - cx)];
  for (const part of [q, ...group]) {
    const [pw, ph] = M[part.type];
    const [x, y] = turn([part.x + pw / 2, part.y + ph / 2]);
    part.x = x - pw / 2;
    part.y = y - ph / 2;
    part.props.rotation = (part.props.rotation + 90) % 360;
  }
  const offset = [q.x, q.y];
  const fit = placement(q, layout);
  const dx = q.x - offset[0],
    dy = q.y - offset[1];
  for (const p of group) {
    p.x += dx;
    p.y += dy;
  }
  if (fit?.blocked || (group.length && groupBlocked([q, ...group], layout))) {
    hydrate(before);
    refresh();
    toast(t('occupiedHole'));
    return;
  }
  for (const wire of internal) wire.points = wire.points.map(turn).map(([x, y]) => [x + dx, y + dy]);
  followParts(following, new Map(project.parts.flatMap(G.pins)));
  update(before, true, true);
}
function add(k, at) {
  if (sim) return toast(t('busy'));
  if (CFControllers.has(k) && project.parts.some(isBoard)) return toast(t('unoLimit'));
  if (project.parts.length >= 200) return toast('200 components max');
  let n = 1,
    stem = { resistor: 'R', uno: 'U', led: 'L', breadboard: 'B', battery: 'V' }[k] || k.toUpperCase();
  while (project.parts.some((q) => q.id === stem + n)) n++;
  const [w, h, , props] = M[k];
  let x = Math.round((at?.[0] ?? ($('work').clientWidth / 2 - ox) / z) - w / 2),
    y = Math.round((at?.[1] ?? ($('work').clientHeight / 2 - oy) / z) - h / 2);
  if (!at)
    while (project.parts.some((q) => q.x === x && q.y === y)) {
      x += 24;
      y += 20;
    }
  let q = { type: k, id: stem + n, x, y, props: { rotation: 0, ...props } };
  if (at) Object.assign(q, { ...palettePart(k, at), id: q.id });
  const fit = placement(q, board);
  if (fit?.blocked) return toast(t('occupiedHole'));
  clear();
  remember();
  project.parts.push(q);
  selected.add(q.id);
  if (innerWidth <= 740) {
    side = '';
    panel();
    header();
  }
  update(null, true, true);
}
function del() {
  if (sim) return toast(t('busy'));
  if (!selected.size && wireIdx < 0) return;
  remember();
  if (wireIdx >= 0) project.wires.splice(wireIdx, 1);
  else {
    project.parts = project.parts.filter((q) => !selected.has(q.id));
    project.wires = project.wires.filter((w) => ![w.from, w.to].some((k) => selected.has(k.split('.')[0])));
  }
  clear();
  update(null, true, true);
}
// Retain a short sample history per decoded device, including while switching inspectors.
function updateSensorTraces(time) {
  if (sim.traceVersion === version && time - (sim.lastSample ?? -Infinity) < 96) return;
  sim.traceVersion = version;
  sim.lastSample = time;
  for (const q of project.parts) {
    if (!CFSmart.specs[q.type]) continue;
    const ch = frame.states[q.id]?.channels;
    if (!ch?.length) sim.traces.delete(q.id);
    else sim.traces.set(q.id, CFInstruments.record(sim.traces.get(q.id), time, ch));
  }
  const q = active();
  if (q && $('traceSelect')) drawSensorTrace(q);
}
function traceTitle(k) {
  const match = /^(busV|currentMa|powerMw)(\d*)$/.exec(k);
  if (match)
    return (
      local(
        {
          busV: 'الجهد V|Voltage V|Gerilim V',
          currentMa: 'التيار mA|Current mA|Akım mA',
          powerMw: 'القدرة mW|Power mW|Güç mW',
        }[match[1]],
      ) + (match[2] ? ' · ' + match[2] : '')
    );
  if (k === 'energyMj') return local('الطاقة mJ|Energy mJ|Enerji mJ');
  if (k === 'chargeMc') return local('الشحنة mC|Charge mC|Yük mC');
  return CFSmart.fields[k]
    ? local(CFSmart.fields[k][0])
    : k.replace('Mv', ' mV').toUpperCase().replace(' MV', ' mV');
}
const airSamples = [
  {
    pm1: 2,
    pm25: 4,
    pm4: 6,
    pm10: 8,
    celsius: 20,
    humidity: 42,
    carbon: 420,
    vocIndex: 25,
    noxIndex: 1,
    hchoPpb: 6,
    nc05: 30,
    nc1: 36,
    nc25: 40,
    nc4: 42,
    nc10: 43,
    sizeNm: 400,
  },
  {
    pm1: 8,
    pm25: 15,
    pm4: 18,
    pm10: 22,
    celsius: 24,
    humidity: 50,
    carbon: 1150,
    vocIndex: 100,
    noxIndex: 5,
    hchoPpb: 18,
    nc05: 90,
    nc1: 110,
    nc25: 118,
    nc4: 120,
    nc10: 121,
    sizeNm: 520,
  },
  {
    pm1: 40,
    pm25: 95,
    pm4: 138,
    pm10: 180,
    celsius: 29,
    humidity: 68,
    carbon: 1850,
    vocIndex: 320,
    noxIndex: 80,
    hchoPpb: 52,
    nc05: 506,
    nc1: 530,
    nc25: 580,
    nc4: 635,
    nc10: 679,
    sizeNm: 875,
  },
];
function ambientPanel(q, smart) {
  const samples = smart.channels.includes('pm25') || smart.channels.includes('carbon');
  const labels = smart.channels.includes('pm25')
    ? ['هواء نقي|Clear|Temiz', 'غرفة|Indoor|İç ortam', 'غبار|Dust|Toz']
    : ['منخفض|Low|Düşük', 'متوسط|Medium|Orta', 'مرتفع|High|Yüksek'];
  const hex = (v) =>
    '0x' +
    v
      .toString(16)
      .toUpperCase()
      .padStart(v > 255 ? 4 : 2, '0');
  return (
    '<div class="ambientBox">' +
    (samples
      ? '<div id="airSamples">' +
        labels
          .map((label, i) => '<button type="button" data-air="' + i + '">' + local(label) + '</button>')
          .join('') +
        '</div>'
      : '') +
    '<div class="airHeader" dir="ltr"><b>Wire · ' +
    local('قراءة|Read|Oku') +
    '</b><span>' +
    hex(smart.ambient.command) +
    '</span><span>' +
    (smart.ambient.period ? smart.ambient.period / 1000 + ' s' : 'CRC-8') +
    '</span></div>' +
    '<div id="airFrame" hidden><div id="airPacket" dir="ltr"></div><div class="sub">' +
    local(
      'كل مجموعة تعرض بايتين للقراءة ثم بايت التحقق CRC.|Each group shows two data bytes followed by a CRC byte.|Her grupta iki veri baytı ve bir CRC baytı var.',
    ) +
    '</div></div></div>'
  );
}
function tracePanel(q, spec) {
  const selected = spec.grid ? zoneOf(q) : (sim.traceChoices.get(q.id) ?? (spec.meter?.lanes ? 1 : 0));
  const inputs =
    spec.adc || spec.meter || q.type === 'sht41'
      ? project.parts.filter((p) => ['pot', 'rheostat', 'slider'].includes(p.type))
      : [];
  return (
    '<div class="sensorTrend"><div><select id="traceSelect" aria-label="' +
    local('قناة القياس|Measurement channel|Ölçüm kanalı') +
    '">' +
    spec.channels
      .map(
        (k, i) =>
          '<option value="' +
          i +
          '" ' +
          (selected === i ? 'selected' : '') +
          '>' +
          esc(traceTitle(k)) +
          '</option>',
      )
      .join('') +
    '</select><output dir="ltr" id="traceValue"></output></div>' +
    '<svg viewBox="0 0 210 54" aria-hidden="true"><path d="M1 9H209M1 27H209M1 45H209M53 0V54M105 0V54M157 0V54" stroke="#344960" fill="none"/><path id="traceLine" fill="none" stroke="#71e6c4" stroke-width="2" stroke-linejoin="round"/></svg>' +
    '<div class="traceLimits" dir="ltr"><span id="traceMin"></span><span>−10 s → 0</span><span id="traceMax"></span></div></div>' +
    inputs
      .map(
        (p) =>
          '<label class="meterInput" dir="ltr">' +
          esc(p.id) +
          '<input type="range" min="0" max="100" value="' +
          p.props.value +
          '" data-drive="' +
          esc(p.id) +
          '"><output>' +
          p.props.value +
          '%</output></label>',
      )
      .join('')
  );
}
function drawSensorTrace(q) {
  if (!sim || !$('traceSelect')) return;
  const n = Number($('traceSelect').value);
  const history = sim.traces.get(q.id) ?? [],
    end = sim.time ?? 0;
  const samples = history.filter((row) => row[0] >= end - 10000);
  const values = samples.map((row) => row[n + 1]);
  const pretty = (x) => Number(x.toFixed(4)).toString();
  const lo = Math.min(...values),
    hi = Math.max(...values);
  const value = frame?.states[q.id]?.channels?.[n];
  $('traceValue').textContent = value == null ? '—' : pretty(value);
  $('traceMin').textContent = values.length ? '↓ ' + pretty(lo) : '';
  $('traceMax').textContent = values.length ? '↑ ' + pretty(hi) : '';
  $('traceLine').setAttribute(
    'd',
    samples
      .map((row, i) => {
        const x = 208 - (206 * (end - row[0])) / 10000,
          y = hi === lo ? 27 : 48 - (42 * (values[i] - lo)) / (hi - lo);
        return (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
      })
      .join(' '),
  );
}
function markPin() {
  const pin = $('pinExplorer')?.querySelector('[aria-pressed="true"]')?.dataset.locate;
  const xy = pin && endpoints.get(active()?.id + '.' + pin);
  $('pinFocus').innerHTML = xy
    ? `<circle cx="${xy[0]}" cy="${xy[1]}" r="9" stroke="#ffce47" stroke-width="3" fill="#ffce4738" style="filter:drop-shadow(0 1px 2px #152436)"/>`
    : '';
}
function pinGuide(q) {
  const roles = CFControllers.pinRoles(q.type, M[q.type][2]);
  return (
    '<div id="pinExplorer"><label for="pinQuery">' +
    local('حدّد طرفًا لإبرازه|Select a pin to locate it|Pini kartta göster') +
    '</label><input type="search" id="pinQuery" dir="ltr" placeholder="SDA, PWM, D2…" autocomplete="off"><div class="pinFilters" dir="ltr">' +
    ['I²C', 'SPI', 'ADC', 'PWM']
      .filter((key) => Object.values(roles).some((list) => list.includes(key.replace('²', '2'))))
      .map((key) => '<button type="button" data-filter="' + key + '">' + key + '</button>')
      .join('') +
    '</div><div dir="ltr" class="pinRows">' +
    Object.entries(roles)
      .map(
        ([pin, list]) =>
          '<button type="button" aria-pressed="false" data-locate="' +
          esc(pin) +
          '" data-roles="' +
          esc(list.join(' ')) +
          '"><strong>' +
          esc(pin) +
          '</strong><b></b><small>' +
          esc(list.join(' · ')) +
          '</small></button>',
      )
      .join('') +
    '</div><div id="pinEmpty" class="sub" hidden>' +
    local('لا يوجد طرف مطابق|No matching pin|Eşleşen pin yok') +
    '</div></div>'
  );
}
function bindPinGuide() {
  const query = $('pinQuery'),
    guide = $('pinExplorer');
  const rows = Array.from(guide.querySelectorAll('[data-locate]'));
  function select(row) {
    for (const el of rows) el.setAttribute('aria-pressed', String(el === row));
    if (row) fit(true);
    markPin();
  }
  query.oninput = () => {
    const needle = query.value.trim().toUpperCase().replace('²', '2');
    const keys = (row) => [row.dataset.locate, ...row.dataset.roles.split(' ')];
    const exact = rows.some((row) => keys(row).includes(needle));
    const hits = rows.filter((row) => {
      row.hidden = !!needle && !keys(row).some((k) => (exact ? k === needle : k.startsWith(needle)));
      return !row.hidden;
    });
    $('pinEmpty').hidden = !!hits.length;
    guide.querySelector('.pinRows').scrollTop = 0;
    select(needle && hits.length === 1 ? hits[0] : null);
  };
  guide.onclick = (ev) => {
    const row = ev.target.closest('button');
    if (!row) return;
    if (row.dataset.filter) {
      query.value = query.value === row.dataset.filter ? '' : row.dataset.filter;
      query.oninput();
    } else select(row.getAttribute('aria-pressed') === 'true' ? null : row);
  };
}
function propField(q, k, v, mixed = false) {
  const different = local('قيم مختلفة|Mixed|Farklı');
  const label = t(['pressure', 'humidity'].includes(k) ? k + 'Label' : q.type === 'ncbutton' ? 'pressed' : k);
  const field =
    k === 'color'
      ? '<select>' +
        (mixed ? '<option disabled selected value="">' + different + '</option>' : '') +
        Object.keys(CFParts.hues)
          .map((key) => `<option ${!mixed && key === v ? 'selected' : ''} value="${key}">${t(key)}</option>`)
          .join('') +
        '</select>'
      : typeof v === 'boolean'
        ? `<input type="checkbox" ${mixed ? 'data-mixed' : v ? 'checked' : ''}>`
        : `<input type="number" step="${q.type === 'mt6701' && k === 'address' ? 64 : 'any'}" min="${C.range(q.type, k)?.[0] ?? 0}" max="${C.range(q.type, k)?.[1] ?? ''}" value="${mixed ? '' : v}" placeholder="${mixed ? different : ''}">`;
  return { label, html: `<label data-field="${k}">${label}${field}</label>` };
}
function commitProperty(ev, type) {
  const input = ev.target;
  const k = input.parentElement.dataset.field;
  if (!k) return;
  const value =
    input.type === 'checkbox'
      ? input.checked
      : input.tagName === 'SELECT'
        ? input.value
        : input.valueAsNumber;
  const before = snapshot();
  const trial = structuredClone(project);
  for (const p of trial.parts) if (selected.has(p.id) && p.type === type) p.props[k] = value;
  try {
    project = G.normal(trial);
    update(before);
    if (sim) step();
  } catch (err) {
    toast(err.message);
    inspect();
  }
}
function inspectGroup(e) {
  const parts = selectedParts();
  const groups = new Map();
  for (const p of parts) {
    if (!groups.has(p.type)) groups.set(p.type, []);
    groups.get(p.type).push(p);
  }
  const [left, , right] = bounds(parts);
  e.hidden = false;
  e.classList.remove('sensor-mode', 'grid-mode', 'pin-mode');
  e.classList.toggle('opposite', ox + (z * (left + right)) / 2 < $('work').clientWidth / 2);
  e.classList.toggle('compact', innerWidth <= 740);
  let html =
    '<div class="row"><strong>' +
    local('القطع المحددة|Selected parts|Seçili parçalar') +
    ' · ' +
    parts.length +
    '</strong>' +
    btn('deselect', 'X', 'close', '', 'square') +
    '</div>';
  if (tool === 'multi') html += btn('groupMove', 'MousePointer2', 'groupMove', t('groupMove'), 'lav');
  html +=
    '<div class="sub groupInfo">' +
    local(
      'عدّل قيمة واحدة لكل نوع من القطع المحددة.|Changes apply to selected parts of the same type.|Değişiklikler aynı türdeki seçili parçalara uygulanır.',
    ) +
    '</div>';
  for (const [type, list] of groups) {
    const first = list[0];
    html += `<section data-group="${type}"><b>${t(type)} × ${list.length}</b>`;
    for (const [k, v] of Object.entries(first.props)) {
      if (k === 'rotation' || k === 'shaftId' || (k === 'shaftDeg' && list.some((p) => p.props.shaftId)))
        continue;
      if (CFSmart.specs[type]?.grid && k !== 'address') continue;
      html += propField(
        first,
        k,
        v,
        list.some((p) => p.props[k] !== v),
      ).html;
    }
    html += '</section>';
  }
  e.innerHTML = html;
  for (const field of e.querySelectorAll('[data-mixed]')) field.indeterminate = true;
  e.oninput = null;
  e.onchange = (ev) => commitProperty(ev, ev.target.closest('[data-group]').dataset.group);
}
function inspect() {
  $('pinFocus').replaceChildren();
  let q = active(),
    e = $('inspector');
  e.dir = dir();
  if (selected.size > 1) return inspectGroup(e);
  e.hidden = !q;
  if (e.hidden) return;
  const cx = ox + z * (q.x + M[q.type][0] / 2);
  e.classList.toggle('sensor-mode', isSensor(q) || !!CFBus.switches[q.type] || q.type === 'pca9685');
  e.classList.toggle('grid-mode', !!CFSmart.specs[q.type]?.grid);
  e.classList.toggle('pin-mode', isBoard(q));
  e.classList.toggle('opposite', cx < 265 && cx < $('work').clientWidth / 2);
  e.classList.toggle(
    'compact',
    !!board && !isSensor(q) && !CFBus.switches[q.type] && q.type !== 'pca9685' && innerWidth <= 740,
  );
  let html =
    '<div class="row"><b dir="ltr">' +
    (q ? esc(q.id) : t('wire')) +
    '</b>' +
    btn('deselect', 'X', 'close', '', 'square') +
    '</div>';
  if (q) {
    html += '<div class="sub">' + t(q.type) + '</div>';
    if (board && G.mountable(q)) {
      const hits = board.contactsAt(q);
      if (hits.some((h) => h.hole)) {
        const nets = new Set();
        html +=
          '<div class="mount-list" dir="ltr">' +
          hits
            .map(({ pin, hole }) => {
              const net = hole ? board.connected(hole) : null;
              if (net) nets.add(net);
              const color = hole ? traceColors[[...nets].indexOf(net) % traceColors.length] : '#bc5b00';
              return `<span style="--ink:${color}">${esc(pin.split('.')[1])} → ${hole ? esc(hole) : '–'}</span>`;
            })
            .join('') +
          '</div>';
        if (hits.filter((h) => h.hole).length > nets.size)
          html += '<div class="mount-warning">' + t('sharedStrip') + '</div>';
        if (hits.some((h) => !h.hole)) html += '<div class="mount-warning">' + t('partialFit') + '</div>';
      }
    }
    html += '<div dir="ltr" class="method">c.' + q.type + '()</div>';
    if (isBoard(q)) {
      const b = CFControllers.profiles[q.type];
      html +=
        '<div class="sub" dir="ltr">' +
        b.volts +
        ' V · ' +
        (b.adc.length ? b.bits + '-bit ADC · ' : '') +
        Object.keys(b.pins).length +
        ' I/O</div>';
      if (b.targets?.length)
        html +=
          '<details class="pinNames"><summary>' +
          local('معرّفات اللوحة|Board identifiers|Kart kimlikleri') +
          '</summary><div dir="ltr">' +
          b.targets
            .map((id) => '<span style="overflow-wrap:anywhere;white-space:normal">' + esc(id) + '</span>')
            .join('') +
          '</div></details>';
      const spi = CFPorts.defaults(b);
      if (b.i2c)
        html += '<div class="sensor-read" dir="ltr">SDA → ' + b.i2c[0] + ' · SCL → ' + b.i2c[1] + '</div>';
      if (spi)
        html +=
          '<div class="sub" dir="ltr">' +
          ['SCK', 'MISO', 'MOSI', 'SS'].map((k, i) => k + ' ' + b.pins[spi[i]]).join(' · ') +
          '</div>';
      if (b.variant) {
        html +=
          '<div class="sub" dir="ltr" style="overflow-wrap:anywhere">' +
          esc(b.chip.toUpperCase() + ' · ' + b.variant) +
          '</div>';
        const aliases = Object.entries(b.numbers).filter(([k]) => /^(?:A\d+|D\d+|P\d+|RX|TX)$/.test(k));
        if (aliases.length)
          html +=
            '<details class="pinNames"><summary>' +
            local('أسماء الأطراف|Pin aliases|Pin adları') +
            '</summary><div dir="ltr">' +
            aliases.map(([k, n]) => '<span>' + k + ' → ' + b.pins[n] + '</span>').join('') +
            '</div></details>';
      }
    }
    if (q.props.address !== undefined)
      html += '<div class="sub" dir="ltr">I²C · 0x' + q.props.address.toString(16).toUpperCase() + '</div>';
    const smart = CFSmart.specs[q.type];
    const hub = CFBus.switches[q.type];
    if (hub) html += hubControls(q, hub);
    if (q.type === 'pca9685') {
      html +=
        '<div class="sub">' +
        local('القناة · النبضة|Channel · pulse width|Kanal · darbe süresi') +
        '</div><div id="pwmChannels" dir="ltr">' +
        Array.from({ length: 16 }, (_, i) => '<div><b>' + i + '</b><span>—</span></div>').join('') +
        '</div><div class="sub" dir="ltr" id="pwmStatus"></div>';
    }
    if (smart?.encoder) html += '<div class="sub" dir="ltr" id="shaftCount"></div>';
    if (sim && smart?.ambient) html += ambientPanel(q, smart);
    if (smart?.imu) html += motionPanel(q);
    if (smart?.grid) html += zonePanel(q, smart);
    if (smart && sim && !smart.grid) html += tracePanel(q, smart);
    if (smart?.meter) {
      const m = smart.meter;
      html +=
        '<div class="sub" dir="ltr">' +
        (m.bits
          ? m.bits +
            ' bit · ±' +
            ([6144, 4096, 2048, 1024, 512, 256][Math.round(q.props.gainIndex ?? 2)] ?? 2048) +
            ' mV'
          : 'P → N · ' + m.resistance * 1000 + ' mΩ · ' + m.lanes + ' CH') +
        '</div>';
    }
    if (Object.hasOwn(CFDisplays.pixels, q.type)) {
      const count = CFDisplays.pixels[q.type][0];
      html +=
        '<div class="sub">' +
        local(
          'صِل البيانات بمدخل IN، واستخدم OUT للقطعة التالية. وحّد الأرضي مع اللوحة.|Wire the data pin to IN. Use OUT for the next module. Share ground with the controller.|Veriyi IN ucuna bağlayın. Sonraki modül için OUT kullanın. Kart ile ortak toprak kullanın.',
        ) +
        '</div><div class="sensor-read" dir="ltr">WS2812B · ' +
        count +
        ' RGB · GRB<br>leds.begin();<br>leds.setPixelColor(0, 0, 200, 80);<br>leds.show();</div>';
    }
    if (['sg90', 'mg996r', 'servo'].includes(q.type))
      html +=
        '<div class="sub">' +
        t('servoHint') +
        '</div><div class="sensor-read" dir="ltr">#include &lt;Servo.h&gt;<br>Servo arm;<br>arm.attach(pin);<br>arm.write(90);</div>';
    if (smart?.kind === 'uart' || smart?.kind === 'spi') {
      const uart = smart.kind === 'uart';
      const portName =
        project.sketch.match(/(?:SoftwareSerial|HardwareSerial)\s+([A-Za-z_]\w*)\s*\(/)?.[1] ??
        project.sketch.match(/\b(Serial[123])\.begin\s*\(/)?.[1] ??
        'Serial1';
      html +=
        '<div class="sub">' +
        (smart.adc
          ? local(
              'حرّك المقاومة وقارن جهد الدخل بالقراءة الرقمية. اخفض CS أثناء النقل.|Move a slider to compare input voltage with the digital code. Hold CS low during a transfer.|Giriş gerilimini dijital kodla karşılaştırmak için sürgüyü kaydır. Aktarım boyunca CS düşük olsun.',
            )
          : t(uart ? 'uartHint' : 'spiHint')) +
        '</div><div class="sensor-read" dir="ltr">' +
        (uart
          ? portName + '.begin(' + smart.baud + ');'
          : smart.adc
            ? 'SPI · ' + smart.adc.bits + ' bit · ' + (smart.adc.mosi ? 'MOSI / ' : '') + 'MISO · SCK · CS'
            : 'SPI.begin();<br>SPI.transfer16(0);') +
        '</div>';
      if (smart.adc)
        html +=
          '<div id="adcLevels" dir="ltr"><output></output>' +
          smart.channels
            .map(
              (k) =>
                '<div><b>' +
                k.toUpperCase() +
                '</b><span></span><meter min="0" max="' +
                (smart.adc.scale - 1) +
                '"></meter><output></output></div>',
            )
            .join('') +
          '</div><code dir="ltr" id="adcTx"></code>';
      html += '<div id="lastPacket" hidden>' + t('packetLabel') + '<code dir="ltr"></code></div>';
    } else if (smart?.triggerUs) {
      html +=
        '<div class="sub">' +
        t(smart.clock ? 'sonarTrigger' : 'sonarSingle') +
        '</div><div class="sensor-read" dir="ltr">delayMicroseconds(' +
        smart.triggerUs +
        ');<br>pulseIn(' +
        (smart.clock ? 'echo' : 'data') +
        ', HIGH, 40000);</div>';
      html +=
        '<div id="echoMeter" hidden><div>' +
        t('echoWidth') +
        ' <b dir="ltr"></b></div><svg viewBox="0 0 200 32" aria-hidden="true"><path stroke="#c5c8e1" stroke-dasharray="2 4" d="M0 26H200M0 5H200"/><path class="echoWave" fill="none" stroke="#5745d5" stroke-linejoin="round" stroke-width="2.3"/></svg></div>';
    } else if (smart?.ambient && sim && project.sketch.includes('Wire.requestFrom')) {
      html +=
        '<div class="sub">' +
        local(
          'اختر قناة لمتابعتها على الرسم.|Choose a channel to plot its readings.|Grafikte izlemek için bir kanal seçin.',
        ) +
        '</div>';
    } else if (smart && !smart.grid)
      html +=
        '<div class="sub">' +
        t('virtualRead') +
        '</div><div class="sensor-read" dir="ltr">sensorRead(' +
        smart.signal +
        ', n' +
        (smart.clock ? ', ' + smart.clock : '') +
        (smart.kind === 'i2c' ? ', 0x' + q.props.address.toString(16).toUpperCase() : '') +
        ')</div><div class="sub" dir="ltr">' +
        smart.channels.map((k, i) => i + ' · ' + k).join(' / ') +
        '</div>';
    if (CFDual.modules[q.type]) {
      html +=
        '<div class="sub">' +
        local(
          'يعرض AO جهد الإشارة. ينخفض DO عند بلوغ العتبة.|AO follows the signal. DO goes low at the threshold.|AO sinyali izler. Eşikte DO düşük olur.',
        ) +
        '</div>';
      if (q.type.startsWith('mq'))
        html +=
          '<div class="sub">' +
          local(
            'استجابة افتراضية غير معايرة.|Simulated response without calibration.|Kalibre edilmemiş benzetim değeri.',
          ) +
          '</div>';
    }
    if (isSensor(q)) html += sensorHeader(q) + (q.props.shaftId ? '' : presetButtons(q));
    if (CFAudio.isLoad(q)) html += '<div class="sub">' + t(q.type + 'Hint') + '</div>';
    for (const [k, v] of Object.entries(q.props)) {
      if (k === 'rotation' || (k === 'shaftDeg' && q.props.shaftId)) continue;
      if (k === 'shaftId') {
        const options = project.parts
          .filter((p) => CFSteppers.isAxis(p.type) || ['sg90', 'mg996r', 'servo'].includes(p.type))
          .map((p) => p.id);
        if (v && !options.includes(v)) options.push(v);
        html +=
          '<label data-field="shaftId">' +
          t(k) +
          '<select><option value="">' +
          local('يدوي|Manual|Elle') +
          '</option>' +
          options
            .map(
              (id) =>
                '<option value="' +
                esc(id) +
                '" ' +
                (v === id ? 'selected' : '') +
                '>' +
                esc(id) +
                '</option>',
            )
            .join('') +
          '</select></label>';
        continue;
      }
      if (smart?.grid && k !== 'address' && k !== smart.channels[zoneOf(q)]) continue;
      const { label, html: field } = propField(q, k, v);
      html += field;
      const range = C.range(q.type, k);
      if (range?.[2]) {
        const [min, max, step] = range;
        if (k === 'lux') {
          const ceiling = Math.min(max, Math.max(100000, v));
          html +=
            '<input class="parameter light-range" type="range" data-prop="lux" data-ceiling="' +
            ceiling +
            '" aria-label="' +
            label +
            '" min="0" max="1000" step="1" value="' +
            luxToSlider(v, ceiling) +
            '" aria-valuetext="' +
            v +
            ' lx">';
          continue;
        }
        html +=
          '<input aria-label="' +
          label +
          '" class="parameter" type="range" data-prop="' +
          k +
          '" min="' +
          min +
          '" max="' +
          max +
          '" step="' +
          step +
          '" value="' +
          v +
          '">';
      }
    }
    if (smart?.grid) {
      if (sim) html += tracePanel(q, smart);
      html +=
        '<div class="sensor-read" dir="ltr">sensorRead(sda, ' +
        zoneOf(q) +
        ', scl, 0x' +
        q.props.address.toString(16).toUpperCase() +
        ')</div>';
    }
    if (q.type === 'led') {
      html +=
        '<div class="led-colors">' +
        Object.entries(CFParts.hues)
          .map(
            ([key, c]) =>
              `<button type="button" data-led-color="${key}" aria-label="${t(key)}" title="${t(key)}" aria-pressed="${q.props.color === key}" style="background:${c}"></button>`,
          )
          .join('') +
        '</div>';
      if (project.parts.filter((p) => p.type === 'led').length > 1)
        html += '<button data-action="allLEDs" class="apply-led">' + t('allLEDs') + '</button>';
    }
    html += '<div dir="ltr" class="reading" id="reading"></div>';
    if (isBoard(q)) html += pinGuide(q);
    else if (q.type !== 'breadboard')
      html +=
        '<div class="port-title">' +
        t('pins') +
        '</div><div class="port-values" id="pinlist" dir="ltr"></div>';
  }
  e.innerHTML = html;
  if ($('airSamples'))
    $('airSamples').onclick = (ev) => {
      const key = ev.target.closest('[data-air]')?.dataset.air;
      if (key == null) return;
      const prior = snapshot();
      const sample = airSamples[Number(key)];
      for (const k of CFSmart.specs[q.type].channels) if (Object.hasOwn(sample, k)) q.props[k] = sample[k];
      update(prior);
      if (sim) step();
      $('airSamples')
        ?.querySelector('[data-air="' + key + '"]')
        ?.focus({ preventScroll: true });
    };
  if ($('imuPose')) {
    refreshPose(q.props);
    $('imuPose').onclick = (ev) => {
      const key = ev.target.closest('[data-pose]')?.dataset.pose;
      if (!key) return;
      const prior = snapshot();
      poseEdit(q, key, 0);
      update(prior);
      if (sim) step();
      $('imuPose')
        .querySelector('[data-pose="' + key + '"]')
        .focus({ preventScroll: true });
    };
  }
  if ($('pinExplorer')) bindPinGuide();
  if ($('depthGrid'))
    $('depthGrid').onclick = (ev) => {
      const button = ev.target.closest('[data-zone]');
      if (button) selectZone(q, Number(button.dataset.zone));
    };
  if ($('traceSelect')) drawSensorTrace(q);
  readout();
  let original = null;
  e.oninput = (ev) => {
    if (ev.target.dataset.angle) {
      original ??= snapshot();
      poseEdit(q, ev.target.dataset.angle, ev.target.valueAsNumber);
      version++;
      paint();
      if (sim) step();
      return;
    }
    if (ev.target.dataset.drive) {
      const input = project.parts.find((p) => p.id === ev.target.dataset.drive);
      if (!input) return;
      original ??= snapshot();
      input.props.value = ev.target.valueAsNumber;
      ev.target.nextElementSibling.textContent = input.props.value + '%';
      version++;
      paint();
      if (sim) step();
      return;
    }
    const k = ev.target.dataset.prop;
    if (!q || !k) return;
    original ??= snapshot();
    q.props[k] =
      k === 'lux'
        ? sliderToLux(ev.target.valueAsNumber, Number(ev.target.dataset.ceiling))
        : ev.target.valueAsNumber;
    if (CFSmart.specs[q.type]?.imu) refreshPose(q.props);
    if (k === 'lux') ev.target.setAttribute('aria-valuetext', q.props[k] + ' lx');
    if (CFSmart.specs[q.type]?.grid && k === sensorControl(q).key) {
      const cell = $('depthGrid').querySelector('[aria-pressed=true]');
      cell.style.cssText = zoneStyle(q.props[k]);
      cell.title = local(CFSmart.fields[k][0]) + ' · ' + q.props[k];
      cell.setAttribute('aria-label', cell.title);
    }
    if (sensorControl(q)?.key === k)
      for (const b of e.querySelectorAll('[data-preset]'))
        b.setAttribute(
          'aria-pressed',
          String(sensors[q.type].values[Number(b.dataset.preset)] === q.props[k]),
        );
    e.querySelector('[data-field="' + k + '"] input').value = q.props[k];
    version++;
    paint();
    if (sim) step();
  };
  e.onchange = (ev) => {
    if (ev.target.dataset.angle) {
      const key = ev.target.dataset.angle;
      if (original && original !== snapshot()) {
        update(original);
        $('imuPose')
          .querySelector('[data-angle="' + key + '"]')
          .focus({ preventScroll: true });
      }
      return;
    }
    if (ev.target.id === 'traceSelect') {
      if (CFSmart.specs[q.type]?.grid) return selectZone(q, Number(ev.target.value));
      sim.traceChoices.set(q.id, Number(ev.target.value));
      return drawSensorTrace(q);
    }
    if (ev.target.dataset.drive) {
      if (original && original !== snapshot()) update(original);
      return;
    }
    if (ev.target.id === 'sensorPick')
      return chooseSensor(project.parts.find((p) => p.id === ev.target.value));
    if (ev.target.dataset.prop) {
      if (original && original !== snapshot()) update(original);
      return;
    }
    commitProperty(ev, q.type);
  };
}
function readout() {
  const r = $('reading'),
    q = active();
  if (!r || !q) return;
  const amps = frame?.currents[q.id],
    ps = Object.keys(M[q.type][2]);
  r.textContent = amps == null ? '' : (amps * 1000).toFixed(2) + ' mA';
  const state = frame?.states?.[q.id];
  if ($('pwmChannels')) {
    const box = $('pwmChannels');
    for (const [i, el] of Array.from(box.children).entries()) {
      const us = state?.widths?.[i] ?? 0;
      el.classList.toggle('live', us > 0);
      el.lastElementChild.textContent = us ? Math.round(us) + ' µs' : '—';
    }
    $('pwmStatus').textContent = state?.enabled ? state.frequency.toFixed(2) + ' Hz · 12 bit' : '—';
  }
  if ($('shaftCount'))
    $('shaftCount').textContent =
      state?.raw == null
        ? '—'
        : state.value.toFixed(2) + '° · ' + state.raw + ' / ' + (2 ** CFSmart.specs[q.type].encoder.bits - 1);
  if ($('muxLanes'))
    for (const lane of $('muxLanes').children) {
      lane.classList.toggle('laneActive', !!(state?.mask & (1 << Number(lane.dataset.lane))));
    }
  if (CFSmart.specs[q.type]?.meter && amps != null) {
    r.textContent = local('تيار تغذية الحساس|Sensor supply|Sensör beslemesi') + ' · ' + r.textContent;
  }
  if (state && Number.isFinite(state.steps))
    r.textContent =
      (state.angle == null ? '1/' + state.divisor : Number(state.angle.toFixed(3)) + '°') +
      ' · ' +
      Number(state.steps.toFixed(4)) +
      ' ' +
      local('خطوة|steps|adım');
  const unit = {
    ntc: ' Ω',
    ptc: ' Ω',
    rheostat: ' Ω',
    fsr: ' Ω',
    flex: ' Ω',
    fan: ' RPM',
    pump: ' RPM',
    motor: ' RPM',
    servo: '°',
    sg90: '°',
    mg996r: '°',
    wattmeter: ' W',
    heater: ' W',
    haptic: ' RPM',
    h_bridge: ' V',
    sine: ' V',
    triangle: ' V',
    sawtooth: ' V',
    speaker: ' W',
  }[q.type];
  if (unit && state) r.textContent += ' · ' + Number(state.value.toFixed(3)) + unit;
  const hz = sim?.notes?.find((v) => v.id === q.id && v.source !== 'edge')?.hz;
  if (hz) r.textContent += ' · ' + hz + ' Hz';
  if (state?.pulseUs) r.textContent += ' · ' + state.pulseUs + ' µs';
  if (state && CFDual.modules[q.type])
    r.textContent = state.powered
      ? 'AO ' + state.analog.toFixed(2) + ' V · DO ' + (state.tripped ? 'LOW' : 'HIGH')
      : local('بلا تغذية|No power|Güç yok');
  if ($('airPacket')) {
    const node = $('airPacket'),
      bytes = state?.received;
    $('airFrame').hidden = !bytes?.length;
    const text =
      bytes
        ?.map((v, i) => (i % 3 === 0 && i ? '  ' : '') + v.toString(16).padStart(2, '0').toUpperCase())
        .join(' ') ?? '';
    if (text !== node.dataset.packet) {
      node.dataset.packet = text;
      node.replaceChildren();
      for (const item of text.split('   ')) {
        const part = document.createElement('span');
        part.textContent = item;
        node.appendChild(part);
      }
    }
  }
  if ($('adcLevels')) {
    const box = $('adcLevels');
    box.firstElementChild.textContent = state?.referenceMv
      ? 'VREF · ' + (state.referenceMv / 1000).toFixed(3) + ' V'
      : '—';
    for (const [i, row] of Array.from(box.querySelectorAll('div')).entries()) {
      const code = state?.channels?.[i];
      const mv = state?.rawMv
        ? CFSmart.specs[q.type].adc.count === 1
          ? state.rawMv[0] - state.rawMv[1]
          : state.rawMv[i]
        : null;
      row.querySelector('span').textContent = mv == null ? '—' : (mv / 1000).toFixed(3) + ' V';
      row.querySelector('meter').value = Math.abs(code ?? 0);
      row.querySelector('output').textContent = code ?? '—';
    }
    $('adcTx').textContent =
      state?.transmitted && CFSmart.specs[q.type].adc.mosi
        ? 'MOSI  ' + state.transmitted.map((x) => x.toString(16).padStart(2, '0').toUpperCase()).join(' ')
        : '';
  }
  const packet = $('lastPacket');
  if (packet) {
    packet.hidden = !state?.received?.length;
    if (!packet.hidden)
      packet.querySelector('code').textContent = state.received
        .map((x) => x.toString(16).padStart(2, '0').toUpperCase())
        .join(' ');
  }
  const meter = $('echoMeter');
  if (meter) {
    meter.hidden = !state?.echoUs;
    if (!meter.hidden) {
      meter.querySelector('b').textContent = state.echoUs + ' µs';
      const edge = 10 + Math.max(2, (180 * state.echoUs) / (CFSmart.range(q.type, 'rangeMm')[1] * 5.8));
      meter.querySelector('.echoWave').setAttribute('d', 'M0 26H10V5H' + edge + 'V26H200');
    }
  }
  if (state?.blown) r.textContent = t('blown');
  if ($('pinExplorer'))
    for (const row of $('pinExplorer').querySelectorAll('[data-locate]')) {
      const v = frame?.volts?.[q.id + '.' + row.dataset.locate];
      const value = v == null ? '' : Number(v.toFixed(3)) + ' V';
      const out = row.querySelector('b');
      if (out.textContent !== value) out.textContent = value;
    }
  const pinlist = $('pinlist');
  if (pinlist)
    pinlist.innerHTML = ps
      .map((pin) => {
        const v = frame?.volts?.[q.id + '.' + pin];
        return '<span>' + pin + (v == null ? '' : ' <b>' + Number(v.toFixed(3)) + ' V</b>') + '</span>';
      })
      .join('');
  if (frame && ps.length === 2)
    r.textContent +=
      '   ' +
      ((frame.volts[q.id + '.' + ps[0]] || 0) - (frame.volts[q.id + '.' + ps[1]] || 0)).toFixed(2) +
      ' V';
}
// The preview lives in world coordinates. Do not mutate the selection until release.
function boxHits(x, y) {
  const {
    start: [sx, sy],
  } = mode;
  const left = Math.min(sx, x),
    top = Math.min(sy, y);
  const right = Math.max(sx, x),
    bottom = Math.max(sy, y);
  const inside = ([px, py]) => px >= left && px <= right && py >= top && py <= bottom;
  const hits = project.parts.filter((p) => {
    const [w, h] = M[p.type];
    // A selection of mounted parts must not pick up the underlying board.
    if (p.type === 'breadboard' || isBoard(p))
      return inside(G.world(p, [0, 0])) && inside(G.world(p, [w, h]));
    return inside(G.world(p, [w / 2, p.type === 'led' ? 46 : h / 2]));
  });
  $('draft').innerHTML =
    `<rect id="selectionBox" x="${left}" y="${top}" width="${right - left}" height="${bottom - top}" fill="#7354eb" fill-opacity=".09" stroke="#7152e2" stroke-width="${1.4 / z}" rx="${3 / z}"/>` +
    hits
      .filter((p) => !selected.has(p.id))
      .map((p) => `<g transform="${partTransform(p)}">${partOutline(p)}</g>`)
      .join('');
  return hits;
}
function previewSelection(e, x, y) {
  if (Math.hypot(e.clientX - mode.screenX, e.clientY - mode.screenY) < 4 && !mode.box) return;
  mode.box = boxHits(x, y);
}
function finishSelection(e) {
  const { pointerId, id } = mode;
  if (e?.type === 'pointerup') {
    previewSelection(e, ...pos(e));
    if (mode.box) {
      for (const part of mode.box) selected.add(part.id);
    } else if (id) {
      if (selected.has(id)) selected.delete(id);
      else selected.add(id);
    }
    wireIdx = -1;
  }
  mode = null;
  if ($('sheet').hasPointerCapture(pointerId)) $('sheet').releasePointerCapture(pointerId);
  $('draft').replaceChildren();
  $('work').classList.remove('selecting');
  paint();
  inspect();
  tools();
}
$('sheet').onwheel = (e) => {
  e.preventDefault();
  if (mode?.wire || mode?.selecting || mode?.q) return;
  const r = $('sheet').getBoundingClientRect();
  zoom(e.deltaY < 0 ? 1.12 : 1 / 1.12, e.clientX - r.x, e.clientY - r.y);
};
$('sheet').onpointerdown = (e) => {
  if (e.button === 2 || mode?.wire || mode?.selecting || !e.isPrimary || paletteDrag) return;
  closePop();
  $('sheet').focus();
  $('tip').hidden = true;
  const pin = e.target.dataset.pin,
    part = e.target.closest('[data-id]'),
    line = e.target.closest('[data-wire]'),
    [x, y] = pos(e);
  const joint = e.target.closest('[data-joint]');
  const id = part?.dataset.id || pin?.split('.')[0];
  if (
    e.button === 0 &&
    !sim &&
    !drawing &&
    (tool === 'multi' || (tool === 'select' && (e.shiftKey || e.ctrlKey || e.metaKey)))
  ) {
    e.preventDefault();
    $('draft').replaceChildren();
    resetHighlights();
    $('work').classList.add('selecting');
    mode = {
      selecting: true,
      id,
      pointerId: e.pointerId,
      start: [x, y],
      screenX: e.clientX,
      screenY: e.clientY,
    };
    $('sheet').setPointerCapture(e.pointerId);
    return;
  }
  if (e.button === 1 || (!drawing && (tool === 'hand' || e.shiftKey))) {
    mode = { pan: true, x: e.clientX - ox, y: e.clientY - oy };
    return;
  }
  if (!sim && drawing) {
    const dest = nearbyPin(e, x, y);
    if (dest) finishWire(dest, e.altKey);
    else if (drawing.points.length < 150) {
      const pt = previewWire(e, x, y, '');
      const last = drawing.points.at(-1) ?? endpoints.get(drawing.from);
      if (Math.hypot(pt[0] - last[0], pt[1] - last[1]) * z > 2) {
        const leg = e.altKey ? [pt] : Wire.extend([endpoints.get(drawing.from), ...drawing.points], pt);
        if (drawing.points.length + leg.length > 150) return toast(t('bendLimit'));
        drawing.steps.push(drawing.points.length);
        drawing.points.push(...leg);
      }
    }
    return;
  }
  if (!sim && (joint || line)) {
    const idx = joint ? wireIdx : Number(line.dataset.wire);
    const w = project.wires[idx];
    const pts = wirePoints(w);
    const index = joint ? Number(joint.dataset.joint) : nearestSegment(pts, x, y);
    const end = joint ? (index === 0 ? 'from' : index === pts.length - 1 ? 'to' : null) : null;
    if (end && (tool === 'wire' || e.altKey)) {
      startWire(w[end]);
      return;
    }
    clear();
    wireIdx = idx;
    if (joint && !end && e.altKey) return deleteCorner(w, index);
    const span = joint || e.altKey ? null : Wire.segment(pts, index);
    mode = {
      wire: { index, end, insert: !joint && !span, base: pts, span, origin: [x, y] },
      screenX: e.clientX,
      screenY: e.clientY,
      before: snapshot(),
    };
    $('sheet').classList.add(span ? (span.axis ? 'drag-row' : 'drag-column') : 'drag-bend');
    if (!joint || e.pointerType === 'touch') $('sheet').setPointerCapture(e.pointerId);
    if (!joint) {
      paint();
      tools();
      inspect();
    }
    return;
  }
  if (pin && !sim) {
    startWire(pin);
    return;
  }
  const keepGroup = !sim && selected.size > 1 && selected.has(id);
  if (!keepGroup) {
    clear();
    if (id) selected.add(id);
  }
  wireIdx = line ? +line.dataset.wire : -1;
  const q = project.parts.find((p) => p.id === id);
  if (q) {
    if (sim && q.type === 'keypad') {
      const hit = e.target.closest('[data-key]');
      if (hit) {
        const previous = q.props.key;
        q.props.key = Number(hit.dataset.key);
        update(null);
        step();
        mode = { pressed: q, control: 'key', previous };
        return;
      }
    }
    const control = ['closed', 'motion', 'detected', 'pressed', 'blocked'].find((key) => key in q.props);
    if (sim && control) {
      const before = snapshot();
      const momentary = ['button', 'ncbutton', 'touch', 'limit'].includes(q.type);
      const previous = q.props[control];
      q.props[control] = momentary ? true : !previous;
      update(before);
      step();
      if (momentary) mode = { pressed: q, control, previous };
      return;
    }
    if (!sim)
      mode = {
        q,
        before: snapshot(),
        x: x - q.x,
        y: y - q.y,
        start: [x, y],
        ...movement(q),
      };
    if (mode?.q && e.pointerType === 'touch') $('sheet').setPointerCapture(e.pointerId);
  } else if (!line) mode = { pan: true, x: e.clientX - ox, y: e.clientY - oy };
  paint();
  inspect();
  tools();
};
function mounted(b) {
  return project.parts.filter(
    (q) => G.mountable(q) && G.pins(q).some(([pin]) => board?.placed.get(pin)?.startsWith(b.id + '.')),
  );
}
$('sheet').addEventListener('pointerleave', () => {
  if (!mode && !paletteDrag) {
    if (!drawing) $('draft').replaceChildren();
    hoverBoard(null);
    $('tip').hidden = true;
  }
});
window.addEventListener('pointermove', (e) => {
  if (!e.isPrimary) return;
  const [x, y] = pos(e);
  if (mode?.selecting) {
    if (e.pointerId === mode.pointerId) previewSelection(e, x, y);
    return;
  }
  if (!mode && !drawing && !paletteDrag) hoverRun(e, x, y);
  let pin = e.target.dataset?.pin;
  if (!pin && !mode && !drawing && e.target.closest?.('[data-joint]')) {
    const joint = +e.target.closest('[data-joint]').dataset.joint;
    const w = project.wires[wireIdx];
    if (w) pin = joint === 0 ? w.from : joint === w.points.length + 1 ? w.to : null;
  }
  if (mode?.wire) pin = dragWire(e, x, y);
  else if (drawing && !mode) {
    pin = nearbyPin(e, x, y);
    previewWire(e, x, y, pin);
  }
  if (!paletteDrag && (!mode || mode.wire?.end))
    hoverBoard(pin || drawing?.from, e.target.closest?.('#objects [data-id]')?.dataset.id);
  const hint = $('tip');
  hint.hidden = !pin || (!!mode && !mode.wire?.end);
  if (!hint.hidden) {
    const val = frame?.volts[pin],
      box = $('sheet').getBoundingClientRect();
    hint.textContent = pinLabel(pin) + (val != null ? '  ' + val.toFixed(2) + ' V' : '');
    hint.style.left =
      Math.max(5, Math.min(e.clientX - box.left - hint.clientWidth / 2, box.width - hint.clientWidth - 5)) +
      'px';
    hint.style.top = Math.max(4, e.clientY - box.top - hint.clientHeight - 15) + 'px';
  }
  if (mode?.wire) return;
  if (!mode) return;
  if (mode.pan) {
    ox = e.clientX - mode.x;
    oy = e.clientY - mode.y;
    adjust();
  }
  if (mode.q && !sim) {
    const { q, group, start } = mode;
    if (!mode.changed && Math.hypot(x - start[0], y - start[1]) < 3) return;
    const target = { ...q, x: x - mode.x, y: y - mode.y };
    mode.fit = mountPreview(target, mode.layout);
    const dx = target.x - q.x,
      dy = target.y - q.y;
    moveGroup(q, group, dx, dy);
    followParts(mode.following);
    if (mode.internal)
      for (const wire of mode.internal) wire.points = wire.points.map(([x, y]) => [x + dx, y + dy]);
    $('work').classList.add('placing');
    $('ports').style.display = 'none';
    $('boardPorts').style.display = 'none';
    mode.changed = true;
    links();
  }
});
function finishPlacement(cancel) {
  const { before, fit, q, group, layout } = mode;
  const blocked = fit?.blocked || (group.length && groupBlocked([q, ...group], layout));
  mode = null;
  $('work').classList.remove('placing');
  $('ports').style.display = '';
  $('boardPorts').style.display = '';
  if (cancel || blocked) {
    hydrate(before);
    paint();
    inspect();
    tools();
    if (!cancel) toast(t('occupiedHole'));
  } else if (snapshot() !== before) update(before, true, true);
  else paint();
}
function release(event) {
  if (event.isPrimary === false) return;
  if (mode?.selecting) {
    if (event.type === 'blur' || event.pointerId === mode.pointerId) finishSelection(event);
    return;
  }
  if (mode?.wire) {
    if (event.type === 'pointerup' && mode.changed) dragWire(event, ...pos(event));
    finishEdit(event.type !== 'pointerup');
    return;
  }
  if (mode?.pressed) {
    mode.pressed.props[mode.control] = mode.previous;
    update(null);
    if (sim) step();
  }
  if (mode?.changed) finishPlacement(event.type !== 'pointerup');
  mode = null;
}
window.addEventListener('pointerup', release);
window.addEventListener('blur', release);
window.addEventListener('pointercancel', release);
$('sheet').addEventListener('dblclick', (e) => {
  const joint = e.target.closest('[data-joint]');
  if (!joint || sim || wireIdx < 0) return;
  const i = Number(joint.dataset.joint) - 1;
  const w = project.wires[wireIdx];
  if (i >= 0 && i < w.points.length) deleteCorner(w, i + 1);
});
$('sheet').oncontextmenu = (e) => {
  e.preventDefault();
  if (mode?.selecting) return finishSelection(null);
  if (mode?.wire) return finishEdit(true);
  if (mode?.changed && mode.q) {
    finishPlacement(true);
    return;
  }
  clear();
  paint();
  tools();
  inspect();
};
// A horizontal pull starts a touch drag. Vertical swipes still scroll the catalog.
let touchCard = null;
$('side').addEventListener('pointerdown', (e) => {
  const card = e.target.closest('[data-kind]');
  if (e.isPrimary && e.pointerType === 'touch' && card && !sim)
    touchCard = {
      id: e.pointerId,
      kind: card.dataset.kind,
      free: !!e.target.closest('.grabPart'),
      x: e.clientX,
      y: e.clientY,
    };
});
$('side').addEventListener('pointermove', (e) => {
  if (!touchCard || e.pointerId !== touchCard.id) return;
  const dx = e.clientX - touchCard.x,
    dy = e.clientY - touchCard.y;
  if (!paletteDrag) {
    if (touchCard.free ? Math.hypot(dx, dy) < 9 : Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(dy)) return;
    paletteDrag = touchCard.kind;
    $('side').setPointerCapture(e.pointerId);
    $('side').classList.add('pulling');
    $('work').classList.add('placing');
  }
  showPalette(e);
});
function touchDrop(e) {
  if (!touchCard || e.pointerId !== touchCard.id) return;
  touchCard = null;
  if (!paletteDrag) return;
  const type = paletteDrag,
    box = $('sheet').getBoundingClientRect();
  const inside =
    e.clientX >= box.left && e.clientX <= box.right && e.clientY >= box.top && e.clientY <= box.bottom;
  endPalette();
  if (inside && e.type === 'pointerup') add(type, pos(e));
}
$('side').addEventListener('pointerup', touchDrop);
$('side').addEventListener('pointercancel', touchDrop);
function showPalette(e) {
  const q = palettePart(paletteDrag, pos(e));
  mountPreview(q, board);
  $('ghost').innerHTML = shape(q);
}
$('side').ondragstart = (e) => {
  if (touchCard) {
    e.preventDefault();
    return;
  }
  const k = e.target.closest('[data-kind]')?.dataset.kind;
  if (!k || sim) {
    e.preventDefault();
    return;
  }
  paletteDrag = k;
  e.dataTransfer.setData('text/cf', k);
  e.dataTransfer.effectAllowed = 'copy';
  if (board) {
    e.dataTransfer.setDragImage(document.createElement('canvas'), 0, 0);
    $('work').classList.add('placing');
  }
};
$('sheet').ondragover = (e) => {
  e.preventDefault();
  e.dataTransfer.dropEffect = 'copy';
  if (!paletteDrag || !board) return;
  showPalette(e);
};
$('work').ondragleave = (e) => {
  if (paletteDrag && !$('work').contains(e.relatedTarget)) {
    $('ghost').replaceChildren();
    resetHighlights();
  }
};
$('side').ondragend = endPalette;
$('sheet').ondrop = (e) => {
  e.preventDefault();
  const k = e.dataTransfer.getData('text/cf');
  endPalette();
  if (sorts.includes(k)) add(k, pos(e));
};
function localWarning(s) {
  if (lang !== 'en')
    s = s.replace(/Monitor range exceeded on channel (\d+)\./, (_, n) =>
      lang === 'ar' ? 'تجاوز القياس مدى القناة ' + n + '.' : n + '. kanalda ölçüm aralığı aşıldı.',
    );
  const labels = {
    'ADC input outside supply rails.': [
      'جهد دخل المحوّل خارج نطاق التغذية.',
      'ADC girişi besleme aralığının dışında.',
    ],
    'Fuse open. Lower the load and restart the simulation.': [
      'انصهر الفيوز. خفّض الحمل وأعد تشغيل المحاكاة.',
      'Sigorta attı. Yükü azaltıp simülasyonu yeniden başlatın.',
    ],
    'Controlled outputs did not settle. Check for feedback or a weak supply.': [
      'الخرج غير مستقر. افحص التغذية والتغذية الراجعة.',
      'Çıkış kararsız. Beslemeyi ve geri beslemeyi kontrol edin.',
    ],
    'Supply polarity reversed.': ['قطبية التغذية معكوسة.', 'Besleme kutupları ters.'],
    'Electrolytic capacitor is reverse biased.': ['قطبية المكثّف معكوسة.', 'Kondansatör kutupları ters.'],
    'Voltage exceeds motor rating.': ['الجهد يتجاوز جهد المحرّك.', 'Motor gerilimi aşıldı.'],
    'Regulator current above 1 A.': ['تيار المنظّم يتجاوز 1 أمبير.', 'Regülatör akımı 1 A üzerinde.'],
    'Meter current exceeds 10 A. Connect the shunt in series.': [
      'التيار يتجاوز 10 أمبير. صِل مقياس التيار على التوالي.',
      'Akım 10 A üzerinde. Ampermetreyi seri bağlayın.',
    ],
    'Power above 0.25 W.': ['القدرة تتجاوز 0.25 واط.', 'Güç 0,25 W üzerinde.'],
    'LED current above 20 mA. Increase series resistance.': [
      'تيار LED فوق 20 mA. زِد قيمة المقاومة.',
      'LED akımı 20 mA üzerinde. Direnci artırın.',
    ],
    'LED reverse voltage exceeds 5 V.': ['الجهد العكسي يتجاوز 5 فولت.', 'Ters gerilim 5 V üzerinde.'],
  };
  for (const [key, values] of Object.entries(labels))
    if (s.endsWith(key) && lang !== 'en') return s.replace(key, values[lang === 'ar' ? 0 : 1]);
  return s;
}
function step() {
  try {
    const time = performance.now() - sim.start;
    if (sim.revision !== version) {
      sim.net = G.expanded(project);
      sim.revision = version;
    }
    let outputs = {},
      signals = [];
    if (sim.chip) {
      const r = sim.chip.step(time, E.inputReader(sim.net, sim.uno, time, sim.memory));
      outputs = r.outputs;
      signals = r.signals;
      serialPartial = r.partial;
      if (r.serial.length) serial = (serial + r.serial.join('\n') + '\n').slice(-5000);
    }
    const key = JSON.stringify([
      outputs,
      outputs.__pixels,
      outputs.__screens,
      outputs.__switches,
      outputs.__drivers,
      outputs.__packets,
      outputs.__servos,
      outputs.__echoes,
      signals,
      version,
      Array.from(outputs.__pullups || []),
    ]);
    sim.time = time;
    const changed = key !== sim.key;
    if (changed || sim.transient) {
      sim.key = key;
      frame = E.solve(sim.net, outputs, { timeMs: time, memory: sim.memory });
      if (sim.audio) {
        sim.notes = CFAudio.plan(sim.net, frame, outputs, signals, time, sim.memory, sim.previous);
        for (const note of sim.notes) {
          frame.brightness[note.id] = note.level;
          if (frame.states[note.id]) frame.states[note.id].active = true;
        }
        mixer?.play(sim.notes, time);
      }
      readout();
      const warning = frame.warnings.map(localWarning).join('\n');
      if (warning && warning !== sim.warning) toast(warning);
      sim.warning = warning;
    }
    updateSensorTraces(time);
    for (const q of project.parts) {
      const scope = q.type === 'scope';
      if (scope)
        sim.traces.set(q.id, CFInstruments.record(sim.traces.get(q.id), time, frame.states[q.id]?.channels));
      const spin =
        scope ||
        (['motor', 'fan', 'pump', 'wind', 'haptic'].includes(q.type) && frame.states?.[q.id]?.active);
      if (!changed && !spin && !sim.transient) continue;
      if (!['led', 'lamp', 'meter', 'bar', 'rgb', 'buzzer', 'fuse'].includes(q.type) && !C.libraries[q.type])
        continue;
      const next = JSON.stringify([
        frame.brightness[q.id],
        frame.states?.[q.id],
        frame.volts[q.id + '.pos'],
        frame.volts[q.id + '.neg'],
      ]);
      if (!changed && !spin && q.type !== 'rgb' && sim.last.get(q.id) === next) continue;
      sim.last.set(q.id, next);
      const el = document.querySelector('[data-id="' + q.id + '"] .physical');
      if (el) el.innerHTML = art(q, 'pt_' + q.id + '_');
    }
    if (!$('console').hidden) serialView();
  } catch (err) {
    stop();
    toast(err.message);
  }
}
function stop() {
  if (!sim) return;
  clearInterval(sim.interval);
  mixer?.stop();
  sim = frame = null;
  if (!$('console').hidden) serialView();
  $('notice').hidden = true;
  paint();
  tools();
  header();
  inspect();
}
function run() {
  if (sim) {
    stop();
    return;
  }
  try {
    clear();
    if (tool === 'multi') tool = 'select';
    const controller = project.parts.find(isBoard),
      uno = controller?.id;
    if (project.sketch.trim() && !uno && tab === 'arduino' && side === 'code') toast(t('noBoard'));
    serial = '';
    serialPartial = '';
    const audio = project.parts.some(CFAudio.isLoad);
    if (audio) startAudio();
    sim = {
      audio,
      previous: new Map(),
      notes: [],
      start: performance.now(),
      memory: {},
      last: new Map(),
      traces: new Map(),
      traceChoices: new Map(),
      transient: project.parts.some(E.isTransient),
      chip: uno && project.sketch.trim() ? E.compile(project.sketch, controller.type) : null,
      uno,
      interval: setInterval(step, audio ? 10 : 40),
    };
    if (['serialLamp', 'serialArm', 'serialLCD'].includes(name)) {
      if (name === 'serialLCD') serialEnding = 'lf';
      $('console').hidden = false;
      serialView();
      $('serialEnding').value = serialEnding;
      fit();
    }
    paint();
    header();
    tools();
    inspect();
    step();
  } catch (err) {
    stop();
    toast(err.message);
  }
}
function serialView() {
  const e = $('console');
  e.dir = dir();
  if (!e.firstChild) {
    e.innerHTML =
      '<div class="row">' +
      icon('Terminal') +
      t('monitor') +
      fill +
      '<button type="button" id="clearSerial">' +
      t('clearSerial') +
      '</button>' +
      btn('hideconsole', 'X', 'close', '', 'square') +
      '</div><pre role="log"></pre>' +
      '<form id="serialForm"><input id="serialCommand" dir="auto" maxlength="256" autocomplete="off" spellcheck="false" aria-label="' +
      t('command') +
      '">' +
      '<select id="serialEnding" aria-label="' +
      t('lineEnding') +
      '"><option value="none">' +
      t('noEnding') +
      '</option><option value="lf">LF</option><option value="cr">CR</option><option value="both">CR+LF</option></select>' +
      '<button id="sendSerial" type="submit">' +
      t('sendSerial') +
      '</button></form>';
    $('serialEnding').value = serialEnding;
    $('serialEnding').onchange = (ev) => {
      serialEnding = ev.target.value;
    };
    $('clearSerial').onclick = () => {
      serial = '';
      sim?.chip?.clearPartial();
      serialPartial = '';
      serialView();
    };
    $('serialForm').onsubmit = (ev) => {
      ev.preventDefault();
      const input = $('serialCommand');
      const text = input.value + { none: '', cr: '\r', lf: '\n', both: '\r\n' }[serialEnding];
      if (!sim?.chip || !text) return;
      try {
        sim.chip.send(text, performance.now() - sim.start);
        input.value = '';
        input.focus();
        step();
      } catch (err) {
        toast(err.message);
      }
    };
  }
  const ready = !!sim?.chip;
  $('serialCommand').disabled = $('sendSerial').disabled = $('serialEnding').disabled = !ready;
  $('serialCommand').placeholder = t(ready ? 'command' : 'startSerial');
  const log = e.querySelector('pre');
  const s =
    (serial + serialPartial || t('nothing')) +
    (frame?.warnings.length ? '\n' + frame.warnings.join('\n') : '');
  if (log.textContent !== s) {
    const atEnd = log.scrollHeight - log.scrollTop - log.clientHeight < 20;
    log.textContent = s;
    if (atEnd) log.scrollTop = log.scrollHeight;
  }
}
function download(s, ext) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([s], { type: 'text/plain;charset=utf-8' }));
  a.download = (custom || name) + '.' + ext;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
async function copy(s, ai = false) {
  try {
    await navigator.clipboard.writeText(s);
    toast(t('copied') + (ai ? '\n' + t('aiHint') : ''));
  } catch {
    prompt(t('copy'), s);
  }
}
function instructions() {
  const specs = sorts
    .map((k) => {
      const [w, h, p, d] = M[k];
      const sensor = CFSmart.specs[k],
        board = CFControllers.profiles[k];
      const detail =
        sensor?.kind === 'uart'
          ? ' UART TX to RX, ' + sensor.baud + ' baud'
          : sensor?.kind === 'spi'
            ? sensor.adc
              ? ' SPI ADC, active-low cs, SCK, MISO' +
                (sensor.adc.mosi ? ', MOSI' : '') +
                ', inputs ' +
                sensor.adc.inputs.join(',') +
                ', reference ' +
                sensor.adc.reference
              : ' SPI read-only, active-low cs, MISO and SCK'
            : sensor
              ? ' sensorRead(' +
                sensor.signal +
                'Pin,channel' +
                (sensor.clock ? ',' + sensor.clock + 'Pin' : '') +
                ') channels 0.. ' +
                sensor.channels.join(',')
              : board
                ? ' ' +
                  board.volts +
                  'V ' +
                  (board.adc.length ? board.bits + 'bit ADC ' + board.adc.join(',') : 'digital I/O')
                : '';
      return (
        k +
        detail +
        ' (' +
        w +
        'x' +
        h +
        ') pins ' +
        (k === 'breadboard' ? 'a1..j30, tp1..tp30 tn1..tn30 bp1..bp30 bn1..bn30' : Object.keys(p).join(',')) +
        ' properties ' +
        JSON.stringify(d) +
        ' ' +
        Object.keys(d)
          .filter((p) => C.range(k, p))
          .map((p) => p + '=' + C.range(k, p).slice(0, 2).join('..'))
          .join(' ')
      );
    })
    .join('\n');
  return `I use Python Circuit 0.21.1. Reply with one copyable Python block creating the requested circuit, no other Python imports or APIs. If I ask for Arduino logic, give a separate Arduino C++ block. Use setup/loop, int, if/else, bounded for loops, pinMode, digitalWrite, analogRead, digitalRead, analogWrite, tone(pin, hz), tone(pin, hz, durationMs), noTone(pin), delay and Serial.println. No external libraries. For decoded sensors use the simulator-only sensorRead(pin,channel) or sensorRead(pin,channel,clockPin) below. On I2C use sensorRead(dataPin,channel,clockPin,address) for shared lines. Set a unique decimal address on each device. The editor also recognizes Adafruit_NeoPixel (RGB, GRB, begin, show, clear, fill, Color, setPixelColor, getPixelColor, numPixels, setBrightness, getBrightness), Wire, LiquidCrystal_I2C, Adafruit_SSD1306, DHT, Adafruit_BME280 and Adafruit_BMP280 via built-in subsets. For Serial input use available, read, peek, parseInt and readStringUntil. For UART use Serial1 on Mega or SoftwareSerial(rx, tx), with begin, read, write, peek and available. Read MAX6675 and MAX31855 with SPI.begin(), an active-low CS and SPI.transfer or SPI.transfer16. Use the examples for exact syntax.
Start with:
from python_circuit import Circuit
c = Circuit()
Example part syntax and wiring:
c.battery("V1",x=20,y=100,volts=5)
c.resistor("R1",x=230,y=40,ohms=330)
c.led("L1",x=410,y=100,color="red")
c.connect("V1.pos","R1.a",color="#ed384d")
c.connect("R1.b","L1.a",color="#0aa978")
c.connect("L1.k","V1.neg",color="#333c4e")
c.show()
Omit points for automatic obstacle-aware wiring. Supply points only for a requested manual path. Use unique IDs, both x and y top left or neither for auto layout. Coordinates are pixels. Wires connect pin strings. Use #rrggbb. Supported simple variables, lists, bounded for/range, f-strings. No custom functions. Only one programmable board per project. Use D0 etc. for Arduino wiring and GPIO4 etc. for ESP wiring, numeric GPIO indices for ESP sketches. No networking or external drivers. Provide clear, spaced positions. When the user requests an LED breadboard circuit, declare c.breadboard("B1"), use direct c.connect links to the actual part pins (no board holes), then call c.auto_layout("B1") once before c.show(). Keep physical boards off explicit routes in this mode. Use no more than six LEDs and six resistors. Otherwise connect directly and space the components clearly. Rotation optional multiples of 90 about component center. For breadboard x+37+14*(col-1), y+[82,96,110,124,138,180,194,208,222,236]. Hole groups a-e and f-j connected per column. Each of four rails continuous. Pin coincidence connects automatically on breadboard. LED a is anode and k cathode. Use a series resistor per LED. RGB common cathode. Uno pin notation U1.D13 and U1.GND. LED colors red green blue yellow orange white. Use real True/False for booleans.
For STEP/DIR connect step, dir and active-low en to digital outputs with shared gnd. Use separate vmot. Tie reset and sleep high on A4988 and DRV8825. Supply vdd on A4988 and TMC2209. Connect a1,a2,b1,b2 in order on both driver and motor. For byj48 with uln2003 connect com to vcc and c1 through c4 to out1 through out4. With in1 through in4 on pins 8 through 11 use Stepper axis(2048,8,10,9,11), axis.setSpeed(12), axis.step(512).
For sound, connect speaker.pos via 220 ohms to D9, buzzer.pos via 100 ohms to D8, and each neg to GND. Use tone on one pin at a time. Duration is non-blocking. Use delay between notes. Release the previous pin with noTone before switching. A buzzer also sounds with digitalWrite HIGH in OUTPUT mode. Both support volume 0..100.
Connect vcc and gnd on powered modules and logic ICs. Sensor out goes to an analog or digital input. H bridge has vcc and gnd, enable en, directions a and b, motor terminals out1 and out2. Traffic_led has r y g with internal resistors and gnd. Sine, triangle and sawtooth use peak volts and DC offset. Digital sensors are active high. Logic clock inputs use rising edges, reset is active high, d0/q0 are least significant. SG90 and MG996R require Servo.h, a separate 5 V supply with common ground and servo.attach(pin) followed by servo.write(angle). Generic servo also accepts averaged 0..5 V. Ultrasonic sensors support delayMicroseconds and pulseIn(echo,HIGH,timeoutUs). Sevensegment is common cathode k and needs one resistor per segment. Matrix8 uses anode rows and cathode columns. A scope plots a and b relative to gnd over seconds and ±volts. Keypad uses index row*4+column and -1 for no key. Use only supported parts. The pasted code must end with c.show().
Models (method names, size, pins, allowed properties):
${specs}
My request: `;
}
function showLibrary(prompts = false) {
  const box = document.createElement('dialog');
  box.id = 'labLibrary';
  box.dir = dir();
  box.setAttribute('aria-labelledby', 'labTitle');
  box.innerHTML =
    '<div class="labHead"><div class="row">' +
    icon('BookOpen') +
    '<h2 id="labTitle">' +
    t('library') +
    '</h2>' +
    fill +
    btn('labClose', 'X', 'close', '', 'square') +
    '</div>' +
    '<div class="labSwitch">' +
    btn('templates', '', 'templates', t('templates')) +
    btn('prompts', 'Sparkles', 'prompts', t('prompts')) +
    '<select id="labGroup" aria-label="' +
    t('library') +
    '">' +
    ['all', 'projects', 'boards', 'sensors', ...Object.keys(sensorGroups)]
      .map((k) => '<option value="' + k + '">' + t(k) + '</option>')
      .join('') +
    '</select><div id="labTarget" hidden><input type="search" id="boardLookup" autocomplete="off" aria-label="' +
    local('ابحث عن لوحة|Find a board|Kart ara') +
    '" placeholder="' +
    local('ابحث عن لوحة|Find a board|Kart ara') +
    '"><label for="labBoard">' +
    local('اللوحة|Board|Kart') +
    '</label><select id="labBoard" dir="ltr"></select></div>' +
    '<label class="search row">' +
    icon('Search') +
    '<input id="labQuery" type="search" aria-label="' +
    t('labFind') +
    '" placeholder="' +
    t('labFind') +
    '"></label></div><p id="labIntro"></p></div><div id="labGrid"></div>';
  document.body.append(box);
  const target = $('labBoard'),
    lookup = $('boardLookup');
  const chosenKind = () => sensorGroups[$('labGroup').value];
  const boardOf = (key) =>
    chosenKind() && CFSensorLab.supports(key, target.value) ? target.value : undefined;
  const currentExample = (key) => CFExample(key, { board: boardOf(key) });
  const adapt = (key, str) => {
    const selected = boardOf(key);
    if (!selected) return str;
    const original = t(key).split(' · ')[0];
    const b = CFControllers.profiles[selected];
    let text = str.replace(original, b.name);
    if (CFSensorLab.kindFor(key) === 'uart' && currentExample(key).sketch.includes('SoftwareSerial'))
      text = text.replace('Serial1', 'SoftwareSerial');
    return text;
  };
  let previousTarget = project.parts.find(isBoard)?.type;
  function card(key, i) {
    const doc = G.normal(currentExample(key));
    const kinds = [...new Set(doc.parts.map((q) => q.type))];
    const hint = adapt(key, t(tasks[key]));
    const terms = normalizeSearch(
      [
        adapt(key, dict[key]),
        adapt(key, tasks[key]),
        ...kinds,
        ...kinds.map(boardKeywords),
        ...kinds.map((k) => dict[k]),
      ].join(' '),
    );
    const visual = kinds
      .slice(0, 4)
      .map((kind, j) => {
        const [w, h] = M[kind];
        return (
          '<svg aria-hidden="true" data-preview="' +
          kind +
          '" data-prefix="lab' +
          i +
          '_' +
          j +
          '_" viewBox="-6 -6 ' +
          (w + 12) +
          ' ' +
          (h + 12) +
          '"></svg>'
        );
      })
      .join('');
    const group = key.startsWith('read_') ? 'sensors' : key.startsWith('blink_') ? 'boards' : 'projects';
    return { key, terms, hint, visual, group, sketch: !!doc.sketch };
  }
  const cards = demos.map(card);
  let previews = null;
  let filteredCards = [];
  function updateTarget() {
    const kind = chosenKind();
    if (kind) {
      const keys = sensorDemos.filter((key) => CFSensorLab.kindFor(key) === kind);
      const boards = Object.values(CFControllers.profiles)
        .filter(
          (b) =>
            CFSensorLab.supports(keys[0], b.type) &&
            (!lookup.value.trim() || boardMatch(b.type, lookup.value)),
        )
        .sort((a, b) => a.name.localeCompare(b.name));
      target.innerHTML = boards
        .map((b) => '<option value="' + b.type + '">' + esc(b.name) + '</option>')
        .join('');
      target.disabled = boards.length === 0;
      if (!boards.length) {
        filteredCards = [];
        draw();
        return;
      }
      const fallback = CFExample(keys[0]).parts[0].type;
      target.value =
        [previousTarget, fallback].find((k) => boards.some((b) => b.type === k)) ?? boards[0].type;
      filteredCards = keys.map(card);
    }
    draw();
  }
  const grid = $('labGrid'),
    search = $('labQuery');
  function draw() {
    $('templates').setAttribute('aria-pressed', String(!prompts));
    $('prompts').setAttribute('aria-pressed', String(prompts));
    $('labIntro').textContent = t(prompts ? 'taskIntro' : 'labIntro');
    const useTarget = !!chosenKind();
    $('labTarget').hidden = !useTarget;
    if (useTarget && target.disabled) {
      $('labIntro').textContent = local(
        'لا توجد لوحة مطابقة لهذا النوع من الإشارات.|No matching board supports this signal.|Bu sinyali destekleyen bir kart bulunamadı.',
      );
    } else if (useTarget) {
      const kind = chosenKind();
      const map = CFSensorLab.targets[target.value][kind].wires;
      const pins = {
        i2c: [
          ['SDA', map.GPIO21],
          ['SCL', map.GPIO22],
        ],
        analog: [['ADC', map.A0]],
        dual: [
          ['AO', map.A0],
          ['DO', map.D4],
        ],
        uart: [
          ['RX', map.D19],
          ['TX', map.D18],
        ],
        spi: [
          ['SCK', map.GPIO18],
          ['MISO', map.GPIO19],
          ['MOSI', map.GPIO23],
          ['CS', map.GPIO5],
        ],
        echo: [
          ['TRIG', map.D5],
          ['ECHO', map.D4],
        ],
        ping: [['SIG', map.D4]],
        input: [['IN', map.D4]],
        digital: [['DATA', map.D4]],
      }[kind];
      $('labIntro').textContent =
        local(
          'تتغير التوصيلات والكود مع اللوحة.|Wiring and code follow the selected board.|Bağlantılar ve kod karta göre değişir.',
        ) +
        '  ' +
        pins.map(([a, b]) => a + ' → ' + b).join(' · ');
    }
    const filter = normalizeSearch(search.value.trim());
    grid.innerHTML =
      (useTarget ? filteredCards : cards)
        .filter(
          (c) =>
            (useTarget || $('labGroup').value === 'all' || $('labGroup').value === c.group) &&
            (c.terms.includes(filter) ||
              (c.group === 'boards' && boardMatch(c.key.slice(6), search.value.trim()))),
        )
        .map(
          ({ key, hint, visual, sketch }) =>
            '<article><div class="labArt">' +
            visual +
            '</div><div class="labBody"><small dir="ltr">Python' +
            (sketch ? ' + Arduino C++' : '') +
            '</small><h3>' +
            esc(adapt(key, t(key))) +
            '</h3><p>' +
            esc(hint) +
            '</p><div class="labFoot">' +
            (prompts ? btn('prompt-' + key, 'Copy', 'copyTask', t('copyTask'), 'lav') : '') +
            btn('open-' + key, '', 'openLab', t('openLab'), prompts ? '' : 'lav') +
            '</div></div></article>',
        )
        .join('') || '<p class="empty">' + t('none') + '</p>';
    grid.scrollTop = 0;
    previews?.disconnect();
    previews = previewObserver(grid, 'labPreview');
  }
  search.oninput = draw;
  lookup.oninput = updateTarget;
  $('labGroup').onchange = () => {
    lookup.value = '';
    updateTarget();
  };
  target.onchange = () => {
    previousTarget = target.value;
    updateTarget();
  };
  box.onclose = () => {
    previews?.disconnect();
    box.remove();
  };
  box.onclick = async (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    e.stopPropagation();
    if (b.id === 'labClose') return box.close();
    if (['templates', 'prompts'].includes(b.id)) {
      prompts = b.id === 'prompts';
      draw();
      return;
    }
    const [op, key] = b.id.split('-');
    if (!demos.includes(key)) return;
    if (op === 'open' && replace(currentExample(key), key)) box.close();
    if (op === 'prompt') {
      const reference =
        CFSensorLab.kindFor(key) ||
        Object.hasOwn(CFPorts.devices, key.slice(5)) ||
        [
          'stepperDrive',
          'microstepDrive',
          'quietDrive',
          'gearedStepper',
          'serialLamp',
          'serialArm',
          'serialLCD',
          'softRange',
          'parkingGate',
          'knobServo',
          'sonarLCD',
          'onePinSonar',
          'pwmMeter',
          'pixelPulse',
          'pixelMeter',
          'pixelWave',
          'pixelChase',
          'pixelClock',
          'pixelOrbit',
          'pixelWheel',
          'pixelGrid',
          'pixelChain',
          'weatherOLED',
          'climateLCD',
          'megaLCD',
          'progressOLED',
          'scanI2C',
          'airStation',
          'humidityAlert',
          'roomCompare',
          'carbonMeter',
          'spiMixer',
          'bridgeMeter',
          'imuLevel',
          'tiltGuard',
          'imuCompass',
          'balanceArm',
          'servoBank',
          'shaftFollow',
          'pwmFader',
          'twinWeather',
          'rangeMux',
          'dualLCD',
          'depthOLED',
        ].includes(key)
          ? '\n\nSupported sketch syntax for this example\n' + currentExample(key).sketch
          : '';
      const param = boardOf(key) ? ', board="' + target.value + '"' : '';
      const starter =
        '\n\n' +
        local('مثال جاهز لمحرر Python|Starter for the Python editor|Python editörü için örnek') +
        '\nfrom python_circuit import Circuit\nc = Circuit.example("' +
        key +
        '"' +
        param +
        ')\nc.show()';
      const request =
        instructions() +
        (CFSensorLab.kindFor(key) ? starter + '\n\n' : '') +
        adapt(key, t(tasks[key])) +
        reference;
      try {
        await navigator.clipboard.writeText(request);
        b.textContent = t('copied');
        setTimeout(() => (b.innerHTML = icon('Copy') + t('copyTask')), 1800);
      } catch {
        prompt(t('copy'), request);
      }
    }
  };
  draw();
  box.showModal();
}
function parse(source) {
  return new Promise((resolve, reject) => {
    worker ??= new Worker('worker.js');
    const reset = () => {
      worker?.terminate();
      worker = null;
      reject(Error(t('timeout')));
    };
    const timeout = setTimeout(reset, 20000);
    worker.onerror = () => {
      clearTimeout(timeout);
      reset();
    };
    worker.onmessage = ({ data }) => {
      clearTimeout(timeout);
      if (data.error) reject(Error(data.error));
      else resolve(data.project);
    };
    worker.postMessage({ source });
  });
}
let pending = false;
function log(msg) {
  if ($('log')) $('log').textContent = msg;
  else toast(msg);
}
async function apply() {
  if (pending) return;
  stop();
  try {
    if (tab === 'arduino') {
      E.compile(project.sketch, project.parts.find(isBoard)?.type);
      log('');
      toast(t('valid'));
      return;
    }
    pending = true;
    log(t('building'));
    const v = version,
      s = source(),
      next = routed(await parse(s), true);
    if (v !== version) throw Error(t('changed'));
    if (next.parts.filter(isBoard).length > 1) throw Error(t('unoLimit'));
    remember();
    if (!next.sketch && next.parts.some(isBoard))
      next.sketch = project.parts.some(isBoard) ? project.sketch : '';
    if (project.sketch && !next.parts.some(isBoard)) next.sketch = project.sketch;
    if (
      !custom &&
      (project.parts.length !== next.parts.length ||
        next.parts.some((p, i) => p.id !== project.parts[i].id || p.type !== project.parts[i].type))
    ) {
      name = 'blank';
      custom = 'Python';
    }
    project = next;
    header();
    version++;
    draft = s;
    dirty = false;
    clear();
    save();
    paint();
    tools();
    inspect();
    fit();
    if (side === 'code' && tab === 'arduino') panel();
    log('');
    if ($('notice').hidden || $('notice').textContent !== t('routeLimit')) toast(t('valid'));
    return true;
  } catch (err) {
    log(err.message);
  } finally {
    pending = false;
  }
}
function replace(p, title, filename = '') {
  const test = routed(p, !!filename);
  if (test.parts.filter(isBoard).length > 1) throw Error(t('unoLimit'));
  if ((project.parts.length || project.sketch.trim() || dirty) && !confirm(t('replace'))) return false;
  stop();
  remember();
  project = test;
  version++;
  clear();
  custom = filename;
  name = title;
  draft = prior = null;
  dirty = false;
  serial = '';
  serialPartial = '';
  $('notice').hidden = true;
  serialView();
  refresh();
  fit();
  return true;
}
$('importer').onchange = async (e) => {
  const f = e.target.files[0];
  if (!f) return;
  try {
    if (f.size > 2000000) throw Error('Max 2MB');
    const s = await f.text();
    if (f.name.endsWith('.json')) replace(JSON.parse(s), 'blank', f.name.slice(0, -5));
    else {
      stop();
      remember();
      side = 'code';
      version++;
      if (f.name.endsWith('.ino')) {
        tab = 'arduino';
        project.sketch = s;
      } else {
        tab = 'python';
        prior = draft;
        draft = s;
        dirty = true;
      }
      refresh();
    }
  } catch (err) {
    toast(err.message);
  }
  e.target.value = '';
};
const swatches = () =>
  '<div class="colors">' +
  colors.map((c) => `<button title="${c}" style="background:${c}" data-color="${c}"></button>`).join('') +
  '</div>';
function closePop() {
  $('popover').hidden = true;
}
function pop(anchor, content) {
  const e = $('popover'),
    r = anchor.getBoundingClientRect();
  e.innerHTML = content;
  e.dir = dir();
  e.hidden = false;
  e.style.left = Math.max(6, Math.min(innerWidth - e.offsetWidth - 6, r.x)) + 'px';
  e.style.top = r.bottom + 7 + 'px';
}
function refresh() {
  header();
  tools();
  panel();
  paint();
  inspect();
  save();
}
document.addEventListener('click', (e) => {
  const button = e.target.closest('button');
  closePop();
  if (!button) return;
  const a = button.dataset.action;
  if (button.dataset.kind) return add(button.dataset.kind, null);
  if (button.dataset.ledColor || a === 'allLEDs') {
    const q = active();
    if (q?.type !== 'led') return;
    const nextColor = button.dataset.ledColor || q.props.color;
    if (!Object.hasOwn(CFParts.hues, nextColor)) return;
    const before = snapshot();
    for (const p of project.parts)
      if (p.type === 'led' && (p === q || a === 'allLEDs')) p.props.color = nextColor;
    update(before);
    if (sim) step();
    return;
  }
  if (button.dataset.color) {
    if (sim) return toast(t('busy'));
    color = button.dataset.color;
    if (wireIdx >= 0) {
      remember();
      project.wires[wireIdx].color = color;
      update(null);
    }
    tools();
    return;
  }
  if (!a) return;
  if (a === 'guide') return showGuide();
  if (a === 'library') return showLibrary();
  if (a.startsWith('cat-')) {
    category = a.slice(4);
    document.querySelectorAll('.filters button').forEach((el) => el.classList.toggle('on', el === button));
    shelf();
    return;
  }
  if (a.startsWith('l-')) {
    localStorage.cfLang = lang = a.slice(2);
    $('console').innerHTML = '';
    serialView();
    refresh();
    return;
  }
  if (a.startsWith('ex-')) {
    let title = a.slice(3);
    replace(CFExample(title), title);
    return;
  }
  if (a === 'multi' || a === 'groupMove' || (a === 'select' && tool === 'multi')) {
    wireIdx = -1;
    tool = tool === 'multi' ? 'select' : 'multi';
    paint();
    inspect();
    tools();
    return;
  }
  if (['hand', 'wire', 'select', 'deselect'].includes(a)) {
    clear();
    tool = a === 'deselect' ? 'select' : a;
    paint();
    inspect();
    tools();
    if (a === 'wire') toast(t('choose'));
    return;
  }
  if (a === 'routeOne' || a === 'fixWire') return editRoute(a);
  if (a === 'arrange') return rearrange();
  if (a === 'sensors')
    return chooseSensor(active() && isSensor(active()) ? active() : project.parts.find(isSensor));
  if (a === 'day' || a === 'night') return applyEnvironment(a);
  if (button.dataset.preset !== undefined) {
    const q = active();
    if (!q || !isSensor(q)) return;
    const spec = sensorControl(q),
      val = spec.values[Number(button.dataset.preset)];
    if (val === undefined || q.props[spec.key] === val) return;
    const before = snapshot();
    q.props[spec.key] = val;
    update(before);
    if (sim) step();
    return;
  }
  switch (a) {
    case 'soundToggle':
      muted = !muted;
      if (!muted) {
        startAudio();
        if (sim && mixer && !mixer.active.size) mixer.play(sim.notes, sim.time);
      }
      mixer?.mute(muted);
      localStorage.cfMuted = muted ? '1' : '0';
      header();
      break;
    case 'menu':
      pop(
        button,
        [
          ['blank', 'FilePlus2'],
          ['rename', 'Pencil'],
          ['open', 'FolderOpen'],
          ['save', 'Save'],
        ]
          .map(([k, i]) => btn(k === 'blank' ? 'ex-blank' : k, i, k, t(k)))
          .join('<br>') +
          '<hr><div class="sub">' +
          t('examples') +
          '</div>' +
          baseDemos.map((k) => btn('ex-' + k, 'Activity', k, t(k))).join('<br>'),
      );
      break;
    case 'rename': {
      let n = prompt(t('rename'), custom || t(name));
      if (n?.trim()) {
        custom = n.trim().slice(0, 60);
        header();
        save();
      }
      break;
    }
    case 'open':
      $('importer').click();
      break;
    case 'lang':
      pop(
        button,
        ['en', 'ar', 'tr']
          .map((k, i) => btn('l-' + k, k === lang ? 'Check' : '', k, ['English', 'العربية', 'Türkçe'][i]))
          .join('<br>'),
      );
      break;
    case 'download':
      pop(
        button,
        btn('save', 'FileJson', 'local', t('local') + ' .json') +
          '<br>' +
          btn('dlpy', 'FileCode2', 'Python', 'Python .py') +
          '<br>' +
          btn('dlino', 'Code2', 'Arduino', 'Arduino .ino') +
          '<hr>' +
          btn('open', 'FolderOpen', 'open', t('open')),
      );
      break;
    case 'save':
      download(JSON.stringify(project, null, 2), 'json');
      break;
    case 'dlpy':
      download(draft && !dirty ? draft : G.python(project), 'py');
      break;
    case 'dlino':
      download(project.sketch, 'ino');
      break;
    case 'run':
      if (pending) toast(t('building'));
      else if (!sim && dirty && side === 'code' && tab === 'python')
        apply().then((ok) => {
          if (ok) run();
        });
      else run();
      break;
    case 'parts':
    case 'code':
    case 'close':
      side = side === a || a === 'close' ? '' : a;
      header();
      panel();
      break;
    case 'arduino':
    case 'python':
      tab = a;
      panel();
      break;
    case 'apply':
      apply();
      break;
    case 'ai':
      copy(instructions(), true);
      break;
    case 'downcode':
      download(source(), tab === 'python' ? 'py' : 'ino');
      break;
    case 'copy':
      copy(source());
      break;
    case 'old':
      [draft, prior] = [prior, draft];
      dirty = true;
      version++;
      panel();
      save();
      break;
    case 'undo':
    case 'redo':
      restore(a === 'undo');
      break;
    case 'del':
      del();
      break;
    case 'rotate':
      if (selected.size && !sim) rotateSelection();
      break;
    case 'palette':
      pop(button, swatches());
      break;
    case 'in':
      zoom(1.2);
      break;
    case 'out':
      zoom(1 / 1.2);
      break;
    case 'fit':
      fit();
      break;
    case 'monitor':
    case 'hideconsole':
      $('console').hidden = !$('console').hidden;
      serialView();
      tools();
      if (sim) fit();
      break;
  }
});
window.addEventListener('keydown', (e) => {
  if (document.querySelector('dialog[open]')) return;
  if (e.target.closest('input,select,.cm-editor') && e.key !== 'Escape') return;
  if (mode?.selecting) {
    if (e.key === 'Escape') finishSelection(null);
    return;
  }
  if (mode?.q && mode.changed) {
    if (e.key === 'Escape') finishPlacement(true);
    return;
  }
  if (e.key === 'Escape' && paletteDrag) {
    touchCard = null;
    endPalette();
    return;
  }
  if (e.key === 'Escape' && mode?.wire) {
    finishEdit(true);
    return;
  }
  if (
    drawing &&
    (e.key === 'Backspace' || e.key === 'Delete' || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z'))
  ) {
    e.preventDefault();
    if (drawing.points.length) {
      drawing.points.length = drawing.steps.pop();
      const pts = [endpoints.get(drawing.from), ...drawing.points];
      $('draft').innerHTML =
        pts.length > 1
          ? `<path d="${wirePath(pts, true)}" fill="none" stroke="${color}" stroke-width="3.65"/>`
          : '';
    } else {
      clear();
      tools();
    }
    return;
  }
  if (e.key === 'Escape') {
    clear();
    closePop();
    tool = 'select';
    paint();
    inspect();
    tools();
    return;
  }
  if (mode?.wire) return;
  if (e.key === 'Delete' || e.key === 'Backspace') del();
  if ((e.ctrlKey || e.metaKey) && ['z', 'y', 's'].includes(e.key)) {
    e.preventDefault();
    if (e.key === 's') $('download').click();
    else restore(e.key === 'z' && !e.shiftKey);
  }
  if (e.key.toLowerCase() === 'r' && !e.ctrlKey && !e.metaKey) $('rotate').click();
});
async function boot() {
  project = routed(CFExample(demo || 'softLed', { board: demoBoard }));
  try {
    let initial =
      location.protocol === 'file:'
        ? null
        : await fetch('/api/project')
            .then((r) => (r.ok ? r.json() : null))
            .catch(() => null);
    if (initial) {
      external = true;
      name = 'blank';
      project = routed(initial, true);
    } else if (localStorage[saveKey]) hydrate(localStorage[saveKey]);
  } catch (err) {
    toast(err.message);
  }
  refresh();
  if (['library', 'prompts'].includes(location.hash.slice(1))) showLibrary(location.hash === '#prompts');
  new ResizeObserver(fit).observe($('work'));
  let previousInset = 0;
  new ResizeObserver(() => {
    const inset = sensorInset() + desktopPanelSpace();
    if (previousInset !== inset && !mode?.q && !drawing) fit();
    previousInset = inset;
  }).observe($('inspector'));
  fit();
}
boot();
