import "server-only";
import { Resend } from "resend";
import { siteConfig, absoluteUrl } from "./site-config";
import { formatHp } from "./format";
import { engineName } from "./utils";

type EnquiryEmailData = {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  postcode?: string | null;
  address?: string | null;
  boatMake?: string | null;
  boatLength?: string | null;
  currentEngine?: string | null;
  message: string;
  preferredContact: "EMAIL" | "PHONE";
  source?: string | null;
  engines: { title: string; brand: string; modelCode: string; horsepower: number; path: string }[];
};

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function row(label: string, value?: string | null) {
  if (!value) return "";
  return `<tr><td style="padding:6px 12px 6px 0;color:#64748b;vertical-align:top;white-space:nowrap">${label}</td><td style="padding:6px 0">${escapeHtml(value)}</td></tr>`;
}

function enginesHtml(engines: EnquiryEmailData["engines"]) {
  if (!engines.length) return "<p><em>General enquiry (no specific engine)</em></p>";
  return `<ul style="padding-left:18px">${engines
    .map(
      (e) =>
        `<li><a href="${absoluteUrl(e.path)}">${escapeHtml(e.brand)} ${escapeHtml(e.title)}</a> – ${escapeHtml(e.modelCode)}, ${formatHp(e.horsepower)}</li>`,
    )
    .join("")}</ul>`;
}

function enginesText(engines: EnquiryEmailData["engines"]) {
  if (!engines.length) return "General enquiry (no specific engine)";
  return engines.map((e) => `- ${engineName(e.brand, e.title)} (${e.modelCode}, ${formatHp(e.horsepower)}) ${absoluteUrl(e.path)}`).join("\n");
}

function getResend() {
  const key = process.env.RESEND_API_KEY;
  if (!key) return null;
  return new Resend(key);
}

const from = () => process.env.EMAIL_FROM || `${siteConfig.name} <onboarding@resend.dev>`;

export async function sendOwnerNotification(data: EnquiryEmailData): Promise<void> {
  const to = process.env.ENQUIRY_NOTIFY_EMAIL;
  const adminLink = absoluteUrl(`/admin/enquiries/${data.id}`);
  const subject = `New enquiry: ${data.engines[0] ? engineName(data.engines[0].brand, data.engines[0].title) : "General"} – ${data.name}`;
  const html = `
    <div style="font-family:Inter,Arial,sans-serif;font-size:15px;color:#0f172a;max-width:640px">
      <h2 style="margin:0 0 12px">New enquiry from ${escapeHtml(data.name)}</h2>
      <p><a href="${adminLink}" style="background:#FF6B1A;color:#fff;padding:10px 16px;border-radius:6px;text-decoration:none;display:inline-block">Open in admin</a></p>
      <h3 style="margin:20px 0 6px">Engine(s)</h3>
      ${enginesHtml(data.engines)}
      <h3 style="margin:20px 0 6px">Customer</h3>
      <table style="border-collapse:collapse">
        ${row("Name", data.name)}
        ${row("Email", data.email)}
        ${row("Phone", data.phone)}
        ${row("ZIP code", data.postcode)}
        ${row("Address", data.address)}
        ${row("Preferred contact", data.preferredContact === "PHONE" ? "Phone" : "Email")}
        ${row("Boat make", data.boatMake)}
        ${row("Boat length", data.boatLength)}
        ${row("Current engine", data.currentEngine)}
        ${row("Sent from", data.source)}
      </table>
      <h3 style="margin:20px 0 6px">Message</h3>
      <p style="white-space:pre-wrap;background:#f1f5f9;padding:12px;border-radius:6px">${escapeHtml(data.message)}</p>
      <p style="color:#64748b;font-size:13px">Enquiry ID ${data.id}</p>
    </div>`;
  const text = `New enquiry from ${data.name}\n\nEngine(s):\n${enginesText(data.engines)}\n\nEmail: ${data.email}\nPhone: ${data.phone ?? "-"}\nPostcode: ${data.postcode ?? "-"}\nPreferred contact: ${data.preferredContact}\nBoat: ${data.boatMake ?? "-"} ${data.boatLength ?? ""}\nCurrent engine: ${data.currentEngine ?? "-"}\n\nMessage:\n${data.message}\n\nAdmin: ${adminLink}`;

  const resend = getResend();
  if (!resend || !to) {
    console.info("[email] RESEND_API_KEY or ENQUIRY_NOTIFY_EMAIL not set. Owner notification:\n" + text);
    return;
  }
  await resend.emails.send({ from: from(), to, replyTo: data.email, subject, html, text });
}

export async function sendCustomerAcknowledgement(data: EnquiryEmailData): Promise<void> {
  const subject = `We received your enquiry – ${siteConfig.name}`;
  const html = `
    <div style="font-family:Inter,Arial,sans-serif;font-size:15px;color:#0f172a;max-width:640px">
      <h2 style="margin:0 0 12px">Thanks ${escapeHtml(data.name.split(" ")[0])}, we have your enquiry</h2>
      <p>We will reply with a written quote and answers to your questions ${escapeHtml(siteConfig.enquiry.responseTime)}. Replies come from ${escapeHtml(siteConfig.business.email)}, so please add it to your safe senders list.</p>
      <h3 style="margin:20px 0 6px">Your enquiry</h3>
      ${enginesHtml(data.engines)}
      <p style="white-space:pre-wrap;background:#f1f5f9;padding:12px;border-radius:6px">${escapeHtml(data.message)}</p>
      <table style="border-collapse:collapse">
        ${row("Preferred contact", data.preferredContact === "PHONE" ? `Phone (${data.phone ?? ""})` : `Email (${data.email})`)}
        ${row("Boat", [data.boatMake, data.boatLength].filter(Boolean).join(", "))}
        ${row("Current engine", data.currentEngine)}
      </table>
      <p>If anything above is wrong, just reply to this email.</p>
      <p style="color:#64748b;font-size:13px">${escapeHtml(siteConfig.business.legalName)} · ${escapeHtml(siteConfig.business.email)}<br/>Reference ${data.id}</p>
    </div>`;
  const text = `Thanks ${data.name}, we have your enquiry.\n\nWe will reply with a written quote ${siteConfig.enquiry.responseTime}.\n\nEngine(s):\n${enginesText(data.engines)}\n\nYour message:\n${data.message}\n\nReference ${data.id}`;

  const resend = getResend();
  if (!resend) {
    console.info("[email] RESEND_API_KEY not set. Customer acknowledgement:\n" + text);
    return;
  }
  await resend.emails.send({ from: from(), to: data.email, subject, html, text });
}
