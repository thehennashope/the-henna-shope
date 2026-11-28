import { sendEmail } from '../utils/emailService.js';

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export async function sendContactEnquiry(req, res) {
  try {
    const { name, email, subject, message } = req.body;

    if (!name || !email || !subject || !message) {
      return res.status(400).json({
        message: 'Please fill in all the fields.',
      });
    }

    const cleanName = String(name).trim();
    const cleanEmail = String(email).trim();
    const cleanSubject = String(subject).trim();
    const cleanMessage = String(message).trim();

    if (
      cleanName.length > 100 ||
      cleanEmail.length > 254 ||
      cleanSubject.length > 150 ||
      cleanMessage.length > 5000
    ) {
      return res.status(400).json({
        message: 'One or more fields exceed the allowed length.',
      });
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(cleanEmail)) {
      return res.status(400).json({
        message: 'Please enter a valid email address.',
      });
    }

    const recipient = process.env.CONTACT_TO_EMAIL?.trim();

    if (!recipient) {
      return res.status(500).json({
        message: 'Contact email is not configured.',
      });
    }

    const html = `
      <div style="font-family: Arial, sans-serif; color: #292b24; max-width: 600px; margin: auto; padding: 24px;">

        <h2 style="color: #294b38;">
          New Website Enquiry
        </h2>

        <p>You have received a new enquiry from The Henna Shope website.</p>

        <div style="background: #f8f5eb; padding: 20px; border-radius: 10px;">

          <p>
            <strong>Customer Name:</strong><br/>
            ${escapeHtml(cleanName)}
          </p>

          <p>
            <strong>Email Address:</strong><br/>
            ${escapeHtml(cleanEmail)}
          </p>

          <p>
            <strong>Subject:</strong><br/>
            ${escapeHtml(cleanSubject)}
          </p>

          <p>
            <strong>Message:</strong><br/>
            ${escapeHtml(cleanMessage).replace(/\n/g, '<br/>')}
          </p>

        </div>

        <p style="color: #77796e; font-size: 12px; margin-top: 24px;">
          Sent through The Henna Shope website contact form.
        </p>

      </div>
    `;

    await sendEmail({
      to: recipient,
      subject: `Website Enquiry: ${cleanSubject}`,
      html,
      replyTo: cleanEmail,
    });

    return res.status(200).json({
      message: 'Your enquiry has been sent successfully!',
    });
  } catch (error) {
    console.error('Contact enquiry error:', error);

    return res.status(500).json({
      message: 'Unable to send your enquiry. Please try again later.',
    });
  }
}