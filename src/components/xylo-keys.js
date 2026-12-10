import { KEYS } from '../domain/keys.js';
export class XyloKeys extends HTMLElement {
  constructor() {
    super();
    this.flashes = new Map();
  }
  connectedCallback() {
    if (this.children.length) return;
    const readonly = this.hasAttribute('readonly');
    this.innerHTML = KEYS.map(
      (k, i) =>
        `<${readonly ? 'div' : 'button type="button"'} class="xylo-key" style="--key:${k.color};--shade:${k.dark};--length:${79 + i * 3}%" data-key="${i + 1}" ${readonly ? 'role="img"' : ''} aria-label="Tecla ${i + 1}, ${k.name}"><span class="screw"></span><b>${i + 1}</b><span class="key-note">${k.note}</span><span class="screw"></span></${readonly ? 'div' : 'button'}>`,
    ).join('');
    if (!readonly)
      this.addEventListener('click', (e) => {
        const b = e.target.closest('[data-key]');
        if (b)
          this.dispatchEvent(
            new CustomEvent('strike', {
              detail: Number(b.dataset.key),
              bubbles: true,
            }),
          );
      });
  }
  flash(key) {
    const bar = this.querySelector(`[data-key="${key}"]`);
    if (!bar) return;
    clearTimeout(this.flashes.get(key));
    bar.classList.add('lit');
    this.flashes.set(
      key,
      setTimeout(() => {
        bar.classList.remove('lit');
        this.flashes.delete(key);
      }, 220),
    );
  }
  clear() {
    for (const timer of this.flashes.values()) clearTimeout(timer);
    this.flashes.clear();
    this.querySelectorAll('.lit').forEach((bar) => bar.classList.remove('lit'));
  }
  disconnectedCallback() {
    this.clear();
  }
}
customElements.define('xylo-keys', XyloKeys);
