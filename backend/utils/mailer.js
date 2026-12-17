const nodemailer = require('nodemailer');

// Two modes:
// - SMTP_URL set (e.g. smtps://user:pass@smtp.example.com:465) -> real emails
// - SMTP_URL empty -> Ethereal, a free test inbox: nothing is delivered, the
//   server prints a link where the email can be viewed in the browser
// MAIL_ENABLED=false turns emails off completely (no network calls).
const FROM = process.env.MAIL_FROM || 'Vitrea Glass Works <no-reply@vitrea-glass.example>';

let transporterPromise = null;

function getTransporter() {
  if (!transporterPromise) {
    transporterPromise = (async () => {
      if (process.env.SMTP_URL) {
        return { transporter: nodemailer.createTransport(process.env.SMTP_URL), test: false };
      }
      // Creates a throwaway Ethereal account once per server run
      const account = await nodemailer.createTestAccount();
      const transporter = nodemailer.createTransport({
        host: account.smtp.host,
        port: account.smtp.port,
        secure: account.smtp.secure,
        auth: { user: account.user, pass: account.pass },
      });
      return { transporter, test: true };
    })();
    // If creating the account failed (e.g. no internet), try again next time
    transporterPromise.catch(() => { transporterPromise = null; });
  }
  return transporterPromise;
}

// Sends an email and never throws: a mail problem must not break the form request
async function sendMail({ to, subject, text, html, replyTo }) {
  if (process.env.MAIL_ENABLED === 'false' || !to) return null;
  try {
    const { transporter, test } = await getTransporter();
    const info = await transporter.sendMail({ from: FROM, to, subject, text, html, replyTo });
    if (test) console.log(`Email preview (Ethereal): ${nodemailer.getTestMessageUrl(info)}`);
    else console.log(`Email sent to ${to}: ${subject}`);
    return info;
  } catch (err) {
    console.error('Email failed:', err.message);
    return null;
  }
}

module.exports = { sendMail };
