function parsePrice(raw) {
  const n = raw.trim().replace(',', '.');
  return /^\d{1,7}(\.\d{1,2})?$/.test(n) ? Number(n) : 0;
}

const cents = (n) => Math.round(n * 100);
const balance = (goal) => goal.history.reduce((n, m) => n + cents(m.amount), 0) / 100;

module.exports = { parsePrice, cents, balance };
