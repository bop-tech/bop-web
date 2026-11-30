import "server-only";

import { FieldValue } from "firebase-admin/firestore";
import { firestore } from "@/lib/firebase-admin";
import { unsubscribeToken } from "@/lib/unsubscribe";

/**
 * "You're on the list." — sent automatically once to each new pre-sign-up.
 * Design: Downloads/pleasure.html (2026-11-30), with images hosted on bop.global instead of embedded
 * (Gmail hides embedded images and clips emails over ~102 KB).
 */

const SITE = "https://www.bop.global";

/**
 * When the privacy policy naming Resend takes effect for everyone (7 days' notice).
 * People who consented to that policy version (or a later one) get the welcome email right away:
 * they saw Resend listed when they agreed (approved by counsel, 2026-11-30).
 */
export const WELCOME_EMAILS_START = new Date("2026-12-07T00:00:00+09:00");
const FIRST_POLICY_NAMING_RESEND = "2026-12-07";

function consentCoversResend(policyVersion: unknown) {
  return typeof policyVersion === "string" && policyVersion >= FIRST_POLICY_NAMING_RESEND; // ISO dates compare as strings
}

type Mode = "business" | "pleasure" | "both";

/** Per-mode animation under the headline (from Downloads/{business,pleasure,both}.html). */
const GIFS: Record<Mode, string> = {
  business: `${SITE}/email/business.gif`,
  pleasure: `${SITE}/email/pleasure.gif`,
  both: `${SITE}/email/both.gif`,
};

