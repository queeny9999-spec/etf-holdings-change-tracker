import fs from 'node:fs';
const check = 'file:///D:/workspace/P002_etf-holdings-change-tracker/_work/scripts/check-20261204-inputs.mjs';
const source = fs.readFileSync('_work/scripts/update-all-20261022.mjs', 'utf8')
  .replace("import './check-20261022-inputs.mjs';", `await import('${check}');`)
  .replaceAll('20261022', '20261204')
  .replaceAll('2026/10/22', '2026/12/04')
  .replaceAll('10/22', '12/04')
  .replaceAll("const priorDate = '10/21'", "const priorDate = '12/03'")
  .replaceAll("const weekday = '四'", "const weekday = '五'");
await import(`data:text/javascript,${encodeURIComponent(source)}`);
