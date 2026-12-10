import './components/xylo-keys.js';
import './components/song-card.js';
import './components/note-highway.js';
import { CATALOG } from './data/songs.js';
import { loadCatalog } from './infrastructure/musicxml.js';
import { bindLyrics } from './features/lyrics/lyrics-view.js';
import { bindPreferences } from './features/preferences/preferences.js';
import { loadLibrary, bindLibrary } from './features/library/library.js';
import { Player } from './features/player/player.js';
import { bindPlayer } from './features/player/player-view.js';
import { bindHelp } from './features/help/help.js';
import { XyloAudio } from './infrastructure/audio.js';
import { createDialog } from './shared/dialog.js';
import { createNotice } from './shared/notice.js';

const sources = import.meta.glob('./data/scores/*.musicxml', {
  query: '?raw',
  import: 'default',
  eager: true,
});
const catalog = loadCatalog(CATALOG, sources);
const root = document;
const audio = new XyloAudio(root.querySelector('#guide-audio'));
const player = new Player(audio);
// Accessing localStorage itself may throw in restricted browser contexts.
const storage = {
  getItem: (key) => localStorage.getItem(key),
  setItem: (key, value) => localStorage.setItem(key, value),
};
const songs = loadLibrary(catalog, storage);
bindPreferences(player, storage);
const notice = createNotice(root.querySelector('#toast'));
const openDialog = createDialog(root, () => player.pause());
bindPlayer(root, player, notice);
bindLyrics(root.querySelector('#lyrics'), player);
bindHelp(root, openDialog);
player.select(songs[0]);
bindLibrary(root, songs, player);
window.addEventListener('pagehide', (event) => {
  if (!event.persisted) player.dispose();
});
