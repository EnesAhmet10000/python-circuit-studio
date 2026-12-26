// The values are experiment presets, not thresholds imposed on the solver.
const cold = 'بارد|Cold|Soğuk',
  normal = 'معتدل|Mild|Ilık',
  hot = 'حار|Hot|Sıcak';
const low = 'منخفض|Low|Düşük',
  mid = 'متوسط|Medium|Orta',
  high = 'مرتفع|High|Yüksek';
const dry = 'جاف|Dry|Kuru',
  wet = 'مبلّل|Wet|Islak';
const no = 'لا|No|Yok',
  yes = 'نعم|Yes|Var';
const presets = (key, values, labels = [low, mid, high]) => ({ key, values, labels });
const binary = (key, a = no, b = yes) => presets(key, [false, true], [a, b]);
const heat = presets('celsius', [5, 25, 40], [cold, normal, hot]);
const lighting = presets('lux', [1, 15, 1000], ['ليل|Night|Gece', 'شفق|Twilight|Loş', 'نهار|Day|Gündüz']);
export const sensors = {
  ...Object.fromEntries(
    Object.entries(window.CFDual.modules).map(([type, s]) => [type, presets(s.key, s.values)]),
  ),
  ...Object.fromEntries(
    Object.entries(window.CFSmart.specs).map(([type, spec]) => {
      const key = spec.adc ? 'zeroMv' : (spec.meter?.control ?? spec.channels[0]);
      if (key === 'rangeMm' && spec.limits.rangeMm?.[1] < 1500 && type !== 'vl6180x')
        return [type, presets(key, [50, 450, 1100])];
      if (spec.meter || spec.adc)
        return [
          type,
          presets(key, window.CFSmart.fields[key][5], [
            'سالب|Negative|Negatif',
            'صفر|Zero|Sıfır',
            'موجب|Positive|Pozitif',
          ]),
        ];
      return [
        type,
        key === 'lux'
          ? lighting
          : presets(
              key,
              type === 'tfmini_plus'
                ? [150, 1000, 6500]
                : type === 'jsn_sr04t'
                  ? [250, 900, 4500]
                  : type === 'vl6180x'
                    ? [25, 100, 220]
                    : window.CFSmart.fields[key][5],
              key === 'celsius' || key === 'surfaceC' ? [cold, normal, hot] : undefined,
            ),
      ];
    }),
  ),
  ldr: lighting,
  light: lighting,
  photodiode: lighting,
  solar: presets('lux', [0, 500, 50000], lighting.labels),
  tmp36: heat,
  lm35: heat,
  ntc: heat,
  ptc: heat,
  thermocouple: heat,
  humidity: presets('humidity', [20, 50, 90], [dry, 'معتدل|Moderate|Ilımlı', 'رطب|Humid|Nemli']),
  soil: presets('moisture', [5, 45, 90], [dry, 'رطب|Moist|Nemli', wet]),
  rain: presets('wetness', [0, 35, 100], [dry, 'رذاذ|Drizzle|Çise', 'غزير|Heavy|Sağanak']),
  water: presets('level', [0, 50, 100], ['فارغ|Empty|Boş', 'نصف|Half|Yarı', 'ممتلئ|Full|Dolu']),
  gas: presets('ppm', [0, 300, 900]),
  alcohol: presets('ppm', [0, 100, 800]),
  sound: presets('level', [5, 45, 95], ['هدوء|Quiet|Sessiz', mid, 'صاخب|Loud|Gürültülü']),
  ir_distance: presets('distance', [5, 30, 80], ['قريب|Near|Yakın', mid, 'بعيد|Far|Uzak']),
  uv: presets('uvindex', [0, 4, 11]),
  hall: presets('field', [-80, 0, 80], ['سالب|Negative|Eksi', 'صفر|Zero|Sıfır', 'موجب|Positive|Artı']),
  pressure: presets('pressure', [700, 950, 1050]),
  ph_sensor: presets(
    'acidity',
    [3, 7, 11],
    ['حمضي|Acidic|Asidik', 'متعادل|Neutral|Nötr', 'قلوي|Alkaline|Bazik'],
  ),
  co2: presets('carbon', [420, 1200, 3200]),
  conductivity: presets('ec', [0, 5, 18]),
  turbidity: presets('ntu', [0, 300, 950], ['صافٍ|Clear|Berrak', mid, 'عكر|Murky|Bulanık']),
  wind: presets('speed', [0, 8, 35], ['سكون|Calm|Sakin', 'نسيم|Breeze|Esinti', 'عاصف|Storm|Fırtına']),
  fsr: presets('force', [0, 25, 95]),
  flex: presets('angle', [0, 90, 180], ['مستقيم|Straight|Düz', '90°', '180°']),
  pir: binary('motion', 'سكون|Still|Durgun', 'حركة|Motion|Hareket'),
  obstacle: binary('detected', 'خلو المسار|Clear|Yol açık', 'عائق|Obstacle|Engel'),
  flame: binary('detected', 'بلا لهب|No flame|Alev yok', 'لهب|Flame|Alev var'),
  vibration: binary('detected', 'سكون|Still|Durgun', 'اهتزاز|Vibration|Titreşim'),
  line: binary('detected', 'خارج الخط|Off line|Çizgi dışı', 'على الخط|On line|Çizgide'),
  proximity: binary('detected', 'بعيد|Far|Uzak', 'قريب|Near|Yakın'),
  light_gate: binary('blocked', 'مفتوح|Clear|Açık', 'محجوب|Blocked|Kapalı'),
  touch: binary('pressed', 'تحرير|Release|Bırak', 'لمس|Touch|Dokun'),
  tilt: binary('closed', 'مستوٍ|Level|Düz', 'مائل|Tilted|Eğik'),
  reed: binary('closed', 'بعيد|Far|Uzak', 'قريب|Near|Yakın'),
  limit: binary('closed', 'تحرير|Release|Bırak', 'ضغط|Press|Bas'),
};
// Give the 0–30 lx region room on the slider while retaining bright daylight.
export const luxToSlider = (lux, max) => Math.round((1000 * Math.log1p(lux)) / Math.log1p(max));
export const sliderToLux = (v, max) => Math.round(Math.expm1((v / 1000) * Math.log1p(max)));
