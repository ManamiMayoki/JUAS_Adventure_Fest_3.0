/**
 * Google Apps Script Web App for JUAS Adventure Fest 3.0 Registration Sync
 * 
 * Instructions to connect this script to your Google Sheet:
 * 1. Open your Google Sheet: https://docs.google.com/spreadsheets/d/1Lwr-Y1GpwE84E98wPmAcuLZvte-RB2Vgcq1xz-w0VJE/edit
 * 2. In the top menu, click Extensions > Apps Script.
 * 3. Delete any default code in Code.gs, paste this entire script, and click Save (Floppy disk icon).
 * 4. Click the blue "Deploy" button at top right > "New deployment".
 * 5. Select type: "Web app" (click the gear icon next to Select type).
 * 6. Set Description: "JUAS Registration Webhook".
 * 7. Set Execute as: "Me" (your Google account).
 * 8. Set Who has access: "Anyone".
 * 9. Click "Deploy" and Authorize access when prompted.
 * 10. Copy the Web app URL (starts with https://script.google.com/macros/s/...)
 * 11. Add it to your server .env as:
 *     GOOGLE_SHEET_WEBHOOK_URL=https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec
 */

function doPost(e) {
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    var data = {};
    
    if (e.postData && e.postData.contents) {
      try {
        data = JSON.parse(e.postData.contents);
      } catch (err) {
        data = e.parameter || {};
      }
    } else if (e.parameter) {
      data = e.parameter;
    }

    var row = data.row;
    if (!row || !Array.isArray(row)) {
      row = [
        data.timestamp || new Date().toISOString(),
        data.segment || data.selectedSegment || '',
        data.fullName || data.name || '',
        data.gender || '',
        data.age || '',
        data.mobileNumber || data.phone || '',
        data.email || '',
        data.emergencyContact || '',
        data.isJUStudent || 'No',
        data.department || '',
        data.batch || '',
        data.runningCategory || '',
        data.tShirtSize || '',
        data.previousExperience || '',
        data.amountBDT || data.amount || '',
        data.paymentMethod || '',
        data.transactionId || '',
        data.senderNumber || ''
      ];
    }

    sheet.appendRow(row);

    return ContentService.createTextOutput(JSON.stringify({
      status: "success",
      message: "Row appended successfully",
      registrationId: data.registrationId || ""
    })).setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({
      status: "error",
      message: error.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet(e) {
  return ContentService.createTextOutput(JSON.stringify({
    status: "online",
    sheet: SpreadsheetApp.getActiveSpreadsheet().getName(),
    time: new Date().toISOString()
  })).setMimeType(ContentService.MimeType.JSON);
}
