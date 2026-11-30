import fs from 'node:fs';
const source = fs.readFileSync('_work/scripts/verify-20261022.mjs', 'utf8')
  .replaceAll('20261022', '20261130')
  .replaceAll('2026/10/22', '2026/11/30')
  .replaceAll('10/22', '11/30')
  .replaceAll("!== '四'", "!== '一'");
await import(`data:text/javascript,${encodeURIComponent(source)}`);
