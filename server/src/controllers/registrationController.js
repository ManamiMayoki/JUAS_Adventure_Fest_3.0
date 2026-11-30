const Registration = require('../models/Registration');
const { generateQRCodeDataURL } = require('../utils/qrGenerator');
const { sendConfirmationEmail } = require('../utils/emailService');
const { syncRegistration } = require('../services/googleSheetService');
const { getClient } = require('../config/redis');
const config = require('../config/env');
const logger = require('../utils/logger');

// Generate unique tactical registration code (e.g. JUAS-3.0#1042)
const generateRegistrationCode = () => {
  const randomNum = Math.floor(1000 + Math.random() * 9000);
  return `JUAS-3.0#${randomNum}`;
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
      amount = 1099; // Campus ৳1,099 | General ৳1,099
    } else {
      amount = isJU ? 1199 : 1299; // Campus ৳1,199 | General ৳1,299
    }
  } else {
    // 10k Run / 10.5k
    if (isEarlyBird) {
      amount = isJU ? 899 : 999; // Campus ৳899 | General ৳999
    } else {
      amount = isJU ? 999 : 1199; // Campus ৳999 | General ৳1,199
    }
  }

  return { amount, tier };
};

exports.createRegistration = async (req, res, next) => {
  try {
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

    // 3. Unique Transaction ID Check
    const cleanTxId = transactionId.toUpperCase().trim();
    const existingTx = await Registration.findOne({ transactionId: cleanTxId });
    if (existingTx) {
      return res.status(400).json({
        success: false,
        message: `Transaction ID '${cleanTxId}' has already been submitted. Please check your transaction details or contact support.`,
      });
    }

    // Normalized segment and category
    const segment = selectedSegment || (runningCategory === '21.1K' ? 'Half Marathon (21.1K)' : '10k Run');
    const category = runningCategory || (segment === 'Half Marathon (21.1K)' ? '21.1K' : segment === '10k Run' ? '10k Run' : 'N/A');

    // 4. Calculate Official Pricing
    const { amount, tier } = calculateFee(segment, category, isJUStudent, amountBDT);

    // 5. Unique Registration ID Generation
    let registrationId = generateRegistrationCode();
    let exists = await Registration.findOne({ registrationId });
    while (exists) {
      registrationId = generateRegistrationCode();
      exists = await Registration.findOne({ registrationId });
    }

    // 6. Generate QR Code
    const qrPayload = JSON.stringify({
      id: registrationId,
      name: fullName,
      segment,
      category,
      tier,
      amount,
      status: 'RECEIVED',
      fest: 'JUAS Adventure Fest 3.0',
    });
    const qrCodeDataUrl = await generateQRCodeDataURL(qrPayload);

    // 7. Persist to MongoDB
    const registration = await Registration.create({
      registrationId,
      selectedSegment: segment,
      fullName: fullName.trim(),
      gender,
      age: Number(age),
      mobileNumber: mobileNumber.trim(),
      email: email.toLowerCase().trim(),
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

    // 8. Auto-send confirmation email if configured
    if (config.autoSendOnSubmit) {
      sendConfirmationEmail(registration)
        .then(async (result) => {
          if (result.success) {
            registration.confirmationEmailSent = true;
            registration.confirmationEmailSentAt = new Date();
            await registration.save();
          }
        })
        .catch((err) => logger.warn(`[Auto-Email Warning] ${err.message}`));
    }

    // 9. Sync registration to Google Sheet
    syncRegistration(registration)
      .then(async (result) => {
        if (result && result.success && !result.pendingWebhook) {
          registration.googleSheetSynced = true;
          registration.googleSheetSyncedAt = new Date();
          await registration.save();
        }
      })
      .catch((err) => logger.warn(`[Google Sheet Sync Warning] ${err.message}`));

    // Invalidate analytics cache
    const cache = getClient();
    await cache.del('juas:analytics:public');

    res.status(201).json({
      success: true,
      message: 'Registration successfully received! Your digital mission pass is ready.',
      data: registration,
    });
  } catch (error) {
    next(error);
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
    const registration = await Registration.findOne({
      $or: [
        { registrationId: cleanQuery.toUpperCase() },
        { email: cleanQuery.toLowerCase() },
        { mobileNumber: cleanQuery },
        { transactionId: cleanQuery.toUpperCase() },
      ],
    });

    if (!registration) {
      return res.status(404).json({
        success: false,
        message: 'No registration found matching your inquiry.',
      });
    }

    res.status(200).json({
      success: true,
      data: registration,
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
    if (emailResult.success) {
      registration.confirmationEmailSent = true;
      registration.confirmationEmailSentAt = new Date();
      await registration.save();
    }

    const cache = getClient();
    await cache.del('juas:analytics:public');

    res.status(200).json({
      success: true,
      message: 'Payment confirmed and confirmation email dispatched successfully.',
      data: registration,
    });
  } catch (error) {
    next(error);
  }
};
