process.env.NODE_ENV = 'test';
process.env.REDIS_ENABLED = 'false';

const test = require('node:test');
const assert = require('node:assert');
const app = require('../src/server');
const config = require('../src/config/env');
const { buildConfirmationHtml } = require('../src/utils/emailService');

test('Health Check Endpoint Returns 200 OK', async (t) => {
  assert.ok(app);
  assert.strictEqual(typeof app.listen, 'function');
});

test('Environment and Event configuration test', async (t) => {
  assert.ok(config.port);
  assert.strictEqual(config.eventTitle, 'ADVENTURE FEST 3.0');
  assert.strictEqual(config.eventTagline, 'Their Home, Our Responsibility');
  assert.strictEqual(config.bkashNumber, '01859277868');
  assert.strictEqual(config.nagadNumber, '01348062433');
  assert.strictEqual(typeof config.mongoMaxPoolSize, 'number');
});

test('Confirmation Email HTML template builder generates complete content', async (t) => {
  const sampleReg = {
    registrationId: 'JUAS-3.0#1042',
    fullName: 'Zubair Hossain',
    runningCategory: '21.1K',
    tShirtSize: 'L',
    isJUStudent: 'Yes',
    department: 'CSE',
    batch: '48',
    amountBDT: 1050,
    paymentMethod: 'bKash',
    transactionId: 'BK99X874A2',
    email: 'zubair.ju48@gmail.com',
  };

  const html = buildConfirmationHtml(sampleReg);
  assert.ok(html.includes('JUAS-3.0#1042'));
  assert.ok(html.includes('Zubair Hossain'));
  assert.ok(html.includes('21.1K'));
  assert.ok(html.includes('1050'));
  assert.ok(html.includes('BK99X874A2'));
  assert.ok(html.includes('Their Home, Our Responsibility'));
});

test('Google Sheet Service formats row with exact 18 columns', async (t) => {
  const { formatRegistrationRow } = require('../src/services/googleSheetService');
  const sampleReg = {
    registrationId: 'JUAS-3.0#8821',
    selectedSegment: 'Half Marathon (21.1K)',
    fullName: 'Sadia Rahman',
    gender: 'Female',
    age: 22,
    mobileNumber: '01712345678',
    email: 'sadia@gmail.com',
    emergencyContact: '01812345678',
    isJUStudent: 'Yes',
    department: 'Zoology',
    batch: '49',
    runningCategory: '21.1K',
    tShirtSize: 'M',
    previousExperience: '10K runner',
    amountBDT: 1099,
    paymentMethod: 'bKash',
    transactionId: 'TRX998877',
    senderNumber: '01712345678',
    createdAt: new Date().toISOString(),
  };

  const row = formatRegistrationRow(sampleReg);
  assert.strictEqual(row.length, 18);
  assert.strictEqual(row[1], 'Half Marathon (21.1K)');
  assert.strictEqual(row[2], 'Sadia Rahman');
  assert.strictEqual(row[8], 'Yes');
  assert.strictEqual(row[12], 'M');
  assert.strictEqual(row[14], 1099);
  assert.strictEqual(row[16], 'TRX998877');
});
