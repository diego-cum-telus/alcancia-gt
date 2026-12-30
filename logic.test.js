const test = require('node:test');
const assert = require('node:assert/strict');
const { parsePrice, cents, balance } = require('./logic');

// Test parsePrice with valid inputs
test('parsePrice handles valid inputs', () => {
  assert.strictEqual(parsePrice('123.45'), 123.45);
  assert.strictEqual(parsePrice('123,45'), 123.45);
  assert.strictEqual(parsePrice('  123.45  '), 123.45);
});

// Test parsePrice with invalid inputs
test('parsePrice handles invalid inputs', () => {
  assert.strictEqual(parsePrice('abc'), 0);
  assert.strictEqual(parsePrice('123.456'), 0);
  assert.strictEqual(parsePrice('12345678'), 0);
});

// Test cents function
test('cents converts to cents correctly', () => {
  assert.strictEqual(cents(123.45), 12345);
  assert.strictEqual(cents(123.456), 12346);
});

// Test balance function
test('balance calculates balance correctly', () => {
  const goal = {
    history: [{ amount: 100.0 }, { amount: 50.0 }, { amount: 25.5 }],
  };
  assert.strictEqual(balance(goal), 175.5);
});
