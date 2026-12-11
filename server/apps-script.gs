/**
 * ============================================================================
 * JUAS ADVENTURE FEST 3.0 — SECURE GOOGLE APPS SCRIPT WEBHOOK & EMAIL DISPATCHER
 * ============================================================================
 * Security Model:
 * - No Spreadsheet ID is hardcoded in source control.
 * - Bind this script directly inside your Google Sheet (Extensions -> Apps Script)
 *   so SpreadsheetApp.getActiveSpreadsheet() resolves it automatically even when
 *   your Google Sheet sharing is set to "Restricted" (Owner / Editors only).
 * - Requires WEBHOOK_SECRET in Apps Script Script Properties for every POST call.
 *
 * SETUP STEPS:
 * 1. Open your Google Sheet and make sure Share -> General Access is "Restricted".
 * 2. Go to Extensions -> Apps Script, paste this script, and Save.
 * 3. Store WEBHOOK_SECRET safely in Script Properties (without hardcoding secrets):
 *      - Either open Project Settings (gear icon) -> Script Properties -> Add key `WEBHOOK_SECRET`,
 *      - OR run setWebhookSecret("YOUR_STRONG_SECRET") once from the editor.
 *      - Use the exact same secret for GOOGLE_SHEETS_WEBHOOK_SECRET on Render.
 *      - (Optional) Add Script Property `SPREADSHEET_ID` if running as a standalone script.
 * 4. Select "authorizeEmail" in the top function dropdown and click "Run" once
 *    to approve the Google `script.send_mail` OAuth scope.
 * 5. Click "Deploy" -> "Manage deployments" -> Edit (or "New deployment"):
 *    - Type: "Web app"
 *    - Execute as: "Me"
 *    - Who has access: "Anyone" (protected strictly by WEBHOOK_SECRET)
 * 6. Set the Web App URL as GOOGLE_SHEETS_WEBHOOK_URL on Render, and the matching
 *    secret as GOOGLE_SHEETS_WEBHOOK_SECRET.
 * ============================================================================
 */

const DEFAULT_HEADERS = [
  "Timestamp",
  "Segment",
  "Full Name",
  "Gender",
  "Age",
  "Mobile Number",
  "Email Address",
  "Emergency Contact",
  "JU Student",
  "Department",
  "Batch",
  "Running Category",
  "T-Shirt Size",
  "Previous Experience",
  "Payable Fee (BDT)",
  "Payment Method",
  "Transaction ID (TrxID)",
  "Sender Mobile Number",
  "Registration ID",
  "Pricing Tier",
  "Sync Status",
  "Partner Club / Reference",
  "Coupon Code"
];

function constantTimeEqual_(a, b) {
  const strA = String(a || "");
  const strB = String(b || "");
  if (!strA || strA.length !== strB.length) return false;
  let diff = 0;
  for (let i = 0; i < strA.length; i++) {
    diff |= strA.charCodeAt(i) ^ strB.charCodeAt(i);
  }
  return diff === 0;
}

/**
 * Prevent Google Sheets / CSV formula injection when untrusted strings begin with
 * '=', '+', '-', '@', tab, or carriage return.
 */
function sanitizeFormulaCell_(val) {
  if (val === null || val === undefined) return "";
  const str = String(val);
  if (/^[=+\-@\t\r]/.test(str)) {
    return "'" + str;
  }
  return str;
}

function getTargetSpreadsheet_() {
  const configuredId = PropertiesService.getScriptProperties().getProperty("SPREADSHEET_ID");
  if (configuredId && String(configuredId).trim()) {
    return SpreadsheetApp.openById(String(configuredId).trim());
  }
  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (active) return active;
  throw new Error("Spreadsheet unavailable: Bind script to the target Sheet or set SPREADSHEET_ID in Script Properties.");
}

/**
 * Resolve target sheet tab and official display labels once from incoming data
 * without hardcoding a single event name.
 */
