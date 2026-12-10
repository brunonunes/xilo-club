import { readFileSync, readdirSync } from 'node:fs';
import { DOMParser } from '@xmldom/xmldom';
import { loadCatalog } from '../src/infrastructure/musicxml.js';

const directory = new URL('../src/data/scores/', import.meta.url);
const sources = Object.fromEntries(
  readdirSync(directory)
    .filter((name) => name.endsWith('.musicxml'))
    .map((name) => [name, readFileSync(new URL(name, directory), 'utf8')]),
);
export const SONGS = loadCatalog(sources, DOMParser);
