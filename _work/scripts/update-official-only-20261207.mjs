import fs from 'node:fs';

const targets = ['dist/index.html', 'outputs/index.html', 'outputs/etf-tracker-live.html'];
const date = '2026/12/07';
const shortDate = '12/07';
const priorDate = '12/04';
const weekday = '一';

function decode(value) {
  return value.replaceAll('&quot;', '"').replaceAll('&amp;', '&').replaceAll('&#39;', "'")
    .replaceAll('&lt;', '<').replaceAll('&gt;', '>');
}

function ymdSlash(value) {
  const m = String(value).match(/(\d{4})[-/](\d{2})[-/](\d{2})/);
  if (m) return `${m[1]}/${m[2]}/${m[3]}`;
  return value;
}

function pct(value, digits = 3) {
  return `${Number(value).toFixed(digits)}%`;
}

function parseEzmoney(file, code, name) {
  const html = fs.readFileSync(`_work/data/${file}`, 'utf8');
  const match = html.match(/<div id="DataAsset" data-content="([^"]*)"/);
  if (!match) throw new Error(`DataAsset missing: ${file}`);
  const assets = JSON.parse(decode(match[1]));
  const stock = assets.find((item) => item.AssetCode === 'ST');
  const nav = assets.find((item) => item.AssetCode === 'NAV');
  const perUnit = assets.find((item) => item.AssetCode === 'P_UNIT');
  const rows = stock.Details.filter((row) => row.AssetCode === 'ST').map((row) => [
    String(row.DetailCode).trim(), String(row.DetailName).trim(), String(Math.round(Number(row.Share))), pct(row.NavRate),
  ]);
  return {
    name, issuer: '統一投信', date: ymdSlash(stock.Details[0].TranDate), assetDate: ymdSlash(stock.Details[0].TranDate),
    nav: Number(perUnit.Value).toFixed(2), netAssets: String(nav.Value), units: String(assets.find((item) => item.AssetCode === 'OUT_UNIT').Value),
    stockWeight: nav?.Value && stock?.Value ? pct((Number(stock.Value) / Number(nav.Value)) * 100) : '',
    url: `https://www.ezmoney.com.tw/ETF/Fund/Info?FundCode=${code === '00981A' ? '49YTW' : '63YTW'}`, rows,
  };
}

function readConst(html, name, nextName) {
  const match = html.match(new RegExp(`const ${name}=([\\s\\S]*?);\\r?\\nconst ${nextName}=`));
  if (!match) throw new Error(`Cannot read ${name}`);
  return { text: match[1], value: Function(`"use strict"; return (${match[1]});`)() };
}

function readBefore(html, name, marker) {
  const start = html.indexOf(`const ${name}=`);
  if (start < 0) throw new Error(`Cannot read ${name}`);
  const valueStart = start + `const ${name}=`.length;
  const end = html.indexOf(marker, valueStart);
  if (end < 0) throw new Error(`Cannot find marker for ${name}`);
  const text = html.slice(valueStart, end).replace(/;\s*$/, '');
  return { text, value: Function(`"use strict"; return (${text});`)() };
}

function replaceConst(html, name, oldText, value) {
  return html.replace(`const ${name}=${oldText};`, `const ${name}=${JSON.stringify(value, null, 2)};`);
}

function holdings(rows) {
  return Object.fromEntries(rows.map(([code,, shares]) => [code, Number(shares)]));
}

function changes(next, prior) {
  const current = holdings(next);
  const previous = holdings(prior);
  const result = {};
  for (const code of new Set([...Object.keys(current), ...Object.keys(previous)])) {
    const delta = (current[code] || 0) - (previous[code] || 0);
    if (delta) result[code] = delta;
  }
  return result;
}

const fuhwa = JSON.parse(fs.readFileSync('_work/data/ETF23-20261207-alt.json', 'utf8'));
const official = {
  '00981A': parseEzmoney('ezmoney-49YTW-check-20261207.html', '00981A', '主動統一台股增長'),
  '00403A': parseEzmoney('ezmoney-63YTW-check-20261207.html', '00403A', '主動統一升級50'),
  '00991A': {
    name: '復華台灣未來50主動式ETF基金', issuer: '復華投信', date: fuhwa.date, assetDate: fuhwa.date,
    nav: fuhwa.nav, netAssets: fuhwa.netAssets, units: fuhwa.units, stockWeight: fuhwa.stockWeight,
    url: 'https://www.fhtrust.com.tw/ETF/etf_detail/ETF23#stockhold', rows: fuhwa.rows,
  },
};

for (const [code, fund] of Object.entries(official)) {
  if (fund.date !== date || !fund.rows?.length) throw new Error(`${code} not ready: ${fund.date}, ${fund.rows?.length || 0} rows`);
}

const html = fs.readFileSync(targets[0], 'utf8');
const dates = readConst(html, 'dates', 'days');
const days = readConst(html, 'days', 'source');
const source = readConst(html, 'source', 'archivedSource');
const verified = readConst(html, 'verifiedChanges', 'fundNotes');
const notes = readBefore(html, 'fundNotes', '\nwindow.MARKET_REPORT=');

if (dates.value[0] !== priorDate.replace(/^2026\//, '')) throw new Error(`Expected prior active date ${priorDate}`);
const priorSnapshots = structuredClone(source.value);
const names = Object.fromEntries(Object.entries(source.value).map(([code, fund]) => [code, new Map([
  ...fund.rows.map(([stock, name]) => [stock, name]), ...(fund.retiredRows || []).map(([stock, name]) => [stock, name]),
])]));

for (const code of Object.keys(official)) {
  verified.value[code][shortDate] = changes(official[code].rows, priorSnapshots[code].rows);
  source.value[code] = { ...source.value[code], ...official[code] };
  notes.value[code] = `${shortDate} 的持有股數與比重來自${code === '00991A' ? '復華' : '統一'}投信官網，${shortDate} 欄位為較 ${priorDate} 官網快照的實際股數異動。`;
}

dates.value = [shortDate, ...dates.value.filter((d) => d !== shortDate)].slice(0, 10);
days.value = [weekday, ...days.value].slice(0, 10);
for (const code of Object.keys(official)) {
  const held = new Set(official[code].rows.map(([stock]) => stock));
  const moved = new Set(dates.value.flatMap((day) => Object.keys(verified.value[code][day] || {})));
  source.value[code].retiredRows = [...moved].filter((stock) => !held.has(stock)).map((stock) => [stock, names[code].get(stock) || '', '0', '']);
}

let output = replaceConst(html, 'dates', dates.text, dates.value);
output = replaceConst(output, 'days', days.text, days.value);
output = replaceConst(output, 'source', source.text, source.value);
output = replaceConst(output, 'verifiedChanges', verified.text, verified.value);
output = replaceConst(output, 'fundNotes', notes.text, notes.value);
for (const file of targets) fs.writeFileSync(file, output, 'utf8');
fs.writeFileSync('_work/data/prior-success-20261207-official-only.json', JSON.stringify(priorSnapshots, null, 2));

console.log(JSON.stringify(Object.fromEntries(Object.entries(official).map(([code, fund]) => [code, {
  date: fund.date, rows: fund.rows.length, nav: fund.nav, stockWeight: fund.stockWeight,
  changed: Object.keys(verified.value[code][shortDate]).length,
}])), null, 2));
