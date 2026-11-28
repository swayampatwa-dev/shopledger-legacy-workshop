# ShopLedger instructions

- Stack: Node.js with Express and a JSON data store in `data/db.json`.
- Modules: `lib/pricing.js` owns checkout totals, `lib/invoice.js` renders invoices, `lib/tax.js` resolves HSN slabs, and `routes/` exposes the app APIs.
- Commands: `npm start` runs the app; `node --test` runs tests.
- Write characterization tests before changing behaviour.
- Change only the module related to the ticket.
- Tests must use in-memory fixtures and never touch `data/db.json`.
- Add no dependencies.
