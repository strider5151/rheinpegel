// Ergänzt verlauf.csv um die fertigen Tage der letzten 31 Tage aus PEGELONLINE.
// Schon vorhandene Tage in diesem Zeitraum werden ersetzt, damit nachträgliche Korrekturen ankommen.
import { readFile, writeFile } from 'node:fs/promises';

const FILE = new URL('../verlauf.csv', import.meta.url);
const API = 'https://www.pegelonline.wsv.de/webservices/rest-api/v2/stations/593647aa-9fea-43ec-a7d6-6476a76ae868/W/measurements.json?start=';
const FULL_DAY = 90;   // von 96 Messwerten, am Tag der Zeitumstellung sind es 92

const bonn = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Berlin' });
const today = bonn.format(new Date());

async function load(tries = 3) {
  // 31 Tage zurück, ab Mitternacht
  const start = bonn.format(new Date(Date.now() - 31 * 864e5)) + 'T00:00:00Z';
  try {
    const res = await fetch(API + start, { signal: AbortSignal.timeout(60000) });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return await res.json();
  } catch (e) {
    if (tries <= 1) throw e;
    console.warn(e.message + ', neuer Versuch in 60 s');
    await new Promise(done => setTimeout(done, 60000));
    return load(tries - 1);
  }
}

const days = new Map();
for (const { timestamp, value } of await load()) {
  if (typeof value !== 'number') continue;
  const date = timestamp.slice(0, 10), time = timestamp.slice(11, 16);
  const o = days.get(date);
  if (!o) { days.set(date, { n: 1, min: value, minT: time, max: value, maxT: time }); continue; }
  o.n++;
  if (value < o.min) { o.min = value; o.minT = time; }
  if (value > o.max) { o.max = value; o.maxT = time; }
}
if (!days.size) throw new Error('PEGELONLINE hat keine Messwerte geliefert');

// Heute ist noch nicht fertig, der erste Tag oft angeschnitten
const first = [...days.keys()].sort()[0];
days.delete(today);
if (days.get(first)?.n < FULL_DAY) days.delete(first);

const [head, ...lines] = (await readFile(FILE, 'utf8')).trim().split('\n');
const rows = new Map(lines.map(line => [line.slice(0, 10), line]));
let changed = 0;
for (const [d, o] of days) {
  const line = [d, o.min, o.minT, o.max, o.maxT].join();
  if (rows.get(d) !== line) { rows.set(d, line); changed++; }
}
if (changed) await writeFile(FILE, [head, ...[...rows.keys()].sort().map(d => rows.get(d))].join('\n') + '\n');
console.log(`${changed} Tage neu oder geändert, Verlauf bis ${[...rows.keys()].sort().pop()}`);
