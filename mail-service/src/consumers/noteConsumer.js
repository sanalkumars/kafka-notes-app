const nodemailer = require('nodemailer');
const { getTransporter } = require('../config/mailer');
const {
  noteCreatedTemplate,
  noteUpdatedTemplate,
  noteDeletedTemplate,
} = require('../templates/emailTemplates');
const { TOPICS } = require('../../../kafka-service/src');

/**
 * Send an email using the configured transporter.
 * Logs the Ethereal preview URL in dev mode.
 */
const sendEmail = async ({ to, subject, html }) => {
  const transporter = await getTransporter();

  const info = await transporter.sendMail({
    from: process.env.MAIL_FROM || '"Notes App" <no-reply@notesapp.com>',
    to,
    subject,
    html,
  });

  console.log(`[Mail Service] Email sent to ${to} — Message ID: ${info.messageId}`);

  // Ethereal preview URL (only works in dev with test account)
  const previewUrl = nodemailer.getTestMessageUrl(info);
  if (previewUrl) {
    console.log(`[Mail Service] 👉 Preview URL: ${previewUrl}`);
  }
};

/**
 * Main message handler — called for every Kafka message received.
 * Dispatches to the correct email template based on the event type.
 */
const handleNoteEvent = async ({ topic, parsedValue }) => {
  if (!parsedValue) {
    console.warn('[Mail Consumer] Received empty message, skipping');
    return;
  }

  const { event, receiverMailId } = parsedValue;

  if (!receiverMailId) {
    console.warn('[Mail Consumer] No receiverMailId in message, skipping');
    return;
  }

  let template;

  switch (topic) {
    case TOPICS.NOTE_CREATED:
      template = noteCreatedTemplate(parsedValue);
      break;

    case TOPICS.NOTE_UPDATED:
      template = noteUpdatedTemplate(parsedValue);
      break;

    case TOPICS.NOTE_DELETED:
      template = noteDeletedTemplate(parsedValue);
      break;

    default:
      console.warn(`[Mail Consumer] Unknown topic "${topic}", skipping`);
      return;
  }

  await sendEmail({
    to: receiverMailId,
    subject: template.subject,
    html: template.html,
  });

  console.log(`[Mail Consumer] Handled event "${event}" for ${receiverMailId}`);
};

module.exports = { handleNoteEvent };
