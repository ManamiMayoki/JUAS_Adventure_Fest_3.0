const config = require('../config/env');
const logger = require('../utils/logger');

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
 * Format registration object into an array of 18 standard columns:
 * 1. Timestamp (UTC+6)
 * 2. Segment
 * 3. Full Name
 * 4. Gender
 * 5. Age
 * 6. Mobile Number
 * 7. Email Address
 * 8. Emergency Contact
 * 9. JU Student
 * 10. Department
 * 11. Batch
 * 12. Running Category
 * 13. T-Shirt Size
 * 14. Previous Experience
 * 15. Payable Fee (BDT)
 * 16. Payment Method
 * 17. Transaction ID (TrxID)
 * 18. Sender Mobile Number
 * Plus optional audit columns (19-21):
 * 19. Registration ID
 * 20. Pricing Tier
 * 21. Sync Status
 */
const sanitizeSheetCell = (val) => {
  if (val === null || val === undefined) return '';
  const str = String(val);
  return /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
};

const formatRegistrationRow = (reg, syncStatus = 'SYNCED') => {
  const timestamp = getDhakaTimestamp(reg.createdAt || new Date());
  const segment = reg.selectedSegment ||
    (reg.runningCategory === '21.1K' ? 'Half Marathon (21.1K)' :
     reg.runningCategory === '10K' ? '10k Run' : (reg.runningCategory || 'Running'));

  return [
    timestamp,
    sanitizeSheetCell(segment),
    sanitizeSheetCell(reg.fullName || ''),
    sanitizeSheetCell(reg.gender || ''),
    reg.age || '',
    reg.mobileNumber || '',
    sanitizeSheetCell(reg.email || ''),
    reg.emergencyContact || '',
    reg.isJUStudent || 'No',
    reg.isJUStudent === 'Yes' ? sanitizeSheetCell(reg.department || '') : 'N/A',
    reg.isJUStudent === 'Yes' ? sanitizeSheetCell(reg.batch || '') : 'N/A',
    sanitizeSheetCell(reg.runningCategory || ''),
    reg.tShirtSize || '',
    sanitizeSheetCell(reg.previousExperience || ''),
    reg.amountBDT || 0,
    sanitizeSheetCell(reg.paymentMethod || ''),
    sanitizeSheetCell(reg.transactionId || ''),
    reg.senderNumber || '',
    sanitizeSheetCell(reg.registrationId || ''),
    reg.pricingTier || 'Regular',
    syncStatus,
    sanitizeSheetCell(reg.partnerClub || ''),
    sanitizeSheetCell(reg.couponCode || ''),
  ];
};

/**
 * Check if Google Sheets Webhook is configured
 */
const isSheetsConfigured = () => {
  return Boolean(config.googleSheetWebhookUrl);
};

const buildWebhookPayload = (registration, syncStatus = 'SYNCED', options = {}) => {
  const row = formatRegistrationRow(registration, syncStatus);
  const regId = registration.registrationId || 'PENDING';
  const segment = registration.selectedSegment ||
    (registration.runningCategory === '21.1K' ? 'Half Marathon (21.1K)' : '10k Run');
  const runningCategory = registration.runningCategory ||
    (segment === 'Half Marathon (21.1K)' ? '21.1K' : '10k Run');

  const sendEmail = options.sendEmail !== undefined ? Boolean(options.sendEmail) : true;
  const skipEmail = !sendEmail;

  return {
    row,
    payload: {
      action: options.action || 'append_and_sync',
      webhookSecret: config.googleSheetWebhookSecret || '',
      sendEmail,
      skipEmail,
      allowResend: Boolean(options.allowResend),
      timestamp: row[0],
      segment,
      selectedSegment: segment,
      fullName: registration.fullName || '',
      gender: registration.gender || '',
      age: registration.age || '',
      mobileNumber: registration.mobileNumber || '',
      phone: registration.mobileNumber || '',
      email: registration.email || '',
      emailAddress: registration.email || '',
      emergencyContact: registration.emergencyContact || '',
      isJUStudent: registration.isJUStudent || 'No',
      department: registration.isJUStudent === 'Yes' ? (registration.department || '') : 'N/A',
      batch: registration.isJUStudent === 'Yes' ? (registration.batch || '') : 'N/A',
      runningCategory,
      tShirtSize: registration.tShirtSize || 'L',
      previousExperience: registration.previousExperience || '',
      partnerClub: registration.partnerClub || '',
      reference: registration.partnerClub || '',
      couponCode: registration.couponCode || '',
      fee: registration.amountBDT || 0,
      payableFee: registration.amountBDT || 0,
      amountBDT: registration.amountBDT || 0,
      amount: registration.amountBDT || 0,
      paymentMethod: registration.paymentMethod || '',
      transactionId: (registration.transactionId || '').toUpperCase(),
      senderNumber: registration.senderNumber || '',
      senderMobileNumber: registration.senderNumber || '',
      registrationId: regId,
      pricingTier: registration.pricingTier === 'early_bird' ? 'Early Bird' : 'Regular',
      paymentStatus: registration.paymentStatus || 'pending_verification',
      syncStatus,
      row,
    },
  };
};

/**
 * Post registration to Google Apps Script Webhook
 * Handles 302 redirects automatically via fetch(..., { redirect: 'follow' })
 */
