/** Lyrics use beat offsets from MusicXML, before countdown and speed scaling. */
export function lyricState(lyrics, beat) {
  if (!lyrics.length) return { line: -1, active: [] };
  const active = lyrics.filter((word) => beat >= word.start && beat < word.end);
  const next = lyrics.find((word) => word.end > beat);
  return { line: active[0]?.line ?? next?.line ?? lyrics.at(-1).line, active };
}

export function validateLyrics(lyrics, total) {
  if (lyrics === undefined) return [];
  if (!Array.isArray(lyrics) || lyrics.length > 4000)
    throw new Error('Letra inválida.');
  let previousStart = -1,
    previousLine = -1;
  return lyrics.map((word) => {
    if (
      !word ||
      typeof word.text !== 'string' ||
      !word.text.trim() ||
      word.text.length > 100 ||
      !Number.isFinite(word.start) ||
      !Number.isFinite(word.end) ||
      word.start < previousStart ||
      word.end <= word.start ||
      word.end > total ||
      !Number.isInteger(word.line) ||
      word.line < previousLine ||
      word.line < 0
    )
      throw new Error('Letra ou sincronização inválida.');
    previousStart = word.start;
    previousLine = word.line;
    return {
      text: word.text,
      start: word.start,
      end: word.end,
      line: word.line,
    };
  });
}
