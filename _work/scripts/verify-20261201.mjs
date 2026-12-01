import fs from 'node:fs';
const source = fs.readFileSync('_work/scripts/verify-20261022.mjs', 'utf8')
  .replaceAll('20261022', '20261201')
  .replaceAll('2026/10/22', '2026/12/01')
  .replaceAll('10/22', '12/01')
  .replaceAll("!== '四'", "!== '二'");
await import(`data:text/javascript,${encodeURIComponent(source)}`);