const syncRegistration = async (registration, syncStatus = 'SYNCED', options = {}) => {
  const { row, payload } = buildWebhookPayload(registration, syncStatus, options);
  const regId = payload.registrationId;
  const webhookUrl = config.googleSheetWebhookUrl;

  if (!webhookUrl) {
    logger.info(
      `[Google Sheets Webhook Notice] Row prepared for ${regId}. ` +
      `Configure GOOGLE_SHEETS_WEBHOOK_URL in environment variables to dispatch live rows.`
    );
    return { success: false, pendingWebhook: true, error: 'GOOGLE_SHEETS_WEBHOOK_URL not configured', row };
  }

  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
      redirect: 'follow', // Crucial for Google Apps Script 302 -> 200 redirect
      signal: AbortSignal.timeout(15000), // 15s timeout
    });

    const responseText = await response.text();
    let result;
    try {
      result = JSON.parse(responseText);
    } catch (parseErr) {
      result = { status: response.ok ? 'ok' : 'error', raw: responseText };
    }

    if (response.ok && result.success !== false && result.status !== 'error') {
      logger.info(
        `[Google Sheets Webhook Success] Registration ${regId} appended to tab '${result.tab || 'active'}' (row ${result.row || 'appended'}, emailSent=${Boolean(result.emailSent)}).`
      );
      return { success: true, method: 'webhook', emailSent: Boolean(result.emailSent), data: result, row };
    } else {
      const errMsg = result.error || result.message || responseText || `HTTP ${response.status}`;
      logger.warn(`[Google Sheets Webhook Warning] Webhook reported issue for ${regId}: ${errMsg}`);
      return { success: false, error: errMsg, row };
    }
  } catch (err) {
    logger.warn(`[Google Sheets Webhook Error] Failed to dispatch ${regId}: ${err.message}`);
    return { success: false, error: err.message, row };
  }
};

/**
 * Trigger Apps Script email-only dispatch (used on payment confirmation or manual resend)
 */
const triggerEmailFallbackOnly = async (registration, options = {}) => {
  const webhookUrl = config.googleSheetWebhookUrl;
  if (!webhookUrl) {
    return { success: false, error: 'GOOGLE_SHEETS_WEBHOOK_URL not configured' };
  }

  const { payload } = buildWebhookPayload(registration, 'SYNCED', {
    action: 'send_email_only',
    sendEmail: true,
    allowResend: Boolean(options.allowResend),
  });

  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      redirect: 'follow',
      signal: AbortSignal.timeout(15000),
    });

    const result = await response.json().catch(() => ({}));
    if (response.ok && result.success !== false && result.emailSent) {
      logger.info(`[Apps Script Email Fallback Success] Confirmation email sent for ${payload.registrationId} via Google MailApp.`);
      return { success: true, emailSent: true };
    }

    logger.warn(`[Apps Script Email Fallback Warning] Could not send email for ${payload.registrationId}: ${result.emailError || result.error || response.status}`);
    return { success: false, error: result.emailError || result.error || `HTTP ${response.status}` };
  } catch (err) {
    logger.warn(`[Apps Script Email Fallback Error] ${payload.registrationId}: ${err.message}`);
    return { success: false, error: err.message };
  }
};

/**
 * Read rows securely via authenticated Apps Script Webhook (works with Restricted Sheet),
 * falling back to CSV export only when explicitly configured and permitted.
 */
const readAllRows = async () => {
  const webhookUrl = config.googleSheetWebhookUrl;
  const webhookSecret = config.googleSheetWebhookSecret;

  if (webhookUrl && webhookSecret) {
    try {
      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'read_rows',
          webhookSecret,
          tabs: ['Half_Marathon', '10k_Run'],
        }),
        redirect: 'follow',
        signal: AbortSignal.timeout(12000),
      });

      const result = await response.json().catch(() => ({}));
      if (response.ok && result.success && Array.isArray(result.rows)) {
        return result.rows;
      }
    } catch (webhookErr) {
      logger.warn(`[Google Sheets Authenticated Read Notice] ${webhookErr.message}`);
    }
  }

  const spreadsheetId = config.googleSheetId;
  if (!spreadsheetId) return [];

  const parseCsv = (text) => {
    const lines = text.split(/\r?\n/).filter(line => line.trim().length > 0);
    return lines.map(line => {
      const row = [];
      let inQuotes = false;
      let token = '';
      for (let i = 0; i < line.length; i++) {
        const char = line[i];
        if (char === '"' && (i === 0 || line[i - 1] !== '\\')) {
          inQuotes = !inQuotes;
        } else if (char === ',' && !inQuotes) {
          row.push(token.trim().replace(/^"|"$/g, '').replace(/""/g, '"'));
          token = '';
        } else {
          token += char;
        }
      }
      row.push(token.trim().replace(/^"|"$/g, '').replace(/""/g, '"'));
      return row;
    });
  };

  try {
    const tabsToFetch = ['Half_Marathon', '10k_Run'];
    const allRows = [];

    for (const tab of tabsToFetch) {
      const csvUrl = `https://docs.google.com/spreadsheets/d/${spreadsheetId}/gviz/tq?tqx=out:csv&sheet=${tab}`;
      const res = await fetch(csvUrl, { signal: AbortSignal.timeout(8000) });
      const contentType = res.headers.get('content-type') || '';
      if (res.ok && !contentType.includes('text/html')) {
        const text = await res.text();
        const rows = parseCsv(text);
        if (rows.length > 1) {
          allRows.push(...rows.slice(1)); // Skip header row
        }
      }
    }

    return allRows;
  } catch (err) {
    logger.warn(`[Google Sheets CSV Read Notice] Could not read CSV export: ${err.message}`);
    return [];
  }
};

module.exports = {
  formatRegistrationRow,
  buildWebhookPayload,
  getDhakaTimestamp,
  isSheetsConfigured,
  syncRegistration,
  triggerEmailFallbackOnly,
  readAllRows,
};
