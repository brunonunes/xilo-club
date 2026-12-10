import test from 'node:test';
import assert from 'node:assert/strict';
import { Player } from '../src/features/player/player.js';
import { timelineFor } from '../src/domain/timeline.js';

const song = {
  id: 'test',
  title: 'Test',
  bpm: 120,
  notes: [
    [1, 1],
    [0, 1],
    [2, 1],
  ],
};
function fixture(play = async () => {}) {
  const audio = {
    time: 0,
    load() {
      this.loads = (this.loads || 0) + 1;
      this.time = 0;
    },
    play,
    pause() {},
    dispose() {
      this.disposed = true;
    },
  };
  const player = new Player(audio, { requestFrame: () => 1, cancelFrame() {} });
  player.select(song);
  return { player, audio };
}

test('pause/resume keeps the same audio track and reset restores countdown', async () => {
  const { player, audio } = fixture();
  assert.equal(audio.loads, undefined, 'audio synthesis is lazy');
  await player.toggle();
  audio.time = 3.6;
  player.tick();
  assert.equal(player.played.size, 1);
  player.pause();
  assert.equal(player.status, 'paused');
  await player.toggle();
  assert.equal(audio.loads, 1);
  assert.equal(player.running, true);
  player.reset();
  assert.equal(player.elapsed, -3);
  assert.equal(player.played.size, 0);
  assert.equal(player.hasStarted, false);
});

test('changing song cancels an outstanding play request', async () => {
  let resolve;
  const { player } = fixture(
    () =>
      new Promise((done) => {
        resolve = done;
      }),
  );
  const pending = player.toggle();
  assert.equal(player.starting, true);
  player.select({ ...song, id: 'next' });
  resolve();
  await pending;
  assert.equal(player.running, false);
  assert.equal(player.starting, false);
  assert.equal(player.song.id, 'next');
});

test('rejected audio playback is reported and can be retried', async () => {
  const { player } = fixture(async () => {
    throw new Error('Playback blocked');
  });
  let errors = 0;
  player.addEventListener('error', () => errors++);
  await player.toggle();
  assert.equal(errors, 1);
  assert.equal(player.starting, false);
  assert.equal(player.running, false);
});

test('speed, mute, finish and replay update consistent state', async () => {
  const { player, audio } = fixture();
  player.setSpeed(0.6);
  assert.equal(player.total, 2.5);
  player.toggleGuide();
  assert.equal(audio.muted, true);
  await player.toggle();
  audio.time = 7;
  player.tick();
  assert.equal(player.status, 'finished');
  assert.equal(player.played.size, 2);
  await player.toggle();
  assert.equal(player.running, true);
  assert.equal(player.played.size, 0);
  assert.equal(audio.loads, 2);
  player.dispose();
  assert.equal(audio.disposed, true);
});

test('catalog placeholders cannot play and unsafe speeds are rejected', async () => {
  const { player } = fixture();
  player.select({ ...song, notes: [] });
  await player.toggle();
  assert.equal(player.running, false);
  assert.equal(player.status, 'planned');
  assert.throws(() => player.setSpeed(0));
  for (const [bpm, speed] of [
    [0, 1],
    [120, 0],
    [120, NaN],
    [120, Infinity],
  ])
    assert.throws(() => timelineFor(song.notes, bpm, speed));
});
