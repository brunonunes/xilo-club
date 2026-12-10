import { lyricState } from '../../domain/lyrics.js';

/** Words and the bouncing ball share the player's audio clock. */
export function bindLyrics(element, player) {
  const ball = document.createElement('i');
  ball.className = 'lyric-ball';
  ball.setAttribute('aria-hidden', 'true');
  ball.hidden = true;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let line,
    words = [],
    spans = [],
    positions = [];

  function measure() {
    const origin = element.getBoundingClientRect();
    positions = spans.map((span) => {
      const bounds = span.getBoundingClientRect();
      return {
        x: bounds.left + bounds.width / 2 - origin.left,
        y: bounds.top - origin.top - 8,
      };
    });
  }

  function placeBall() {
    if (!player.song) return;
    const beat = (player.elapsed * player.song.bpm * player.speed) / 60;
    // An elision can sing multiple words at once; follow the latest onset.
    const current = words
      .filter((word) => beat >= word.start && beat < word.end)
      .at(-1);
    ball.hidden = !current;
    if (!current) return;
    const from = positions[words.indexOf(current)];
    const nextIndex = words.findIndex(
      (word) => word.start > current.start && word.start <= current.end,
    );
    const next = words[nextIndex];
    const end = next?.start ?? current.end;
    const progress = Math.max(
      0,
      Math.min(1, (beat - current.start) / (end - current.start)),
    );
    // Land on a new wrapped row rather than sweep across its text.
    const target = positions[nextIndex];
    const to = target && Math.abs(target.y - from.y) < 1 ? target : from;
    const travel = reducedMotion.matches ? 0 : progress;
    const lift = reducedMotion.matches ? 0 : Math.sin(Math.PI * progress) * 14;
    const x = from.x + (to.x - from.x) * travel;
    const y = from.y - lift;
    ball.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
  }

  function render() {
    if (!player.song) return;
    const lyrics = player.song.lyrics || [];
    element.hidden = !lyrics.length;
    const beat = (player.elapsed * player.song.bpm * player.speed) / 60;
    const state = lyricState(lyrics, beat);
    if (line !== state.line) {
      line = state.line;
      words = lyrics.filter((word) => word.line === line);
      spans = words.map((word) => {
        const span = document.createElement('span');
        span.textContent = word.text;
        return span;
      });
      element.replaceChildren(
        ...spans.flatMap((span, index) =>
          index ? [document.createTextNode(' '), span] : [span],
        ),
        ball,
      );
      measure();
    }
    spans.forEach((span, index) => {
      const active = state.active.includes(words[index]);
      span.classList.toggle('active', active);
      span.classList.toggle('sung', beat >= words[index].end);
      if (active) span.setAttribute('aria-current', 'true');
      else span.removeAttribute('aria-current');
    });
    placeBall();
  }
  new ResizeObserver(() => {
    measure();
    placeBall();
  }).observe(element);
  reducedMotion.addEventListener('change', placeBall);
  player.addEventListener('reset', () => {
    line = undefined;
    render();
  });
  player.addEventListener('change', render);
  player.addEventListener('frame', render);
}
