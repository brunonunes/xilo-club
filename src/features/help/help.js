import { KEYS } from '../../domain/keys.js';
const reference = `<div class="reference"><strong>Ordem das teclas</strong><p>Da tecla mais longa à mais curta: roxo, azul, turquesa, verde, amarelo, laranja, vermelho e vermelho escuro. Os números distinguem as duas teclas vermelhas.</p><div class="swatches">${KEYS.map((k) => `<i style="--key:${k.color}"></i>`).join('')}</div><p style="margin-top:12px">O áudio usa Dó maior (Dó, Ré, Mi, Fá, Sol, Lá, Si, Dó). Confira a afinação e a ordem das teclas do seu instrumento. Feliz Aniversário tem notas deslocadas de oitava para caber nas oito teclas.</p></div>`;

export function bindHelp(root, openDialog) {
  const $ = (selector) => root.querySelector(selector);
  $('#help').onclick = () =>
    openDialog(
      'Um pequeno guia para brincar',
      `<div class="help-content"><ol><li><strong>Escolha uma música.</strong> Todas as músicas já estão no repertório. Escolha uma que esteja pronta para tocar.</li><li><strong>Prepare o xilofone.</strong> Deixe a tecla roxa à esquerda. Toque em “Vamos tocar” e acompanhe a contagem.</li><li><strong>Siga a cor.</strong> Quando a nota chegar à linha, toque a tecla da mesma cor. Você pode diminuir a velocidade.</li></ol><p>Toque no seu xilofone de verdade. O site mostra as cores e toca a melodia para acompanhar. Você pode ligar ou desligar o som-guia nos controles.</p>${reference}</div>`,
    );
  $('#tuning').onclick = () =>
    openDialog(
      'Seu xilofone, cor por cor',
      `<div class="help-content">${reference}</div>`,
    );
}
