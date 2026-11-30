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

/** Korean version, for people who pre-signed up on bop.global/ko. */
const MODE_LINE_KO: Record<Mode, { html: string; text: string }> = {
  business: {
    html: '<strong style="font-weight:700;color:#1E6FB8;">비즈니스</strong>를 위한 시작. 함께 그리는 목표.',
    text: "비즈니스를 위한 시작. 함께 그리는 목표.",
  },
  pleasure: {
    html: '<strong style="font-weight:700;color:#F0157F;">친목</strong>을 위한 시작. 함께 나누는 취향.',
    text: "친목을 위한 시작. 함께 나누는 취향.",
  },
  both: {
    html: '<strong style="font-weight:700;color:#1E6FB8;">비즈니스</strong>와 <strong style="font-weight:700;color:#F0157F;">취미</strong>, <strong style="font-weight:700;color:#141414;">둘 다</strong>. 그 끝엔 어떤 이야기가 있을까요?',
    text: "비즈니스와 취미, 둘 다. 그 끝엔 어떤 이야기가 있을까요?",
  },
};

type Locale = "en" | "ko";

/** Every piece of text in the welcome email, per language. */
function words(p: { firstName: string; email: string; mode: Mode; marketing: boolean; locale: Locale }) {
  if (p.locale === "ko")
    return {
      subject: "사전등록이 완료됐어요.",
      preheader: "일찍 함께해 주셔서 고마워요. BoP가 서울에서 열리면 가장 먼저 알려드릴게요.",
      pill: "서울에서 곧 시작해요",
      title: "사전등록이 완료됐어요.",
      thanksHtml: `${esc(p.firstName)}님, 일찍 함께해 주셔서 고마워요. <br/> BoP가 열리면 <span style="color:#141414;white-space:nowrap;">${esc(p.email)}</span> 주소로 바로 알려드릴게요.`,
      thanksText: `${p.firstName}님, 일찍 함께해 주셔서 고마워요. BoP가 열리면 ${p.email} 주소로 바로 알려드릴게요.`,
      mode: MODE_LINE_KO[p.mode],
      team: "BoP 팀",
      why: `BoP 사전 등록 때 입력하신 ${p.email} 주소로 보내드린 메일이에요. ${
        p.marketing ? "BoP 출시 안내와, 동의하신 BoP 소식·이벤트를 보내드려요." : "BoP 출시 안내만 보내드려요."
      }`,
      unsubscribe: "수신거부 · Unsubscribe",
      privacyLabel: "개인정보 처리방침",
      privacyUrl: `${SITE}/privacy/ko`,
    };
  return {
    subject: "You’re on the list.",
    preheader: "Thanks for joining early. We’ll write to you the moment BoP opens in Seoul.",
    pill: "Launching in Seoul",
    title: "You’re on the list.",
    thanksHtml: `Thanks for joining early, ${esc(p.firstName)}. <br/> We’ll write to you at <span style="color:#141414;white-space:nowrap;">${esc(p.email)}</span> the moment BoP opens.`,
    thanksText: `Thanks for joining early, ${p.firstName}. We’ll write to you at ${p.email} the moment BoP opens.`,
    mode: MODE_LINE[p.mode],
    team: "The BoP team",
    why: `You’re getting this because you joined the BoP waitlist with ${p.email}. ${
      p.marketing ? "We’ll email you about BoP’s launch and, as you asked, BoP news and events." : "We’ll only email you about BoP’s launch."
    }`,
    unsubscribe: "Unsubscribe · 수신거부",
    privacyLabel: "Privacy",
    privacyUrl: `${SITE}/privacy`,
  };
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export function renderWelcome(p: {
  firstName: string;
  email: string;
  mode: Mode;
  marketing: boolean;
  unsubscribeUrl: string;
  locale?: Locale;
}) {
  const locale = p.locale ?? "en";
  const w = words({ ...p, locale });
  const { subject, preheader, why } = w;
  const gif = GIFS[p.mode];

  const html = `<!DOCTYPE html>
<html lang="${locale}" xmlns="http://www.w3.org/1999/xhtml">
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
      <table role="presentation" class="container" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;max-width:600px;word-break:keep-all;">
        <tr><td class="px" style="padding:32px 40px 0 40px;">
          <img src="${SITE}/email/bop-logo-ink.png" width="71" height="24" alt="BoP" style="display:block;width:71px;height:24px;border:0;outline:none;text-decoration:none;font-family:Manrope,Helvetica,Arial,sans-serif;font-size:20px;font-weight:800;color:#15161A;">
        </td></tr>
        <tr><td class="px hero-pad" align="center" style="padding:88px 40px 0 40px;">
          <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
            <td style="background:#FFFFFF;border-radius:999px;padding:6px 14px;font-family:Manrope,Helvetica,Arial,sans-serif;font-size:12px;color:#141414;">
              <span style="display:inline-block;width:6px;height:6px;border-radius:3px;background:#141414;vertical-align:middle;margin-right:6px;"></span>${w.pill}
            </td>
          </tr></table>
        </td></tr>
        <tr><td class="px h1" align="center" style="padding:24px 40px 0 40px;font-family:'Afacad Flux',Manrope,Helvetica,Arial,sans-serif;font-size:60px;line-height:62px;font-weight:400;letter-spacing:-1.5px;color:#141414;">
          ${w.title}
        </td></tr>
        <tr><td class="px" align="center" style="padding:20px 40px 0 40px;font-family:Manrope,Helvetica,Arial,sans-serif;font-size:16px;line-height:26px;color:#6B6B68;">
          ${w.thanksHtml}
        </td></tr>
${
  gif
    ? `        <tr><td align="center" style="padding:40px 20px 0 20px;">
          <img src="${gif}" width="560" height="200" alt="" style="display:block;width:100%;max-width:560px;height:auto;border:0;outline:none;">
        </td></tr>
`
    : ""
}        <tr><td class="px" align="center" style="padding:${gif ? 16 : 40}px 40px 0 40px;font-family:Manrope,Helvetica,Arial,sans-serif;font-size:16px;line-height:24px;color:#6B6B68;">
          ${w.mode.html}
        </td></tr>
        <tr><td class="px" align="center" style="padding:88px 40px 0 40px;font-family:'Afacad Flux',Manrope,Helvetica,Arial,sans-serif;font-size:22px;line-height:28px;color:#141414;">
          Let’s get BoP’d.
        </td></tr>
        <tr><td class="px" align="center" style="padding:6px 40px 0 40px;font-family:Manrope,Helvetica,Arial,sans-serif;font-size:13px;color:#8A8A86;">
          ${w.team}
        </td></tr>
        <tr><td class="px" style="padding:88px 40px 0 40px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-top:1px solid #DEDED9;"><tr>
            <td style="padding:20px 0 40px 0;font-family:Manrope,Helvetica,Arial,sans-serif;font-size:11px;line-height:18px;color:#8A8A86;">
              ${esc(why)}<br>
              <a href="${esc(p.unsubscribeUrl)}" style="color:#8A8A86;">${w.unsubscribe}</a>
              &nbsp;&middot;&nbsp;
              <a href="${w.privacyUrl}" style="color:#8A8A86;">${w.privacyLabel}</a>
              &nbsp;&middot;&nbsp; &copy; BoP 2026 &middot; Business or Pleasure
            </td>
          </tr></table>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;

  const text = `${w.title}

${w.thanksText}

${w.mode.text}

Let’s get BoP’d.
${w.team}

—
${why}
${w.unsubscribe}: ${p.unsubscribeUrl}
${w.privacyLabel}: ${w.privacyUrl}
© BoP 2026 · Business or Pleasure
`;
  return { subject, html, text };
}

function createdMillis(createdAt: unknown) {
  const t = createdAt as { toMillis?: () => number } | undefined;
  return typeof t?.toMillis === "function" ? t.toMillis() : 0;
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
      locale: d.locale === "ko" ? "ko" : "en",
    });

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
        // One welcome per sign-up even if it's submitted twice at once. Includes when the entry was
        // created, so a person deleted (e.g. a test) and signed up again within 24h still gets one.
        "Idempotency-Key": `welcome-${id}-${createdMillis(d.createdAt)}`,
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
