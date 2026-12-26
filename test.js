// Tests the report logic outside Google Sheets: node test.js
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const code = fs.readFileSync(path.join(__dirname, 'Code.gs'), 'utf8');
const { buildReport, sampleData } = new Function(code + '; return { buildReport, sampleData };')();

const { orders, stock } = sampleData();
const report = buildReport(orders, stock);
assert.deepStrictEqual(report.days, [
  { date: '2026-01-05', orders: 2, units: 12, sales: 500 },
  { date: '2026-01-06', orders: 1, units: 6, sales: 900 }
]);
assert.deepStrictEqual(report.items.map(i => [i.sku, i.left, i.status]),
  [['MUG', 2, 'REORDER'], ['PEN', 90, 'OK'], ['BAG', 5, 'OK']]);
assert.deepStrictEqual(report.unknown, []);

const extra = buildReport(orders.concat([
  { date: '2026-01-07', sku: 'CAP', qty: 1, price: 99, status: 'New' },
  { date: '2026-01-07', sku: 'MUG', qty: 5, price: 150, status: 'New' }
]), stock);
assert.deepStrictEqual(extra.unknown, ['CAP']);
assert.strictEqual(extra.items[0].status, 'CHECK STOCK');
console.log('All checks passed');
