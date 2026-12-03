import fs from 'node:fs';
const source = fs.readFileSync('_work/scripts/verify-20261022.mjs', 'utf8')
  .replaceAll('20261022', '20261203')
  .replaceAll('2026/10/22', '2026/12/03')
  .replaceAll('10/22', '12/03')
  .replaceAll("!== '四'", "!== '四'");
await import(`data:text/javascript,${encodeURIComponent(source)}`);
