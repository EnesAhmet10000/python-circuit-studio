"""Regenerate ESP32 board pin facts from a verified 4.0.0 release ZIP, offline."""
import collections
import hashlib
import json
import re
import sys
import zipfile
from pathlib import Path

SHA256 = '94529fbcec06457dc84f04ce7e5b374e8a82b51b2bdb23ca9a2a719874350d25'
PREFIX = 'esp32-core-4.0.0/'
SOURCE = Path('circuitflow/web/controllers.js')


def load_index(archive):
    defs = collections.defaultdict(dict)
    index = archive.read(PREFIX + 'boards.txt').decode('utf8')
    for key, field, val in re.findall(r'^([\w-]+)\.(name|build\.variant|build\.mcu)=(.*)$', index, re.M):
        defs[key][field.split('.')[-1]] = val.strip()
    variants = collections.defaultdict(list)
    for key, item in defs.items():
        if 'variant' in item:
            variants[item['variant']].append((key, item['name'], item['mcu']))
    for key, rev, variant in re.findall(r'^([\w-]+)\.menu\.Revision\.([\w-]+)\.build\.variant=(.*)$', index, re.M):
        name = rev.replace('_', ' ') if key == 'ttgo-lora32' else 'LilyGO T3-S3 ' + rev.split('_')[-1]
        variants[variant.strip()].append((key, name, defs[key]['mcu']))
    return variants


def constants(source):
    # Only read literal integers, GPIO_NUM_* and unambiguous named aliases.
    source = re.sub(r'/\*.*?\*/|//[^\n]*', '', source, flags=re.S)
    raw = collections.defaultdict(set)
    for key, val in re.findall(r'^[ \t]*(?:#\s*define[ \t]+|(?:[\w]+[ \t]+)+)(\w+)(?:[ \t]*=[ \t]*|[ \t]+)\(?([-\w]+)\)?[ \t]*;?[ \t]*$', source, re.M):
        if val != key:
            raw[key].add(val.removeprefix('GPIO_NUM_'))

    def value(key, seen):
        if key.isdigit():
            n = int(key)
            return n if 0 <= n <= 63 else None
        if key in seen or key not in raw:
            return None
        results = {value(val, seen | {key}) for val in raw[key]}
        return results.pop() if len(results) == 1 else None

    return {key: n for key in raw if (n := value(key, set())) is not None}


def parse(archive, variant):
    path = PREFIX + 'variants/'
    source = archive.read(path + variant + '/pins_arduino.h').decode('utf8')
    if 'd32_core.h' in source:
        source += '\n' + archive.read(path + 'd32/d32_core.h').decode('utf8')
    if variant == 'ozobot_drvkit':
        # Use the explicit hardware GPIO branch, not remapped Arduino numbers.
        source = re.sub(r'#if defined\(BOARD_HAS_PIN_REMAP\).*?#else', '', source, flags=re.S)
    return constants(source)


def facts(archive):
    records = []
    for variant, choices in sorted(load_index(archive).items()):
        _, title, chip = choices[0]
        assert all(mcu == chip for _, _, mcu in choices)
        types = {key: name for key, name, _ in choices}
        if variant == 'lilygo_t3_s3_sx127x':
            title = 'LilyGO T3-S3 SX1276/78'
        if variant == 'arduino_nano_nora':
            pins = {}  # Handled by the pre-existing Nano ESP32 Arduino numbering.
        else:
            pins = parse(archive, variant)
        pins = {key: n for key, n in pins.items()
                if re.fullmatch(r'[AD]\d{1,2}|SDA|SCL|SCK|MOSI|MISO|SS|RX|TX|LED_BUILTIN', key)}
        # Only expose pins that can exist on the selected SoC. A defined pin
        # does not imply an accessible header or a free internal peripheral.
        highest = {'esp32': 39, 'esp32s2': 46, 'esp32s3': 48, 'esp32c3': 21,
                   'esp32c2': 20, 'esp32p4': 54, 'esp32c6': 30, 'esp32c5': 28,
                   'esp32h2': 27, 'esp32s31': 63, 'esp32c61': 29}[chip]
        pins = {k: n for k, n in pins.items() if n <= highest}
        labels = list(dict.fromkeys([title, *types.keys(), *types.values()]))
        assert not re.search('[<>|&]', title)
        records.append([variant, chip, labels, pins])
    assert len(records) == 418
    return records


def generate(path):
    if hashlib.sha256(path.read_bytes()).hexdigest() != SHA256:
        raise ValueError('Expected the official esp32-core-4.0.0.zip release')
    with zipfile.ZipFile(path) as archive:
        rows = facts(archive)
    code = SOURCE.read_text('utf8')
    start = code.index('  const espIndex = [\n') + len('  const espIndex = [\n')
    end = code.index('  ]; // end espIndex', start)
    content = ''.join('    ' + json.dumps(row, ensure_ascii=False, separators=(',', ':')) + ',\n' for row in rows)
    SOURCE.write_bytes((code[:start] + content + code[end:]).encode('utf8'))
    print('Indexed', len(rows), 'ESP32 variants')


if __name__ == '__main__':
    generate(Path(sys.argv[1]))
