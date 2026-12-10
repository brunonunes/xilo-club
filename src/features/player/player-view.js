import { formatTime } from '../../domain/song.js';
import { escapeHTML, icon } from '../../shared/html.js';

export function bindPlayer(root, player, notice) {
  const $ = (selector) => root.querySelector(selector);
  const highway = $('note-highway');
  const keys = $('#main-keys');
  const audio = $('#guide-audio');
  const message = (title, subtitle) => {
    $('#stage-message').classList.remove('hidden');
    $('#stage-message').innerHTML =
      `<span class="sparkle">${icon('music')}</span><strong>${escapeHTML(title)}</strong><span>${escapeHTML(subtitle)}</span>`;
  };
  function progress() {
    const current = Math.max(0, Math.min(player.elapsed, player.total));
    $('#clock').textContent =
      `${formatTime(current)} / ${formatTime(player.total)}`;
    $('#progress-fill').style.width = player.total
      ? `${(current / player.total) * 100}%`
      : '0%';
    $('#notes-count').textContent =
      `${player.played.size} / ${player.noteCount}`;
  }
  function render() {
    if (!player.song) return;
    const { song, running, starting, hasStarted, elapsed, total, status } =
      player;
    $('#song-title').textContent = song.title;
    $('#song-tag').textContent = song.tag;
    $('#song-level').textContent = song.notes.length
      ? 'Pronta para tocar'
      : 'Em preparação';
    $('#song-subtitle').textContent = song.description;
    $('#bpm-label').textContent = `${Math.round(song.bpm * player.speed)} BPM`;
    let label = 'Vamos tocar';
    if (hasStarted) label = elapsed >= total ? 'Tocar de novo' : 'Continuar';
    if (!song.notes.length) label = 'Em breve';
    if (running) label = 'Pausar';
    if (starting) label = 'Preparando…';
    $('#play').innerHTML =
      `${icon(running ? 'pause' : 'play')}<span>${label}</span>`;
    $('#play').disabled = starting || !song.notes.length;
    $('#sound').setAttribute('aria-pressed', String(player.guide));
    if (running) {
      $('#audio-message').textContent = '';
      $('#stage-message').classList.add('hidden');
    }
    if (status === 'ready' || status === 'planned') {
      message(
        song.notes.length ? 'Sua vez!' : 'Em breve no xilofone',
        song.notes.length
          ? 'Siga as cores e toque no seu xilofone.'
          : 'Esta música já faz parte do repertório.',
      );
    }
    if (status === 'finished')
      message('Muito bem!', 'Que tal tocar mais uma vez?');
    const statuses = {
      ready: 'Prepare seu xilofone',
      planned: 'Em preparação',
      paused: 'Em pausa',
      finished: 'Música concluída',
    };
    if (statuses[status]) $('#play-status').textContent = statuses[status];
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
    highway.frame(0);
    $('#audio-message').textContent = '';
  });
  player.addEventListener('frame', () => {
    $('#play-status').textContent =
      player.elapsed < 0
        ? `Prepare as baquetas… ${Math.ceil(-player.elapsed)}`
        : 'Toque a cor quando ela chegar à linha';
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
      $('#dialog').open ||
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
