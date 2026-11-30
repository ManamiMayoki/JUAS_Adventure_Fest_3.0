/**
 * ============================================================================
 * JUAS ADVENTURE FEST 3.0 — GOOGLE APPS SCRIPT WEBHOOK DISPATCHER
 * ============================================================================
 * Spreadsheet ID: 1Lwr-Y1GpwE84E98wPmAcuLZvte-RB2Vgcq1xz-w0VJE
 * Tabs: "Half_Marathon" (21.1K) and "10k_Run" (10K / 10.5K)
 * Standard Headers (A1:R1):
 * [01] Timestamp               [02] Segment              [03] Full Name
 * [04] Gender                  [05] Age                  [06] Mobile Number
 * [07] Email Address           [08] Emergency Contact    [09] JU Student
 * [10] Department              [11] Batch                [12] Running Category
 * [13] T-Shirt Size            [14] Previous Experience  [15] Payable Fee (BDT)
 * [16] Payment Method          [17] Transaction ID (TrxID) [18] Sender Mobile Number
 * Optional Extra Columns:
 * [19] Registration ID         [20] Pricing Tier         [21] Sync Status
 *
 * HOW TO DEPLOY:
 * 1. Open the Google Sheet:
 *    https://docs.google.com/spreadsheets/d/1Lwr-Y1GpwE84E98wPmAcuLZvte-RB2Vgcq1xz-w0VJE/edit
 * 2. In the top menu, go to: Extensions -> Apps Script.
 * 3. Delete any default code and paste this entire script.
 * 4. (Optional) In Project Settings -> Script Properties, add:
 *    Property: WEBHOOK_SECRET, Value: <your_secret_token>
 * 5. Click "Deploy" (top right) -> "New deployment".
 * 6. Select type: "Web app".
 *    - Description: "JUAS 3.0 Registration Webhook"
 *    - Execute as: "Me" (your Google account)
 *    - Who has access: "Anyone" (Required so Render backend can POST)
 * 7. Click "Deploy", authorize permissions when prompted.
 * 8. Copy the Web App URL (e.g., https://script.google.com/macros/s/.../exec)
 *    and set it as GOOGLE_SHEETS_WEBHOOK_URL in your server's .env / Render environment variables.
 * ============================================================================
 */

const SPREADSHEET_ID = "1Lwr-Y1GpwE84E98wPmAcuLZvte-RB2Vgcq1xz-w0VJE";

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
  "Sync Status"
];

/**
 * Health check endpoint for testing deployment
 */
function doGet(e) {
  return ContentService.createTextOutput(JSON.stringify({
    status: "ok",
    service: "JUAS Adventure Fest 3.0 Google Sheets Webhook",
    spreadsheetId: SPREADSHEET_ID,
    tabs: ["Half_Marathon", "10k_Run"],
    timestamp: new Date().toISOString()
  })).setMimeType(ContentService.MimeType.JSON);
}

/**
 * Main Webhook Receiver
 */
