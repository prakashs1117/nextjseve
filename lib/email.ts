import nodemailer from 'nodemailer';
import type { Transporter } from 'nodemailer';

// lazily initialize nodemailer transporter only when SMTP configuration is provided. This avoids
// throwing during module evaluation when environment variables may not be set
// (e.g. during build/page data collection). Each sender helper ensures the
// transporter exists before attempting to send an email.
let transporter: Transporter | null = null;
function getMailTransporter(): Transporter {
  if (transporter) return transporter;

  const host = process.env.SMTP_HOST;
  const port = process.env.SMTP_PORT;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASSWORD;

  if (!host || !port || !user || !pass) {
    throw new Error(
      'Missing SMTP configuration (SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD); email functionality is disabled.'
    );
  }

  transporter = nodemailer.createTransport({
    host,
    port: parseInt(port),
    secure: port === '465', // use SSL for port 465
    auth: {
      user,
      pass,
    },
  });

  return transporter;
}

interface SendOTPEmailParams {
  email: string;
  otp: string;
}

export async function sendOTPEmail({ email, otp }: SendOTPEmailParams) {
  try {
    const mailer = getMailTransporter();
    const fromEmail = process.env.SMTP_FROM || 'Event Management <noreply@yourdomain.com>';

    await mailer.sendMail({
      from: fromEmail,
      to: email,
      subject: 'Verify Your Email - Event Management System',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2>Welcome to Event Management System!</h2>
          <p>Your verification code is:</p>
          <div style="background-color: #f0f0f0; padding: 20px; text-align: center; font-size: 32px; font-weight: bold; letter-spacing: 5px;">
            ${otp}
          </div>
          <p>This code will expire in 15 minutes.</p>
          <p>If you didn't request this code, please ignore this email.</p>
        </div>
      `,
    });

    return { success: true };
  } catch (error) {
    console.error('Failed to send OTP email:', error);
    return { success: false, error };
  }
}

interface SendRegistrationConfirmationParams {
  email: string;
  username: string;
}

export async function sendRegistrationConfirmation({
  email,
  username
}: SendRegistrationConfirmationParams) {
  try {
    const mailer = getMailTransporter();
    const fromEmail = process.env.SMTP_FROM || 'Event Management <noreply@yourdomain.com>';

    await mailer.sendMail({
      from: fromEmail,
      to: email,
      subject: 'Welcome to Event Management System',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2>Welcome, ${username}!</h2>
          <p>Your account has been successfully created.</p>
          <p>You can now log in and start browsing events.</p>
          <a href="${process.env.NEXTAUTH_URL}/auth/signin" style="display: inline-block; background-color: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; margin-top: 20px;">
            Sign In
          </a>
        </div>
      `,
    });

    return { success: true };
  } catch (error) {
    console.error('Failed to send registration confirmation:', error);
    return { success: false, error };
  }
}

interface SendEventRegistrationEmailParams {
  email: string;
  eventTitle: string;
  eventDate: string;
  qrCodeDataUrl: string;
  icsAttachment: string;
}

export async function sendEventRegistrationEmail({
  email,
  eventTitle,
  eventDate,
  qrCodeDataUrl,
  icsAttachment,
}: SendEventRegistrationEmailParams) {
  try {
    const mailer = getMailTransporter();
    const fromEmail = process.env.SMTP_FROM || 'Event Management <noreply@yourdomain.com>';

    await mailer.sendMail({
      from: fromEmail,
      to: email,
      subject: `Registration Confirmed: ${eventTitle}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2>Registration Confirmed!</h2>
          <p>You're all set for <strong>${eventTitle}</strong></p>
          <p><strong>Date:</strong> ${eventDate}</p>
          <p>Please present this QR code at check-in:</p>
          <img src="${qrCodeDataUrl}" alt="QR Code" style="max-width: 200px; margin: 20px 0;" />
          <p>The event has been added to your calendar. You can also download the calendar file attached to this email.</p>
          <p>See you there!</p>
        </div>
      `,
      attachments: [
        {
          filename: 'event.ics',
          content: icsAttachment,
        },
      ],
    });

    return { success: true };
  } catch (error) {
    console.error('Failed to send event registration email:', error);
    return { success: false, error };
  }
}

interface SendPasswordResetOTPParams {
  email: string;
  otp: string;
}

export async function sendPasswordResetOTP({ email, otp }: SendPasswordResetOTPParams) {
  try {
    const mailer = getMailTransporter();
    const fromEmail = process.env.SMTP_FROM || 'Event Management <noreply@yourdomain.com>';

    await mailer.sendMail({
      from: fromEmail,
      to: email,
      subject: 'Password Reset Request - Event Management System',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2>Password Reset Request</h2>
          <p>You recently requested to reset your password. Use the verification code below to proceed:</p>
          <div style="background-color: #f0f0f0; padding: 20px; text-align: center; font-size: 32px; font-weight: bold; letter-spacing: 5px;">
            ${otp}
          </div>
          <p>This code will expire in 15 minutes.</p>
          <p>If you didn't request a password reset, please ignore this email or contact support if you have concerns.</p>
        </div>
      `,
    });

    return { success: true };
  } catch (error) {
    console.error('Failed to send password reset OTP:', error);
    return { success: false, error };
  }
}

interface SendPasswordChangedParams {
  email: string;
  username: string;
}

export async function sendPasswordChanged({ email, username }: SendPasswordChangedParams) {
  try {
    const mailer = getMailTransporter();
    const fromEmail = process.env.SMTP_FROM || 'Event Management <noreply@yourdomain.com>';

    await mailer.sendMail({
      from: fromEmail,
      to: email,
      subject: 'Password Changed Successfully - Event Management System',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2>Password Changed Successfully</h2>
          <p>Hi ${username},</p>
          <p>Your password has been successfully changed. You can now sign in with your new password.</p>
          <a href="${process.env.NEXTAUTH_URL}/auth/signin" style="display: inline-block; background-color: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; margin-top: 20px;">
            Sign In
          </a>
          <p style="margin-top: 30px;">If you didn't make this change, please contact support immediately.</p>
        </div>
      `,
    });

    return { success: true };
  } catch (error) {
    console.error('Failed to send password changed email:', error);
    return { success: false, error };
  }
}
