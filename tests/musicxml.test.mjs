import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { DOMParser } from '@xmldom/xmldom';
import { SONGS } from './catalog.mjs';
import { parseMusicXML, loadCatalog } from '../src/infrastructure/musicxml.js';
import { lyricState } from '../src/domain/lyrics.js';
import { validateSong } from '../src/domain/song.js';

const fixture = readFileSync(
  new URL('./fixtures/lyrics.musicxml', import.meta.url),
  'utf8',
);
const parse = (source) => parseMusicXML(source, DOMParser);

test('MusicXML preserves every original note, rest, duration and tempo', () => {
  const expected = JSON.parse(
    readFileSync(new URL('./fixtures/catalog-summary.json', import.meta.url)),
  );
  for (const id of Object.keys(expected)) {
    const song = SONGS.find((song) => song.id === id);
    assert.ok(song, id);
    const digest = createHash('sha256')
      .update(JSON.stringify([song.bpm, song.notes]))
      .digest('hex');
    assert.equal(digest, expected[song.id].digest, song.id);
    assert.equal(song.notes.length, expected[song.id].notes);
  }
  for (const song of SONGS.filter(
    (song) => expected[song.id]?.notes && song.id !== 'birthday',
  ))
    assert.ok(song.lyrics.length, song.id);
});

test('standard syllables, ties, rests, extenders and line breaks form timed words', () => {
  const song = parse(fixture);
  assert.deepEqual(song.notes, [
    [1, 1],
    [2, 1],
    [0, 1],
    [3, 1],
    [4, 1],
  ]);
  assert.deepEqual(song.lyrics, [
    { text: 'Bola', start: 0, end: 2, line: 0 },
    { text: 'lá', start: 3, end: 5, line: 1 },
  ]);
  assert.equal(lyricState(song.lyrics, -3).active.length, 0);
  assert.equal(lyricState(song.lyrics, 0.8).active[0].text, 'Bola');
  assert.equal(lyricState(song.lyrics, 2.5).active.length, 0);
  assert.equal(lyricState(song.lyrics, 4.9).active[0].text, 'lá');
  assert.equal(lyricState(song.lyrics, 5).active.length, 0);
});

test('elisions allow multiple words on the same note without losing word boundaries', () => {
  const source = fixture.replace(
    '<syllabic>begin</syllabic><text>Bo</text>',
    '<syllabic>single</syllabic><text>O</text><elision> </elision><syllabic>begin</syllabic><text>bo</text>',
  );
  assert.deepEqual(
    parse(source)
      .lyrics.slice(0, 2)
      .map((word) => word.text),
    ['O', 'bola'],
  );
});

test('unsupported score structures and out-of-range pitches fail explicitly', () => {
  for (const source of [
    fixture.replace('<part id="P1">', '<part id="P2"/><part id="P1">'),
    fixture.replace('<step>C</step>', '<step>C</step><alter>1</alter>'),
    fixture.replace('<octave>4</octave>', '<octave>3</octave>'),
    fixture.replace('<note>', '<note><chord/>'),
    fixture.replace('<part id="P1">', '<part id="P1"><backup/>'),
    fixture.replace('<duration>2</duration>', '<duration>0</duration>'),
    fixture.replace('<tie type="start"/>', ''),
    fixture.replaceAll('score-partwise', 'score-timewise'),
    '<!ENTITY unsafe "test"><score-partwise/>',
  ])
    assert.throws(() => parse(source));
});

test('MusicXML supports fractional rhythms, and saved lyric timing is validated', () => {
  assert.doesNotThrow(() =>
    validateSong({ title: 'Triplet', bpm: 90, notes: [[1, 1 / 3]] }),
  );
  for (const lyrics of [
    [{ text: 'Wrong', start: 0, end: 999, line: 0 }],
    [{ text: '', start: 0, end: 1, line: 0 }],
  ]) {
    assert.throws(() =>
      validateSong({ title: 'Test', bpm: 90, notes: [[1, 1]], lyrics }),
    );
  }
});

test('adding and removing a MusicXML entry needs no catalog registration', () => {
  const song = loadCatalog(
    { '/scores/new-song.musicxml': fixture },
    DOMParser,
  )[0];
  assert.equal(song.id, 'new-song');
  assert.equal(song.title, 'Exemplo de letra');
  assert.equal(song.tag, 'Cantigas');
  assert.equal(song.emoji, 'flower');
  assert.equal(song.description, 'Siga as cores e toque no seu xilofone.');
  assert.deepEqual(loadCatalog({}, DOMParser), []);
  assert.equal(
    loadCatalog(
      {
        '/scores/new-song.musicxml': fixture,
        '/scores/another.musicxml': fixture,
      },
      DOMParser,
    ).length,
    2,
  );
});

test('MusicXML presentation fields are optional and ordering is deterministic', () => {
  const customized = fixture.replace(
    '<part-list>',
    '<identification><miscellaneous><miscellaneous-field name="xilo-club:tag">Teste</miscellaneous-field><miscellaneous-field name="xilo-club:icon">sun</miscellaneous-field><miscellaneous-field name="xilo-club:order">1</miscellaneous-field><miscellaneous-field name="xilo-club:description">Minha descrição</miscellaneous-field></miscellaneous></identification><part-list>',
  );
  const songs = loadCatalog(
    {
      'z.musicxml': fixture,
      'first.musicxml': customized,
      'a.musicxml': fixture.replace('Exemplo de letra', 'Outra canção'),
    },
    DOMParser,
  );
  assert.equal(songs[0].id, 'first');
  assert.equal(songs[0].tag, 'Teste');
  assert.equal(songs[0].emoji, 'sun');
  assert.equal(songs[0].description, 'Minha descrição');
  assert.equal(songs[1].title, 'Exemplo de letra');
  assert.throws(
    () =>
      loadCatalog(
        { '/one/same.musicxml': fixture, '/two/same.musicxml': fixture },
        DOMParser,
      ),
    /duplicados/,
  );
});

test('catalog rejects empty and rest-only scores', () => {
  const empty = fixture.replace(/<note>[\s\S]*?<\/note>/g, '');
  const rests = empty.replace(
    '<direction>',
    '<note><rest/><duration>4</duration><type>quarter</type></note><direction>',
  );
  for (const source of [empty, rests])
    assert.throws(
      () => loadCatalog({ 'empty.musicxml': source }, DOMParser),
      /sem notas/,
    );
});
