import { KEYS } from '../domain/keys.js';
export class XyloKeys extends HTMLElement {
  connectedCallback() {
    if (this.children.length) return;
    const readonly = this.hasAttribute('readonly');
    this.innerHTML = KEYS.map(
      (k, i) =>
        `<${readonly ? 'div' : 'button type="button"'} class="xylo-key" style="--key:${k.color};--shade:${k.dark};--length:${100 - i * 3}%" data-key="${i + 1}" ${readonly ? 'role="img"' : ''} aria-label="Tecla ${i + 1}, ${k.name}"><span class="screw"></span><b>${i + 1}</b><span class="key-note">${k.note}</span><span class="screw"></span></${readonly ? 'div' : 'button'}>`,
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
    const b = this.querySelector(`[data-key="${key}"]`);
    if (!b) return;
    b.classList.remove('lit');
    void b.offsetWidth;
    b.classList.add('lit');
    setTimeout(() => b.classList.remove('lit'), 220);
  }
}
customElements.define('xylo-keys', XyloKeys);
