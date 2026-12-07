import fs from 'node:fs';
import crypto from 'node:crypto';

const files = ['dist/index.html', 'outputs/index.html', 'outputs/etf-tracker-live.html'];
const html = fs.readFileSync(files[0], 'utf8');
function extract(name, terminator) {
  const start = html.indexOf(`const ${name}=`);
  const valueStart = start + `const ${name}=`.length;
  const end = html.indexOf(terminator, valueStart);
  return Function(`"use strict"; return (${html.slice(valueStart, end)});`)();
}
const dates = extract('dates', ';\nconst days=');
const source = extract('source', ';\nconst archivedSource=');
const changes = extract('verifiedChanges', ';\nconst fundNotes=');
const amountMatch = html.match(/const xiaoyuAmounts=([\s\S]*?);\nfunction xiaoyuMetrics/);
const amounts = Function(`"use strict"; return (${amountMatch[1]});`)();
if (dates[0] !== '12/07') throw new Error(`active latest date is ${dates[0]}`);
for (const code of ['00981A', '00403A', '00991A']) {
  if (source[code].date !== '2026/12/07' || !source[code].rows.length) throw new Error(`${code} official source not current`);
  if (!Object.keys(changes[code]['12/07'] || {}).length) throw new Error(`${code} has no official change rows`);
  if (amounts[code].date !== '2026/12/04') throw new Error(`${code} stale amount was changed`);
}
if (!html.includes("data.js?v=20261204") || !html.includes("inst.json?v=20261204")) throw new Error('other Xiaoyu pages were changed');
const hashes = Object.fromEntries(files.map((file) => [file, crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex')]));
if (new Set(Object.values(hashes)).size !== 1) throw new Error('synced HTML files differ');
console.log(JSON.stringify({ dates: dates.slice(0, 3), changes: Object.fromEntries(['00981A', '00403A', '00991A'].map((code) => [code, Object.keys(changes[code]['12/07']).length])), amountsUnchanged: true, hashes }, null, 2));
