export const KEYS = [
  { name: 'Roxo', color: '#6943bf', dark: '#463082', note: 'Dó', hz: 261.63 },
  { name: 'Azul', color: '#247bd6', dark: '#1755a2', note: 'Ré', hz: 293.66 },
  {
    name: 'Turquesa',
    color: '#18a5a4',
    dark: '#087c7e',
    note: 'Mi',
    hz: 329.63,
  },
  { name: 'Verde', color: '#75b82c', dark: '#4a8615', note: 'Fá', hz: 349.23 },
  { name: 'Amarelo', color: '#e9cf30', dark: '#b89913', note: 'Sol', hz: 392 },
  { name: 'Laranja', color: '#f08b24', dark: '#c15a13', note: 'Lá', hz: 440 },
  {
    name: 'Vermelho',
    color: '#e64350',
    dark: '#b3243a',
    note: 'Si',
    hz: 493.88,
  },
  {
    name: 'Vermelho escuro',
    color: '#b82140',
    dark: '#831830',
    note: 'Dó agudo',
    hz: 523.25,
  },
];

// Visual order is independent of MusicXML key numbers and audio pitches.
export const KEY_LAYOUT = KEYS.map((key, index) => ({
  ...key,
  number: index + 1,
})).reverse();
export const keyColumn = (number) =>
  KEY_LAYOUT.findIndex((key) => key.number === number);
