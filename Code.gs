/**
 * Order and stock sheet: daily report for a small shop.
 * Sheets needed: "Orders" and "Stock". The script creates "Daily report".
 */
const ORDERS_SHEET = 'Orders';
const STOCK_SHEET = 'Stock';
const REPORT_SHEET = 'Daily report';

function onOpen() {
  SpreadsheetApp.getUi().createMenu('Shop tools')
    .addItem('Add sample data', 'addSampleData')
    .addItem('Update daily report', 'updateDailyReport')
    .addToUi();
}

/** Orders per day, and stock left after orders. Cancelled orders are not counted. */
function buildReport(orders, stock) {
  const days = {};
  const sold = {};
  orders.forEach(function (o) {
    if (String(o.status).trim().toLowerCase() === 'cancelled') return;
    const qty = Number(o.qty);
    const day = days[o.date] || (days[o.date] = { date: o.date, orders: 0, units: 0, sales: 0 });
    day.orders += 1;
    day.units += qty;
    day.sales += qty * Number(o.price);
    sold[o.sku] = (sold[o.sku] || 0) + qty;
  });
  const known = {};
  const items = stock.map(function (s) {
    known[s.sku] = true;
    const left = Number(s.opening) - (sold[s.sku] || 0);
    const status = left < 0 ? 'CHECK STOCK' : left <= Number(s.reorder_at) ? 'REORDER' : 'OK';
    return { sku: s.sku, item: s.item, sold: sold[s.sku] || 0, left: left, status: status };
  });
  return {
    days: Object.keys(days).sort().map(function (d) { return days[d]; }),
    items: items,
    unknown: Object.keys(sold).filter(function (sku) { return !known[sku]; })
  };
}

/** Rows below the header as objects. Blank rows are skipped and dates become yyyy-MM-dd. */
function readRows(book, name) {
  const sheet = book.getSheetByName(name);
  if (!sheet) throw new Error('Sheet not found: ' + name);
  const values = sheet.getDataRange().getValues();
  const head = values.shift();
  return values
    .filter(function (row) { return row.some(function (v) { return v !== ''; }); })
    .map(function (row) {
      const out = {};
      head.forEach(function (h, i) {
        out[h] = row[i] instanceof Date
          ? Utilities.formatDate(row[i], book.getSpreadsheetTimeZone(), 'yyyy-MM-dd') : row[i];
      });
      return out;
    });
}

function updateDailyReport() {
  const book = SpreadsheetApp.getActive();
  const report = buildReport(readRows(book, ORDERS_SHEET), readRows(book, STOCK_SHEET));
  const rows = [['Date', 'Orders', 'Units', 'Sales', '']]
    .concat(report.days.map(function (d) { return [d.date, d.orders, d.units, d.sales, '']; }))
    .concat([['', '', '', '', ''], ['SKU', 'Item', 'Sold', 'Left', 'Status']])
    .concat(report.items.map(function (i) { return [i.sku, i.item, i.sold, i.left, i.status]; }))
    .concat(report.unknown.map(function (sku) { return [sku, 'Not in Stock sheet', '', '', 'CHECK SKU']; }));
  const sheet = book.getSheetByName(REPORT_SHEET) || book.insertSheet(REPORT_SHEET);
  sheet.clear();
  sheet.getRange(1, 1, rows.length, 5).setValues(rows);
  [1, report.days.length + 3].forEach(function (r) {
    sheet.getRange(r, 1, 1, 5).setFontWeight('bold').setBackground('#1f4e5f').setFontColor('#ffffff');
  });
}

/** Creates the two input sheets. Stops if they already exist, so real data is never replaced. */
function addSampleData() {
  const book = SpreadsheetApp.getActive();
  if (book.getSheetByName(ORDERS_SHEET) || book.getSheetByName(STOCK_SHEET)) {
    throw new Error('Orders or Stock sheet already exists. Nothing was changed.');
  }
  const data = sampleData();
  [[ORDERS_SHEET, data.orders], [STOCK_SHEET, data.stock]].forEach(function (pair) {
    const head = Object.keys(pair[1][0]);
    const rows = [head].concat(pair[1].map(function (o) { return head.map(function (h) { return o[h]; }); }));
    book.insertSheet(pair[0]).getRange(1, 1, rows.length, head.length).setValues(rows);
  });
}

function sampleData() {
  const order = function (id, date, sku, qty, price, status) {
    return { order_id: id, date: date, sku: sku, qty: qty, price: price, status: status };
  };
  return {
    orders: [
      order('S-1', '2026-01-05', 'MUG', 2, 150, 'Delivered'),
      order('S-2', '2026-01-05', 'PEN', 10, 20, 'Delivered'),
      order('S-3', '2026-01-06', 'MUG', 6, 150, 'Shipped'),
      order('S-4', '2026-01-06', 'BAG', 1, 400, 'Cancelled')
    ],
    stock: [
      { sku: 'MUG', item: 'Coffee mug', opening: 10, reorder_at: 3 },
      { sku: 'PEN', item: 'Blue pen', opening: 100, reorder_at: 20 },
      { sku: 'BAG', item: 'Cotton bag', opening: 5, reorder_at: 2 }
    ]
  };
}
