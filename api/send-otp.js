import nodemailer from 'nodemailer';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { email, code } = req.body;
  if (!email || !code) {
    return res.status(400).json({ error: 'Email and verification code are required.' });
  }

  try {
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.GMAIL_OTP_SENDER,
        pass: process.env.GMAIL_SMTP_APP_PASSWORD,
      },
    });

    await transporter.sendMail({
      from: `"Scores" <${process.env.GMAIL_OTP_SENDER}>`,
      to: email,
      subject: `${code} is your Scores verification code`,
      html: `
        <div style="font-family: sans-serif; max-width: 420px; margin: 0 auto; padding: 24px; border: 1px solid #e5e5e5; border-radius: 12px;">
          <h2 style="margin: 0 0 12px; font-size: 20px;">Verify your Scores sign-in</h2>
          <p style="color: #525252; font-size: 14px; line-height: 1.5;">Enter this 6-digit code to finish signing in to your account:</p>
          <div style="margin: 20px 0; padding: 14px; background: #f5f5f5; border-radius: 8px; text-align: center; font-size: 28px; font-weight: bold; letter-spacing: 6px;">
            ${code}
          </div>
          <p style="color: #737373; font-size: 12px;">If you didn't request this code, you can safely ignore this email.</p>
        </div>
      `,
    });

    return res.status(200).json({ ok: true });
  } catch (error) {
    console.error('Gmail OTP error:', error);
    return res.status(500).json({ error: 'Failed to send verification email.' });
  }
}