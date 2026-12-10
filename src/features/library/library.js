import { validateSong } from '../../domain/song.js';

export const STORAGE_KEY = 'xilo-club-songs-v1';

/** Read older local libraries without changing or deleting user data. */
export function loadLibrary(catalog, storage) {
  const songs = new Map(catalog.map((song) => [song.id, song]));
  try {
    const saved = JSON.parse(storage.getItem(STORAGE_KEY) || '[]');
    if (Array.isArray(saved)) {
      for (const item of saved) {
        try {
          const song = validateSong(item);
          if (song.notes.some(([key]) => key)) songs.set(song.id, song);
        } catch {
          // One invalid record must not prevent loading the remaining songs.
        }
      }
    }
  } catch {
    // Storage can be unavailable, disabled or contain an older invalid value.
  }
  return [...songs.values()];
}

export function filterSongs(songs, term) {
  const query = term.trim().toLocaleLowerCase('pt-BR');
  return songs.filter((song) =>
    `${song.title} ${song.artist} ${song.tag}`
      .toLocaleLowerCase('pt-BR')
      .includes(query),
  );
}

export function bindLibrary(root, songs, player) {
  const search = root.querySelector('#search');
  const list = root.querySelector('#song-list');
  function render() {
    list.replaceChildren();
    for (const song of filterSongs(songs, search.value)) {
      const card = document.createElement('song-card');
      card.song = song;
      const button = card.querySelector('button');
      const selected = song.id === player.song.id;
      button.classList.toggle('selected', selected);
      button.setAttribute('aria-pressed', String(selected));
      list.append(card);
    }
    if (!list.children.length) {
      const empty = document.createElement('p');
      empty.className = 'empty-list';
      empty.textContent = 'Nenhuma música encontrada.';
      list.append(empty);
    }
  }
  search.addEventListener('input', render);
  list.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-id]');
    if (!button) return;
    const song = songs.find((song) => song.id === button.dataset.id);
    if (song) {
      player.select(song);
      render();
    }
  });
  render();
}
