const BOT_TOKEN  = "8769762457:AAFiat_immernkkn4fCYCiZw5oiTqNp0ue0";
const UPI_ID     = "7908684711@fam";
const PAYEE_NAME = "ARPAN MODX";

// QR style — change colors here
const QR_DARK  = "000000";   // QR pattern color (black)
const QR_LIGHT = "FFD700";   // Background color (gold)
const QR_SIZE  = 400;

addEventListener("fetch", event => {
  event.respondWith(handleRequest(event.request));
});

async function handleRequest(request) {
  if (request.method !== "POST") return new Response("OK");
  const update = await request.json();
  await processUpdate(update);
  return new Response("OK");
}

async function processUpdate(update) {
  const msg = update.message;
  if (!msg || !msg.text) return;

  const chatId = msg.chat.id;
  const text   = msg.text.trim();

  if (text === "/start") {
    await sendMessage(chatId,
`╔═══════════════════════╗
      💎 ARPAN MODX PAY 💎
╚═══════════════════════╝

⚡ <b>Instant UPI QR Generator</b>

Generate a UPI payment QR in seconds!
No app needed — just scan &amp; pay.

💳 Powered by <b>ARPAN MODX</b>
━━━━━━━━━━━━━━━━━━━━━━━

👇 <b>Enter amount below to get your QR</b>`
    );
    return;
  }

  const amount = parseFloat(text);
  if (isNaN(amount) || amount <= 0) {
    await sendMessage(chatId,
`❌ <b>Invalid Amount</b>

Please send a valid number.
<i>Example: 99 or 1500</i>`
    );
    return;
  }

  const upiUrl = `upi://pay?pa=${UPI_ID}&pn=${encodeURIComponent(PAYEE_NAME)}&am=${amount.toFixed(2)}&cu=INR`;

  // Styled QR (black on gold) + fallbacks
  const qrSources = [
    `https://quickchart.io/qr?text=${encodeURIComponent(upiUrl)}&size=${QR_SIZE}&dark=${QR_DARK}&light=${QR_LIGHT}&margin=2&format=png`,
    `https://chart.googleapis.com/chart?cht=qr&chs=${QR_SIZE}x${QR_SIZE}&chld=L|1&chl=${encodeURIComponent(upiUrl)}`,
    `https://api.qrserver.com/v1/create-qr-code/?size=${QR_SIZE}x${QR_SIZE}&data=${encodeURIComponent(upiUrl)}`,
  ];

  const caption =
`╔═══════════════════════╗
       💳 PAYMENT QR CODE
╚═══════════════════════╝

💰 Amount   ➤  Rs.${amount.toFixed(2)}
📲 UPI ID   ➤  ${UPI_ID}
👤 Pay to   ➤  ${PAYEE_NAME}
🏦 Currency ➤  INR

━━━━━━━━━━━━━━━━━━━━━━━
📱 Scan with PhonePe • GPay • Paytm
━━━━━━━━━━━━━━━━━━━━━━━
⚡ Powered by ARPAN MODX`;

  let sent = false;

  for (const src of qrSources) {
    if (sent) break;
    try {
      const imgRes = await fetch(src);
      if (!imgRes.ok) continue;
      const imgBlob = await imgRes.blob();
      const form = new FormData();
      form.append("chat_id", String(chatId));
      form.append("photo", imgBlob, "qr.png");
      form.append("caption", caption);
      const res = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendPhoto`, {
        method: "POST", body: form
      });
      const j = await res.json();
      if (j.ok) sent = true;
    } catch (_) {}
  }

  if (!sent) {
    for (const src of qrSources) {
      if (sent) break;
      try {
        const res = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendPhoto`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ chat_id: chatId, photo: src, caption })
        });
        const j = await res.json();
        if (j.ok) sent = true;
      } catch (_) {}
    }
  }

  if (!sent) {
    await sendMessage(chatId, "❌ <b>QR failed. Please try again.</b>");
    return;
  }

  await sendMessage(chatId,
`✅ <b>QR Generated Successfully!</b>

💸 Amount: <b>Rs.${amount.toFixed(2)}</b> ready to receive

━━━━━━━━━━━━━━━━━━━━━━━
🔄 <i>Send next amount for new QR</i>`
  );
}

async function sendMessage(chatId, text) {
  await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: chatId, text, parse_mode: "HTML" })
  });
}
