export const LEAD_IN = 3;
export const PLAYBACK_SPEEDS = Object.freeze([0.6, 0.8, 1, 1.2]);

export function timelineFor(notes, bpm, speed = 1) {
  if (
    !Number.isFinite(bpm) ||
    bpm < 30 ||
    bpm > 200 ||
    !Number.isFinite(speed) ||
    speed < 0.5 ||
    speed > 2
  ) {
    throw new RangeError('Andamento ou velocidade inválidos.');
  }
  let total = 0;
  const events = notes.map(([key, beats], index) => {
    const event = { key, at: total, index };
    total += (beats * 60) / bpm / speed;
    return event;
  });
  return { events, total };
}
