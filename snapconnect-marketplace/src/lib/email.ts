import "server-only";

export const esc = (s: unknown) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

// Never throws: email trouble must not lose a saved inquiry.
export async function sendEmail(to: string, subject: string, html: string) {
  if (!process.env.RESEND_API_KEY) { console.error("[email] RESEND_API_KEY missing"); return false; }
  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: process.env.EMAIL_FROM, to, subject, html }),
    });
    if (!r.ok) console.error("[email] failed", r.status, await r.text());
    return r.ok;
  } catch (e) { console.error("[email] error", e); return false; }
}

const shell = (body: string) => `<div style="font-family:system-ui,sans-serif;max-width:560px;margin:auto;padding:24px;color:#1c1c1e;line-height:1.55"><h2 style="font-family:Georgia,serif;font-weight:400">Snap<span style="color:#0f5c5a">Connect</span></h2>${body}</div>`;
const rows = (r: [string, unknown][]) => `<table style="width:100%;border-collapse:collapse">${r.filter(([, v]) => v).map(([k, v]) => `<tr><td style="padding:6px 0;color:#6b6b70;width:40%">${esc(k)}</td><td>${esc(v)}</td></tr>`).join("")}</table>`;
const btn = (href: string, t: string) => `<p><a href="${esc(href)}" style="background:#0f5c5a;color:#fff;padding:12px 22px;border-radius:999px;text-decoration:none;display:inline-block">${esc(t)}</a></p>`;

export const customerEmail = (i: any, photographer: string, trackUrl: string) => shell(
  `<p>Hello ${esc(i.customer_name)},</p><p>Your inquiry has been successfully submitted to <b>${esc(photographer)}</b>.</p>` +
  rows([["Inquiry ID", i.inquiry_code], ["Photographer", photographer], ["Event type", i.event_type], ["Event date", i.event_date], ["Event location", i.event_location], ["Submitted", new Date(i.created_at).toUTCString()]]) +
  `<p>The photographer may contact you directly through email, phone, or WhatsApp to discuss availability, pricing, and other details.</p><p><b>Please note that your inquiry is not a confirmed booking.</b> Our platform only connects customers with photographers. The final agreement, payment, and service arrangements are made directly between you and the photographer.</p>` +
  btn(trackUrl, "View your inquiry") + `<p>Thank you for using our platform.</p>`);

export const photographerEmail = (i: any, dashUrl: string) => shell(
  `<p>You have a new booking inquiry.</p>` +
  rows([["Customer", i.customer_name], ["Email", i.customer_email], ["Phone", i.customer_phone], ["WhatsApp", i.customer_whatsapp], ["Event type", i.event_type], ["Event date", i.event_date], ["Location", i.event_location], ["Budget", i.budget], ["Requirements", i.requirements], ["Inquiry ID", i.inquiry_code]]) +
  btn(dashUrl, "View Inquiry in Dashboard"));
