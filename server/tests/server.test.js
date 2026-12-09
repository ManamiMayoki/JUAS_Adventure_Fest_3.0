process.env.NODE_ENV = 'test';
process.env.REDIS_ENABLED = 'false';

const test = require('node:test');
const assert = require('node:assert');
const app = require('../src/server');
const config = require('../src/config/env');
const { buildConfirmationHtml } = require('../src/utils/emailService');
const { formatRegistrationRow, isSheetsConfigured, getDhakaTimestamp } = require('../src/services/googleSheetService');

test('Health Check and Express App Initialization', async (t) => {
  assert.ok(app);
  assert.strictEqual(typeof app.listen, 'function');
});

test('Environment and Event configuration test', async (t) => {
  assert.ok(config.port);
  assert.strictEqual(config.eventTitle, 'ADVENTURE FEST 3.0');
  assert.strictEqual(config.eventTagline, 'Their Home, Our Responsibility');
  assert.strictEqual(config.bkashNumber, '01315605260');
  assert.strictEqual(config.nagadNumber, '01348062433');
  assert.strictEqual(config.googleSheetId, '1Lwr-Y1GpwE84E98wPmAcuLZvte-RB2Vgcq1xz-w0VJE');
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
    amountBDT: 1099,
    paymentMethod: 'bKash',
    transactionId: 'BK99X874A2',
    email: 'zubair.ju48@gmail.com',
  };

  const html = buildConfirmationHtml(sampleReg);
  assert.ok(html.includes('JUAS-3.0#1042'));
  assert.ok(html.includes('Zubair Hossain'));
  assert.ok(html.includes('21.1K'));
  assert.ok(html.includes('1099'));
  assert.ok(html.includes('BK99X874A2'));
  assert.ok(html.includes('Their Home, Our Responsibility'));
});

test('Google Sheet Service formats row with 21 columns including audit and sync status', async (t) => {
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
    pricingTier: 'Early Bird',
    createdAt: new Date().toISOString(),
  };

  const row = formatRegistrationRow(sampleReg, 'SYNCED');
  assert.strictEqual(row.length, 21);
  assert.strictEqual(row[1], 'Half Marathon (21.1K)');
  assert.strictEqual(row[2], 'Sadia Rahman');
  assert.strictEqual(row[8], 'Yes');
  assert.strictEqual(row[12], 'M');
  assert.strictEqual(row[14], 1099);
  assert.strictEqual(row[16], 'TRX998877');
  assert.strictEqual(row[18], 'JUAS-3.0#8821'); // Registration ID
  assert.strictEqual(row[19], 'Early Bird');    // Pricing Tier
  assert.strictEqual(row[20], 'SYNCED');        // Sync Status
  assert.ok(row[0].includes('UTC+6'));          // Dhaka UTC+6 timestamp
});

test('Google Sheets configuration check evaluates properly', async (t) => {
  const configured = isSheetsConfigured();
  assert.strictEqual(typeof configured, 'boolean');
});

test('Google Sheets Webhook syncRegistration handles unconfigured state gracefully', async (t) => {
  const { syncRegistration } = require('../src/services/googleSheetService');
  const sampleReg = {
    registrationId: 'JUAS-3.0#1111',
    fullName: 'Test Participant',
    selectedSegment: '10k Run',
    runningCategory: '10k Run',
    amountBDT: 999,
  };

  const result = await syncRegistration(sampleReg);
  assert.ok(result);
  assert.ok(Array.isArray(result.row));
});

test('Email service accurately reports unconfigured SMTP rather than simulating false success', async (t) => {
  const { isSmtpConfigured, sendConfirmationEmail } = require('../src/utils/emailService');
  assert.strictEqual(typeof isSmtpConfigured(), 'boolean');

  if (!isSmtpConfigured()) {
    const emailRes = await sendConfirmationEmail({
      registrationId: 'JUAS-3.0#1234',
      fullName: 'Test Runner',
      email: 'runner@example.com',
      runningCategory: '10k Run',
      tShirtSize: 'L',
      isJUStudent: 'No',
      amountBDT: 999,
      paymentMethod: 'bKash',
      transactionId: 'TRX123456',
    });
    assert.strictEqual(emailRes.success, false);
    assert.strictEqual(emailRes.skipped, true);
  }
});
