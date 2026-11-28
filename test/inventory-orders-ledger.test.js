const test = require('node:test');
const assert = require('node:assert/strict');
const inventory = require('../lib/inventory');
const orders = require('../lib/orders');
const ledger = require('../lib/ledger');

test('inventory permits selling exactly the last sellable unit', () => {
  const products = [{ id: 1, name: 'Ghee', stock: 1, reserved: 0 }];
  assert.deepEqual(inventory.check(products, [{ id: 1, qty: 1 }]), { ok: true });
  inventory.reserve(products, [{ id: 1, qty: 1 }]);
  assert.equal(products[0].stock, 0);
});

test('inventory aggregates duplicate product lines before checking stock', () => {
  const products = [{ id: 1, name: 'Ghee', stock: 2, reserved: 0 }];
  assert.equal(inventory.check(products, [
    { id: 1, qty: 1 },
    { id: 1, qty: 2 }
  ]).ok, false);
  assert.equal(inventory.check(products, [
    { id: 1, qty: 1 },
    { id: 1, qty: 1 }
  ]).ok, true);
});

test('cancelling an order restores physical stock without changing reservations', () => {
  const db = {
    nextOrderId: 2,
    products: [{ id: 1, stock: 0, reserved: 3 }],
    orders: [{ id: 1, status: 'pending', paymentMode: 'cash', items: [{ id: 1, qty: 1 }], total: 10 }],
    customers: []
  };
  const result = orders.cancel(db, 1, 'test');
  assert.equal(result.ok, true);
  assert.equal(db.products[0].stock, 1);
  assert.equal(db.products[0].reserved, 3);
});

test('order listing sorts DD/MM/YYYY dates and filters inclusive ranges', () => {
  const db = { orders: [
    { id: 1001, date: '28/12/2021' },
    { id: 1004, date: '30/01/2022' },
    { id: 1008, date: '15/03/2022' }
  ] };
  assert.deepEqual(orders.list(db, {}).map(o => o.id), [1008, 1004, 1001]);
  assert.deepEqual(orders.list(db, { from: '2022-01-01', to: '2022-02-01' }).map(o => o.id), [1004]);
});

test('settlement converts input strings before adding to numeric totals', () => {
  const db = {
    nextSettlementId: 1,
    customers: [{ id: 1, name: 'Meera', openingBalance: 450, totalBilled: 1982.01, totalSettled: 1200 }],
    settlements: []
  };
  const result = ledger.recordSettlement(db, 1, '500', 'cash', 'test');
  assert.equal(result.ok, true);
  assert.equal(result.customer.totalSettled, 1700);
  assert.equal(result.customer.balance, 732.01);
  assert.equal(result.settlement.amount, 500);
});
