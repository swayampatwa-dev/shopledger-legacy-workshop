const test = require('node:test');
const assert = require('node:assert/strict');
const invoice = require('../lib/invoice');

test('invoice matches checkout for mixed HSN slabs and SAVE10', () => {
  const order = {
    items: [
      { sku: 'GRN-001', name: 'Rice', hsn: '1006', price: 640, qty: 1 },
      { sku: 'OIL-001', name: 'Oil', hsn: '1512', price: 190, qty: 2 }
    ],
    coupon: 'SAVE10'
  };

  const figures = invoice.computeInvoiceFigures(order);

  assert.equal(figures.subtotal, 1020);
  assert.equal(figures.discount, 102);
  assert.equal(figures.tax, 45.9);
  assert.equal(figures.total, 963.9);
  assert.deepEqual(figures.rows.map(row => row.gstPercent), [5, 5]);
});

test('invoice respects the coupon discount cap', () => {
  const figures = invoice.computeInvoiceFigures({
    items: [{ hsn: '1508', name: 'Oil', price: 1120, qty: 2 }],
    coupon: 'SAVE10'
  });

  assert.equal(figures.discount, 150);
  assert.equal(figures.tax, 104.5);
  assert.equal(figures.total, 2194.5);
});

test('invoice uses each item HSN slab instead of defaulting to 18 percent', () => {
  const figures = invoice.computeInvoiceFigures({
    items: [
      { hsn: '0902', name: 'Tea', price: 140, qty: 2 },
      { hsn: '0713', name: 'Dal', price: 165, qty: 2 }
    ],
    coupon: ''
  });

  assert.equal(figures.tax, 66.9);
  assert.equal(figures.total, 676.9);
  assert.deepEqual(figures.rows.map(row => row.gstPercent), [18, 5]);
});
