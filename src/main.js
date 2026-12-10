import './components/xylo-keys.js';
import './components/song-card.js';
import './components/note-highway.js';
import { SONGS } from './data/songs.js';
import { loadLibrary, bindLibrary } from './features/library/library.js';
import { Player } from './features/player/player.js';
import { bindPlayer } from './features/player/player-view.js';
import { bindHelp } from './features/help/help.js';
import { XyloAudio } from './infrastructure/audio.js';
import { createDialog } from './shared/dialog.js';
import { createNotice } from './shared/notice.js';

const root = document;
const audio = new XyloAudio(root.querySelector('#guide-audio'));
const player = new Player(audio);
// Accessing localStorage itself may throw in restricted browser contexts.
const songs = loadLibrary(SONGS, {
  getItem: (key) => localStorage.getItem(key),
});
const notice = createNotice(root.querySelector('#toast'));
const openDialog = createDialog(root, () => player.pause());
bindPlayer(root, player, notice);
bindHelp(root, openDialog);
player.select(songs[0]);
bindLibrary(root, songs, player);
window.addEventListener('pagehide', (event) => {
  if (!event.persisted) player.dispose();
});
