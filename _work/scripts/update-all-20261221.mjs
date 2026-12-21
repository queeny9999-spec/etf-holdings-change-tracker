import fs from 'node:fs';

await import('./check-20261221-inputs.mjs');
const source = fs.readFileSync('_work/scripts/update-all-20261022.mjs', 'utf8')
  .replace("import './check-20261022-inputs.mjs';", '')
  .replaceAll('20261022', '20261221')
  .replaceAll('10/22', '12/21')
  .replace("const priorDate = '10/21'", "const priorDate = '12/18'")
  .replace("const weekday = '四'", "const weekday = '一'");

try {
  await import('data:text/javascript,' + encodeURIComponent(source));
} catch (error) {
  throw new Error(error.message);
}
