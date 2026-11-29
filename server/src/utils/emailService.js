const nodemailer = require('nodemailer');
const config = require('../config/env');
const logger = require('./logger');

let transporter = null;

const getTransporter = () => {
  if (transporter) return transporter;

  if (config.smtpUser && config.smtpPass && config.smtpPass !== 'placeholder') {
    transporter = nodemailer.createTransport({
      host: config.smtpHost,
      port: config.smtpPort,
      secure: config.smtpSecure,
      auth: {
        user: config.smtpUser,
        pass: config.smtpPass,
      },
    });
  } else {
    // Development or fallback transport that logs without error
    transporter = {
      sendMail: async (mailOptions) => {
        logger.info(`[Email Service Simulation] Confirmation email dispatched for ${mailOptions.to} (${mailOptions.subject})`);
        return { messageId: `simulated-${Date.now()}` };
      },
    };
  }
  return transporter;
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
          Congratulations! Your registration for <strong>Adventure Fest 3.0</strong>, organized by <strong>Jahangirnagar University Adventure Society (JUAS)</strong>, has been officially confirmed.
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
            <span class="value" style="color: #10b981; font-weight: bold;">CONFIRMED</span>
          </div>
        </div>

        <div class="venue-box">
          <strong style="color: #ff9e00; display: block; margin-bottom: 4px;">📍 Event Schedule & Venue:</strong>
          <strong>Dates:</strong> 28–30 January, 2027<br>
          <strong>Race Starting Point:</strong> Central Shaheed Minar, Jahangirnagar University<br>
          <strong>Kit Distribution & Expo:</strong> Zahir Raihan Auditorium, JU
        </div>

        <p style="color: #94a3b8; font-size: 13px; line-height: 1.6;">
          Please retain this email or your Registration ID (<strong>${reg.registrationId}</strong>) during kit distribution and bib collection. You can also view or download your GTA-style Digital Mission Pass directly on the event portal.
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
 * Send automated confirmation email
 */
const sendConfirmationEmail = async (registration) => {
  try {
    const transport = getTransporter();
    const mailOptions = {
      from: config.emailFrom,
      to: registration.email,
      subject: `[CONFIRMED] JUAS Adventure Fest 3.0 Registration Pass - ${registration.registrationId}`,
      html: buildConfirmationHtml(registration),
    };

    const info = await transport.sendMail(mailOptions);
    logger.info(`[Email Service] Confirmation email sent to ${registration.email} [ID: ${registration.registrationId}]`);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    logger.error(`[Email Service Error] Failed to send email to ${registration.email}: ${error.message}`);
    // Non-blocking: Do not crash registration if email provider is temporarily unreachable
    return { success: false, error: error.message };
  }
};

module.exports = {
  sendConfirmationEmail,
  buildConfirmationHtml,
};
