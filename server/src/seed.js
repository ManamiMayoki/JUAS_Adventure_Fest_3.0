const mongoose = require('mongoose');
const config = require('./config/env');
const logger = require('./utils/logger');
const Segment = require('./models/Segment');
const Registration = require('./models/Registration');
const { defaultSegments } = require('./utils/seedData');
const { generateQRCodeDataURL } = require('./utils/qrGenerator');

const seed = async () => {
  try {
    logger.info('[Seed] Connecting to MongoDB...');
    await mongoose.connect(config.mongoUri, {
      maxPoolSize: 10,
      family: 4,
    });
    logger.success('[Seed] Connected to database.');

    // 1. Seed Segments
    await Segment.deleteMany({});
    const insertedSegments = await Segment.insertMany(defaultSegments);
    logger.success(`[Seed] Seeded ${insertedSegments.length} official event segments.`);

    // 2. Seed Realistic Sample Registrations
    await Registration.deleteMany({});

    const sampleQr1 = await generateQRCodeDataURL(
      JSON.stringify({
        id: 'JUAS-3.0#1042',
        name: 'Zubair Hossain',
        category: 'Half Marathon (21.1K)',
        status: 'CONFIRMED',
        fest: 'JUAS Adventure Fest 3.0',
      })
    );

    const sampleQr2 = await generateQRCodeDataURL(
      JSON.stringify({
        id: 'JUAS-3.0#1099',
        name: 'Nusrat Jahan Promi',
        category: '10k Run',
        status: 'PENDING_VERIFICATION',
        fest: 'JUAS Adventure Fest 3.0',
      })
    );

    await Registration.create([
      {
        registrationId: 'JUAS-3.0#1042',
        fullName: 'Zubair Hossain',
        gender: 'Male',
        age: 23,
        mobileNumber: '01712345678',
        email: 'zubair.ju48@gmail.com',
        emergencyContact: '01812345678',
        isJUStudent: 'Yes',
        department: 'Computer Science & Engineering',
        batch: '48',
        runningCategory: '21.1K',
        tShirtSize: 'L',
        previousExperience: 'Finished Dhaka Half Marathon 2024',
        paymentMethod: 'বিকাশ',
        transactionId: 'BK99X874A2',
        senderNumber: '01712345678',
        agreedToRules: true,
        awareOfFitness: true,
        allowMediaUse: true,
        pricingTier: 'early_bird',
        amountBDT: 1099,
        paymentStatus: 'confirmed',
        confirmationEmailSent: true,
        confirmationEmailSentAt: new Date(),
        avatarClass: 'Pathfinder Fox',
        qrCodeDataUrl: sampleQr1,
      },
      {
        registrationId: 'JUAS-3.0#1099',
        fullName: 'Nusrat Jahan Promi',
        gender: 'Female',
        age: 21,
        mobileNumber: '01898765432',
        email: 'nusrat.promi@du.ac.bd',
        emergencyContact: '01987654321',
        isJUStudent: 'No',
        department: '',
        batch: '',
        runningCategory: '10k Run',
        tShirtSize: 'M',
        previousExperience: 'Regular 5K runner',
        paymentMethod: 'নগদ',
        transactionId: 'NG77Y321B9',
        senderNumber: '01898765432',
        agreedToRules: true,
        awareOfFitness: true,
        allowMediaUse: true,
        pricingTier: 'early_bird',
        amountBDT: 999,
        paymentStatus: 'pending_verification',
        confirmationEmailSent: false,
        avatarClass: 'Skywatcher Bird',
        qrCodeDataUrl: sampleQr2,
      },
    ]);

    logger.success('[Seed] Seeded sample participant registrations.');

    console.log('\n======================================================');
    console.log('  JUAS ADVENTURE FEST 3.0 — DATABASE SEED COMPLETE');
    console.log('  Event: 29–30 January, 2027 (2-Day Program) | Jahangirnagar University');
    console.log('  Tagline: "Their Home, Our Responsibility"');
    console.log('======================================================\n');

    process.exit(0);
  } catch (error) {
    logger.error(`[Seed] Error seeding database: ${error.message}`);
    process.exit(1);
  }
};

seed();
