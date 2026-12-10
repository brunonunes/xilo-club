import { lyricState } from '../../domain/lyrics.js';

/** Show one quiet line; highlight words using the same clock as the notes. */
export function bindLyrics(element, player) {
  let line = -1,
    words = [],
    spans = [];
  function render() {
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
      );
    }
    spans.forEach((span, index) => {
      const active = state.active.includes(words[index]);
      span.classList.toggle('active', active);
      span.classList.toggle('sung', beat >= words[index].end);
      if (active) span.setAttribute('aria-current', 'true');
      else span.removeAttribute('aria-current');
    });
  }
  player.addEventListener('reset', () => {
    line = -1;
    render();
  });
  player.addEventListener('frame', render);
}
