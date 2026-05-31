const nodemailer = require('nodemailer');

let transporter = null;

/**
 * Build and return the Nodemailer transporter.
 * - In dev (no SMTP_HOST set): auto-creates a free Ethereal test account.
 *   Preview URLs are logged after each send.
 * - In production: uses the SMTP credentials from .env.
 */
const getTransporter = async () => {
  if (transporter) return transporter;

  if (!process.env.SMTP_HOST) {
    // ── Dev mode: Ethereal fake SMTP ─────────────
    const testAccount = await nodemailer.createTestAccount();
    console.log('[Mailer] Using Ethereal test account:', testAccount.user);

    transporter = nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
    });
  } else {
    // ── Production SMTP ───────────────────────────
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: process.env.SMTP_PORT === '465',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }

  return transporter;
};

module.exports = { getTransporter };
