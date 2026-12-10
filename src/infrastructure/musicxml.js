import { validateSong } from '../domain/song.js';

const children = (element, name) =>
  Array.from(element.childNodes).filter(
    (node) => node.nodeType === 1 && (!name || node.localName === name),
  );
const child = (element, name) => children(element, name)[0];
const text = (element, name) => child(element, name)?.textContent.trim() || '';
const descendants = (element, name) =>
  Array.from(element.getElementsByTagName(name));
const fail = (message) => {
  throw new Error(`MusicXML: ${message}`);
};

/** The application supports a single, monophonic C4–C5 xylophone part. */
export function parseMusicXML(source, Parser = globalThis.DOMParser) {
  if (
    typeof source !== 'string' ||
    source.length > 2_000_000 ||
    /<!ENTITY/i.test(source)
  )
    fail('documento inválido.');
  const document = new Parser().parseFromString(source, 'application/xml');
  const root = document.documentElement;
  if (
    root?.localName !== 'score-partwise' ||
    descendants(root, 'parsererror').length
  )
    fail('use score-partwise.');
  const parts = children(root, 'part');
  if (parts.length !== 1) fail('use apenas uma parte de xilofone.');
  for (const unsupported of [
    'chord',
    'backup',
    'forward',
    'transpose',
    'repeat',
    'ending',
    'grace',
  ]) {
    if (descendants(root, unsupported).length)
      fail(`${unsupported} não é suportado; escreva a sequência por extenso.`);
  }
  const tempos = descendants(root, 'sound')
    .filter((sound) => sound.hasAttribute('tempo'))
    .map((sound) => Number(sound.getAttribute('tempo')));
  if (!tempos.length || tempos.some((tempo) => tempo !== tempos[0]))
    fail('informe um andamento constante em sound/@tempo.');
  const notes = [],
    lyrics = [];
  let divisions = 0,
    beat = 0,
    line = 0,
    word,
    tied;
  function readLyric(note, start, end) {
    const lyric = children(note, 'lyric').find(
      (item) =>
        !item.getAttribute('number') || item.getAttribute('number') === '1',
    );
    if (!lyric) return;
    let syllabic = 'single';
    for (const element of children(lyric)) {
      if (element.localName === 'syllabic') syllabic = element.textContent;
      if (element.localName === 'text') {
        if (!['single', 'begin', 'middle', 'end'].includes(syllabic))
          fail('marcação de sílaba inválida.');
        if (syllabic === 'single' || syllabic === 'begin') {
          word = { text: '', start, end, line };
          lyrics.push(word);
        }
        if (!word || word.line !== line) fail('sílaba sem começo de palavra.');
        word.text += element.textContent;
        word.end = end;
      }
      if (element.localName === 'extend' && word) word.end = end;
      if (
        element.localName === 'end-line' ||
        element.localName === 'end-paragraph'
      )
        line++;
    }
  }
  for (const measure of children(parts[0], 'measure')) {
    const attributes = child(measure, 'attributes');
    if (attributes && child(attributes, 'divisions'))
      divisions = Number(text(attributes, 'divisions'));
    if (!Number.isInteger(divisions) || divisions <= 0)
      fail('divisions deve ser um inteiro positivo.');
    for (const note of children(measure, 'note')) {
      const beats = Number(text(note, 'duration')) / divisions;
      if (!Number.isFinite(beats) || beats <= 0) fail('duração inválida.');
      const pitch = child(note, 'pitch');
      let key = 0;
      if (pitch) {
        const step = text(pitch, 'step'),
          octave = Number(text(pitch, 'octave'));
        if (
          Number(text(pitch, 'alter')) !== 0 ||
          !'CDEFGAB'.includes(step) ||
          step.length !== 1 ||
          (octave !== 4 && !(step === 'C' && octave === 5))
        )
          fail('a afinação deve estar entre Dó4 e Dó5, sem acidentes.');
        key = octave === 5 ? 8 : 'CDEFGAB'.indexOf(step) + 1;
      } else if (!child(note, 'rest')) fail('nota sem altura ou pausa.');
      const ties = children(note, 'tie').map((tie) => tie.getAttribute('type'));
      if (ties.includes('stop')) {
        if (tied !== key || !key)
          fail('ligadura sem nota inicial correspondente.');
        notes.at(-1)[1] += beats;
      } else {
        if (tied) fail('ligadura interrompida.');
        notes.push([key, beats]);
      }
      tied = ties.includes('start') ? key : undefined;
      readLyric(note, beat, beat + beats);
      beat += beats;
    }
  }
  if (tied) fail('ligadura não concluída.');
  const title =
    text(child(root, 'work') || root, 'work-title') ||
    text(root, 'movement-title');
  const artist =
    descendants(root, 'creator').find(
      (creator) => creator.getAttribute('type') === 'composer',
    )?.textContent || 'Melodia tradicional';
  const fields = new Map(
    descendants(root, 'miscellaneous-field').map((field) => [
      field.getAttribute('name'),
      field.textContent.trim(),
    ]),
  );
  const order = Number(fields.get('xilo-club:order') ?? Infinity);
  const song = validateSong({
    title,
    artist,
    bpm: tempos[0],
    notes,
    lyrics,
    tag: fields.get('xilo-club:tag') || 'Cantigas',
    emoji: fields.get('xilo-club:icon'),
  });
  return {
    title: song.title,
    artist: song.artist,
    bpm: song.bpm,
    notes: song.notes,
    lyrics: song.lyrics,
    tag: song.tag,
    emoji: song.emoji,
    description:
      fields.get('xilo-club:description')?.slice(0, 240) ||
      'Siga as cores e toque no seu xilofone.',
    order: Number.isFinite(order) ? order : Infinity,
  };
}

/** Every MusicXML file in the discovered directory is a catalog entry. */
export function loadCatalog(sources, Parser = globalThis.DOMParser) {
  const songs = Object.entries(sources).map(([path, source]) => {
    const id = path
      .split('/')
      .at(-1)
      .replace(/\.musicxml$/, '');
    const song = parseMusicXML(source, Parser);
    if (!id || !song.notes.some(([key]) => key))
      fail(`partitura sem notas para tocar: ${path}`);
    return { id, ...song };
  });
  if (new Set(songs.map((song) => song.id)).size !== songs.length)
    fail('nomes de arquivo duplicados.');
  return songs.sort(
    (a, b) =>
      a.order - b.order ||
      a.title.localeCompare(b.title, 'pt-BR') ||
      a.id.localeCompare(b.id),
  );
}
