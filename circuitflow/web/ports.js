// Bounded monitor, UART frame and SPI transaction models. All ports are virtual.
(() => {
  const devices = {
    us100_uart: {
      name: 'US-100 UART',
      baud: 9600,
      request: true,
      keys: 'rangeMm celsius',
      limits: { rangeMm: [20, 3500, 1], celsius: [-15, 60, 1] },
    },
    mhz19b: { name: 'MH-Z19B', baud: 9600, request: true, keys: 'carbon', limits: { carbon: [0, 5000, 1] } },
    a02yyuw: { name: 'A02YYUW', baud: 9600, keys: 'rangeMm', limits: { rangeMm: [30, 4500, 1] } },
    tfmini_plus: {
      name: 'TFmini Plus',
      baud: 115200,
      keys: 'rangeMm celsius',
      limits: { rangeMm: [100, 12000, 10], celsius: [-20, 70, 1] },
    },
    pms5003: { name: 'PMS5003', baud: 9600, keys: 'pm1 pm25 pm10' },
    sds011: { name: 'SDS011', baud: 9600, keys: 'pm25 pm10' },
    max6675: { name: 'MAX6675', keys: 'probeC', limits: { probeC: [0, 1023.75, 0.25] } },
    max31855: { name: 'MAX31855K', keys: 'probeC junctionC', limits: { probeC: [-200, 1350, 0.25] } },
  };
  // MCP3xxx: the suffix is the number of differential pairs for the 13-bit family.
  for (const bits of [10, 12, 13]) {
    for (const count of bits === 13 ? [1, 4, 8] : [1, 2, 4, 8]) {
      const type =
        'mcp3' + (bits === 10 ? 0 : bits - 10) + '0' + (bits === 13 && count > 1 ? count / 2 : count);
      const inputs = count === 1 ? ['inp', 'inn'] : Array.from({ length: count }, (_, i) => 'ch' + i);
      devices[type] = {
        name: type.toUpperCase(),
        keys: count === 1 ? 'diff' : inputs.join(' '),
        adc: {
          bits,
          count,
          inputs,
          scale: 2 ** Math.min(12, bits),
          reference: count === 2 ? 'vcc' : 'vref',
          mosi: count > 1,
        },
      };
    }
  }
  // One exchange per falling CS. Start and configuration bits can cross byte boundaries.
  function conversion(adc, { channels, differential }) {
    const { count, bits } = adc;
    let started = count === 1,
      command = 0,
      remaining = count === 1 ? 3 : count === 2 ? 4 : 6,
      offset = 0,
      word = channels[0],
      mirror = true;
    return (sent) => {
      let result = 0;
      for (let bit = 7; bit >= 0; bit--) {
        const din = (sent >> bit) & 1;
        result <<= 1;
        if (!started) {
          started = !!din;
          continue;
        }
        if (remaining) {
          if (count !== 1 && remaining > (count === 2 ? 1 : 2)) command = command * 2 + din;
          if (--remaining === 0 && count !== 1) {
            const single = command & (count === 2 ? 4 : 8);
            const index = (count === 2 ? command >> 1 : command) & (count - 1);
            if (count === 2) mirror = !!(command & 1);
            word = (single ? channels : differential)[index];
          }
          continue;
        }
        const shift = Math.abs(bits - 1 - offset++);
        if (shift < bits && (offset <= bits || mirror)) result |= (word >> shift) & 1;
      }
      return result;
    };
  }
  const uart = { begin: [1, 4], end: [0], available: [0], peek: [0], read: [0], write: [1], flush: [0] };
  const methods = {
    SoftwareSerial: uart,
    HardwareSerial: uart,
    SPI: { begin: [0, 4], end: [0], transfer: [1], transfer16: [1] },
  };
  const defaults = (board) => {
    if (Object.hasOwn(board, 'spi')) return board.spi;
    if (board.type.startsWith('mega') || ['due', 'giga_r1'].includes(board.type)) return [52, 50, 51, 53];
    if (['esp32', 'esp32_pico', 'esp32_wrover'].includes(board.type)) return [18, 19, 23, 5];
    if (board.type.startsWith('esp8266') && board.pins[14]) return [14, 12, 13, 15];
    if (board.type.startsWith('mkr_')) return [9, 10, 8, 7];
    if (
      !board.esp &&
      !['micro', 'leonardo', 'leonardo_eth', 'yun', 'yun_rev2', 'yun_mini'].includes(board.type)
    )
      return [13, 12, 11, 10];
    return null;
  };
  const big = (n) => [(n >> 8) & 255, n & 255],
    little = (n) => big(n).reverse();
  const sum = (bytes) => bytes.reduce((a, b) => a + b, 0);
  function packet(type, values, command) {
    const [a, b, c] = values;
    switch (type) {
      case 'us100_uart':
        return command === 0x55 ? big(a) : command === 0x50 ? [Math.round(b) + 45] : [];
      case 'mhz19b': {
        const body = [0x86, ...big(a), 0, 0, 0, 0];
        return [255, ...body, -sum(body) & 255];
      }
      case 'a02yyuw': {
        const bytes = [255, ...big(a)];
        return [...bytes, sum(bytes) & 255];
      }
      case 'tfmini_plus': {
        const bytes = [
          0x59,
          0x59,
          ...little(Math.round(a / 10)),
          ...little(600),
          ...little(Math.round((b + 256) * 8)),
        ];
        return [...bytes, sum(bytes) & 255];
      }
      case 'pms5003': {
        const pm = [a, b, c].flatMap(big);
        const bytes = [0x42, 0x4d, 0, 28, ...pm, ...pm, ...Array(14).fill(0)];
        return [...bytes, ...big(sum(bytes))];
      }
      case 'sds011': {
        const body = [...little(Math.round(a * 10)), ...little(Math.round(b * 10)), 0x12, 0x34];
        return [0xaa, 0xc0, ...body, sum(body) & 255, 0xab];
      }
      case 'max6675':
        return big(Math.round(a * 4) << 3);
      case 'max31855':
        return [...big(Math.round(a * 4) << 2), ...big(Math.round(b * 16) << 4)];
    }
    return [];
  }
  function monitor(fail) {
    let pending = [],
      size = 0,
      queue = [];
    const encoder = new TextEncoder();
    function send(text, at = 0) {
      if (typeof text !== 'string' || text.length > 4096 || !Number.isFinite(at) || at < 0)
        throw Error('Invalid serial input.');
      const bytes = encoder.encode(text);
      if (!bytes.length) return 0;
      if (bytes.length + size > 4096) throw Error('Serial input buffer full.');
      pending.push({ at, bytes });
      size += bytes.length;
      pending.sort((a, b) => a.at - b.at);
      return bytes.length;
    }
    function read(name, arg, time) {
      while (pending.length && pending[0].at <= time) queue.push(...pending.shift().bytes);
      if (name === 'Serial.available') return queue.length;
      if (name === 'Serial.peek') return queue[0] ?? -1;
      if (name === 'Serial.read') {
        if (!queue.length) return -1;
        size--;
        return queue.shift();
      }
      if (name === 'Serial.parseInt') {
        const text = String.fromCharCode(...queue);
        const m = /-?\d+/.exec(text);
        if (!m) {
          size -= queue.length;
          queue = [];
          return 0;
        }
        const n = m.index + m[0].length;
        queue.splice(0, n);
        size -= n;
        return Math.min(2147483647, Math.max(-2147483648, Number(m[0])));
      }
      if (name === 'Serial.readStringUntil') {
        if (!Number.isInteger(arg) || arg < 0 || arg > 255) fail('Use one byte for the delimiter.');
        const end = queue.indexOf(arg);
        const data = queue.splice(0, end < 0 ? queue.length : end);
        size -= data.length;
        if (end >= 0) {
          queue.shift();
          size--;
        }
        return new TextDecoder().decode(Uint8Array.from(data));
      }
    }
    return { read, send };
  }
  function runtime(board, fail) {
    const ports = new Map();
    const activity = new Map(),
      commands = new Map();
    const sent = () => Object.fromEntries([...commands].map(([k, v]) => [k, v.slice()]));
    function snapshot() {
      return Object.fromEntries([...activity].map(([id, bytes]) => [id, bytes.slice()]));
    }
    const spi = { pins: null, target: null, bytes: [] };
    for (let i = 1; i <= 3; i++) ports.set('Serial' + i, { index: i });
    function pin(n, write = false) {
      const p = board.pins[n];
      if (!Number.isInteger(n) || !p || board.adcOnly.includes(p) || (write && board.readonly.includes(p)))
        fail('Invalid serial or SPI pin.');
      return p;
    }
    function pair(rx, tx) {
      if (rx === tx) fail('Use separate RX and TX pins.');
      return [pin(rx), pin(tx, true)];
    }
    function create(name, kind, [a, b]) {
      if (kind === 'SoftwareSerial') ports.set(name, { fixed: pair(a, b) });
      else {
        if (![1, 2, 3].includes(a)) fail('Choose serial port 1, 2 or 3.');
        ports.set(name, ports.get('Serial' + a));
      }
    }
    function standard(index) {
      if (board.type.startsWith('mega') || ['due', 'giga_r1'].includes(board.type))
        return [
          [19, 18],
          [17, 16],
          [15, 14],
        ][index - 1];
      if (
        index === 1 &&
        ['micro', 'leonardo', 'yun', 'leonardo_eth', 'yun_rev2', 'yun_mini'].includes(board.type)
      )
        return [0, 1];
      if (index === 2 && ['esp32', 'esp32_pico'].includes(board.type)) return [16, 17];
      fail('Use SoftwareSerial(rx, tx) or provide explicit ESP UART pins.');
    }
    function byte(value) {
      if (!Number.isInteger(value) || value < 0 || value > 255) fail('Expected one byte.');
      return value;
    }
    function resetSPI() {
      spi.bytes = [];
      spi.target = null;
      spi.exchange = null;
    }
    function edge(name) {
      if (spi.target?.select === name) resetSPI();
    }
    function call(name, method, args, time, inputs, outputs, pullups) {
      const [a, b, c, d] = args;
      if (name === 'SPI') {
        if (method === 'end') {
          spi.pins = null;
          resetSPI();
          return 0;
        }
        if (method === 'begin') {
          const nums = args.length ? args : defaults(board);
          if (!nums || new Set(nums).size !== 4)
            fail('Provide four distinct SPI pins (SCK, MISO, MOSI, SS).');
          spi.pins = nums.map((n, i) => pin(n, i !== 1));
          resetSPI();
          return 1;
        }
        if (!spi.pins) fail('Call SPI.begin() first.');
        if (method === 'transfer16' && (!Number.isInteger(a) || a < 0 || a > 65535))
          fail('Expected a 16-bit value.');
        if (method === 'transfer') byte(a);
        const selected = inputs.peripheral?.('spi', spi.pins, outputs, pullups);
        if (!selected) {
          resetSPI();
          return method === 'transfer' ? 255 : 65535;
        }
        if (!spi.target || spi.target.id !== selected.id) {
          spi.target = selected;
          const adc = devices[selected.type]?.adc;
          spi.exchange = adc ? conversion(adc, selected) : null;
          spi.bytes = adc ? [] : packet(selected.type, selected.channels);
          if (adc) commands.set(selected.id, []);
          activity.set(selected.id, []);
        }
        const shift = (data) => {
          const tx = commands.get(selected.id);
          if (tx && tx.length < 32) tx.push(data);
          const result = spi.exchange ? spi.exchange(data) : (spi.bytes.shift() ?? 255);
          const seen = activity.get(selected.id);
          if (seen.length < 32) seen.push(result);
          return result;
        };
        return method === 'transfer' ? shift(a) : shift(a >> 8) * 256 + shift(a & 255);
      }
      const port = ports.get(name);
      if (method === 'begin') {
        if (!Number.isInteger(a) || a < 1 || a > 4000000) fail('Invalid baud rate.');
        if (args.length === 4 && (!board.esp || port.fixed || b !== 0x800001c))
          fail('Use an ESP hardware UART and SERIAL_8N1.');
        port.pins = port.fixed ?? pair(...(args.length === 4 ? [c, d] : standard(port.index)));
        Object.assign(port, { baud: a, bytes: [], command: [], next: time, ready: true, source: null });
        return 1;
      }
      if (method === 'end') {
        port.ready = false;
        return 0;
      }
      if (!port.ready) fail('Start ' + name + ' with begin(baud) first.');
      if (method === 'flush') return 0;
      if (method === 'write') byte(a);
      const device = inputs.peripheral?.('uart', port.pins, outputs, pullups);
      if (!device || devices[device.type].baud !== port.baud) {
        port.bytes = [];
        port.command = [];
        port.source = null;
        return method === 'available' ? 0 : method === 'write' ? 1 : -1;
      }
      if (port.source !== device.id) {
        port.source = device.id;
        port.bytes = [];
        port.command = [];
      }
      const push = (data, delay) => {
        const due = time + delay + (data.length * 10000) / port.baud;
        if (port.bytes.length + data.length <= 128)
          port.bytes.push(...data.map((value, i) => ({ value, due, frame: i === 0 ? data : null })));
      };
      if (method === 'write') {
        const value = a;
        if (device.type === 'us100_uart') push(packet(device.type, device.channels, value), 50);
        if (device.type === 'mhz19b') {
          if (value === 255) port.command = [];
          port.command.push(value);
          if (port.command.length >= 9) {
            if (port.command.join(',') === '255,1,134,0,0,0,0,0,121')
              push(packet(device.type, device.channels), 10);
            port.command = [];
          }
        }
        return 1;
      }
      if (!devices[device.type].request && time >= port.next && !port.bytes.length) {
        push(packet(device.type, device.channels), Math.min(0, port.next - time));
        port.next = time + 100;
      }
      let ready = 0;
      for (const entry of port.bytes) {
        if (entry.due > time) break;
        ready++;
      }
      if (ready > 0 && port.bytes[0].frame) activity.set(device.id, port.bytes[0].frame);
      if (method === 'available') return ready;
      if (!ready) return -1;
      return method === 'peek' ? port.bytes[0].value : port.bytes.shift().value;
    }
    return { create, call, edge, snapshot, sent, has: (key) => key === 'SPI' || ports.has(key) };
  }
  window.CFPorts = { methods, devices, packet, runtime, monitor, defaults };
})();