function resolveEventSegment(data) {
  const rawSegment = (data.segment || data.event || data.selectedSegment || "").toString().trim();
  const rawCategory = (data.runningCategory || "").toString().trim();
  const combined = (rawSegment + " " + rawCategory).toLowerCase();

  if (
    combined.includes("half marathon") ||
    combined.includes("half_marathon") ||
    combined.includes("21.1")
  ) {
    return {
      tabName: "Half_Marathon",
      segmentLabel: "Half Marathon (21.1K)",
      runningCategory: rawCategory || "21.1K"
    };
  }

  if (
    combined.includes("10k") ||
    combined.includes("10k_run") ||
    combined.includes("10.5")
  ) {
    return {
      tabName: "10k_Run",
      segmentLabel: "10k Run",
      runningCategory: rawCategory || "10k Run"
    };
  }

  const fallbackLabel = rawSegment || rawCategory || "JUAS Adventure Fest Event";
  const safeTab = data.tabName
    ? String(data.tabName).trim()
    : fallbackLabel.replace(/[^A-Za-z0-9]+/g, "_").replace(/^_+|_+$/g, "") || "Registrations";

  return {
    tabName: safeTab,
    segmentLabel: fallbackLabel,
    runningCategory: rawCategory || fallbackLabel
  };
}

/**
 * One-click authorization helper for Google Apps Script Editor.
 * Run this once inside the editor to approve `script.send_mail` OAuth scope.
 */
function authorizeEmail() {
  const quota = MailApp.getRemainingDailyQuota();
  Logger.log("MailApp authorized successfully. Remaining daily email quota: " + quota);
  return { authorized: true, remainingDailyQuota: quota };
}

/**
 * Helper to store WEBHOOK_SECRET safely in Script Properties without hardcoding secrets in code.
 */
function setWebhookSecret(secret) {
  const value = String(secret || "").trim();
  if (!value) {
    throw new Error("Provide a non-empty secret to setWebhookSecret(secret), or configure WEBHOOK_SECRET in Project Settings -> Script Properties.");
  }
  PropertiesService.getScriptProperties().setProperty("WEBHOOK_SECRET", value);
  Logger.log("WEBHOOK_SECRET saved cleanly in Script Properties.");
  return { status: "ok", saved: true };
}

/**
 * Health check endpoint for testing deployment (does not disclose Sheet IDs or secrets).
 */
function doGet(e) {
  let quota = null;
  try {
    quota = MailApp.getRemainingDailyQuota();
  } catch (err) {
    quota = "unverified";
  }

  const secretConfigured = Boolean(
    PropertiesService.getScriptProperties().getProperty("WEBHOOK_SECRET")
  );

  return ContentService.createTextOutput(JSON.stringify({
    status: "ok",
    service: "JUAS Adventure Fest 3.0 Google Sheets Webhook & Email Service",
    secretConfigured: secretConfigured,
    tabs: ["Half_Marathon", "10k_Run"],
    remainingDailyEmails: quota,
    timestamp: new Date().toISOString()
  })).setMimeType(ContentService.MimeType.JSON);
}

/**
 * Main Webhook Receiver (Strictly authenticated via WEBHOOK_SECRET)
 */
