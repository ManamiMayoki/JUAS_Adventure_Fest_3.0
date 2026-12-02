const dotenv = require('dotenv');
dotenv.config();

module.exports = {
  port: process.env.PORT || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  clientUrl: process.env.CLIENT_URL || 'https://juas-adventure-fest-3-0.vercel.app',
  mongoUri: process.env.MONGODB_URI || process.env.MONGO_URI || 'mongodb://localhost:27017/juas_fest_3',
  mongoMaxPoolSize: parseInt(process.env.MONGODB_MAX_POOL_SIZE || '50', 10),
  redisUrl: process.env.REDIS_URL || 'redis://localhost:6379',
  redisEnabled: process.env.REDIS_ENABLED !== 'false',
  rateLimitWindowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10),
  rateLimitMax: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '1000', 10),
  
  // Official Event Info & Contacts
  eventTitle: 'ADVENTURE FEST 3.0',
  eventTagline: 'Their Home, Our Responsibility',
  eventDates: '28–30 January, 2027',
  contactEmail: 'connect.juas@gmail.com',
  presidentPhone: '+880 1705-714078',
  gsPhone: '+880 1315-605260',

  // Official Payment Numbers
  bkashNumber: process.env.BKASH_NUMBER || '01859277868',
  nagadNumber: process.env.NAGAD_NUMBER || '01348062433',
  bankDetails: process.env.BANK_DETAILS || 'Dutch-Bangla Bank PLC (DBBL), A/C Name: Jahangirnagar University Adventure Society, A/C No: 115.120.0045678, Branch: Savar Branch',

  // Early Bird Pricing Schedule (7-Day Window starting 2026-12-02 -> ends 2026-12-09 23:59:59 UTC+6)
  earlyBirdEndDate: (() => {
    const officialEnd = '2026-12-09T23:59:59+06:00';
    const envVal = process.env.EARLY_BIRD_END_DATE;
    const envTime = envVal ? new Date(envVal).getTime() : NaN;
    return !isNaN(envTime) && envTime > new Date(officialEnd).getTime() ? envVal : officialEnd;
  })(),

  // Email & SMTP Configuration
  smtpHost: process.env.SMTP_HOST || 'smtp.gmail.com',
  smtpPort: parseInt(process.env.SMTP_PORT || '587', 10),
  smtpSecure: process.env.SMTP_SECURE === 'true',
  smtpUser: process.env.SMTP_USER || 'connect.juas@gmail.com',
  smtpPass: process.env.SMTP_PASS || '',
  emailFrom: process.env.EMAIL_FROM || '"JUAS Adventure Fest 3.0" <connect.juas@gmail.com>',
  autoSendOnSubmit: process.env.AUTO_SEND_ON_SUBMIT !== 'false', // Default true: auto-send email on registration receipt

  // Google Sheet Webhook Sync Integration & Failover
  googleSheetUrl: process.env.GOOGLE_SHEETS_URL || process.env.GOOGLE_SHEET_URL || 'https://docs.google.com/spreadsheets/d/1Lwr-Y1GpwE84E98wPmAcuLZvte-RB2Vgcq1xz-w0VJE/edit?usp=sharing',
  googleSheetId: process.env.GOOGLE_SHEETS_SPREADSHEET_ID || process.env.GOOGLE_SHEET_ID || '1Lwr-Y1GpwE84E98wPmAcuLZvte-RB2Vgcq1xz-w0VJE',
  googleSheetWebhookUrl: process.env.GOOGLE_SHEETS_WEBHOOK_URL || process.env.GOOGLE_SHEET_WEBHOOK_URL || '',
  googleSheetWebhookSecret: process.env.GOOGLE_SHEETS_WEBHOOK_SECRET || process.env.GOOGLE_SHEET_WEBHOOK_SECRET || '',
};
