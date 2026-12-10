import test from 'node:test';
import assert from 'node:assert/strict';
import { SONGS } from './catalog.mjs';
import {
  filterSongs,
  loadLibrary,
  STORAGE_KEY,
} from '../src/features/library/library.js';
import { validateSong } from '../src/domain/song.js';

const custom = {
  id: 'custom',
  title: 'Minha cantiga',
  bpm: 90,
  notes: [[1, 1]],
};
const storage = (value) => ({
  getItem(key) {
    assert.equal(key, STORAGE_KEY);
    return value;
  },
});

test('catalog has unique identities and valid sequences', () => {
  assert.equal(new Set(SONGS.map((song) => song.id)).size, SONGS.length);
  for (const song of SONGS) assert.doesNotThrow(() => validateSong(song));
});

test('saved songs survive migration, including catalog overrides', () => {
  const override = { ...custom, id: SONGS[0].id, title: 'Meu arranjo' };
  const result = loadLibrary(
    SONGS,
    storage(JSON.stringify([custom, null, override])),
  );
  assert.equal(result.length, SONGS.length + 1);
  assert.equal(result[0].title, 'Meu arranjo');
  assert.equal(result.at(-1).title, custom.title);
  assert.equal(SONGS[0].title, 'Feliz Aniversário');
});

test('unavailable or corrupted storage falls back to the catalog', () => {
  for (const value of ['{broken', '{}', 'null'])
    assert.deepEqual(loadLibrary(SONGS, storage(value)), SONGS);
  assert.deepEqual(
    loadLibrary(SONGS, {
      getItem() {
        throw new Error('Blocked');
      },
    }),
    SONGS,
  );
});

test('search matches titles, artists and tags without case sensitivity', () => {
  assert.ok(
    filterSongs(SONGS, '  FELIZ  ').some((song) => song.id === 'birthday'),
  );
  assert.ok(filterSongs(SONGS, 'tradicional').length > 0);
  assert.ok(filterSongs(SONGS, 'ninar').length > 0);
  assert.equal(filterSongs(SONGS, 'not-a-song').length, 0);
});

test('song boundaries reject invalid notes, tempo and oversized imports', () => {
  for (const patch of [
    { bpm: 0 },
    { bpm: Infinity },
    { notes: [[9, 1]] },
    { notes: [[1, -1]] },
    { notes: [[1, 1, 2]] },
    { title: ' ' },
  ]) {
    assert.throws(() => validateSong({ ...custom, ...patch }));
  }
  const source = { ...custom, emoji: '<img src=x onerror=alert(1)>' };
  const song = validateSong(source);
  assert.equal(song.emoji, 'flower');
  song.notes[0][0] = 8;
  assert.equal(source.notes[0][0], 1);
});

test('legacy empty entries cannot reintroduce unavailable songs or replace playable scores', () => {
  const saved = [
    { ...custom, id: 'unavailable', notes: [] },
    { ...custom, id: SONGS[0].id, notes: [[0, 1]] },
  ];
  assert.deepEqual(loadLibrary(SONGS, storage(JSON.stringify(saved))), SONGS);
});
