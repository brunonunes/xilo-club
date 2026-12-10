import test from 'node:test';
import assert from 'node:assert/strict';
import { renderWav } from '../src/infrastructure/audio.js';
import { timelineFor, LEAD_IN } from '../src/domain/timeline.js';
import { SONGS } from '../src/data/songs.js';
import { validateSong } from '../src/domain/song.js';

test('rhythm, rests and playback speed share one timeline', () => {
  const { events, total } = timelineFor(
    [
      [1, 0.5],
      [0, 2],
      [3, 1],
    ],
    120,
    0.5,
  );
  assert.deepEqual(
    events.map((n) => [n.key, n.at]),
    [
      [1, 0],
      [0, 0.5],
      [3, 2.5],
    ],
  );
  assert.equal(total, 3.5);
});

test('native guide is valid mono PCM WAV with an audible melody after the countdown', () => {
  const track = timelineFor(
    [
      [1, 1],
      [0, 3],
      [5, 1],
    ],
    120,
  );
  const wave = renderWav(track.events, track.total, LEAD_IN),
    view = new DataView(wave);
  const text = (start, length) =>
    new TextDecoder().decode(wave.slice(start, start + length));
  assert.equal(text(0, 4), 'RIFF');
  assert.equal(text(8, 4), 'WAVE');
  assert.equal(view.getUint16(20, true), 1);
  assert.equal(view.getUint16(22, true), 1);
  const rate = view.getUint32(24, true);
  assert.equal(rate, 16000);
  assert.equal(view.getUint32(40, true), wave.byteLength - 44);
  const samples = new Int16Array(wave, 44);
  assert.ok(
    samples.slice(0, LEAD_IN * rate).every((n) => n === 0),
    'silent countdown',
  );
  const energy = (a, b) =>
    samples.slice(a * rate, b * rate).reduce((sum, n) => sum + n * n, 0) /
    ((b - a) * rate);
  assert.ok(
    energy(LEAD_IN, LEAD_IN + 0.3) > 1e6,
    'first note has audible amplitude',
  );
  assert.equal(
    energy(LEAD_IN + 1, LEAD_IN + 1.8),
    0,
    'rest remains silent after note decay',
  );
  assert.ok(
    energy(LEAD_IN + 2, LEAD_IN + 2.3) > 1e6,
    'next note starts after the rest',
  );
});

test('the first key has the expected fundamental pitch', () => {
  const samples = new Int16Array(renderWav([{ key: 1, at: 0 }], 0.5), 44);
  const amplitude = (f) => {
    let real = 0,
      imag = 0;
    for (let i = 320; i < 4800; i++) {
      real += samples[i] * Math.cos((2 * Math.PI * f * i) / 16000);
      imag += samples[i] * Math.sin((2 * Math.PI * f * i) / 16000);
    }
    return Math.hypot(real, imag);
  };
  assert.ok(amplitude(261.63) > amplitude(293.66) * 4);
});

test('every playable song produces a nonempty native media track', () => {
  for (const song of SONGS.filter((s) => s.notes.length)) {
    validateSong(song);
    const { events, total } = timelineFor(song.notes, song.bpm);
    const samples = new Int16Array(renderWav(events, total, LEAD_IN), 44);
    assert.ok(
      samples.some((n) => n !== 0),
      song.title,
    );
  }
});

test('imports cannot allocate unbounded audio tracks', () => {
  assert.throws(
    () =>
      validateSong({
        title: 'Too long',
        bpm: 30,
        notes: Array.from({ length: 2000 }, () => [1, 4]),
      }),
    /10 minutos/,
  );
});
