// Scope samples are recorded at the browser solver rate, independent of rendering scale.
(() => {
  const models = {
    scope: [320, 202, { a: [213, 181], b: [255, 181], gnd: [297, 181] }, { seconds: 4, volts: 5 }],
    logic_probe: [72, 170, { sig: [22, 166], gnd: [50, 166] }, { volts: 5 }],
  };
  function record(previous, time, channels) {
    const history = previous || [];
    if (!channels || !channels.every(Number.isFinite)) return history;
    if (history.length && history.at(-1)[0] === time) history.pop();
    history.push([time, ...channels]);
    while (history[0][0] < time - 20000 || history.length > 1024) history.shift();
    return history;
  }
  function trace(samples, channel, end, span, scale) {
    const path = [];
    for (const sample of samples) {
      if (sample[0] < end - span) continue;
      const x = 20 + (199 * (sample[0] - end + span)) / span;
      const y = 93 - 51 * Math.min(1, Math.max(-1, sample[channel] / scale));
      path.push((path.length ? 'L' : 'M') + x.toFixed(2) + ' ' + y.toFixed(2));
    }
    return path.join(' ');
  }
  function art(q, id, state = {}, time = 0) {
    const ink = (k) => 'url(#' + id + k + ')';
    const grad = (k, colors, dir = 0) =>
      '<linearGradient id="' +
      id +
      k +
      '" x2="' +
      dir +
      '" y2="' +
      (1 - dir) +
      '">' +
      colors
        .split(' ')
        .map((c, i, a) => '<stop offset="' + i / (a.length - 1) + '" stop-color="#' + c + '"/>')
        .join('') +
      '</linearGradient>';
    const box = (x, y, w, h, r, fill, stroke = 'none') =>
      '<rect x="' +
      x +
      '" y="' +
      y +
      '" width="' +
      w +
      '" height="' +
      h +
      '" rx="' +
      r +
      '" fill="' +
      fill +
      '" stroke="' +
      stroke +
      '"/>';
    const dot = (x, y, r, fill, stroke = 'none') =>
      '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + fill + '" stroke="' + stroke + '"/>';
    const pen = (d, c, w = 1) =>
      '<path d="' +
      d +
      '" stroke="' +
      c +
      '" stroke-width="' +
      w +
      '" stroke-linejoin="round" fill="none"/>';
    const text = (x, y, f, s, c = '#354151', anchor = 'middle') =>
      '<text direction="ltr" x="' +
      x +
      '" y="' +
      y +
      '" font-family="Consolas,monospace" text-anchor="' +
      anchor +
      '" fill="' +
      c +
      '" font-size="' +
      f +
      '" font-weight="bold">' +
      s +
      '</text>';
    const defs =
      '<defs>' +
      grad('metal', '82909f ccd5dc fcfefe 87939e 4c535f', 1) +
      grad('case', 'f7f9fa e6ebef c5cfd7') +
      grad('knob', '606971 343e47 13181d') +
      grad('screen', '182d39 0e1926 0a131c') +
      grad('body', '203244 384c5b 273845 182835', 1) +
      '</defs>';
    const port = (x, y, c) =>
      dot(x, y, 12, '#93a0ae') +
      dot(x, y - 1, 11, ink('metal')) +
      dot(x, y - 1, 9, c) +
      dot(x, y - 1, 5, '#181d23', '#b19860') +
      dot(x, y - 1, 3, '#04080e');
    if (q.type === 'logic_probe') {
      let s =
        box(20, 125, 4, 42, 2, ink('metal')) +
        box(48, 125, 4, 42, 2, ink('metal')) +
        box(7, 4, 58, 142, 12, '#101a23') +
        box(8, 3, 56, 140, 11, ink('body')) +
        box(11, 13, 50, 110, 7, '#101f2b') +
        text(36, 25, 8, 'LOGIC', '#eaf1fb') +
        box(15, 30, 42, 20, 3, '#b6ccbd') +
        text(
          36,
          44,
          10,
          state.value == null ? '—' : Math.abs(state.value) < 100 ? state.value.toFixed(2) : 'OL',
          '#162c27',
        ) +
        text(22, 137, 7, 'IN', '#cfefff') +
        text(50, 137, 7, 'GND', '#cfefff');
      ['high', 'mid', 'low'].forEach((key, i) => {
        const y = 66 + i * 21,
          c = ['#ff5b52', '#ffb939', '#65edb0'][i],
          on = state.level === key;
        s +=
          dot(24, y, 7, '#06151e') +
          dot(24, y, 5, on ? c : '#424c56') +
          (on ? dot(24, y, 9, c + '33') + dot(22, y - 2, 1.8, '#fff8') : '') +
          text(46, y + 2, 7, key.toUpperCase(), on ? c : '#94a4b4');
      });
      return defs + s;
    }
    const { seconds, volts } = q.props;
    const ch = state.channels,
      scale = Math.max(0.001, volts);
    let s =
      box(2, 6, 316, 195, 14, '#6d7984') +
      box(2, 3, 316, 190, 14, ink('case'), '#98a6b2') +
      box(9, 11, 221, 150, 8, '#5b6872') +
      box(10, 12, 219, 147, 7, '#2a3947') +
      box(15, 17, 209, 137, 4, ink('screen'), '#07121b') +
      text(21, 31, 8, 'CF  •  DUAL TRACE', '#c4dbe6', 'start') +
      text(216, 31, 8, seconds + ' s   ±' + Number(scale.toPrecision(4)) + ' V', '#86abc2', 'end');
    for (let i = 0; i <= 10; i++)
      s += pen('M' + (20 + i * 19.9) + ' 42v102', i === 5 ? '#476170' : '#28404e', 0.7);
    for (let i = 0; i <= 8; i++)
      s += pen('M20 ' + (42 + i * 12.75) + 'h199', i === 4 ? '#597081' : '#28404e', 0.7);
    s += text(273, 25, 10, 'SCOPE', '#263842') + text(273, 35, 5.5, 'PYTHON CIRCUIT', '#627485');
    ['#ffce49', '#38daee'].forEach((c, i) => {
      const x = 253 + 39 * i,
        y = 65;
      s +=
        dot(x, y + 2, 16, '#92a1ab') +
        dot(x, y, 16, '#56626d') +
        dot(x, y, 14, ink('knob')) +
        dot(x, y - 1, 11, '#24303a', '#68727c') +
        pen('M' + x + ' 53v7', c, 2) +
        text(x, 47, 7, i ? 'B' : 'A') +
        box(239, 88 + i * 23, 67, 19, 4, '#1b2a38') +
        text(272, 101 + i * 23, 9, (i ? 'B ' : 'A ') + (ch ? ch[i].toFixed(2) + ' V' : '—'), c);
      const d = trace(state.history || [], i + 1, time, seconds * 1000, scale);
      if (d) s += pen(d, c + '33', 4) + pen(d, c, 1.5);
    });
    for (let i = 0; i < 5; i++)
      s +=
        box(19 + i * 32, 172, 25, 9, 3, '#8496a4') +
        box(19 + i * 32, 170, 25, 8, 3, ink('case'), '#b3c0cb');
    s +=
      box(240, 142, 65, 9, 4, '#8e9ca6') +
      dot(249, 146.5, 3, ch ? '#48eea0' : '#60717c') +
      text(278, 149, 7, ch ? 'RUN' : 'READY', '#fff');
    for (const [i, c] of ['#f5bf39', '#24c4dc', '#212b36'].entries()) {
      const x = 213 + i * 42;
      s += text(x, 166, 7, ['A', 'B', 'GND'][i]) + port(x, 181, c);
    }
    return defs + s;
  }
  window.CFInstruments = { models, art, record, trace };
})();
