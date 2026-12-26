# Order and stock sheet

![tests](https://github.com/i-jaykumarverma/order-stock-sheet/actions/workflows/tests.yml/badge.svg)

A Google Sheet for a small shop or online store. One click turns the order list into a daily sales summary and a stock list.

| SKU | Item | Sold | Left | Status |
|---|---|---|---|---|
| MUG | Coffee mug | 8 | 2 | REORDER |
| PEN | Blue pen | 10 | 90 | OK |
| BAG | Cotton bag | 0 | 5 | OK |

The table shows the sample data. It is made up.

## Set it up

1. Create a new Google Sheet and open **Extensions > Apps Script**.
2. Paste the content of `Code.gs` and save.
3. Reload the sheet. A **Shop tools** menu appears.
4. Click **Add sample data**, then **Update daily report**. Google asks for permission the first time.

To use your own data, keep the same column names in the Orders and Stock sheets.

## How it decides

- **REORDER**: stock left is at or below the reorder level
- **CHECK STOCK**: more units sold than were in stock
- **CHECK SKU**: an order has a SKU that is not in the Stock sheet
- Cancelled orders are not counted

## Tests

`test.js` checks the calculations with Node.js: `node test.js`

## Limits

The report updates when you click the menu. Returns and purchases are not tracked.
