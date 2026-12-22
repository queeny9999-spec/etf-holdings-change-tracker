import fs from 'node:fs';

await import('./check-20261222-inputs.mjs');
const source = fs.readFileSync('_work/scripts/update-all-20261022.mjs', 'utf8')
  .replace("import './check-20261022-inputs.mjs';", '')
  .replaceAll('20261022', '20261222')
  .replaceAll('10/22', '12/22')
  .replace("const priorDate = '10/21'", "const priorDate = '12/21'")
  .replace("const weekday = '四'", "const weekday = '二'");

try {
  await import('data:text/javascript,' + encodeURIComponent(source));
} catch (error) {
  throw new Error(error.message);
}
