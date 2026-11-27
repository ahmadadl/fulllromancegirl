export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
    const token = process.env.TELEGRAM_BOT_TOKEN || body.bot_token;
    const chatId = process.env.TELEGRAM_CHAT_ID || body.chat_id;
    const message = body.message || body.text || "New report from Full Romance";

    if (!token || !chatId) {
      return res.status(400).json({ ok: false, error: "Missing TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID" });
    }

    const tgRes = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: message,
        parse_mode: "HTML"
      })
    });

    const data = await tgRes.json();
    return res.status(200).json({ ok: true, telegram: data });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
}
