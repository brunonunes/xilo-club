import { KEYS } from '../domain/keys.js';

const SAMPLE_RATE = 16000;
const tones = new Map();

function tone(key) {
  if (!tones.has(key)) {
    const samples = new Float32Array(SAMPLE_RATE * 0.75),
      frequency = KEYS[key - 1].hz;
    for (let i = 0; i < samples.length; i++) {
      const t = i / SAMPLE_RATE,
        attack = Math.min(1, t / 0.004),
        release = Math.min(1, (0.75 - t) / 0.03);
      samples[i] =
        attack *
        release *
        (Math.sin(2 * Math.PI * frequency * t) * Math.exp(-6 * t) +
          0.22 *
            Math.sin(2 * Math.PI * frequency * 2.76 * t) *
            Math.exp(-15 * t) +
          0.08 *
            Math.sin(2 * Math.PI * frequency * 5.4 * t) *
            Math.exp(-23 * t)) *
        0.55;
    }
    tones.set(key, samples);
  }
  return tones.get(key);
}

// A native media track is the shared clock for the melody and the visual guide.
export function renderWav(events, total, lead = 0) {
  const count = Math.ceil((lead + total + 0.8) * SAMPLE_RATE),
    buffer = new ArrayBuffer(44 + count * 2),
    view = new DataView(buffer);
  const text = (offset, s) =>
    [...s].forEach((c, i) => view.setUint8(offset + i, c.charCodeAt(0)));
  text(0, 'RIFF');
  view.setUint32(4, 36 + count * 2, true);
  text(8, 'WAVE');
  text(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, SAMPLE_RATE, true);
  view.setUint32(28, SAMPLE_RATE * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  text(36, 'data');
  view.setUint32(40, count * 2, true);
  for (const event of events) {
    if (!event.key) continue;
    const samples = tone(event.key),
      start = Math.round((lead + event.at) * SAMPLE_RATE);
    for (let i = 0; i < samples.length && start + i < count; i++) {
      const offset = 44 + (start + i) * 2,
        value = view.getInt16(offset, true) + Math.round(samples[i] * 32767);
      view.setInt16(offset, Math.max(-32768, Math.min(32767, value)), true);
    }
  }
  return buffer;
}

export class XyloAudio {
  constructor(element = new Audio()) {
    this.element = element;
    this.element.preload = 'auto';
    this.element.setAttribute('playsinline', '');
  }
  load(events, total, lead = 0) {
    this.pause();
    if (this.url) URL.revokeObjectURL(this.url);
    this.url = URL.createObjectURL(
      new Blob([renderWav(events, total, lead)], { type: 'audio/wav' }),
    );
    this.element.src = this.url;
    this.element.load();
  }
  dispose() {
    this.pause();
    if (this.url) URL.revokeObjectURL(this.url);
    this.url = undefined;
    this.element.removeAttribute('src');
    this.element.load();
  }
  play() {
    return this.element.play();
  }
  pause() {
    this.element.pause();
  }
  get time() {
    return this.element.currentTime;
  }
  set muted(value) {
    this.element.muted = value;
  }
}
