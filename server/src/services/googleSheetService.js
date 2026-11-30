const config = require('../config/env');
const logger = require('../utils/logger');

/**
 * Format registration object to match the exact 18-column header of the Google Sheet:
 * Timestamp,Segment,Full Name,Gender,Age,Mobile Number,Email Address,Emergency Contact,
 * JU Student,Department,Batch,Running Category,T-Shirt Size,Previous Experience,
 * Payable Fee (BDT),Payment Method,Transaction ID (TrxID),Sender Mobile Number
 */
const formatRegistrationRow = (reg) => {
  const timestamp = reg.createdAt
    ? new Date(reg.createdAt).toISOString()
    : new Date().toISOString();

  return [
    timestamp,
    reg.selectedSegment || (reg.runningCategory === '21.1K' ? 'Half Marathon (21.1K)' : '10k Run'),
    reg.fullName || '',
    reg.gender || '',
    reg.age || '',
    reg.mobileNumber || '',
    reg.email || '',
    reg.emergencyContact || '',
    reg.isJUStudent || 'No',
    reg.isJUStudent === 'Yes' ? (reg.department || '') : 'N/A',
    reg.isJUStudent === 'Yes' ? (reg.batch || '') : 'N/A',
    reg.runningCategory || '',
    reg.tShirtSize || '',
    reg.previousExperience || '',
    reg.amountBDT || 0,
    reg.paymentMethod || '',
    reg.transactionId || '',
    reg.senderNumber || '',
  ];
};

/**
 * Sync registration to Google Sheet via Webhook (Google Apps Script / Webhook Relay)
 * or Google Sheets API
 */
const syncRegistration = async (registration) => {
  const row = formatRegistrationRow(registration);

  const payload = {
    timestamp: row[0],
    segment: row[1],
    fullName: row[2],
    gender: row[3],
    age: row[4],
    mobileNumber: row[5],
    email: row[6],
    emergencyContact: row[7],
    isJUStudent: row[8],
    department: row[9],
    batch: row[10],
    runningCategory: row[11],
    tShirtSize: row[12],
    previousExperience: row[13],
    amountBDT: row[14],
    paymentMethod: row[15],
    transactionId: row[16],
    senderNumber: row[17],
    registrationId: registration.registrationId,
    row,
  };

  const webhookUrl = config.googleSheetWebhookUrl;

  if (!webhookUrl) {
    logger.info(
      `[Google Sheet Sync] Row prepared for ${registration.registrationId} (${registration.fullName}). ` +
      `Configure GOOGLE_SHEET_WEBHOOK_URL in .env to dispatch live row to Google Sheet: ${config.googleSheetUrl}`
    );
    return { success: true, pendingWebhook: true, row };
  }

  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(10000), // 10s timeout
    });

    if (response.ok) {
      logger.info(`[Google Sheet Sync Success] Registration ${registration.registrationId} appended to sheet.`);
      return { success: true, row };
    } else {
      const errText = await response.text();
      logger.warn(`[Google Sheet Sync Warning] Webhook responded with status ${response.status}: ${errText}`);
      return { success: false, status: response.status, error: errText, row };
    }
  } catch (error) {
    logger.warn(`[Google Sheet Sync Error] Failed to sync ${registration.registrationId}: ${error.message}`);
    return { success: false, error: error.message, row };
  }
};

module.exports = {
  formatRegistrationRow,
  syncRegistration,
};
