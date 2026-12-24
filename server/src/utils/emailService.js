const nodemailer = require('nodemailer');
const config = require('../config/env');
const logger = require('./logger');

let transporter = null;

const PLACEHOLDER_PASSWORDS = new Set([
  '',
  'placeholder',
  'your-google-app-password',
  'changeme',
]);

/**
 * Check whether real SMTP credentials are configured
 */
const isSmtpConfigured = () => {
  const user = (config.smtpUser || '').trim();
  const pass = (config.smtpPass || '').trim();
  return Boolean(user && pass && !PLACEHOLDER_PASSWORDS.has(pass.toLowerCase()));
};

const getTransporter = () => {
  if (transporter) return transporter;

  if (!isSmtpConfigured()) {
    return null;
  }

  transporter = nodemailer.createTransport({
    host: config.smtpHost,
    port: config.smtpPort,
    secure: config.smtpSecure,
    family: 4, // Force IPv4 to avoid ENETUNREACH on cloud containers like Render
    connectionTimeout: 12000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
    tls: {
      minVersion: 'TLSv1.2',
      rejectUnauthorized: true,
    },
    auth: {
      user: config.smtpUser,
      pass: config.smtpPass,
    },
  });

  return transporter;
};

/**
 * Non-blocking startup diagnostic so Render logs immediately show SMTP readiness
 */
const verifySmtpConnection = async () => {
  if (!config.autoSendOnSubmit) {
    logger.warn('[Email Service] AUTO_SEND_ON_SUBMIT is disabled; automatic confirmation emails are paused.');
    return { configured: isSmtpConfigured(), verified: false, reason: 'disabled' };
  }

  if (!isSmtpConfigured()) {
    logger.warn(
      `[Email Service Warning] SMTP_PASS is missing or placeholder (user=${config.smtpUser || 'unset'}, host=${config.smtpHost}:${config.smtpPort}). ` +
      'Set a valid Gmail App Password in SMTP_PASS on Render, or deploy server/apps-script.gs MailApp fallback.'
    );
    return { configured: false, verified: false, reason: 'missing_credentials' };
  }

  try {
    const transport = getTransporter();
    await transport.verify();
    logger.info(`[Email Service] SMTP verified and ready (${config.smtpHost}:${config.smtpPort}, secure=${config.smtpSecure}, user=${config.smtpUser}).`);
    return { configured: true, verified: true };
  } catch (error) {
    logger.error(
      `[Email Service Error] Startup SMTP verify failed (${config.smtpHost}:${config.smtpPort}, code=${error.code || 'UNKNOWN'}, responseCode=${error.responseCode || 'N/A'}): ${error.message}`
    );
    return { configured: true, verified: false, error: error.message };
  }
};

/**
 * Build branded HTML email for Adventure Fest 3.0
 */