function doPost(e) {
  const configuredSecret = PropertiesService.getScriptProperties().getProperty("WEBHOOK_SECRET");
  const lock = LockService.getScriptLock();

  const acquired = lock.tryLock(30000);
  if (!acquired) {
    return ContentService.createTextOutput(JSON.stringify({
      status: "error",
      success: false,
      message: "Server busy: Could not obtain spreadsheet write lock. Please retry."
    })).setMimeType(ContentService.MimeType.JSON);
  }

  try {
    // 1. Parse incoming payload
    if (!e || !e.postData || !e.postData.contents) {
      return ContentService.createTextOutput(JSON.stringify({
        status: "error",
        success: false,
        message: "Missing POST body contents"
      })).setMimeType(ContentService.MimeType.JSON);
    }

    let data;
    try {
      data = JSON.parse(e.postData.contents);
    } catch (parseErr) {
      return ContentService.createTextOutput(JSON.stringify({
        status: "error",
        success: false,
        message: "Malformed JSON: " + parseErr.message
      })).setMimeType(ContentService.MimeType.JSON);
    }

    // 2. Strict Shared Secret Authentication (fail closed on missing or mismatched data.webhookSecret)
    const incomingSecret = data && typeof data.webhookSecret === "string" ? data.webhookSecret : "";
    if (!configuredSecret || !constantTimeEqual_(incomingSecret, configuredSecret)) {
      return ContentService.createTextOutput(JSON.stringify({
        status: "error",
        message: "Unauthorized"
      })).setMimeType(ContentService.MimeType.JSON);
    }

    // 3. Read rows action (allows backend lookup/sync while Sheet stays Restricted)
    if (data.action === "read_rows") {
      const ss = getTargetSpreadsheet_();
      const requestedTabs = Array.isArray(data.tabs) && data.tabs.length > 0
        ? data.tabs
        : ["Half_Marathon", "10k_Run"];
      const allRows = [];

      for (let i = 0; i < requestedTabs.length; i++) {
        const sheet = ss.getSheetByName(String(requestedTabs[i]));
        if (sheet && sheet.getLastRow() > 1) {
          const values = sheet.getDataRange().getDisplayValues();
          for (let r = 1; r < values.length; r++) {
            allRows.push(values[r]);
          }
        }
      }

      return ContentService.createTextOutput(JSON.stringify({
        success: true,
        action: "read_rows",
        rows: allRows,
        timestamp: new Date().toISOString()
      })).setMimeType(ContentService.MimeType.JSON);
    }

    // 4. Resolve participant's segment once from data.segment / data.event / data.selectedSegment
    const resolvedEvent = resolveEventSegment(data);
    const targetTabName = resolvedEvent.tabName;

    // 4b. Fast path: email-only dispatch (e.g. payment confirmation / resend)
    if (data.action === "send_email_only") {
      const emailResult = sendConfirmationEmail(data, resolvedEvent, Boolean(data.allowResend));
      return ContentService.createTextOutput(JSON.stringify({
        success: true,
        action: "send_email_only",
        segment: resolvedEvent.segmentLabel,
        tab: targetTabName,
        emailSent: emailResult.sent,
        emailSkippedDuplicate: Boolean(emailResult.skippedDuplicate),
        emailError: emailResult.error || null,
        registrationId: data.registrationId || null,
        transactionId: data.transactionId || null,
        timestamp: new Date().toISOString()
      })).setMimeType(ContentService.MimeType.JSON);
    }

    // 5. Open Bound or Configured Spreadsheet
    const ss = getTargetSpreadsheet_();

    // 6. Get or Create Sheet for resolved segment tab
    let sheet = ss.getSheetByName(targetTabName);
    if (!sheet) {
      sheet = ss.insertSheet(targetTabName);
      sheet.getRange(1, 1, 1, DEFAULT_HEADERS.length).setValues([DEFAULT_HEADERS]);
      sheet.getRange(1, 1, 1, DEFAULT_HEADERS.length).setFontWeight("bold");
      sheet.setFrozenRows(1);
    }

    // 7. Read Row 1 Headers Dynamically & ensure Partner Club / Coupon columns exist
    const norm = function (str) {
      return (str || "").toString().toLowerCase().replace(/[^a-z0-9]/g, "");
    };

    const currentLastCol = Math.max(sheet.getLastColumn(), 18);
    let headerRow = sheet.getRange(1, 1, 1, currentLastCol).getValues()[0];
    while (headerRow.length > 18 && String(headerRow[headerRow.length - 1] || "").trim() === "") {
      headerRow.pop();
    }

    const hasHeader = function (matcher) {
      return headerRow.some(function (h) { return matcher(norm(h)); });
    };

    const missingHeaders = [];
    if (!hasHeader(function (n) { return n.includes("partnerclub") || n === "reference" || n.includes("clubreference"); })) {
      missingHeaders.push("Partner Club / Reference");
    }
    if (!hasHeader(function (n) { return n.includes("couponcode") || n === "coupon"; })) {
      missingHeaders.push("Coupon Code");
    }

    if (missingHeaders.length > 0) {
      const startCol = headerRow.length + 1;
      sheet.getRange(1, startCol, 1, missingHeaders.length).setValues([missingHeaders]).setFontWeight("bold");
      headerRow = headerRow.concat(missingHeaders);
    }

    // 8. Value mapping helper (with formula injection sanitization)
    const getValueForHeader = function (headerText) {
      const h = norm(headerText);

      if (h.includes("timestamp") || (h.includes("time") && !h.includes("limit"))) {
        return sanitizeFormulaCell_(data.timestamp || getDhakaTimestampFormatted());
      }
      if (h === "segment" || h.includes("selectedsegment")) {
        return sanitizeFormulaCell_(resolvedEvent.segmentLabel);
      }
      if (h.includes("fullname") || h === "name" || h.includes("participant")) {
        return sanitizeFormulaCell_(data.fullName || data.name || "");
      }
      if (h === "gender") {
        return sanitizeFormulaCell_(data.gender || "");
      }
      if (h === "age") {
        return Number(data.age) || "";
      }
      if (h.includes("mobilenumber") || h === "phone" || h === "mobile" || h.includes("contactnumber")) {
        return "'" + (data.mobileNumber || data.phone || "");
      }
      if (h.includes("email")) {
        return sanitizeFormulaCell_(data.email || data.emailAddress || "");
      }
      if (h.includes("emergency")) {
        return "'" + (data.emergencyContact || "");
      }
      if (h.includes("justudent") || h === "ju") {
        return sanitizeFormulaCell_(data.isJUStudent || "No");
      }
      if (h.includes("department") || h === "dept") {
        return sanitizeFormulaCell_(data.department || "N/A");
      }
      if (h.includes("batch")) {
        return sanitizeFormulaCell_(data.batch || "N/A");
      }
      if (h.includes("runningcategory") || h === "category") {
        return sanitizeFormulaCell_(resolvedEvent.runningCategory);
      }
      if (h.includes("tshirtsize") || h.includes("tshirt") || h.includes("size")) {
        return sanitizeFormulaCell_(data.tShirtSize || "L");
      }
      if (h.includes("previousexperience") || h.includes("experience")) {
        return sanitizeFormulaCell_(data.previousExperience || "");
      }
      if (h.includes("payablefee") || h.includes("fee") || h.includes("amount") || h.includes("bdt")) {
        return Number(data.fee || data.amountBDT || data.payableFee || data.amount) || 0;
      }
      if (h.includes("paymentmethod") || h === "method") {
        return sanitizeFormulaCell_(data.paymentMethod || "bKash");
      }
      if (h.includes("transactionid") || h.includes("trxid") || h.includes("txid")) {
        return sanitizeFormulaCell_((data.transactionId || "").toString().toUpperCase());
      }
      if (h.includes("sendermobile") || h.includes("sendernumber") || h.includes("sender")) {
        return "'" + (data.senderNumber || data.senderMobileNumber || "");
      }
      if (h.includes("registrationid") || h.includes("regid")) {
        return sanitizeFormulaCell_(data.registrationId || "");
      }
      if (h.includes("pricingtier") || h.includes("tier")) {
        return sanitizeFormulaCell_(data.pricingTier || "Regular");
      }
      if (h.includes("syncstatus") || h.includes("sync")) {
        return sanitizeFormulaCell_(data.syncStatus || "SYNCED");
      }
      if (h.includes("partnerclub") || h === "reference" || h.includes("clubreference")) {
        return sanitizeFormulaCell_(data.partnerClub || data.reference || "");
      }
      if (h.includes("couponcode") || h === "coupon") {
        return sanitizeFormulaCell_(data.couponCode || "");
      }

      if (data[headerText] !== undefined) {
        return sanitizeFormulaCell_(data[headerText]);
      }

      return "";
    };

    // 9. Construct row values based strictly on row 1 headers
    const newRow = headerRow.map(function (colHeader) {
      return getValueForHeader(colHeader);
    });

    const hasValues = newRow.some(function (v) { return v !== ""; });
    const rowToAppend = hasValues ? newRow : (Array.isArray(data.row) ? data.row.map(sanitizeFormulaCell_) : []);

    sheet.appendRow(rowToAppend);
    const lastRowIndex = sheet.getLastRow();

    // 10. Automatically send confirmation email matched dynamically to resolvedEvent
    let emailResult = { sent: false };
    if (data.sendEmail !== false && data.skipEmail !== true) {
      emailResult = sendConfirmationEmail(data, resolvedEvent, false);
    }

    return ContentService.createTextOutput(JSON.stringify({
      success: true,
      message: "Registration successfully recorded in " + targetTabName,
      segment: resolvedEvent.segmentLabel,
      tab: targetTabName,
      row: lastRowIndex,
      emailSent: Boolean(emailResult.sent),
      emailError: emailResult.error || null,
      registrationId: data.registrationId || null,
      transactionId: data.transactionId || null,
      timestamp: new Date().toISOString()
    })).setMimeType(ContentService.MimeType.JSON);

  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      error: err.message
    })).setMimeType(ContentService.MimeType.JSON);

  } finally {
    lock.releaseLock();
  }
}

