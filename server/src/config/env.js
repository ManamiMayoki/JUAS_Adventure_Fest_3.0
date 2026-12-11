const dotenv = require('dotenv');
dotenv.config();

const cleanEnvString = (val, fallback = '') => {
  if (val === undefined || val === null) return fallback;
  return String(val).trim().replace(/^["']|["']$/g, '');
};

const normalizeSmtpPass = (rawPass, smtpHost) => {
  const cleaned = cleanEnvString(rawPass, '');
  if (!cleaned) return '';
  // Strip accidental spaces from 16-char Gmail App Passwords (e.g. "abcd efgh ijkl mnop")
  if (smtpHost.toLowerCase().includes('gmail') && /^[a-z0-9]{4}(\s+[a-z0-9]{4}){3}$/i.test(cleaned)) {
    return cleaned.replace(/\s+/g, '');
  }
  return cleaned;
};

const smtpHost = cleanEnvString(process.env.SMTP_HOST, 'smtp.gmail.com');
const smtpPort = parseInt(cleanEnvString(process.env.SMTP_PORT, '587'), 10) || 587;
const smtpSecureEnv = cleanEnvString(process.env.SMTP_SECURE, '').toLowerCase();
const smtpSecure = smtpPort === 465 ? true : smtpPort === 587 ? false : smtpSecureEnv === 'true';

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
  eventDates: '29–30 January, 2027 (2-Day Program)',
  contactEmail: 'connect.juas@gmail.com',
  presidentPhone: '+880 1705-714078',
  gsPhone: '+880 1315-605260',

  // Official Payment Numbers
  bkashNumber: process.env.BKASH_NUMBER || '01315605260',
  nagadNumber: process.env.NAGAD_NUMBER || '01348062433',
  bankDetails: process.env.BANK_DETAILS || 'Dutch-Bangla Bank PLC (DBBL), A/C Name: Jahangirnagar University Adventure Society, A/C No: 115.120.0045678, Branch: Savar Branch',

  // Auth & Admin Security Configuration (Must be supplied via environment variables)
  jwtSecret: cleanEnvString(process.env.JWT_SECRET, ''),
  jwtExpiresIn: cleanEnvString(process.env.JWT_EXPIRES_IN, '7d'),
  adminApiKey: cleanEnvString(process.env.ADMIN_API_KEY, ''),
  allowedOrigins: cleanEnvString(process.env.ALLOWED_ORIGINS, '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean),

  // Early Bird Pricing Schedule (Ended 2026-12-09 23:59:59 UTC+6 — Regular tier active)
  earlyBirdEndDate: '2026-12-09T23:59:59+06:00',

  // Email & SMTP Configuration
  smtpHost,
  smtpPort,
  smtpSecure,
  smtpUser: cleanEnvString(process.env.SMTP_USER, 'connect.juas@gmail.com'),
  smtpPass: normalizeSmtpPass(process.env.SMTP_PASS, smtpHost),
  emailFrom: cleanEnvString(process.env.EMAIL_FROM, '"JUAS Adventure Fest 3.0" <connect.juas@gmail.com>'),
  autoSendOnSubmit: !['false', '0', 'no'].includes(
    cleanEnvString(process.env.AUTO_SEND_ON_SUBMIT, 'true').toLowerCase()
  ),

  // Google Sheet Webhook Sync Integration & Failover (Configured via env vars only)
  googleSheetUrl: cleanEnvString(process.env.GOOGLE_SHEETS_URL || process.env.GOOGLE_SHEET_URL, ''),
  googleSheetId: cleanEnvString(process.env.GOOGLE_SHEETS_SPREADSHEET_ID || process.env.GOOGLE_SHEET_ID, ''),
  googleSheetWebhookUrl: cleanEnvString(process.env.GOOGLE_SHEETS_WEBHOOK_URL || process.env.GOOGLE_SHEET_WEBHOOK_URL, ''),
  googleSheetWebhookSecret: cleanEnvString(process.env.GOOGLE_SHEETS_WEBHOOK_SECRET || process.env.GOOGLE_SHEET_WEBHOOK_SECRET, ''),
};
