import { NextRequest, NextResponse } from "next/server";
import { CHAPTER_EMAIL } from "@/components/contact/contactContent";
import { dispatchResendEmail, getResendConfig } from "@/lib/resend";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CONTROL_CHARS_PATTERN = /[\r\n]/;

const MAX_LENGTHS = {
  name: 120,
  email: 254,
  subject: 120,
  message: 5000,
} as const;

interface ContactPayload {
  name: string;
  email: string;
  subject: string;
  message: string;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function sanitizeHeaderValue(value: string): string {
  return value.replace(/[\r\n]+/g, " ").trim();
}

function validateContactPayload(
  raw: unknown
): { ok: true; data: ContactPayload } | { ok: false; error: string } {
  if (!raw || typeof raw !== "object") {
    return { ok: false, error: "Invalid request payload." };
  }

  const record = raw as Record<string, unknown>;
  const name = typeof record.name === "string" ? record.name.trim() : "";
  const email = typeof record.email === "string" ? record.email.trim() : "";
  const subject = typeof record.subject === "string" ? record.subject.trim() : "";
  const message = typeof record.message === "string" ? record.message.trim() : "";

  if (!name || !email || !subject || !message) {
    return { ok: false, error: "Name, email, subject, and message are all required." };
  }

  if (name.length > MAX_LENGTHS.name) {
    return { ok: false, error: `Name must be ${MAX_LENGTHS.name} characters or fewer.` };
  }
  if (email.length > MAX_LENGTHS.email) {
    return { ok: false, error: `Email must be ${MAX_LENGTHS.email} characters or fewer.` };
  }
  if (subject.length > MAX_LENGTHS.subject) {
    return { ok: false, error: `Subject must be ${MAX_LENGTHS.subject} characters or fewer.` };
  }
  if (message.length > MAX_LENGTHS.message) {
    return { ok: false, error: `Message must be ${MAX_LENGTHS.message} characters or fewer.` };
  }

  if (CONTROL_CHARS_PATTERN.test(email) || !EMAIL_PATTERN.test(email)) {
    return { ok: false, error: "Please provide a valid email address." };
  }

  return {
    ok: true,
    data: {
      name: sanitizeHeaderValue(name),
      email,
      subject: sanitizeHeaderValue(subject),
      message,
    },
  };
}

function buildContactEmail(data: ContactPayload): {
  subject: string;
  html: string;
  text: string;
} {
  const emailSubject = `[GDG AJCE Contact] ${data.subject} — ${data.name}`;

  const safeName = escapeHtml(data.name);
  const safeEmail = escapeHtml(data.email);
  const safeSubject = escapeHtml(data.subject);
  const safeMessageHtml = escapeHtml(data.message).replace(/\r?\n/g, "<br/>");
  const safeChapterEmail = escapeHtml(CHAPTER_EMAIL);

  const html = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${escapeHtml(emailSubject)}</title>
  </head>
  <body style="margin:0;padding:24px;background-color:#f3f7fe;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#141414;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;margin:0 auto;background-color:#ffffff;border:1px solid #dbe6f7;border-radius:16px;overflow:hidden;">
      <tr>
        <td style="padding:0;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
            <tr>
              <td width="25%" style="height:4px;background-color:#4285f4;font-size:0;line-height:0;">&nbsp;</td>
              <td width="25%" style="height:4px;background-color:#ea4335;font-size:0;line-height:0;">&nbsp;</td>
              <td width="25%" style="height:4px;background-color:#fbbc04;font-size:0;line-height:0;">&nbsp;</td>
              <td width="25%" style="height:4px;background-color:#34a853;font-size:0;line-height:0;">&nbsp;</td>
            </tr>
          </table>
        </td>
      </tr>
      <tr>
        <td style="padding:28px 32px 24px;">
          <p style="margin:0 0 8px;font-size:13px;font-weight:600;color:#6e6e75;">GDG on Campus AJCE &middot; Contact Form</p>
          <h1 style="margin:0 0 16px;font-size:22px;line-height:1.25;font-weight:700;color:#141414;">New message from ${safeName}</h1>
          <span style="display:inline-block;padding:4px 12px;border-radius:999px;background-color:#d9e7fd;color:#141414;font-size:13px;font-weight:600;">${safeSubject}</span>

          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:20px 0;background-color:#f3f7fe;border:1px solid #dbe6f7;border-radius:12px;">
            <tr>
              <td style="padding:14px 16px;font-size:14px;line-height:1.6;color:#57575c;">
                <strong style="color:#141414;">From:</strong> ${safeName}<br/>
                <strong style="color:#141414;">Email:</strong> <a href="mailto:${safeEmail}" style="color:#4285f4;text-decoration:none;">${safeEmail}</a><br/>
                <strong style="color:#141414;">Subject:</strong> ${safeSubject}
              </td>
            </tr>
          </table>

          <div style="margin:0;padding:18px 20px;background-color:#ffffff;border:1px solid #dbe6f7;border-radius:12px;font-size:15px;line-height:1.65;color:#141414;">
            ${safeMessageHtml}
          </div>

          <p style="margin:20px 0 0;font-size:13px;line-height:1.5;color:#6e6e75;">
            Reply directly to this email to respond to ${safeName} (${safeEmail}). This message was sent via the website contact form to ${safeChapterEmail}.
          </p>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  const text = [
    "GDG on Campus AJCE — Contact Form Submission",
    "--------------------------------------------",
    `From: ${data.name}`,
    `Email: ${data.email}`,
    `Subject: ${data.subject}`,
    "",
    data.message,
    "",
    "--------------------------------------------",
    `Reply directly to this email to respond to ${data.name} (${data.email}).`,
  ].join("\n");

  return { subject: emailSubject, html, text };
}

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const validation = validateContactPayload(body);
  if (!validation.ok) {
    return NextResponse.json(
      { ok: false, error: validation.error },
      { status: 400 }
    );
  }

  const config = getResendConfig(req.cookies);
  if (!config.configured || !config.apiKey) {
    return NextResponse.json(
      {
        ok: false,
        error: `Email delivery is not configured right now. Please email ${CHAPTER_EMAIL} directly.`,
      },
      { status: 503 }
    );
  }

  const { subject, html, text } = buildContactEmail(validation.data);

  try {
    const result = await dispatchResendEmail({
      apiKey: config.apiKey,
      from: config.from,
      to: CHAPTER_EMAIL,
      replyTo: validation.data.email,
      subject,
      html,
      text,
    });

    return NextResponse.json({
      ok: true,
      id: result.id ?? null,
    });
  } catch (err) {
    console.error("[api/contact] Failed to deliver contact email:", err);
    return NextResponse.json(
      {
        ok: false,
        error: `Could not deliver your message by email. Please try emailing ${CHAPTER_EMAIL} directly.`,
      },
      { status: 500 }
    );
  }
}