/**
 * Send official JUAS Adventure Fest 3.0 confirmation email via MailApp
 * dynamically tailored to the resolved segment (e.g. Half Marathon (21.1K) or 10k Run).
 * Always catches errors cleanly so email delivery failures never break the sheet save.
 */
function sendConfirmationEmail(data, resolvedEvent, allowResend) {
  const recipient = (data.email || data.emailAddress || "").toString().trim();
  const regId = (data.registrationId || "JUAS-3.0").toString().trim();
  const trxId = (data.transactionId || "").toString().trim().toUpperCase();

  if (!recipient || recipient.indexOf("@") === -1) {
    return { sent: false, error: "Invalid or missing recipient email" };
  }

  const dedupeKey = "juas_email_" + (trxId || regId).replace(/[^A-Za-z0-9_-]/g, "");
  const cache = CacheService.getScriptCache();
  if (!allowResend && cache.get(dedupeKey)) {
    return { sent: true, skippedDuplicate: true };
  }

  try {
    const eventInfo = resolvedEvent || resolveEventSegment(data);
    const fullName = escapeHtml_(data.fullName || data.name || "Participant");
    const segmentLabel = escapeHtml_(eventInfo.segmentLabel);
    const runningCategory = escapeHtml_(eventInfo.runningCategory);
    const tShirtSize = escapeHtml_(data.tShirtSize || "L");
    const participantType = data.isJUStudent === "Yes"
      ? "JU Student (" + escapeHtml_(data.department || "") + " " + escapeHtml_(data.batch || "") + ")"
      : "General Participant";
    const fee = escapeHtml_(String(data.fee || data.amountBDT || data.payableFee || data.amount || 0));
    const paymentMethod = escapeHtml_(data.paymentMethod || "bKash");
    const partnerClub = (data.partnerClub || data.reference || "").toString().trim();
    const couponCode = (data.couponCode || "").toString().trim();
    const statusLabel = data.paymentStatus === "confirmed" ? "CONFIRMED" : "RECEIVED (VERIFICATION IN QUEUE)";

    const partnerClubRow = partnerClub
      ? '        <tr><td style="padding:10px 14px;border-bottom:1px solid #1e293b;color:#94a3b8;font-size:13px;">Partner Club / Reference</td><td style="padding:10px 14px;border-bottom:1px solid #1e293b;color:#f8fafc;font-weight:600;text-align:right;font-size:13px;">' + escapeHtml_(partnerClub) + '</td></tr>'
      : "";
    const couponRow = couponCode
      ? '        <tr><td style="padding:10px 14px;border-bottom:1px solid #1e293b;color:#94a3b8;font-size:13px;">Coupon Code</td><td style="padding:10px 14px;border-bottom:1px solid #1e293b;color:#10b981;font-family:monospace;font-weight:bold;text-align:right;font-size:13px;">' + escapeHtml_(couponCode) + ' (JU Student Rate Unlocked)</td></tr>'
      : "";

    const emailSubject = "[CONFIRMED] " + eventInfo.segmentLabel + " Registration Pass - " + regId + " | JUAS Adventure Fest 3.0";
    const headerBadge = "OFFICIAL " + eventInfo.segmentLabel.toUpperCase() + " PASS // 2-DAY PROGRAM";

    const htmlBody = [
      '<div style="font-family:Segoe UI,Tahoma,Geneva,Verdana,sans-serif;background-color:#0b0f19;color:#f1f5f9;margin:0;padding:20px;">',
      '  <div style="max-width:600px;margin:0 auto;background-color:#131b2e;border:1px solid #00e5ff44;border-radius:12px;overflow:hidden;">',
      '    <div style="background:linear-gradient(135deg,#0b0f19 0%,#17223b 100%);padding:28px 24px;text-align:center;border-bottom:2px solid #00e5ff;">',
      '      <div style="display:inline-block;background:rgba(0,229,255,0.15);color:#00e5ff;font-family:monospace;font-size:12px;font-weight:bold;padding:4px 12px;border-radius:9999px;border:1px solid #00e5ff66;margin-bottom:10px;">' + escapeHtml_(headerBadge) + '</div>',
      '      <h1 style="color:#ffffff;font-size:26px;font-weight:800;margin:0 0 6px 0;letter-spacing:0.5px;">ADVENTURE FEST 3.0</h1>',
      '      <div style="color:#00e5ff;font-family:monospace;font-size:14px;font-weight:700;margin:0 0 4px 0;">' + segmentLabel + ' • 2-Day Program</div>',
      '      <p style="color:#ff9e00;font-size:13px;font-style:italic;margin:0;">"Their Home, Our Responsibility"</p>',
      '    </div>',
      '    <div style="padding:26px 24px;">',
      '      <p style="font-size:18px;font-weight:600;color:#ffffff;margin:0 0 14px 0;">Hello ' + fullName + ',</p>',
      '      <p style="color:#cbd5e1;line-height:1.6;font-size:14px;margin:0 0 18px 0;">',
      '        Congratulations! Your registration for <strong style="color:#00e5ff;">' + segmentLabel + '</strong> at the <strong>2-Day Program of JUAS Adventure Fest 3.0</strong>, organized by <strong>Jahangirnagar University Adventure Society (JUAS)</strong>, has been officially received and recorded.',
      '      </p>',
      '      <table style="width:100%;border-collapse:collapse;background-color:#0b0f19;border:1px solid #1e293b;border-radius:8px;margin:16px 0;">',
      '        <tr><td style="padding:10px 14px;border-bottom:1px solid #1e293b;color:#94a3b8;font-size:13px;">Registration ID</td><td style="padding:10px 14px;border-bottom:1px solid #1e293b;color:#00e5ff;font-family:monospace;font-weight:bold;text-align:right;font-size:14px;">' + escapeHtml_(regId) + '</td></tr>',
      '        <tr><td style="padding:10px 14px;border-bottom:1px solid #1e293b;color:#94a3b8;font-size:13px;">Participant Name</td><td style="padding:10px 14px;border-bottom:1px solid #1e293b;color:#f8fafc;font-weight:600;text-align:right;font-size:13px;">' + fullName + '</td></tr>',
      '        <tr><td style="padding:10px 14px;border-bottom:1px solid #1e293b;color:#94a3b8;font-size:13px;">Registered Event / Segment</td><td style="padding:10px 14px;border-bottom:1px solid #1e293b;color:#00e5ff;font-weight:700;text-align:right;font-size:13px;">' + segmentLabel + '</td></tr>',
      '        <tr><td style="padding:10px 14px;border-bottom:1px solid #1e293b;color:#94a3b8;font-size:13px;">Running Category</td><td style="padding:10px 14px;border-bottom:1px solid #1e293b;color:#ff9e00;font-weight:600;text-align:right;font-size:13px;">' + runningCategory + '</td></tr>',
      '        <tr><td style="padding:10px 14px;border-bottom:1px solid #1e293b;color:#94a3b8;font-size:13px;">T-Shirt Size</td><td style="padding:10px 14px;border-bottom:1px solid #1e293b;color:#f8fafc;font-weight:600;text-align:right;font-size:13px;">' + tShirtSize + '</td></tr>',
      '        <tr><td style="padding:10px 14px;border-bottom:1px solid #1e293b;color:#94a3b8;font-size:13px;">Participant Type</td><td style="padding:10px 14px;border-bottom:1px solid #1e293b;color:#f8fafc;font-weight:600;text-align:right;font-size:13px;">' + participantType + '</td></tr>',
      partnerClubRow,
      couponRow,
      '        <tr><td style="padding:10px 14px;border-bottom:1px solid #1e293b;color:#94a3b8;font-size:13px;">Registration Fee</td><td style="padding:10px 14px;border-bottom:1px solid #1e293b;color:#00e5ff;font-family:monospace;font-weight:bold;text-align:right;font-size:14px;">৳ ' + fee + ' BDT</td></tr>',
      '        <tr><td style="padding:10px 14px;border-bottom:1px solid #1e293b;color:#94a3b8;font-size:13px;">Payment Method</td><td style="padding:10px 14px;border-bottom:1px solid #1e293b;color:#f8fafc;font-weight:600;text-align:right;font-size:13px;">' + paymentMethod + '</td></tr>',
      '        <tr><td style="padding:10px 14px;border-bottom:1px solid #1e293b;color:#94a3b8;font-size:13px;">Transaction ID</td><td style="padding:10px 14px;border-bottom:1px solid #1e293b;color:#f8fafc;font-family:monospace;font-weight:600;text-align:right;font-size:13px;">' + escapeHtml_(trxId) + '</td></tr>',
      '        <tr><td style="padding:10px 14px;color:#94a3b8;font-size:13px;">Payment Status</td><td style="padding:10px 14px;color:#10b981;font-weight:bold;text-align:right;font-size:13px;">' + statusLabel + '</td></tr>',
      '      </table>',
      '      <div style="background:rgba(255,158,0,0.08);border-left:4px solid #ff9e00;padding:14px 18px;border-radius:4px;margin:20px 0;font-size:13px;line-height:1.6;color:#cbd5e1;">',
      '        <strong style="color:#ff9e00;display:block;margin-bottom:4px;">🏁 ' + segmentLabel + ' — 2-Day Program & Starting Point:</strong>',
      '        <strong>Program Format:</strong> JUAS Adventure Fest 3.0 (2-Day Program)<br>',
      '        <strong>Festival Dates:</strong> 29–30 January, 2027 (Marathon Day: 30 January, Saturday)<br>',
      '        <strong>Race Starting Point:</strong> Central Shaheed Minar, Jahangirnagar University<br>',
      '        <strong>Reporting Time:</strong> 05:30 AM (Runners must report at least 30 minutes prior)<br>',
      '        <strong>Kit Distribution & Expo:</strong> Zahir Raihan Auditorium, JU',
      '      </div>',
      '      <p style="color:#94a3b8;font-size:13px;line-height:1.6;margin:0;">',
      '        Please keep this confirmation email and your Registration ID (<strong>' + escapeHtml_(regId) + '</strong>) for <strong>' + segmentLabel + '</strong> bib & kit collection.',
      '      </p>',
      '    </div>',
      '    <div style="background-color:#080c14;padding:18px 24px;text-align:center;font-size:12px;color:#64748b;border-top:1px solid #1e293b;">',
      '      <p style="margin:0 0 6px 0;"><strong>Jahangirnagar University Adventure Society (JUAS)</strong></p>',
      '      <p style="margin:0 0 6px 0;">Official Contact: <a href="mailto:connect.juas@gmail.com" style="color:#00e5ff;text-decoration:none;">connect.juas@gmail.com</a></p>',
      '      <p style="margin:0;">President: Imdadul Haque Parves (+880 1705-714078) | General Secretary: Indronil Das (+880 1315-605260)</p>',
      '    </div>',
      '  </div>',
      '</div>'
    ].join("");

    MailApp.sendEmail({
      to: recipient,
      subject: emailSubject,
      htmlBody: htmlBody,
      name: "JUAS Adventure Fest 3.0"
    });

    cache.put(dedupeKey, "1", 21600); // 6 hours deduplication window
    return { sent: true, segment: eventInfo.segmentLabel };
  } catch (mailErr) {
    return { sent: false, error: mailErr.message };
  }
}

function escapeHtml_(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Helper to generate Dhaka (UTC+6) timestamp string
 */
function getDhakaTimestampFormatted() {
  const d = new Date();
  return Utilities.formatDate(d, "GMT+6", "yyyy-MM-dd HH:mm:ss") + " (UTC+6)";
}
