import test from 'node:test';
import assert from 'node:assert/strict';
import {
  bindPreferences,
  loadPreferences,
  PREFERENCES_KEY,
} from '../src/features/preferences/preferences.js';

test('guide defaults on but a saved false remains false', () => {
  for (const value of [null, '{}', '{broken', '{"guide":"false"}']) {
    assert.deepEqual(loadPreferences({ getItem: () => value }), {
      guide: true,
    });
  }
  assert.deepEqual(loadPreferences({ getItem: () => '{"guide":false}' }), {
    guide: false,
  });
});

test('guide changes persist and are restored into another player instance', () => {
  const values = new Map();
  const storage = {
    getItem: (key) => values.get(key),
    setItem: (key, value) => values.set(key, value),
  };
  const player = Object.assign(new EventTarget(), { audio: {} });
  bindPreferences(player, storage);
  player.guide = false;
  player.dispatchEvent(new Event('guidechange'));
  assert.equal(JSON.parse(values.get(PREFERENCES_KEY)).guide, false);
  const reopened = Object.assign(new EventTarget(), { audio: {} });
  bindPreferences(reopened, storage);
  assert.equal(reopened.guide, false);
  assert.equal(reopened.audio.muted, true);
});

test('blocked storage never prevents playback or guide changes', () => {
  const storage = {
    getItem() {
      throw new Error('Blocked');
    },
    setItem() {
      throw new Error('Blocked');
    },
  };
  const player = Object.assign(new EventTarget(), { audio: {} });
  assert.doesNotThrow(() => bindPreferences(player, storage));
  assert.equal(player.guide, true);
  assert.doesNotThrow(() => player.dispatchEvent(new Event('guidechange')));
});
