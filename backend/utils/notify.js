const pool = require('../db');
const { sendMail } = require('./mailer');

const ADMIN_URL = `${process.env.CLIENT_URL || 'http://localhost:5173'}/admin`;

// Visitor text goes into HTML, so special characters must be escaped
const escape = (value) =>
  String(value ?? '').replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// Who receives the notifications: the address set in admin settings,
// or the general company email if it is empty
async function adminEmail() {
  const result = await pool.query(
    'SELECT quote_notification_email, email FROM site_settings WHERE id = 1'
  );
  const row = result.rows[0];
  return row?.quote_notification_email || row?.email || '';
}

// Builds the same rows as plain text and as an HTML table
function render(title, rows, footer) {
  const filled = rows.filter(([, value]) => value !== '' && value != null);
  const text = [title, '', ...filled.map(([label, value]) => `${label}: ${value}`), '', footer].join('\n');
  const html = `
    <div style="font-family:Arial,sans-serif;color:#1a1a1a;max-width:600px">
      <h2 style="margin:0 0 16px">${escape(title)}</h2>
      <table style="border-collapse:collapse;width:100%">
        ${filled.map(([label, value]) => `
          <tr>
            <td style="padding:6px 12px 6px 0;color:#666;vertical-align:top;white-space:nowrap">${escape(label)}</td>
            <td style="padding:6px 0;white-space:pre-line">${escape(value)}</td>
          </tr>`).join('')}
      </table>
      <p style="margin-top:20px"><a href="${escape(ADMIN_URL)}">${escape(footer)}</a></p>
    </div>`;
  return { text, html };
}

// Called after a quote is saved; runs in the background and never throws
async function notifyNewQuote(quote) {
  try {
    const to = await adminEmail();
    if (!to) return;
    const d = quote.data;
    const items = (d.items ?? []).map((i) => `${i.quantity} × ${i.name?.en || i.slug}`).join('\n');
    const files = (d.attachments ?? []).map((a) => a.name).join('\n');
    const { text, html } = render(
      `New quote request ${quote.reference}`,
      [
        ['Name', d.name],
        ['Company', d.company],
        ['Email', d.email],
        ['Phone', d.phone],
        ['Preferred contact', d.contactMethod],
        ['Glass', `${d.glassType}, ${d.thickness}, ${d.color}, ${d.finish}, edge: ${d.edge}`],
        ['Size (mm)', `${d.width} × ${d.height}`],
        ['Quantity', d.quantity],
        ['Installation', d.installation],
        ['City', d.city],
        ['Timeline', d.timeline],
        ['Catalog items', items],
        ['Attachments', files],
        ['Notes', d.notes],
      ],
      'Open the admin panel'
    );
    await sendMail({ to, subject: `New quote request ${quote.reference} – ${d.name}`, text, html, replyTo: d.email });
  } catch (err) {
    console.error('Quote notification failed:', err.message);
  }
}

// Called after a contact message is saved
async function notifyNewMessage(message) {
  try {
    const to = await adminEmail();
    if (!to) return;
    const { text, html } = render(
      `New message: ${message.subject}`,
      [
        ['Name', message.name],
        ['Email', message.email],
        ['Phone', message.phone],
        ['Subject', message.subject],
        ['Message', message.message],
      ],
      'Open the admin panel'
    );
    await sendMail({ to, subject: `New message – ${message.subject}`, text, html, replyTo: message.email });
  } catch (err) {
    console.error('Message notification failed:', err.message);
  }
}

module.exports = { notifyNewQuote, notifyNewMessage };
