import './xylo-keys.js';
import { KEYS } from '../domain/keys.js';
export class NoteHighway extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `<div class="highway-track"><div class="lanes">${KEYS.map((key, index) => `<div class="lane" style="--key:${key.color}" data-lane="${index + 1}"></div>`).join('')}</div><div class="falling-notes"></div></div><xylo-keys readonly aria-label="Cores do xilofone físico"></xylo-keys>`;
    this.pool = this.querySelector('.falling-notes');
    this.keys = this.querySelector('xylo-keys');
    this.setNotes([]);
  }
  setNotes(events) {
    this.keys.clear();
    this.events = events;
    this.pool.replaceChildren();
    this.visible = new Map();
  }
  flash(key) {
    this.keys.flash(key);
  }
  frame(time, lead = 3.4) {
    for (const [i, el] of this.visible) {
      if (this.events[i].at < time - 0.32 || this.events[i].at > time + lead) {
        el.remove();
        this.visible.delete(i);
      }
    }
    this.events?.forEach((n, i) => {
      if (!n.key || n.at < time - 0.32 || n.at > time + lead) return;
      let el = this.visible.get(i);
      if (!el) {
        el = document.createElement('div');
        el.className = 'falling-note';
        el.style.setProperty('--key', KEYS[n.key - 1].color);
        el.style.left = `${(n.key - 1) * 12.5}%`;
        el.innerHTML = `<span>${n.key}</span>`;
        this.pool.append(el);
        this.visible.set(i, el);
      }
      el.style.top = `${(1 - (n.at - time) / lead) * 100}%`;
      el.classList.toggle('passing', n.at <= time);
    });
  }
}
customElements.define('note-highway', NoteHighway);
