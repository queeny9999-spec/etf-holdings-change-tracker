import fs from 'node:fs';

const source = fs.readFileSync('_work/scripts/verify-20261022.mjs', 'utf8')
  .replaceAll('20261022', '20261208')
  .replaceAll('10/22', '12/08')
  .replace("!== '四'", "!== '二'");

try {
  await import('data:text/javascript,' + encodeURIComponent(source));
} catch (error) {
  throw new Error(error.message);
}
