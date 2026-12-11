import fs from 'node:fs';

const mi = JSON.parse(fs.readFileSync('_work/data/twse-mi-index-20261211.json', 'utf8'));
if (mi.stat !== 'OK' || mi.date !== '20261211' || !mi.tables?.some(table => table.data?.length)) {
  throw new Error('TWSE 2026/12/11 trading-day evidence missing');
}

const source = fs.readFileSync('_work/scripts/check-20261022-inputs.mjs', 'utf8')
  .replaceAll('20261022', '20261211')
  .replaceAll('2026/10/22', '2026/12/11')
  .replace(/^const calendar = [\s\S]*?(?=^const fuhwa = )/m, '')
  .replace('const result = {', [
    "if (!rows.length || rows.some(row => row.TranDate?.slice(0, 10).replaceAll('-', '/') !== date ||",
    "    !row.DetailCode || !row.DetailName || !Number.isSafeInteger(Number(row.Share)) || Number(row.Share) <= 0 ||",
    "    row.NavRate == null || !Number.isFinite(Number(row.NavRate)))) throw new Error(code + ' has incomplete official holdings');",
    "if (new Set(rows.map(row => row.DetailCode)).size !== rows.length) throw new Error(code + ' has duplicate holdings');",
    'const result = {',
  ].join('\n'));

try {
  await import('data:text/javascript,' + encodeURIComponent(source));
} catch (error) {
  throw new Error(error.message);
}

const { rows } = JSON.parse(fs.readFileSync('_work/data/ETF23-20261211-alt.json', 'utf8'));
if (new Set(rows.map(([code]) => code)).size !== rows.length || rows.some(([code, name, shares, weight]) =>
  !code || !name || !Number.isSafeInteger(Number(shares)) || Number(shares) <= 0 ||
  !weight || !Number.isFinite(Number(weight.replace('%', ''))))) {
  throw new Error('00991A has incomplete or duplicate official holdings');
}