function doPost(e) {
  const lock = LockService.getScriptLock();
  
  // Wait up to 30 seconds for lock to avoid simultaneous row append collisions
  const acquired = lock.tryLock(30000);
  if (!acquired) {
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      error: "Server busy: Could not obtain spreadsheet write lock. Please retry."
    })).setMimeType(ContentService.MimeType.JSON);
  }

  try {
    // 1. Parse incoming payload
    if (!e || !e.postData || !e.postData.contents) {
      return ContentService.createTextOutput(JSON.stringify({
        success: false,
        error: "Missing POST body contents"
      })).setMimeType(ContentService.MimeType.JSON);
    }

    let payload;
    try {
      payload = JSON.parse(e.postData.contents);
    } catch (parseErr) {
      return ContentService.createTextOutput(JSON.stringify({
        success: false,
        error: "Malformed JSON: " + parseErr.message
      })).setMimeType(ContentService.MimeType.JSON);
    }

    // 2. Optional Secret Authentication
    const configuredSecret = PropertiesService.getScriptProperties().getProperty("WEBHOOK_SECRET");
    if (configuredSecret) {
      const incomingSecret = payload.secret || (e.parameter && e.parameter.secret);
      if (incomingSecret !== configuredSecret) {
        return ContentService.createTextOutput(JSON.stringify({
          success: false,
          error: "Unauthorized: Invalid webhook secret token"
        })).setMimeType(ContentService.MimeType.JSON);
      }
    }

    // 3. Open Spreadsheet
    let ss;
    try {
      ss = SpreadsheetApp.getActiveSpreadsheet() || SpreadsheetApp.openById(SPREADSHEET_ID);
    } catch (ssErr) {
      ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    }

    if (!ss) {
      throw new Error("Could not access Google Spreadsheet with ID: " + SPREADSHEET_ID);
    }

    // 4. Determine Target Tab Name
    const segment = (payload.segment || payload.selectedSegment || "").toString().toLowerCase();
    const category = (payload.runningCategory || "").toString().toLowerCase();

    let targetTabName = "10k_Run";
    if (
      segment.includes("half") ||
      segment.includes("21.1") ||
      category.includes("21.1")
    ) {
      targetTabName = "Half_Marathon";
    } else if (
      segment.includes("10k") ||
      category.includes("10k") ||
      category.includes("10.5")
    ) {
      targetTabName = "10k_Run";
    } else if (segment.includes("treasure")) {
      targetTabName = "Treasure_Hunt";
    } else if (payload.tabName) {
      targetTabName = payload.tabName;
    }

    // 5. Get or Create Sheet
    let sheet = ss.getSheetByName(targetTabName);
    if (!sheet) {
      sheet = ss.insertSheet(targetTabName);
      // Initialize row 1 headers if newly created
      sheet.getRange(1, 1, 1, DEFAULT_HEADERS.length).setValues([DEFAULT_HEADERS]);
      sheet.getRange(1, 1, 1, DEFAULT_HEADERS.length).setFontWeight("bold");
      sheet.setFrozenRows(1);
    }

    // 6. Read Row 1 Headers Dynamically (A1:R1 or wider)
    const lastCol = Math.max(sheet.getLastColumn(), 18);
    const headerRow = sheet.getRange(1, 1, 1, lastCol).getValues()[0];

    // Helper to normalize header text for fuzzy lookup
    const norm = function (str) {
      return (str || "").toString().toLowerCase().replace(/[^a-z0-9]/g, "");
    };

    // 7. Value mapping helper
    const getValueForHeader = function (headerText) {
      const h = norm(headerText);

      if (h.includes("timestamp") || h.includes("time") && !h.includes("limit")) {
        return payload.timestamp || getDhakaTimestampFormatted();
      }
      if (h === "segment" || h.includes("selectedsegment")) {
        return payload.segment || payload.selectedSegment || (targetTabName === "Half_Marathon" ? "Half Marathon (21.1K)" : "10k Run");
      }
      if (h.includes("fullname") || h === "name" || h.includes("participant")) {
        return payload.fullName || payload.name || "";
      }
      if (h === "gender") {
        return payload.gender || "";
      }
      if (h === "age") {
        return payload.age || "";
      }
      if (h.includes("mobilenumber") || h === "phone" || h === "mobile" || h.includes("contactnumber")) {
        return "'" + (payload.mobileNumber || payload.phone || "");
      }
      if (h.includes("email")) {
        return payload.email || payload.emailAddress || "";
      }
      if (h.includes("emergency")) {
        return "'" + (payload.emergencyContact || "");
      }
      if (h.includes("justudent") || h === "ju") {
        return payload.isJUStudent || "No";
      }
      if (h.includes("department") || h === "dept") {
        return payload.department || "N/A";
      }
      if (h.includes("batch")) {
        return payload.batch || "N/A";
      }
      if (h.includes("runningcategory") || h === "category") {
        return payload.runningCategory || (targetTabName === "Half_Marathon" ? "21.1K" : "10k Run");
      }
      if (h.includes("tshirtsize") || h.includes("tshirt") || h.includes("size")) {
        return payload.tShirtSize || "L";
      }
      if (h.includes("previousexperience") || h.includes("experience")) {
        return payload.previousExperience || "";
      }
      if (h.includes("payablefee") || h.includes("fee") || h.includes("amount") || h.includes("bdt")) {
        return Number(payload.amountBDT || payload.payableFee || payload.amount) || 0;
      }
      if (h.includes("paymentmethod") || h === "method") {
        return payload.paymentMethod || "bKash";
      }
      if (h.includes("transactionid") || h.includes("trxid") || h.includes("txid")) {
        return (payload.transactionId || "").toString().toUpperCase();
      }
      if (h.includes("sendermobile") || h.includes("sendernumber") || h.includes("sender")) {
        return "'" + (payload.senderNumber || payload.senderMobileNumber || "");
      }
      if (h.includes("registrationid") || h.includes("regid")) {
        return payload.registrationId || "";
      }
      if (h.includes("pricingtier") || h.includes("tier")) {
        return payload.pricingTier || "Early Bird";
      }
      if (h.includes("syncstatus") || h.includes("sync")) {
        return payload.syncStatus || "SYNCED";
      }

      // If payload contains an exact key matching the header
      if (payload[headerText] !== undefined) {
        return payload[headerText];
      }

      return "";
    };

    // 8. Construct row values based strictly on row 1 headers
    const newRow = headerRow.map(function (colHeader) {
      return getValueForHeader(colHeader);
    });

    // 9. If row is entirely blank, fallback to standard array
    const hasValues = newRow.some(function (v) { return v !== ""; });
    const rowToAppend = hasValues ? newRow : (payload.row || []);

    sheet.appendRow(rowToAppend);
    const lastRowIndex = sheet.getLastRow();

    return ContentService.createTextOutput(JSON.stringify({
      success: true,
      message: "Registration successfully recorded in " + targetTabName,
      tab: targetTabName,
      row: lastRowIndex,
      registrationId: payload.registrationId || null,
      transactionId: payload.transactionId || null,
      timestamp: new Date().toISOString()
    })).setMimeType(ContentService.MimeType.JSON);

  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      error: err.message,
      stack: err.stack
    })).setMimeType(ContentService.MimeType.JSON);

  } finally {
    lock.releaseLock();
  }
}

/**
 * Helper to generate Dhaka (UTC+6) timestamp string
 */
function getDhakaTimestampFormatted() {
  const d = new Date();
  return Utilities.formatDate(d, "GMT+6", "yyyy-MM-dd HH:mm:ss") + " (UTC+6)";
}
