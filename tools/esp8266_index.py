"""Read board and pin constants from the official ESP8266 Arduino core ZIP."""
from collections import defaultdict
import json
from pathlib import Path
import re
import sys
from zipfile import ZipFile
import hashlib

# https://codeload.github.com/esp8266/Arduino/zip/refs/tags/3.1.2
DIGEST = '443917bbd841055a05f4dd2409c86280bd31564620bad372930ec98e92354e3d'
SOURCE = Path("circuitflow/web/controllers.js")


def constants(header):
    header = re.sub(r'/\*.*?\*/|//[^\n]*', '', header, flags=re.S)
    definitions = {}
    pattern = r'^\s*(?:#define\s+|static\s+const(?:expr)?\s+uint8_t\s+)(\w+)(?:[ \t]*=[ \t]*|[ \t]+)\(?(\w+)\)?[ \t]*;?[ \t]*$'
    for key, token in re.findall(pattern, header, re.M):
        if token.isdecimal():
            definitions[key] = int(token)
        elif token in definitions:
            definitions[key] = definitions[token]
    return definitions


def facts(path):
    if hashlib.sha256(path.read_bytes()).hexdigest() != DIGEST:
        raise ValueError('Expected the official 3.1.2 tag archive')
    with ZipFile(path) as archive:
        def read(name):
            return archive.read('Arduino-3.1.2/' + name).decode('utf8').replace('\r','')
        index = read('boards.txt')
        names = dict(re.findall(r'^([\w-]+)\.name=(.+)$', index, re.M))
        groups = defaultdict(list)
        for key, variant in re.findall(r'^([\w-]+)\.build\.variant=([\w-]+)$', index, re.M):
            groups[variant].append(key)
        assert len(groups) == 27 and sum(map(len, groups.values())) == len(names) == 38
        models = []
        for variant, ids in sorted(groups.items()):
            source = read('variants/' + variant + '/pins_arduino.h')
            selections = [('','')]
            if variant == 'itead':
                selections = re.findall(r'^sonoff\.menu\.BoardModel\.(\w+)=(.+)$', index, re.M)
                assert len(selections) == 4
            for option, label in selections:
                text = source
                if option:
                    symbol = 'ARDUINO_ESP8266_SONOFF_' + option[6:].upper()
                    text = re.sub(r'^#if defined\(([^\n]+)\n(.*?)^#endif',
                                  lambda m: m[2] if symbol in m[1] else '', text, flags=re.S | re.M)
                pins = constants(text)
                aliases = {key: n for key, n in pins.items() if re.fullmatch(r'[DP]\d+|PIN_A\d+', key)}
                aliases = {key.removeprefix('PIN_'): n for key, n in aliases.items()}
                if variant == 'inventone':
                    aliases.update({k: n for k, n in pins.items() if re.fullmatch(r'A\d+', k)})
                bus = [pins['SDA'], pins['SCL']] if 'SDA' in pins and 'SCL' in pins else None
                if not option:
                    assert bus, variant
                primary = {'thing': 'thing', 'd1_mini': 'd1_mini'}.get(variant, ids[0])
                title = (label or names[primary]).replace('&','and').strip()
                assert not re.search('[<>|]', title)
                models.append([variant, option, title, ids, [names[k] for k in ids],
                               bus, pins.get('LED_BUILTIN'), aliases])
        overrides = re.findall(r'^arduino-esp8266\.menu\.BoardModel\.(\w+)\.build\.variant=(\w+)$', index, re.M)
        for variant, title in [('arduino_spi','Arduino Primo · ESP8266'), ('arduino_uart','Arduino Star OTTO / Uno WiFi · ESP8266')]:
            source = read('variants/' + variant + '/pins_arduino.h')
            options = [name for name, target in overrides if target == variant]
            assert options and '../generic/common.h' in source
            models.append([variant, '', title, ['arduino-esp8266'], options, None, constants(source)['LED_BUILTIN'], {}])
    return models


def generate(path):
    records = facts(path)
    source = SOURCE.read_text('utf8')
    marker = '  const esp8266Index = [\n'
    start = source.index(marker) + len(marker)
    end = source.index('  ]; // end esp8266Index', start)
    content = ''.join('    ' + json.dumps(row, separators=(',', ':')) + ',\n' for row in records)
    SOURCE.write_bytes((source[:start] + content + source[end:]).encode('utf8'))
    print(len(records), 'ESP8266 profiles regenerated')


if __name__ == '__main__':
    generate(Path(sys.argv[1]))
