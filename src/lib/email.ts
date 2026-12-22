import nodemailer from "nodemailer";

function escapeHtml(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

const emailTemplates = {
  "donation-confirmation": {
    subject: "Thank you for supporting the Alumni Network",
    html: (data: Record<string, unknown>) => `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 600px; margin: 0 auto; color: #1c2434;">
        <div style="background: #1b2a4a; color: #ffffff; padding: 32px; text-align: left;">
          <p style="margin: 0 0 8px; font-size: 12px; letter-spacing: 0.12em; text-transform: uppercase; color: #c7a26b;">Alumni Network</p>
          <h1 style="margin: 0; font-size: 26px; font-weight: 600;">Thank you for your gift</h1>
        </div>
        <div style="padding: 32px; background: #faf9f6; border: 1px solid #e6e2d8; border-top: none;">
          <p style="font-size: 16px; margin: 0 0 16px;">Dear ${escapeHtml(data.donorName || "Supporter")},</p>
          <p style="color: #4a5568; line-height: 1.6; margin: 0 0 24px;">
            We are deeply grateful for your contribution of <strong>$${escapeHtml(data.amount)}</strong>
            toward <strong>${escapeHtml(data.cause || "General Support")}</strong>.
          </p>
          <div style="background: #ffffff; padding: 20px; border: 1px solid #e6e2d8; border-left: 3px solid #b5894b; margin-bottom: 24px;">
            <p style="margin: 4px 0; font-size: 14px;"><strong>Amount:</strong> $${escapeHtml(data.amount)} ${escapeHtml(data.currency || "USD")}</p>
            <p style="margin: 4px 0; font-size: 14px;"><strong>Designation:</strong> ${escapeHtml(data.cause || "General Support")}</p>
            <p style="margin: 4px 0; font-size: 14px;"><strong>Reference:</strong> ${escapeHtml(data.transactionId)}</p>
            <p style="margin: 4px 0; font-size: 14px;"><strong>Date:</strong> ${escapeHtml(data.date)}</p>
          </div>
          <a href="${escapeHtml(APP_URL)}/donations" style="display: inline-block; background: #1b2a4a; color: #ffffff; padding: 12px 24px; text-decoration: none; font-size: 14px; font-weight: 500;">
            View Giving History
          </a>
        </div>
      </div>
    `,
  },
  "event-reminder": {
    subject: "Event Reminder — Alumni Network",
    html: (data: Record<string, unknown>) => `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 600px; margin: 0 auto; color: #1c2434;">
        <div style="background: #1b2a4a; color: #ffffff; padding: 32px;">
          <p style="margin: 0 0 8px; font-size: 12px; letter-spacing: 0.12em; text-transform: uppercase; color: #c7a26b;">Upcoming Event</p>
          <h1 style="margin: 0; font-size: 26px; font-weight: 600;">${escapeHtml(data.eventTitle)}</h1>
        </div>
        <div style="padding: 32px; background: #faf9f6; border: 1px solid #e6e2d8; border-top: none;">
          <p style="font-size: 16px; margin: 0 0 16px;">Dear ${escapeHtml(data.attendeeName || "Member")},</p>
          <p style="color: #4a5568; line-height: 1.6;">Here is a reminder for your upcoming registered event:</p>
          <div style="background: #ffffff; padding: 20px; border: 1px solid #e6e2d8; margin: 20px 0;">
            <p style="margin: 4px 0; font-size: 14px;"><strong>Date:</strong> ${escapeHtml(data.eventDate)}</p>
            <p style="margin: 4px 0; font-size: 14px;"><strong>Time:</strong> ${escapeHtml(data.eventTime)}</p>
            <p style="margin: 4px 0; font-size: 14px;"><strong>Location:</strong> ${escapeHtml(data.location)}</p>
          </div>
          <p style="color: #4a5568; line-height: 1.6;">${escapeHtml(data.description || "")}</p>
          <a href="${escapeHtml(APP_URL)}/events/${escapeHtml(data.eventId)}" style="display: inline-block; margin-top: 16px; background: #1b2a4a; color: #ffffff; padding: 12px 24px; text-decoration: none; font-size: 14px; font-weight: 500;">
            View Event Details
          </a>
        </div>
      </div>
    `,
  },
  welcome: {
    subject: "Welcome to the Alumni Network",
    html: (data: Record<string, unknown>) => `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 600px; margin: 0 auto; color: #1c2434;">
        <div style="background: #1b2a4a; color: #ffffff; padding: 32px;">
          <p style="margin: 0 0 8px; font-size: 12px; letter-spacing: 0.12em; text-transform: uppercase; color: #c7a26b;">Alumni Network</p>
          <h1 style="margin: 0; font-size: 26px; font-weight: 600;">Welcome home, ${escapeHtml(data.name || "Graduate")}</h1>
        </div>
        <div style="padding: 32px; background: #faf9f6; border: 1px solid #e6e2d8; border-top: none;">
          <p style="color: #4a5568; line-height: 1.6;">
            Your account is active. Explore the directory, RSVP for upcoming gatherings, discover roles posted by alumni, and connect with mentors across generations.
          </p>
          <a href="${escapeHtml(APP_URL)}/alumni" style="display: inline-block; margin-top: 16px; background: #1b2a4a; color: #ffffff; padding: 12px 24px; text-decoration: none; font-size: 14px; font-weight: 500;">
            Explore Directory
          </a>
        </div>
      </div>
    `,
  },
} as const;

export type EmailTemplateKey = keyof typeof emailTemplates;

function getTransporter() {
  if (!process.env.EMAIL_HOST || !process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    return null;
  }
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: Number(process.env.EMAIL_PORT || 587),
    secure: Number(process.env.EMAIL_PORT) === 465,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
}

export async function sendEmail({
  to,
  subject,
  template,
  data = {},
}: {
  to: string;
  subject?: string;
  template: EmailTemplateKey;
  data?: Record<string, unknown>;
}) {
  const tmpl = emailTemplates[template];
  if (!tmpl) {
    throw new Error(`Unknown email template: ${template}`);
  }

  const transporter = getTransporter();
  if (!transporter) {
    return { messageId: `dev-${Date.now()}`, simulated: true };
  }

  const info = await transporter.sendMail({
    from: process.env.EMAIL_FROM || "noreply@alumninetwork.edu",
    to,
    subject: subject || tmpl.subject,
    html: tmpl.html(data),
  });

  return { messageId: info.messageId, simulated: false };
}

export async function sendWelcomeEmail(to: string, data: Record<string, unknown>) {
  return sendEmail({ to, template: "welcome", data });
}

export async function sendEventReminder(to: string, data: Record<string, unknown>) {
  return sendEmail({ to, template: "event-reminder", data });
}
