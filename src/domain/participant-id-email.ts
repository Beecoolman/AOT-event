import type { Participant } from "./types.ts";

export type EmailMessage = { to: string; subject: string; text: string; html: string };

const COPY = {
  th: {
    lang: "th",
    subject: (id: string) => `Participant ID ของคุณคือ ${id}`,
    greeting: (name: string) => `สวัสดีคุณ ${name}`,
    intro: "ลงทะเบียนร่วมกิจกรรมสำเร็จแล้ว หมายเลข Participant ID ของคุณคือ",
    keep: "โปรดเก็บหมายเลขนี้ไว้ และเขียนลงบนคูปอง Lucky Draw ทุกใบ",
    ignore: "หากคุณไม่ได้ลงทะเบียน ไม่ต้องดำเนินการใด ๆ กับอีเมลฉบับนี้",
  },
  en: {
    lang: "en",
    subject: (id: string) => `Your Participant ID is ${id}`,
    greeting: (name: string) => `Hello ${name},`,
    intro: "Your registration is complete. Your Participant ID is",
    keep: "Please keep this ID and write it on every Lucky Draw coupon.",
    ignore: "If you did not register, you can ignore this email.",
  },
  zh: {
    lang: "zh-Hans",
    subject: (id: string) => `您的 Participant ID 是 ${id}`,
    greeting: (name: string) => `${name}，您好！`,
    intro: "您已成功登记参加活动。您的 Participant ID 是",
    keep: "请妥善保存此编号，并填写在每张 Lucky Draw 抽奖券上。",
    ignore: "如果您没有登记，请忽略此邮件。",
  },
};

const CAMPAIGN = "A WONDERFUL JOURNEY DRIVEN by Suvarnabhumi Airport";

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function buildParticipantIdEmail(
  participant: Pick<Participant, "id" | "firstName" | "email" | "language">,
): EmailMessage {
  const copy = COPY[participant.language];
  const { id } = participant;
  const greeting = copy.greeting(participant.firstName);

  return {
    to: participant.email,
    subject: copy.subject(id),
    text: [greeting, "", copy.intro, id, "", copy.keep, "", copy.ignore, "", CAMPAIGN].join("\n"),
    html: `<!DOCTYPE html>
<html lang="${copy.lang}">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head>
<body style="margin:0;padding:24px;background:#eff7ff;font-family:Kanit,Tahoma,Arial,sans-serif;color:#102552">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border-radius:12px;overflow:hidden">
<tr><td style="background:#01103a;color:#ffffff;padding:20px 28px;font-size:14px;font-weight:bold">${CAMPAIGN}</td></tr>
<tr><td style="padding:28px;font-size:16px;line-height:1.6">
<p style="margin:0 0 16px">${escapeHtml(greeting)}</p>
<p style="margin:0 0 12px">${copy.intro}</p>
<p style="margin:0 0 20px;padding:18px;background:#dff0ff;border-radius:8px;text-align:center;font-size:36px;font-weight:bold;letter-spacing:4px">${escapeHtml(id)}</p>
<p style="margin:0 0 20px">${copy.keep}</p>
<p style="margin:0;font-size:13px;color:#5a6785">${copy.ignore}</p>
</td></tr></table></td></tr></table>
</body>
</html>`,
  };
}
