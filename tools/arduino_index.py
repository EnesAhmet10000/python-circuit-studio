"""Rebuild the reference table linking Arduino target IDs to logical controller models."""
from pathlib import Path
import hashlib
import json
import re
import sys

# Order follows the exact revision of each core shown in docs/board-index.md.
MODELS = {
    "sam": "due due",
    "arc32": "arduino101",
    "avr": "yun uno uno_mini diecimila nano mega mega_adk leonardo leonardo_eth micro esplora mini_05 ethernet fio arduino_bt lilypad_usb lilypad_main pro_5v ng robot_control robot_motor gemma circuitplay32u4 yun_mini industrial_101 linino_one uno_wifi",
    "mbed": "edge_control portenta_h7 portenta_h7 portenta_x8 nano_33_ble nano_rp2040 pico nicla_sense_me nicla_voice nicla_vision opta giga_r1 stella",
    "megaavr": "uno_wifi_rev2 nano_every",
    "renesas": "portenta_c33 uno_r4_minima uno_r4_wifi nano_r4 opta_digital opta_analog muxto",
    "samd": "zero zero mkr_1000 mkr_zero mkr_wifi_1010 nano_33_iot mkr_fox_1200 mkr_wan_1300 mkr_wan_1310 mkr_gsm_1400 mkr_nb_1500 mkr_vidor_4000 circuitplay_m0 m0_pro m0_pro m0 tian tian",
    "zephyr": "giga_r1 nano_33_ble - - portenta_h7 nicla_vision - nicla_sense_me portenta_c33 opta nano_matter uno_q nano_rp2040 ventuno_q - - - nano_xl_link"
}
SOURCES = {
    "sam": ["790ff2c852bf159787a9966bddee4d9f55352d15", "b2b05ad11c58064383d1b80ffda5a1e6d5c611d666004922b43cdb0756bcfddf"],
    "arc32": ["9f2e5e1404649026c057a4128308cb20c413b021", "2627c4df003251bc7456a41e494dc50f925a357b35d70d3bf63249deddd33cd1"],
    "avr": [
        "11b9130371e8447920edb65a75706a6c951e51fc",
        "e49283dc7a276291e24e91d04b883ea4e884ea2375ed80ede0d69cbf25d40a5d"
    ],
    "samd": [
        "6cecaad43b1ecab694b9f53048e7fa0f7a8ce84e",
        "18f3934df246b87d22b473b7eb06b260d5ff0b02abaee63fd4e612983e71c75a"
    ],
    "mbed": [
        "a7b3f94b985cf08ac0f3bd2932cec2e220f7dcf6",
        "1a95fae252510635a6f98ef292a90c7aeaa0615d17bdc003cfd54fdd9eb99fb4"
    ],
    "renesas": [
        "2eb1683185e823d38e43f11c124cab74755863d1",
        "a15ebb625547c583a48fa615336582194c5c6694c674d71d318d0c87452902c8"
    ],
    "megaavr": [
        "e8edb4ef2e8ab5c98544c3884a653f0b9c1318dc",
        "ad0a8f69fe94a0de1ee4990ec7a4b8b0777b503369833ccdcad13be7cb788f37"
    ],
    "zephyr": [
        "0e58ce8cfebb2b9ed16a3918479d54f36284732f",
        "18c9ea7525c060d4b39892b2f3d3d0208ef4ec921f932f7a7695a4ed3e1b40d9"
    ]
}
SOURCE = Path("circuitflow/web/controllers.js")


def generate(folder):
    output = ['# Arduino board identifiers', '',
              'The editor accepts these identifiers in board search. Each row points to an independent logical model or to the shared model for that hardware. Bootloader, CPU and debug selections do not create more virtual boards. See [board limitations](boards.md).', '',
              'The Zephyr list includes Arduino-branded hardware. Third-party evaluation boards and the native host simulator are outside this table. The other seven tables include all board IDs in the listed revisions.', '']
    records = []
    for key, models in MODELS.items():
        revision, digest = SOURCES[key]
        assert re.fullmatch('[a-f0-9]{40}', revision)
        src = f'https://github.com/arduino/ArduinoCore-{key}/blob/{revision}/boards.txt'
        output.extend([f'## [ArduinoCore-{key}]({src})', '', '| ID | Board | Python model |', '|---|---|---|'])
        index = (folder / (key + '.txt')).read_text('utf8')
        if hashlib.sha256(index.encode('utf8')).hexdigest() != digest:
            raise ValueError('Expected pinned boards.txt from ' + src)
        entries = re.findall(r'^([\w-]+)\.name=(.*)$', index, re.M)
        if len(entries) != len(models.split()):
            raise ValueError('Index changed for ' + key)
        for (target, name), model in zip(entries, models.split()):
            if model == '-':
                continue
            records.append([model, key, target, name])
            output.append(f'| `{target}` | {name} | `{model}` |')
        output.append('')
    js = SOURCE.read_text('utf8')
    marker = "  const arduinoIndex = [\n"
    start = js.index(marker) + len(marker)
    end = js.index("  ]; // end arduinoIndex", start)
    table = ''.join('    ' + json.dumps(row, separators=(',', ':')) + ',\n' for row in records)
    SOURCE.write_bytes((js[:start] + table + js[end:]).encode('utf8'))
    Path('docs/board-index.md').write_bytes('\n'.join(output).encode('utf8'))
    print(len(records), 'Arduino target IDs indexed')


if __name__ == '__main__':
    generate(Path(sys.argv[1]))
