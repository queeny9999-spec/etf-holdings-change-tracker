import fs from 'node:fs';

const source = fs.readFileSync('_work/scripts/verify-20261022.mjs', 'utf8')
  .replaceAll('20261022', '20261216')
  .replaceAll('10/22', '12/16')
  .replace("!== '四'", "!== '三'");

try {
  await import('data:text/javascript,' + encodeURIComponent(source));
} catch (error) {
  throw new Error(error.message);
}