const BIZ = '<strong style="font-weight:700;color:#1E6FB8;">Business</strong>';
const BOTH = '<strong style="font-weight:700;color:#141414;">Both</strong>';
const PLE = '<strong style="font-weight:700;color:#F0157F;">Pleasure</strong>';
const MODE_LINE: Record<Mode, { html: string; text: string }> = {
  business: { html: `You’re here for ${BIZ}. A shared ambition.`, text: "You’re here for Business. A shared ambition." },
  pleasure: { html: `You’re here for ${PLE}. A shared interest.`, text: "You’re here for Pleasure. A shared interest." },
  both: { html: `You’re here for ${BOTH}. See where it goes.`, text: "You’re here for Both. See where it goes." },
};

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export function renderWelcome(p: { firstName: string; email: string; mode: Mode; marketing: boolean; unsubscribeUrl: string }) {
  const subject = "You’re on the list.";
  const preheader = "Thanks for joining early. We’ll write to you the moment BoP opens in Seoul.";
  const gif = GIFS[p.mode];
  const why = `You’re getting this because you joined the BoP waitlist with ${p.email}. ${
    p.marketing ? "We’ll email you about BoP’s launch and, as you asked, BoP news and events." : "We’ll only email you about BoP’s launch."
  }`;

  const html = `<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="x-apple-disable-message-reformatting">
  <meta name="color-scheme" content="light only">
  <meta name="supported-color-schemes" content="light">
  <title>${esc(subject)}</title>
  <link href="https://fonts.googleapis.com/css2?family=Afacad+Flux:wght@300;400;500&family=Manrope:wght@400;500;600;800&display=swap" rel="stylesheet">
  <style>
    body { margin:0; padding:0; background:#F1F1EE; }
    table { border-collapse:collapse; }
    a { color:#141414; }
    @media (max-width:620px) {
      .container { width:100% !important; }
      .px { padding-left:24px !important; padding-right:24px !important; }
      .h1 { font-size:44px !important; line-height:46px !important; }
      .hero-pad { padding-top:56px !important; }
    }
  </style>
</head>
<body style="margin:0;padding:0;background:#F1F1EE;-webkit-text-size-adjust:100%;">
  <div style="display:none;max-height:0;overflow:hidden;mso-hide:all;font-size:1px;line-height:1px;color:#F1F1EE;">${esc(preheader)}&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#F1F1EE;">
    <tr><td align="center" style="padding:0 12px;">
      <table role="presentation" class="container" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;max-width:600px;">
        <tr><td class="px" style="padding:32px 40px 0 40px;">
          <img src="${SITE}/email/bop-logo-ink.png" width="71" height="24" alt="BoP" style="display:block;width:71px;height:24px;border:0;outline:none;text-decoration:none;font-family:Manrope,Helvetica,Arial,sans-serif;font-size:20px;font-weight:800;color:#15161A;">
        </td></tr>
        <tr><td class="px hero-pad" align="center" style="padding:88px 40px 0 40px;">
          <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
            <td style="background:#FFFFFF;border-radius:999px;padding:6px 14px;font-family:Manrope,Helvetica,Arial,sans-serif;font-size:12px;color:#141414;">
              <span style="display:inline-block;width:6px;height:6px;border-radius:3px;background:#141414;vertical-align:middle;margin-right:6px;"></span>Launching in Seoul
            </td>
          </tr></table>
        </td></tr>
        <tr><td class="px h1" align="center" style="padding:24px 40px 0 40px;font-family:'Afacad Flux',Manrope,Helvetica,Arial,sans-serif;font-size:60px;line-height:62px;font-weight:400;letter-spacing:-1.5px;color:#141414;">
          You’re on the list.
        </td></tr>
        <tr><td class="px" align="center" style="padding:20px 40px 0 40px;font-family:Manrope,Helvetica,Arial,sans-serif;font-size:16px;line-height:26px;color:#6B6B68;">
          Thanks for joining early, ${esc(p.firstName)}. <br/> We’ll write to you at <span style="color:#141414;white-space:nowrap;">${esc(p.email)}</span> the moment BoP opens.
        </td></tr>
${
  gif
    ? `        <tr><td align="center" style="padding:40px 20px 0 20px;">
          <img src="${gif}" width="560" height="200" alt="" style="display:block;width:100%;max-width:560px;height:auto;border:0;outline:none;">
        </td></tr>
`
    : ""
}        <tr><td class="px" align="center" style="padding:${gif ? 16 : 40}px 40px 0 40px;font-family:Manrope,Helvetica,Arial,sans-serif;font-size:16px;line-height:24px;color:#6B6B68;">
          ${MODE_LINE[p.mode].html}
        </td></tr>
        <tr><td class="px" align="center" style="padding:88px 40px 0 40px;font-family:'Afacad Flux',Manrope,Helvetica,Arial,sans-serif;font-size:22px;line-height:28px;color:#141414;">
          Let’s get BoP’d.
        </td></tr>
        <tr><td class="px" align="center" style="padding:6px 40px 0 40px;font-family:Manrope,Helvetica,Arial,sans-serif;font-size:13px;color:#8A8A86;">
          The BoP team
        </td></tr>
        <tr><td class="px" style="padding:88px 40px 0 40px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-top:1px solid #DEDED9;"><tr>
            <td style="padding:20px 0 40px 0;font-family:Manrope,Helvetica,Arial,sans-serif;font-size:11px;line-height:18px;color:#8A8A86;">
              ${esc(why)}<br>
              <a href="${esc(p.unsubscribeUrl)}" style="color:#8A8A86;">Unsubscribe · 수신거부</a>
              &nbsp;&middot;&nbsp;
              <a href="${SITE}/privacy" style="color:#8A8A86;">Privacy</a>
              &nbsp;&middot;&nbsp; &copy; BoP 2026 &middot; Business or Pleasure
            </td>
          </tr></table>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;

  const text = `You’re on the list.

Thanks for joining early, ${p.firstName}. We’ll write to you at ${p.email} the moment BoP opens.

${MODE_LINE[p.mode].text}

Let’s get BoP’d.
The BoP team

—
${why}
Unsubscribe · 수신거부: ${p.unsubscribeUrl}
Privacy: ${SITE}/privacy
© BoP 2026 · Business or Pleasure
`;
  return { subject, html, text };
}

/**
 * Send the welcome email if this person hasn't had one yet (and hasn't unsubscribed).
 * Never throws: a failed email must not affect the sign-up itself.
 */
export async function sendWelcomeIfNeeded(id: string) {
  try {
    const key = process.env.RESEND_API_KEY;
    if (!key) return console.warn("[welcome] RESEND_API_KEY is not set; skipping welcome email");

    const ref = firestore().collection("presignups").doc(id);
    const d = (await ref.get()).data();
    if (!d || d.welcomeEmailSentAt || d.unsubscribedAt) return;
    if (Date.now() < WELCOME_EMAILS_START.getTime() && !consentCoversResend(d.privacyConsent?.policyVersion)) return;
    const mode = (["business", "pleasure", "both"] as const).find((m) => m === d.mode) ?? "both";
    const email = renderWelcome({
      firstName: String(d.firstName ?? ""),
      email: String(d.email ?? ""),
      mode,
      marketing: d.marketingConsent?.agreed === true,
      unsubscribeUrl: `${SITE}/unsubscribe?t=${unsubscribeToken(id)}`,
    });

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
        // One welcome per person even if the sign-up is submitted twice at once.
        "Idempotency-Key": `welcome-${id}`,
      },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM || "BoP <hello@mail.bop.global>",
        reply_to: process.env.EMAIL_REPLY_TO || "tech@bop.global",
        to: [d.email],
        subject: email.subject,
        html: email.html,
        text: email.text,
        headers: {
          "List-Unsubscribe": `<${SITE}/api/unsubscribe?t=${unsubscribeToken(id)}>, <mailto:tech@bop.global?subject=unsubscribe>`,
          "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
        },
      }),
    });
    if (!res.ok) {
      const err = await res.text().catch(() => "");
      console.error("[welcome] Resend refused", res.status, err.slice(0, 300));
      return;
    }
    await ref.update({ welcomeEmailSentAt: FieldValue.serverTimestamp() });
  } catch (err) {
    console.error("[welcome] failed", err);
  }
}
