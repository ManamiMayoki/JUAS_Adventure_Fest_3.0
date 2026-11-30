const { google } = require('googleapis');
const config = require('../config/env');
const logger = require('../utils/logger');

let sheetsClient = null;

/**
 * Format timestamp in UTC+6 (Bangladesh Standard Time - Asia/Dhaka)
 */
const getDhakaTimestamp = (date = new Date()) => {
  try {
    const d = new Date(date);
    if (isNaN(d.getTime())) return new Date().toISOString();
    
    const formatter = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Dhaka',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
    const parts = formatter.formatToParts(d).reduce((acc, part) => {
      acc[part.type] = part.value;
      return acc;
    }, {});
    return `${parts.year}-${parts.month}-${parts.day} ${parts.hour}:${parts.minute}:${parts.second} (UTC+6)`;
  } catch (err) {
    return new Date().toISOString();
  }
};

/**
 * Format registration object to match the Google Sheet layout:
 * Columns 1-18:
 * Timestamp,Segment,Full Name,Gender,Age,Mobile Number,Email Address,Emergency Contact,
 * JU Student,Department,Batch,Running Category,T-Shirt Size,Previous Experience,
 * Payable Fee (BDT),Payment Method,Transaction ID (TrxID),Sender Mobile Number
 * Columns 19-21 (Audit & Sync extension):
 * Registration ID,Pricing Tier,Sync Status
 */
const formatRegistrationRow = (reg, syncStatus = 'SYNCED') => {
  const timestamp = getDhakaTimestamp(reg.createdAt || new Date());
  const segment = reg.selectedSegment || 
    (reg.runningCategory === '21.1K' ? 'Half Marathon (21.1K)' : 
     reg.runningCategory === '10K' ? '10k Run' : (reg.runningCategory || 'Running'));

  return [
    timestamp,                                                      // 1. Timestamp (UTC+6)
    segment,                                                        // 2. Segment
    reg.fullName || '',                                             // 3. Full Name
    reg.gender || '',                                               // 4. Gender
    reg.age || '',                                                  // 5. Age
    reg.mobileNumber || '',                                         // 6. Mobile Number
    reg.email || '',                                                // 7. Email Address
    reg.emergencyContact || '',                                     // 8. Emergency Contact
    reg.isJUStudent || 'No',                                        // 9. JU Student
    reg.isJUStudent === 'Yes' ? (reg.department || '') : 'N/A',     // 10. Department
    reg.isJUStudent === 'Yes' ? (reg.batch || '') : 'N/A',          // 11. Batch
    reg.runningCategory || '',                                      // 12. Running Category
    reg.tShirtSize || '',                                           // 13. T-Shirt Size
    reg.previousExperience || '',                                   // 14. Previous Experience
    reg.amountBDT || 0,                                             // 15. Payable Fee (BDT)
    reg.paymentMethod || '',                                        // 16. Payment Method
    reg.transactionId || '',                                        // 17. Transaction ID (TrxID)
    reg.senderNumber || '',                                         // 18. Sender Mobile Number
    reg.registrationId || '',                                       // 19. Registration ID
    reg.pricingTier || 'Early Bird',                                // 20. Pricing Tier
    syncStatus,                                                     // 21. Sync Status
  ];
};

/**
 * Initialize or get Google Sheets API client with JWT service account
 */
const getSheetsClient = () => {
  if (sheetsClient) return sheetsClient;

  const email = config.googleServiceAccountEmail;
  let privateKey = config.googlePrivateKey;

  if (!email || !privateKey) {
    return null;
  }

  try {
    // Normalize escaped linebreaks commonly encountered in Render/Heroku environment variables
    privateKey = privateKey.replace(/\\n/g, '\n');

    const auth = new google.auth.JWT({
      email,
      key: privateKey,
      scopes: ['https://www.googleapis.com/auth/spreadsheets'],
    });

    sheetsClient = google.sheets({ version: 'v4', auth });
    return sheetsClient;
  } catch (err) {
    logger.error(`[Google Sheet Auth Error] Failed to initialize Google Sheets client: ${err.message}`);
    return null;
  }
};

/**
 * Check if Google Sheets integration is configured
 */
