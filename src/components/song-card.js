import { escapeHTML, icon } from '../shared/html.js';
export class SongCard extends HTMLElement {
  set song(s) {
    this._song = s;
    this.render();
  }
  render() {
    const s = this._song;
    if (!s) return;
    this.innerHTML = `<button class="song-card ${s.notes.length ? '' : 'planned'}" data-id="${escapeHTML(s.id)}"><span class="song-art art-${s.emoji}">${icon(s.emoji)}</span><span class="song-copy"><strong>${escapeHTML(s.title)}</strong><span>${escapeHTML(s.artist)}</span></span><span class="song-status">${s.notes.length ? icon('play') : icon('music')}</span></button>`;
  }
}
customElements.define('song-card', SongCard);