const buildConfirmationHtml = (reg) => {
  return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Registration Confirmed - JUAS Adventure Fest 3.0</title>
    <style>
      body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #0b0f19; color: #f1f5f9; margin: 0; padding: 0; }
      .container { max-width: 600px; margin: 20px auto; background-color: #131b2e; border: 1px solid #00e5ff44; border-radius: 12px; overflow: hidden; }
      .header { background: linear-gradient(135deg, #0b0f19 0%, #17223b 100%); padding: 30px 24px; text-align: center; border-bottom: 2px solid #00e5ff; }
      .badge { display: inline-block; background: rgba(0, 229, 255, 0.15); color: #00e5ff; font-family: monospace; font-size: 12px; font-weight: bold; padding: 4px 12px; border-radius: 9999px; border: 1px solid #00e5ff66; margin-bottom: 12px; }
      .title { color: #ffffff; font-size: 26px; font-weight: 800; margin: 0 0 6px 0; letter-spacing: 0.5px; }
      .tagline { color: #ff9e00; font-size: 14px; font-style: italic; margin: 0; }
      .content { padding: 28px 24px; }
      .greeting { font-size: 18px; font-weight: 600; color: #ffffff; margin-bottom: 16px; }
      .card { background-color: #0b0f19; border: 1px solid #1e293b; border-radius: 8px; padding: 20px; margin: 20px 0; }
      .row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #1e293b; font-size: 14px; }
      .row:last-child { border-bottom: none; }
      .label { color: #94a3b8; }
      .value { color: #f8fafc; font-weight: 600; text-align: right; }
      .highlight { color: #00e5ff; font-family: monospace; font-size: 15px; }
      .venue-box { background: rgba(255, 158, 0, 0.08); border-left: 4px solid #ff9e00; padding: 14px 18px; border-radius: 4px; margin: 20px 0; font-size: 13px; line-height: 1.5; color: #cbd5e1; }
      .footer { background-color: #080c14; padding: 20px 24px; text-align: center; font-size: 12px; color: #64748b; border-top: 1px solid #1e293b; }
      .footer a { color: #00e5ff; text-decoration: none; }
    </style>
  </head>
  <body>
    <div class="container">
      <div class="header">
        <div class="badge">OFFICIAL CONFIRMATION // JUAS 2027</div>
        <h1 class="title">ADVENTURE FEST 3.0</h1>
        <p class="tagline">"Their Home, Our Responsibility"</p>
      </div>

      <div class="content">
        <p class="greeting">Hello ${reg.fullName},</p>
        <p style="color: #cbd5e1; line-height: 1.6; font-size: 14px;">
          Congratulations! Your registration for <strong>Adventure Fest 3.0</strong>, organized by <strong>Jahangirnagar University Adventure Society (JUAS)</strong>, has been received and recorded.
        </p>

        <div class="card">
          <div class="row">
            <span class="label">Registration ID</span>
            <span class="value highlight">${reg.registrationId}</span>
          </div>
          <div class="row">
            <span class="label">Full Name</span>
            <span class="value">${reg.fullName}</span>
          </div>
          <div class="row">
            <span class="label">Running Category</span>
            <span class="value" style="color: #ff9e00;">${reg.runningCategory}</span>
          </div>
          <div class="row">
            <span class="label">T-Shirt Size</span>
            <span class="value">${reg.tShirtSize}</span>
          </div>
          <div class="row">
            <span class="label">Participant Type</span>
            <span class="value">${reg.isJUStudent === 'Yes' ? 'JU Student (' + (reg.department || '') + ' ' + (reg.batch || '') + ')' : 'General Participant'}</span>
          </div>
          ${reg.partnerClub ? `<div class="row"><span class="label">Partner Club / Reference</span><span class="value">${reg.partnerClub}</span></div>` : ''}
          ${reg.couponCode ? `<div class="row"><span class="label">Coupon Code Applied</span><span class="value" style="color: #10b981;">${reg.couponCode} (Partner Club Discount)</span></div>` : ''}
          <div class="row">
            <span class="label">Registration Fee</span>
            <span class="value highlight">৳ ${reg.amountBDT}</span>
          </div>
          <div class="row">
            <span class="label">Payment Method</span>
            <span class="value">${reg.paymentMethod}</span>
          </div>
          <div class="row">
            <span class="label">Transaction ID</span>
            <span class="value" style="font-family: monospace;">${reg.transactionId}</span>
          </div>
          <div class="row">
            <span class="label">Payment Status</span>
            <span class="value" style="color: #10b981; font-weight: bold;">${reg.paymentStatus === 'confirmed' ? 'CONFIRMED' : 'RECEIVED (VERIFICATION IN QUEUE)'}</span>
          </div>
        </div>

        <div class="venue-box">
          <strong style="color: #ff9e00; display: block; margin-bottom: 4px;">📍 2-Day Program Schedule & Venue:</strong>
          <strong>Dates:</strong> 29–30 January, 2027 (2-Day Program | Marathon Day: 30 January, Saturday)<br>
          <strong>Race Starting Point:</strong> Central Shaheed Minar, Jahangirnagar University<br>
          <strong>Kit Distribution & Expo:</strong> Zahir Raihan Auditorium, JU
        </div>

        <p style="color: #94a3b8; font-size: 13px; line-height: 1.6;">
          Please retain this email or your Registration ID (<strong>${reg.registrationId}</strong>) during kit distribution and bib collection. You can also view or print your Digital Mission Pass directly on the event portal.
        </p>
      </div>

      <div class="footer">
        <p style="margin: 0 0 6px 0;"><strong>Jahangirnagar University Adventure Society (JUAS)</strong></p>
        <p style="margin: 0 0 6px 0;">Official Contact: <a href="mailto:connect.juas@gmail.com">connect.juas@gmail.com</a></p>
        <p style="margin: 0;">President: Imdadul Haque Parves (+880 1705-714078) | General Secretary: Indronil Das (+880 1315-605260)</p>
      </div>
    </div>
  </body>
  </html>
  `;
};

/**
 * Send automated confirmation email via configured SMTP transport.
 * Never returns fake success when SMTP credentials are absent.
 */
const sendConfirmationEmail = async (registration) => {
  const recipient = (registration?.email || '').trim();
  const regId = registration?.registrationId || 'UNKNOWN';

  if (!recipient) {
    logger.warn(`[Email Service Skip] Missing recipient email for registration ${regId}`);
    return { success: false, skipped: true, error: 'Missing recipient email' };
  }

  const transport = getTransporter();
  if (!transport) {
    logger.warn(
      `[Email Service Config Missing] Cannot send SMTP email for ${regId} to ${recipient}: ` +
      `SMTP_USER/SMTP_PASS missing or placeholder (host=${config.smtpHost}:${config.smtpPort}).`
    );
    return { success: false, skipped: true, error: 'SMTP credentials not configured' };
  }

  try {
    const mailOptions = {
      from: config.emailFrom,
      to: recipient,
      subject: `[CONFIRMED] JUAS Adventure Fest 3.0 Registration Pass - ${regId}`,
      html: buildConfirmationHtml(registration),
    };

    const info = await transport.sendMail(mailOptions);
    logger.info(`[Email Service Success] Confirmation email sent to ${recipient} [ID: ${regId}, msgId=${info.messageId}]`);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    logger.error(
      `[Email Service Error] SMTP send failed for ${recipient} [ID: ${regId}, host=${config.smtpHost}:${config.smtpPort}, code=${error.code || 'UNKNOWN'}, responseCode=${error.responseCode || 'N/A'}, command=${error.command || 'N/A'}]: ${error.message}`
    );
    return { success: false, error: error.message, code: error.code };
  }
};

module.exports = {
  sendConfirmationEmail,
  buildConfirmationHtml,
  isSmtpConfigured,
  verifySmtpConnection,
};
