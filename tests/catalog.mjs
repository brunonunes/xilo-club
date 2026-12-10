import { readFileSync } from 'node:fs';
import { DOMParser } from '@xmldom/xmldom';
import { CATALOG } from '../src/data/songs.js';
import { loadCatalog } from '../src/infrastructure/musicxml.js';

const sources = Object.fromEntries(
  CATALOG.map((item) => [
    `./data/scores/${item.score}`,
    readFileSync(
      new URL(`../src/data/scores/${item.score}`, import.meta.url),
      'utf8',
    ),
  ]),
);
export const SONGS = loadCatalog(CATALOG, sources, DOMParser);
