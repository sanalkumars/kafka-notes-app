/**
 * Returns a styled HTML email body for a note.created event.
 */
const noteCreatedTemplate = ({ title, description, writerName, receiverMailId }) => ({
  subject: `📝 New note shared with you: "${title}"`,
  html: `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden;">
      <div style="background: #4f46e5; padding: 24px 32px;">
        <h1 style="color: #ffffff; margin: 0; font-size: 20px;">📝 A new note was shared with you</h1>
      </div>
      <div style="padding: 32px;">
        <p style="color: #374151; font-size: 16px;">Hi <strong>${receiverMailId}</strong>,</p>
        <p style="color: #374151; font-size: 15px;"><strong>${writerName}</strong> has shared a note with you:</p>

        <div style="background: #f9fafb; border-left: 4px solid #4f46e5; border-radius: 4px; padding: 20px; margin: 20px 0;">
          <h2 style="margin: 0 0 12px; color: #111827; font-size: 18px;">${title}</h2>
          <p style="margin: 0; color: #6b7280; font-size: 15px; line-height: 1.6;">${description}</p>
        </div>

        <p style="color: #9ca3af; font-size: 13px; margin-top: 32px;">
          This email was sent automatically by Notes App.
        </p>
      </div>
    </div>
  `,
});

/**
 * Returns a styled HTML email body for a note.updated event.
 */
const noteUpdatedTemplate = ({ title, description, writerName, receiverMailId }) => ({
  subject: `✏️ Note updated: "${title}"`,
  html: `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden;">
      <div style="background: #0891b2; padding: 24px 32px;">
        <h1 style="color: #ffffff; margin: 0; font-size: 20px;">✏️ A note shared with you was updated</h1>
      </div>
      <div style="padding: 32px;">
        <p style="color: #374151; font-size: 16px;">Hi <strong>${receiverMailId}</strong>,</p>
        <p style="color: #374151; font-size: 15px;"><strong>${writerName}</strong> updated a note:</p>

        <div style="background: #f0f9ff; border-left: 4px solid #0891b2; border-radius: 4px; padding: 20px; margin: 20px 0;">
          <h2 style="margin: 0 0 12px; color: #111827; font-size: 18px;">${title}</h2>
          <p style="margin: 0; color: #6b7280; font-size: 15px; line-height: 1.6;">${description}</p>
        </div>

        <p style="color: #9ca3af; font-size: 13px; margin-top: 32px;">
          This email was sent automatically by Notes App.
        </p>
      </div>
    </div>
  `,
});

/**
 * Returns a styled HTML email body for a note.deleted event.
 */
const noteDeletedTemplate = ({ title, writerName, receiverMailId }) => ({
  subject: `🗑️ Note deleted: "${title}"`,
  html: `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden;">
      <div style="background: #dc2626; padding: 24px 32px;">
        <h1 style="color: #ffffff; margin: 0; font-size: 20px;">🗑️ A note shared with you was deleted</h1>
      </div>
      <div style="padding: 32px;">
        <p style="color: #374151; font-size: 16px;">Hi <strong>${receiverMailId}</strong>,</p>
        <p style="color: #374151; font-size: 15px;">
          <strong>${writerName}</strong> has deleted the note titled <strong>"${title}"</strong>.
        </p>
        <p style="color: #9ca3af; font-size: 13px; margin-top: 32px;">
          This email was sent automatically by Notes App.
        </p>
      </div>
    </div>
  `,
});

module.exports = { noteCreatedTemplate, noteUpdatedTemplate, noteDeletedTemplate };