const isSheetsConfigured = () => {
  const hasServiceAccount = Boolean(
    config.googleServiceAccountEmail &&
    config.googlePrivateKey &&
    config.googleSheetId
  );
  const hasWebhook = Boolean(config.googleSheetWebhookUrl);
  return hasServiceAccount || hasWebhook;
};

/**
 * Append row via Google Sheets API (v4)
 */
const appendViaSheetsApi = async (row) => {
  const client = getSheetsClient();
  if (!client) {
    throw new Error('Google Sheets API client not initialized (missing credentials)');
  }

  const spreadsheetId = config.googleSheetId;
  if (!spreadsheetId) {
    throw new Error('GOOGLE_SHEETS_SPREADSHEET_ID is not configured');
  }

  const response = await client.spreadsheets.values.append({
    spreadsheetId,
    range: 'A:U',
    valueInputOption: 'USER_ENTERED',
    insertDataOption: 'INSERT_ROWS',
    requestBody: {
      values: [row],
    },
  });

  return response.data;
};

/**
 * Append row via Webhook fallback (Google Apps Script / Relay)
 */
const appendViaWebhook = async (registration, row, syncStatus) => {
  const webhookUrl = config.googleSheetWebhookUrl;
  if (!webhookUrl) {
    throw new Error('Google Sheets Webhook URL not configured');
  }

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
    registrationId: row[18],
    pricingTier: row[19],
    syncStatus: syncStatus,
    row,
  };

  const response = await fetch(webhookUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(10000),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Webhook responded with status ${response.status}: ${errText}`);
  }

  return await response.json().catch(() => ({ status: 'ok' }));
};

/**
 * Dual-sync registration to Google Sheet.
 * Tries Google Sheets API first, then falls back to Webhook.
 * Never throws an uncaught exception; always returns status object.
 */
const syncRegistration = async (registration, syncStatus = 'SYNCED') => {
  const row = formatRegistrationRow(registration, syncStatus);
  const regId = registration.registrationId || 'PENDING';

  // Attempt 1: Direct Google Sheets API via Service Account
  if (config.googleServiceAccountEmail && config.googlePrivateKey && config.googleSheetId) {
    try {
      await appendViaSheetsApi(row);
      logger.info(`[Google Sheet API Success] Registration ${regId} appended directly to sheet.`);
      return { success: true, method: 'api', row };
    } catch (apiErr) {
      logger.warn(`[Google Sheet API Error] Direct API append failed for ${regId}: ${apiErr.message}. Attempting webhook fallback if available.`);
    }
  }

  // Attempt 2: Webhook fallback
  if (config.googleSheetWebhookUrl) {
    try {
      await appendViaWebhook(registration, row, syncStatus);
      logger.info(`[Google Sheet Webhook Success] Registration ${regId} appended via webhook.`);
      return { success: true, method: 'webhook', row };
    } catch (webhookErr) {
      logger.warn(`[Google Sheet Webhook Error] Webhook sync failed for ${regId}: ${webhookErr.message}`);
      return { success: false, error: webhookErr.message, row };
    }
  }

  // If neither credential method is active
  logger.info(
    `[Google Sheet Sync] Row formatted for ${regId} (${registration.fullName}). ` +
    `No Google Service Account or Webhook URL configured in environment. ` +
    `Sheet URL: ${config.googleSheetUrl}`
  );
  return { success: false, error: 'No Google Sheets credentials or webhook URL configured', row };
};

/**
 * Read all rows from the Google Sheet for reconciliation / backfill
 */
const readAllRows = async () => {
  const client = getSheetsClient();
  if (!client || !config.googleSheetId) {
    logger.warn('[Google Sheet Read] Cannot read rows: Service account or Spreadsheet ID missing');
    return [];
  }

  try {
    const response = await client.spreadsheets.values.get({
      spreadsheetId: config.googleSheetId,
      range: 'A2:U', // Skip header row
    });

    return response.data.values || [];
  } catch (err) {
    logger.error(`[Google Sheet Read Error] Failed to read rows: ${err.message}`);
    return [];
  }
};

module.exports = {
  formatRegistrationRow,
  getDhakaTimestamp,
  getSheetsClient,
  isSheetsConfigured,
  syncRegistration,
  readAllRows,
};
