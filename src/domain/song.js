import { validateLyrics } from './lyrics.js';

export const duration = (song) =>
  (song.notes.reduce((sum, n) => sum + n[1], 0) * 60) / song.bpm;
export const formatTime = (seconds) =>
  `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
export function validateSong(s) {
  if (
    !s ||
    typeof s.title !== 'string' ||
    !s.title.trim() ||
    s.title.length > 100 ||
    !Number.isFinite(s.bpm) ||
    s.bpm < 30 ||
    s.bpm > 200 ||
    !Array.isArray(s.notes) ||
    s.notes.length > 2000 ||
    s.notes.some(
      (n) =>
        !Array.isArray(n) ||
        n.length !== 2 ||
        !Number.isInteger(n[0]) ||
        n[0] < 0 ||
        n[0] > 8 ||
        !Number.isFinite(n[1]) ||
        n[1] <= 0,
    )
  )
    throw Error(
      'Use um título, andamento de 30 a 200 BPM e notas válidas (0 a 8).',
    );
  if (duration(s) > 600)
    throw Error('Divida a música em trechos de até 10 minutos.');
  return {
    id: typeof s.id === 'string' ? s.id : crypto.randomUUID(),
    title: s.title.trim(),
    artist: String(s.artist || 'Minha música').slice(0, 100),
    tag: String(s.tag || 'Minhas músicas').slice(0, 40),
    emoji: ['cake', 'sun', 'bird', 'flower', 'balloon'].includes(s.emoji)
      ? s.emoji
      : 'flower',
    bpm: s.bpm,
    level: s.notes.length ? 'Minha sequência' : 'Na sua lista',
    description: 'Uma música do seu repertório.',
    notes: s.notes.map((n) => [...n]),
    lyrics: validateLyrics(
      s.lyrics,
      s.notes.reduce((sum, note) => sum + note[1], 0),
    ),
  };
}
