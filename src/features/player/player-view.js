import { icon } from '../../shared/html.js';

export function bindPlayer(root, player, notice) {
  const $ = (selector) => root.querySelector(selector);
  const highway = $('note-highway');
  const keys = $('#main-keys');
  const audio = $('#guide-audio');
  const countdown = $('#countdown');
  function progress() {
    const current = Math.max(0, Math.min(player.elapsed, player.total));
    $('.progress').setAttribute(
      'aria-valuenow',
      String(player.total ? Math.round((current / player.total) * 100) : 0),
    );
    $('#progress-fill').style.width = player.total
      ? `${(current / player.total) * 100}%`
      : '0%';
  }
  function render() {
    if (!player.song) return;
    const { song, running, starting, hasStarted, elapsed, total } = player;
    $('#song-title').textContent = song.title;
    let label = 'Vamos tocar';
    if (hasStarted) label = elapsed >= total ? 'Tocar de novo' : 'Continuar';
    if (!song.notes.length) label = 'Em breve';
    if (running) label = 'Pausar';
    if (starting) label = 'Preparando…';
    $('#play').innerHTML =
      `${icon(running ? 'pause' : 'play')}<span>${label}</span>`;
    $('#play').disabled = starting || !song.notes.length;
    $('#sound').setAttribute('aria-pressed', String(player.guide));
    if (running) $('#audio-message').textContent = '';
    if (!running) countdown.hidden = true;
    progress();
  }
  function audioError() {
    const text =
      'O som não iniciou. Confira o volume do aparelho e tente iniciar a música novamente.';
    $('#audio-message').textContent = text;
    notice(text);
  }
  player.addEventListener('change', render);
  player.addEventListener('reset', () => {
    highway.setNotes(player.events);
    highway.frame(player.elapsed);
    $('#audio-message').textContent = '';
  });
  player.addEventListener('frame', () => {
    countdown.hidden = !player.running || player.elapsed >= 0;
    countdown.value =
      player.elapsed < 0 ? String(Math.ceil(-player.elapsed)) : '';
    highway.frame(player.elapsed);
    progress();
  });
  player.addEventListener('strike', (event) => keys.flash(event.detail));
  player.addEventListener('error', audioError);
  audio.addEventListener('ended', () => {
    if (player.running) player.finish();
  });
  audio.addEventListener('pause', () => {
    if (player.running && !audio.ended) player.pause();
  });
  audio.addEventListener('error', () => {
    if (player.running || player.starting) {
      player.pause();
      audioError();
    }
  });
  $('#play').addEventListener('click', () => player.toggle());
  $('#reset').addEventListener('click', () => player.reset());
  $('#speed').addEventListener('change', (event) =>
    player.setSpeed(Number(event.target.value)),
  );
  $('#sound').addEventListener('click', () => player.toggleGuide());
  $('#fullscreen').addEventListener('click', async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await $('.practice').requestFullscreen();
    } catch {
      notice('Tela cheia não disponível neste navegador.');
    }
  });
  root.addEventListener('keydown', (event) => {
    if (
      event.repeat ||
      /INPUT|TEXTAREA|SELECT|BUTTON/.test(event.target.tagName)
    )
      return;
    if (event.code === 'Space') {
      event.preventDefault();
      player.toggle();
    }
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && (player.running || player.starting)) player.pause();
  });
}
