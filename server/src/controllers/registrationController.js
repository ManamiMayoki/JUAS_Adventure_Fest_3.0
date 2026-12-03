const mongoose = require('mongoose');
const Registration = require('../models/Registration');
const { generateQRCodeDataURL } = require('../utils/qrGenerator');
const { sendConfirmationEmail, isSmtpConfigured } = require('../utils/emailService');
const { syncRegistration, triggerEmailFallbackOnly, readAllRows } = require('../services/googleSheetService');
const { getClient } = require('../config/redis');
const config = require('../config/env');
const logger = require('../utils/logger');

// Generate unique tactical registration code (e.g. JUAS-3.0#1042)
const generateRegistrationCode = (prefix = 'JUAS-3.0#') => {
  const randomNum = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}${randomNum}`;
};

/**
 * Calculate dynamic fee based on category, JU status, and early bird window
 * Half Marathon 21.1K:
 *   Early Bird: Campus ৳1,099 | General ৳1,099
 *   Regular:    Campus ৳1,199 | General ৳1,299
 * 10k Run:
 *   Early Bird: Campus ৳899   | General ৳999
 *   Regular:    Campus ৳999   | General ৳1,199
 */
const calculateFee = (selectedSegment, runningCategory, isJUStudent, customAmount) => {
  const isEarlyBird = new Date() <= new Date(config.earlyBirdEndDate);
  const tier = isEarlyBird ? 'early_bird' : 'regular';
  const isJU = isJUStudent === 'Yes';

  if (customAmount && customAmount > 0) {
    return { amount: customAmount, tier };
  }

  let amount = 999;
  if (runningCategory === '21.1K' || selectedSegment === 'Half Marathon (21.1K)') {
    if (isEarlyBird) {
      amount = 1099;
    } else {
      amount = isJU ? 1199 : 1299;
    }
  } else {
    if (isEarlyBird) {
      amount = isJU ? 899 : 999;
    } else {
      amount = isJU ? 999 : 1199;
    }
  }

  return { amount, tier };
};

/**
 * Background post-registration pipeline for MongoDB-saved registrations:
 * Sends confirmation email via SMTP first (when configured), falling back to Apps Script
 * MailApp ONLY when SMTP is unconfigured or fails — guaranteeing zero duplicate emails.
 */
const runPostRegistrationTasks = async (registration) => {
  try {
    let emailDeliveredViaSmtp = false;

    if (config.autoSendOnSubmit) {
      if (isSmtpConfigured()) {
        const emailResult = await sendConfirmationEmail(registration);
        if (emailResult && emailResult.success) {
          emailDeliveredViaSmtp = true;
          await Registration.updateOne(
            { _id: registration._id },
            { $set: { confirmationEmailSent: true, confirmationEmailSentAt: new Date() } }
          ).catch((err) => logger.warn(`[Mongo Email Flag Warning] ${err.message}`));
        } else {
          logger.warn(
            `[Auto-Email Fallback] SMTP failed for ${registration.registrationId} (${emailResult?.error || 'unknown'}). ` +
            'Requesting Google Apps Script MailApp fallback.'
          );
        }
      } else {
        logger.warn(
          `[Auto-Email Config Notice] SMTP credentials missing on server for ${registration.registrationId}. ` +
          'Delegating email delivery to Google Apps Script MailApp fallback.'
        );
      }
    }

    const shouldFallbackEmail = config.autoSendOnSubmit && !emailDeliveredViaSmtp;
    const sheetRes = await syncRegistration(registration, 'SYNCED', {
      sendEmailFallback: shouldFallbackEmail,
    });

    const mongoUpdates = {};
    if (sheetRes && sheetRes.success) {
      mongoUpdates.googleSheetSynced = true;
      mongoUpdates.googleSheetSyncedAt = new Date();
      if (sheetRes.emailSent && !emailDeliveredViaSmtp) {
        mongoUpdates.confirmationEmailSent = true;
        mongoUpdates.confirmationEmailSentAt = new Date();
      }
    }

    if (Object.keys(mongoUpdates).length > 0) {
      await Registration.updateOne(
        { _id: registration._id },
        { $set: mongoUpdates }
      ).catch((err) => logger.warn(`[Mongo Post-Sync Update Warning] ${err.message}`));
    }
  } catch (err) {
    logger.error(`[Post-Registration Background Error] ${registration.registrationId}: ${err.message}`);
  }
};

exports.createRegistration = async (req, res, next) => {
  const {
    selectedSegment,
    fullName,
    gender,
    age,
    mobileNumber,
    email,
    emergencyContact,
    isJUStudent,
    department,
    batch,
    runningCategory,
    tShirtSize,
    previousExperience,
    paymentMethod,
    transactionId,
    senderNumber,
    agreedToRules,
    awareOfFitness,
    allowMediaUse,
    avatarClass,
    amountBDT,
  } = req.body;

  // 1. Mandatory Agreement Verification
  if (!agreedToRules || !awareOfFitness || !allowMediaUse) {
    return res.status(400).json({
      success: false,
      message: 'All three mandatory agreements must be accepted to register.',
    });
  }

  // 2. JU Student Verification
  if (isJUStudent === 'Yes' && (!department || !batch)) {
    return res.status(400).json({
      success: false,
      message: 'Department and Batch are required for Jahangirnagar University students.',
    });
  }

  const cleanTxId = (transactionId || '').toUpperCase().trim();
  const cleanName = fullName.trim();
  const cleanEmail = email.toLowerCase().trim();
  const segment = selectedSegment || (runningCategory === '21.1K' ? 'Half Marathon (21.1K)' : '10k Run');
  const category = runningCategory || (segment === 'Half Marathon (21.1K)' ? '21.1K' : segment === '10k Run' ? '10k Run' : 'N/A');
  const { amount, tier } = calculateFee(segment, category, isJUStudent, amountBDT);

  let mongoAvailable = mongoose.connection.readyState === 1;

  // Path A: MongoDB is available -> Single parallel pre-check + fast save
  if (mongoAvailable) {
    try {
      let registrationId = generateRegistrationCode('JUAS-3.0#');
      const qrPayload = JSON.stringify({
        id: registrationId,
        name: cleanName,
        segment,
        category,
        tier,
        amount,
        status: 'RECEIVED',
        fest: 'JUAS Adventure Fest 3.0',
      });

      // Run duplicate TrxID + RegID collision check and QR generation in parallel
      const [conflictingDocs, initialQrUrl] = await Promise.all([
        Registration.find(
          { $or: [{ transactionId: cleanTxId }, { registrationId }] },
          { transactionId: 1, registrationId: 1 }
        )
          .lean()
          .maxTimeMS(4000),
        generateQRCodeDataURL(qrPayload).catch(() => null),
      ]);

      if (conflictingDocs.some((doc) => doc.transactionId === cleanTxId)) {
        return res.status(400).json({
          success: false,
          message: `Transaction ID '${cleanTxId}' has already been submitted. Please check your transaction details or contact support.`,
        });
      }

      let qrCodeDataUrl = initialQrUrl;
      if (conflictingDocs.some((doc) => doc.registrationId === registrationId)) {
        // Rare 1-in-9000 ID collision fallback
        let exists = true;
        while (exists) {
          registrationId = generateRegistrationCode('JUAS-3.0#');
          exists = await Registration.exists({ registrationId }).maxTimeMS(3000);
        }
        qrCodeDataUrl = await generateQRCodeDataURL(
          JSON.stringify({
            id: registrationId,
            name: cleanName,
            segment,
            category,
            tier,
            amount,
            status: 'RECEIVED',
            fest: 'JUAS Adventure Fest 3.0',
          })
        ).catch(() => null);
      }

      // Create Registration in MongoDB
      const registration = await Registration.create({
        registrationId,
        selectedSegment: segment,
        fullName: cleanName,
        gender,
        age: Number(age),
        mobileNumber: mobileNumber.trim(),
        email: cleanEmail,
        emergencyContact: emergencyContact.trim(),
        isJUStudent: isJUStudent || 'No',
        department: isJUStudent === 'Yes' ? (department || '').trim() : '',
        batch: isJUStudent === 'Yes' ? (batch || '').trim() : '',
        runningCategory: category,
        tShirtSize: tShirtSize || 'L',
        previousExperience: (previousExperience || '').trim(),
        paymentMethod,
        transactionId: cleanTxId,
        senderNumber: senderNumber.trim(),
        agreedToRules: Boolean(agreedToRules),
        awareOfFitness: Boolean(awareOfFitness),
        allowMediaUse: Boolean(allowMediaUse),
        pricingTier: tier,
        amountBDT: amount,
        paymentStatus: 'pending_verification',
        confirmationEmailSent: false,
        avatarClass: avatarClass || 'Pathfinder Fox',
        qrCodeDataUrl,
        ipAddress: req.ip,
      });

      // Fire background cache invalidation, email dispatch, and Google Sheets dual-write
      try {
        const cache = getClient();
        if (cache && cache.del) cache.del('juas:analytics:public').catch(() => {});
      } catch (cacheErr) {
        // Non-critical
      }

      setImmediate(() => {
        runPostRegistrationTasks(registration);
      });

      return res.status(201).json({
        success: true,
        message: 'Registration successfully received! Your digital mission pass is ready.',
        data: registration,
      });
    } catch (mongoError) {
      logger.warn(`[MongoDB Error Encountered] Primary database write failed: ${mongoError.message}. Triggering automatic failover to Google Sheets.`);
    }
  }

  // Path B: Failover Path (MongoDB offline, timed out, or write error)
  const fallbackRegistrationId = generateRegistrationCode('JUAS-3.0#GS-');
  logger.info(`[Failover Activated] Provisioning failover record ${fallbackRegistrationId} directly to Google Sheets.`);

  const fallbackRecord = {
    registrationId: fallbackRegistrationId,
    selectedSegment: segment,
    fullName: cleanName,
    gender,
    age: Number(age),
    mobileNumber: mobileNumber.trim(),
    email: cleanEmail,
    emergencyContact: emergencyContact.trim(),
    isJUStudent: isJUStudent || 'No',
    department: isJUStudent === 'Yes' ? (department || '').trim() : '',
    batch: isJUStudent === 'Yes' ? (batch || '').trim() : '',
    runningCategory: category,
    tShirtSize: tShirtSize || 'L',
    previousExperience: (previousExperience || '').trim(),
    paymentMethod,
    transactionId: cleanTxId,
    senderNumber: senderNumber.trim(),
    agreedToRules: Boolean(agreedToRules),
    awareOfFitness: Boolean(awareOfFitness),
    allowMediaUse: Boolean(allowMediaUse),
    pricingTier: tier,
    amountBDT: amount,
    paymentStatus: 'pending_verification',
    avatarClass: avatarClass || 'Pathfinder Fox',
    failoverBackup: true,
    googleSheetSynced: false,
    createdAt: new Date(),
  };

  const smtpConfigured = isSmtpConfigured();

  try {
    const qrPayload = JSON.stringify({
      id: fallbackRegistrationId,
      name: fallbackRecord.fullName,
      segment,
      category,
      tier,
      amount,
      status: 'BACKED_UP_ON_SHEET',
      fest: 'JUAS Adventure Fest 3.0',
    });

    // Write to Google Sheet (using Apps Script MailApp immediately if SMTP is not configured)
    // in parallel with generating QR code
    const [sheetSyncResult, qrCodeDataUrl] = await Promise.all([
      syncRegistration(fallbackRecord, 'PENDING_MONGO_SYNC', {
        sendEmailFallback: config.autoSendOnSubmit && !smtpConfigured,
      }),
      generateQRCodeDataURL(qrPayload).catch(() => null),
    ]);

    if (sheetSyncResult && sheetSyncResult.success) {
      fallbackRecord.googleSheetSynced = true;
      fallbackRecord.googleSheetSyncedAt = new Date();
      fallbackRecord.qrCodeDataUrl = qrCodeDataUrl;
      fallbackRecord.confirmationEmailSent = Boolean(sheetSyncResult.emailSent);

      // If SMTP IS configured, send via Nodemailer in background; if runtime SMTP fails,
      // fall back to Apps Script email-only call (deduped via CacheService)
      if (config.autoSendOnSubmit && smtpConfigured) {
        setImmediate(async () => {
          const emailRes = await sendConfirmationEmail(fallbackRecord);
          if (!emailRes || !emailRes.success) {
            logger.warn(`[Failover Email Fallback] SMTP failed for ${fallbackRegistrationId} (${emailRes?.error || 'unknown'}). Invoking Apps Script email fallback.`);
            await triggerEmailFallbackOnly(fallbackRecord);
          }
        });
      }

      logger.info(`[Failover Success] Registration ${fallbackRegistrationId} safely recorded in Google Sheets backup.`);

      return res.status(201).json({
        success: true,
        failover: true,
        message: 'Registration successfully received and backed up to secure sheet! Your digital mission pass is ready.',
        data: fallbackRecord,
      });
    } else {
      logger.error(`[CRITICAL DUAL-WRITE FAILURE] Both MongoDB and Google Sheets write failed for ${cleanName} (${cleanTxId}): ${sheetSyncResult?.error}`);
      return res.status(503).json({
        success: false,
        message: 'Registration storage services are momentarily experiencing high traffic. Please retry in 30 seconds or contact connect.juas@gmail.com.',
      });
    }
  } catch (sheetFatalErr) {
    logger.error(`[CRITICAL SHEETS EXCEPTION] Google Sheets write threw exception: ${sheetFatalErr.message}`);
    return res.status(503).json({
      success: false,
      message: 'Registration storage is temporarily unavailable. Please retry shortly.',
    });
  }
};

exports.lookupRegistration = async (req, res, next) => {
  try {
    const { query } = req.query;
    if (!query) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a Registration ID, Email, or Transaction ID.',
      });
    }

    const cleanQuery = query.trim();
    const mongoReady = mongoose.connection.readyState === 1;

    if (mongoReady) {
      const registration = await Registration.findOne({
        $or: [
          { registrationId: cleanQuery.toUpperCase() },
          { email: cleanQuery.toLowerCase() },
          { mobileNumber: cleanQuery },
          { transactionId: cleanQuery.toUpperCase() },
        ],
      });

      if (registration) {
        return res.status(200).json({
          success: true,
          data: registration,
        });
      }
    }

    // Fallback: If not found in MongoDB or MongoDB is offline, check Google Sheet
    const sheetRows = await readAllRows();
    const normalizedQuery = cleanQuery.toLowerCase();

    for (const row of sheetRows) {
      const rowMobile = (row[5] || '').toLowerCase();
      const rowEmail = (row[6] || '').toLowerCase();
      const rowTrxId = (row[16] || '').toLowerCase();
      const rowRegId = (row[18] || '').toLowerCase();

      if (
        rowRegId === normalizedQuery ||
        rowEmail === normalizedQuery ||
        rowMobile === normalizedQuery ||
        rowTrxId === normalizedQuery
      ) {
        const passRecord = {
          registrationId: row[18] || 'JUAS-3.0#RESTORED',
          selectedSegment: row[1] || '10k Run',
          fullName: row[2] || 'Participant',
          gender: row[3] || 'Other',
          age: Number(row[4]) || 20,
          mobileNumber: row[5] || '',
          email: row[6] || '',
          emergencyContact: row[7] || '',
          isJUStudent: row[8] || 'No',
          department: row[9] === 'N/A' ? '' : row[9],
          batch: row[10] === 'N/A' ? '' : row[10],
          runningCategory: row[11] || '10k Run',
          tShirtSize: row[12] || 'L',
          previousExperience: row[13] || '',
          amountBDT: Number(row[14]) || 0,
          paymentMethod: row[15] || 'bKash',
          transactionId: row[16] || '',
          senderNumber: row[17] || '',
          pricingTier: (row[19] || '').toLowerCase().includes('early') ? 'early_bird' : 'regular',
          paymentStatus: 'pending_verification',
          failoverBackup: true,
          source: 'google_sheets_backup',
        };

        const qrPayload = JSON.stringify({
          id: passRecord.registrationId,
          name: passRecord.fullName,
          segment: passRecord.selectedSegment,
          amount: passRecord.amountBDT,
          status: 'BACKED_UP_ON_SHEET',
          fest: 'JUAS Adventure Fest 3.0',
        });
        passRecord.qrCodeDataUrl = await generateQRCodeDataURL(qrPayload).catch(() => null);

        return res.status(200).json({
          success: true,
          data: passRecord,
          source: 'google_sheets_backup',
        });
      }
    }

    return res.status(404).json({
      success: false,
      message: 'No registration found matching your inquiry.',
    });
  } catch (error) {
    next(error);
  }
};

exports.getAllRegistrations = async (req, res, next) => {
  try {
    const { status, search, page = 1, limit = 50 } = req.query;
    const filter = {};

    if (status && status !== 'all') {
      filter.paymentStatus = status;
    }

    if (search) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { registrationId: regex },
        { fullName: regex },
        { email: regex },
        { mobileNumber: regex },
        { transactionId: regex },
      ];
    }

    const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);

    const [registrations, total] = await Promise.all([
      Registration.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit, 10)),
      Registration.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      data: registrations,
      pagination: {
        page: parseInt(page, 10),
        limit: parseInt(limit, 10),
        total,
        pages: Math.ceil(total / parseInt(limit, 10)),
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.confirmPayment = async (req, res, next) => {
  try {
    const { id } = req.params;

    const registration = await Registration.findById(id);
    if (!registration) {
      return res.status(404).json({
        success: false,
        message: 'Registration not found.',
      });
    }

    registration.paymentStatus = 'confirmed';
    await registration.save();

    // Trigger confirmation email
    const emailResult = await sendConfirmationEmail(registration);
    if (emailResult && emailResult.success) {
      await Registration.updateOne(
        { _id: registration._id },
        { $set: { confirmationEmailSent: true, confirmationEmailSentAt: new Date() } }
      );
      registration.confirmationEmailSent = true;
    } else if (!emailResult?.success) {
      await triggerEmailFallbackOnly(registration);
    }

    try {
      const cache = getClient();
      if (cache && cache.del) cache.del('juas:analytics:public').catch(() => {});
    } catch (cacheErr) {
      // Non-critical
    }

    res.status(200).json({
      success: true,
      message: 'Payment confirmed and confirmation email dispatched successfully.',
      data: registration,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Admin / Internal Sync Endpoint:
 * 1. Backfills MongoDB records missing from Google Sheets.
 * 2. Reads Google Sheet rows with PENDING_MONGO_SYNC or JUAS-3.0#GS- and restores them into MongoDB.
 */
exports.syncSheets = async (req, res, next) => {
  try {
    const mongoReady = mongoose.connection.readyState === 1;
    let mongoToSheetsCount = 0;
    let sheetsToMongoCount = 0;
    const errors = [];

    // Step 1: Push unsynced MongoDB records to Google Sheets (without sending duplicate emails)
    if (mongoReady) {
      const unsyncedMongoRecords = await Registration.find({ googleSheetSynced: { $ne: true } }).limit(100);
      for (const record of unsyncedMongoRecords) {
        try {
          const syncRes = await syncRegistration(record, 'SYNCED', { sendEmailFallback: false });
          if (syncRes && syncRes.success) {
            await Registration.updateOne(
              { _id: record._id },
              { $set: { googleSheetSynced: true, googleSheetSyncedAt: new Date() } }
            );
            mongoToSheetsCount++;
          }
        } catch (err) {
          errors.push(`Mongo ID ${record.registrationId}: ${err.message}`);
        }
      }
    }

    // Step 2: Ingest PENDING_MONGO_SYNC or missing GS- rows from Google Sheets into MongoDB
    if (mongoReady) {
      try {
        const rows = await readAllRows();
        for (const row of rows) {
          const regId = (row[18] || '').trim();
          const trxId = (row[16] || '').trim().toUpperCase();
          const syncStatus = (row[20] || '').trim().toUpperCase();

          const isPending = syncStatus === 'PENDING_MONGO_SYNC' || regId.startsWith('JUAS-3.0#GS-');
          if (isPending && trxId) {
            const exists = await Registration.findOne({
              $or: [{ registrationId: regId }, { transactionId: trxId }],
            });

            if (!exists) {
              const segment = row[1] || '10k Run';
              const category = row[11] || (segment === 'Half Marathon (21.1K)' ? '21.1K' : '10k Run');
              const tierStr = (row[19] || '').toLowerCase().includes('early') ? 'early_bird' : 'regular';
              const amount = Number(row[14]) || 999;

              const qrPayload = JSON.stringify({
                id: regId,
                name: row[2] || '',
                segment,
                category,
                tier: tierStr,
                amount,
                status: 'RECEIVED',
                fest: 'JUAS Adventure Fest 3.0',
              });
              const qrCodeDataUrl = await generateQRCodeDataURL(qrPayload).catch(() => null);

              await Registration.create({
                registrationId: regId,
                selectedSegment: segment,
                fullName: (row[2] || 'Participant').trim(),
                gender: row[3] || 'Other',
                age: Number(row[4]) || 20,
                mobileNumber: (row[5] || '').trim(),
                email: (row[6] || '').toLowerCase().trim(),
                emergencyContact: (row[7] || '').trim(),
                isJUStudent: row[8] || 'No',
                department: row[9] === 'N/A' ? '' : (row[9] || '').trim(),
                batch: row[10] === 'N/A' ? '' : (row[10] || '').trim(),
                runningCategory: category,
                tShirtSize: row[12] || 'L',
                previousExperience: (row[13] || '').trim(),
                amountBDT: amount,
                paymentMethod: row[15] || 'bKash',
                transactionId: trxId,
                senderNumber: (row[17] || '').trim(),
                agreedToRules: true,
                awareOfFitness: true,
                allowMediaUse: true,
                pricingTier: tierStr,
                paymentStatus: 'pending_verification',
                googleSheetSynced: true,
                googleSheetSyncedAt: new Date(),
                failoverBackup: true,
                qrCodeDataUrl,
                notes: 'Restored from Google Sheets failover backup',
              });
              sheetsToMongoCount++;
            }
          }
        }
      } catch (sheetReadErr) {
        errors.push(`Sheet read error: ${sheetReadErr.message}`);
      }
    }

    res.status(200).json({
      success: true,
      message: 'Bidirectional Google Sheets sync finished',
      stats: {
        mongoToSheetsSynced: mongoToSheetsCount,
        sheetsToMongoImported: sheetsToMongoCount,
      },
      errors: errors.length > 0 ? errors : undefined,
    });
  } catch (error) {
    next(error);
  }
};
