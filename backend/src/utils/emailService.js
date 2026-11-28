import nodemailer from 'nodemailer';
import { Resend } from 'resend';

function createGmailTransporter() {
  const user = process.env.EMAIL_USER?.trim();
  const pass = process.env.EMAIL_PASS?.trim();

  if (!user || !pass) return null;

  return nodemailer.createTransport({
    service: 'gmail',
    auth: { user, pass },
  });
}

export async function sendEmail({ to, subject, html, replyTo }) {
  const fromAddress =
  process.env.RESEND_FROM_EMAIL?.trim() ||
  process.env.EMAIL_FROM?.trim() ||
  process.env.EMAIL_USER?.trim();

  const canUseResend =
    Boolean(process.env.RESEND_API_KEY) &&
    Boolean(fromAddress) &&
    !fromAddress.toLowerCase().endsWith('@gmail.com');

  if (canUseResend) {
    const resend = new Resend(process.env.RESEND_API_KEY);

    const { data, error } = await resend.emails.send({
      from: fromAddress,
      to,
      subject,
      html,
      ...(replyTo ? { replyTo } : {}),
    });

    if (!error) {
      return { provider: 'resend', id: data?.id };
    }

    console.warn(
      'Resend email failed, trying Nodemailer fallback:',
      error.message
    );
  }

  const transporter = createGmailTransporter();

  if (!transporter) {
    throw new Error(
      'Email service is not configured. Check EMAIL_USER and EMAIL_PASS.'
    );
  }

  const info = await transporter.sendMail({
    from: `"The Henna Shope" <${process.env.EMAIL_USER.trim()}>`,
    to,
    subject,
    html,
    ...(replyTo ? { replyTo } : {}),
  });

  return { provider: 'gmail', id: info.messageId };
}