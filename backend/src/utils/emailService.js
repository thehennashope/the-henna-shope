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
  const apiKey = process.env.RESEND_API_KEY?.trim();

  const fromAddress =
    process.env.RESEND_FROM_EMAIL?.trim() ||
    process.env.EMAIL_FROM?.trim() ||
    process.env.EMAIL_USER?.trim();

  const isProduction = process.env.NODE_ENV === 'production';

  // Use Resend when configured.
  const canUseResend =
    Boolean(apiKey) &&
    Boolean(fromAddress) &&
    !fromAddress.toLowerCase().endsWith('@gmail.com');

  if (canUseResend) {
    const resend = new Resend(apiKey);

    const { data, error } = await resend.emails.send({
      from: fromAddress,
      to,
      subject,
      html,
      ...(replyTo ? { replyTo } : {}),
    });

    if (error) {
      console.error('Resend email error:', error);
      throw new Error(`Resend failed: ${error.message}`);
    }

    console.log('Email sent successfully through Resend:', data?.id);

    return {
      provider: 'resend',
      id: data?.id,
    };
  }

  // Never attempt Gmail SMTP on Render/production.
  if (isProduction) {
    throw new Error(
      'Resend is not configured correctly. Check RESEND_API_KEY and RESEND_FROM_EMAIL.'
    );
  }

  // Gmail fallback is only for local development.
  const transporter = createGmailTransporter();

  if (!transporter) {
    throw new Error(
      'Email service is not configured. Check your local email environment variables.'
    );
  }

  const info = await transporter.sendMail({
    from: `"The Henna Shope" <${process.env.EMAIL_USER.trim()}>`,
    to,
    subject,
    html,
    ...(replyTo ? { replyTo } : {}),
  });

  return {
    provider: 'gmail',
    id: info.messageId,
  };
}
