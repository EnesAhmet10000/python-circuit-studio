// The Arduino VM runs at control rate. Audio oscillators run at the sound card's sample rate.
// Sample both drive levels through the same circuit, including intermediate components.
(() => {
  'use strict';
  const isLoad = (q) => q.type === 'speaker' || q.type === 'buzzer';
  const limit = (x) => Math.min(1, Math.max(0, x));
  const drop = (frame, q) => (frame.volts[q.id + '.pos'] || 0) - (frame.volts[q.id + '.neg'] || 0);
  const volume = (q) => limit((q.props.volume ?? 65) / 100);
  function plan(net, frame, outputs, signals, now, memory = {}, previous = new Map()) {
    const loads = net.parts.filter(isLoad),
      voices = [];
    if (!loads.length) return voices;
    const driven = new Set();
    const sources = [...signals];
    for (const part of net.parts)
      if (globalThis.CFLab?.waves[part.type] && part.props.hz >= 20)
        sources.push({
          generator: part,
          hz: part.props.hz,
          duty: 0.5,
          wave: part.type === 'sawtooth' ? 'sawtooth' : part.type,
          until: null,
        });
      else if (
        part.type === 'generator' &&
        part.props.hz >= 20 &&
        part.props.duty > 0 &&
        part.props.duty < 100
      )
        sources.push({ generator: part, hz: part.props.hz, duty: part.props.duty / 100, until: null });
    for (const s of sources) {
      function sample(high) {
        const project = s.generator
          ? {
              ...net,
              parts: net.parts.map((q) =>
                q === s.generator && s.wave
                  ? {
                      ...q,
                      type: 'generator',
                      props: {
                        ...q.props,
                        volts: q.props.offset + (high ? 1 : -1) * q.props.volts,
                        duty: 100,
                      },
                    }
                  : q === s.generator
                    ? { ...q, props: { ...q.props, duty: high ? 100 : 0 } }
                    : q,
              ),
            }
          : net;
        const pins = s.generator
          ? outputs
          : { ...outputs, [s.pin]: high ? 5 : 0, __pullups: outputs.__pullups };
        // Probes must never advance the live capacitor, clock or fuse history.
        return CFEngine.solve(project, pins, { timeMs: now + 500 / s.hz, memory: { ...memory } });
      }
      const high = sample(true),
        low = sample(false);
      for (const q of loads) {
        const a = drop(high, q),
          b = drop(low, q);
        const swing = Math.abs(a - b);
        if (swing < 0.0001) continue;
        driven.add(q.id);
        if (s.hz > 20000 || s.hz < 20) continue;
        const buzzer = q.type === 'buzzer';
        const strength = buzzer
          ? limit((Math.max(a, b) - 1) / 2) * limit(swing / 1.5)
          : limit(Math.sqrt(swing / 0.32));
        const level = volume(q) * strength * Math.sin(Math.PI * s.duty);
        if (level > 0.0001)
          voices.push({
            id: q.id,
            source: s.generator?.id ?? s.pin,
            hz: s.hz,
            level,
            wave: buzzer ? 'square' : (s.wave ?? 'sine'),
            until: s.until,
          });
      }
    }
    for (const q of loads) {
      const v = drop(frame, q),
        prior = previous.get(q.id);
      previous.set(q.id, { v, driven: driven.has(q.id) });
      if (driven.has(q.id) || !volume(q)) continue;
      if (q.type === 'buzzer') {
        const level = volume(q) * limit((v - 1) / 2);
        if (level > 0)
          voices.push({
            id: q.id,
            source: 'dc',
            hz: q.props.hz ?? 1047,
            level,
            wave: 'square',
            until: null,
          });
      } else {
        // A fixed voltage moves a passive cone once. Only the voltage edge makes a click.
        const delta = Math.abs(v - (prior?.v ?? 0));
        if (!prior?.driven && delta > 0.005)
          voices.push({
            id: q.id,
            source: 'edge',
            hz: 160,
            level: volume(q) * limit(delta / 0.25) * 0.55,
            wave: 'sine',
            until: now + 24,
          });
      }
    }
    return voices;
  }

  class Mixer {
    constructor(context) {
      this.ctx = context;
      this.master = context.createGain();
      this.master.gain.value = 0.12;
      this.master.connect(context.destination);
      this.active = new Map();
      this.muted = false;
    }
    mute(value) {
      this.muted = value;
      this.master.gain.setTargetAtTime(value ? 0 : 0.12, this.ctx.currentTime, 0.005);
    }
    fade(voice) {
      const t = this.ctx.currentTime;
      voice.gain.gain.cancelScheduledValues(t);
      voice.gain.gain.setTargetAtTime(0, t, 0.003);
      voice.osc.stop(t + 0.02);
    }
    play(voices, now) {
      const t = this.ctx.currentTime;
      const keep = new Set();
      for (const note of voices) {
        const key = note.id + '/' + note.source;
        keep.add(key);
        let voice = this.active.get(key);
        const duration = note.until == null ? Infinity : (note.until - now) / 1000;
        if (voice && (voice.wave !== note.wave || voice.until !== note.until)) {
          this.fade(voice);
          this.active.delete(key);
          voice = null;
        }
        if (duration <= 0) continue;
        if (!voice) {
          const osc = this.ctx.createOscillator(),
            gain = this.ctx.createGain();
          osc.type = note.wave;
          gain.gain.value = 0;
          osc.connect(gain);
          gain.connect(this.master);
          voice = { osc, gain, wave: note.wave, until: note.until };
          this.active.set(key, voice);
          osc.onended = () => {
            osc.disconnect();
            gain.disconnect();
            if (this.active.get(key) === voice) this.active.delete(key);
          };
          osc.start(t);
          if (Number.isFinite(duration)) osc.stop(t + duration);
        }
        const target = note.level / Math.max(1, voices.length);
        if (voice.hz !== note.hz) voice.osc.frequency.setValueAtTime(note.hz, t);
        if (voice.level !== target) {
          const param = voice.gain.gain;
          param.cancelScheduledValues(t);
          param.setTargetAtTime(target, t, 0.002);
          if (Number.isFinite(duration))
            param.setTargetAtTime(0, t + Math.max(duration - 0.01, duration * 0.7), 0.002);
        }
        voice.hz = note.hz;
        voice.level = target;
      }
      for (const [key, voice] of this.active)
        if (!keep.has(key)) {
          this.fade(voice);
          this.active.delete(key);
        }
    }
    stop() {
      for (const v of this.active.values()) this.fade(v);
      this.active.clear();
    }
  }

  // Offline audio for Python. A fresh instance always starts at the beginning of setup().
  function render(project, seconds, sampleRate = 44100) {
    if (!Number.isFinite(seconds) || seconds <= 0 || seconds > 60) throw Error('Choose 0 < seconds <= 60');
    const net = CFGeometry.expanded(project);
    const uno = net.parts.find((q) => CFControllers.has(q.type));
    const chip = uno && net.sketch.trim() ? CFEngine.compile(net.sketch,uno.type) : null;
    const samples = new Float32Array(Math.ceil(seconds * sampleRate));
    const memory = {},
      previous = new Map(),
      oscillators = new Map();
    let frame,
      key,
      notes = [];
    const transient = net.parts.some(CFEngine.isTransient);
    for (let ms = 0; ms < seconds * 1000; ms += 5) {
      const { outputs, signals } = chip
        ? chip.step(ms, CFEngine.inputReader(net, uno.id, ms, memory))
        : { outputs: {}, signals: [] };
      const next = JSON.stringify([outputs, signals, Array.from(outputs.__pullups || [])]);
      if (next !== key || transient) {
        key = next;
        frame = CFEngine.solve(net, outputs, { memory, timeMs: ms });
        notes = plan(net, frame, outputs, signals, ms, memory, previous);
      }
      const end = Math.min(samples.length, Math.round(((ms + 5) * sampleRate) / 1000));
      for (const node of oscillators.values()) node.goal = 0;
      for (const note of notes) {
        const id = note.id + '/' + note.source;
        if (!oscillators.has(id)) oscillators.set(id, { phase: 0, gain: 0 });
        Object.assign(oscillators.get(id), note, { goal: note.level / Math.max(1, notes.length) });
      }
      for (const [id, node] of oscillators) {
        for (let i = Math.round((ms * sampleRate) / 1000); i < end; i++) {
          if (node.until !== null && (1000 * i) / sampleRate >= node.until) node.goal = 0;
          node.gain += (node.goal - node.gain) * 0.012;
          node.phase = (node.phase + node.hz / sampleRate) % 1;
          const sine = Math.sin(2 * Math.PI * node.phase);
          samples[i] +=
            0.12 *
            node.gain *
            (node.wave === 'square'
              ? Math.sign(sine)
              : node.wave === 'sine'
                ? sine
                : CFLab.waves[node.wave](node.phase));
        }
        if (!node.goal && node.gain < 1e-6) oscillators.delete(id);
      }
    }
    return samples;
  }
  globalThis.CFAudio = { isLoad, plan, Mixer, render };
})();
