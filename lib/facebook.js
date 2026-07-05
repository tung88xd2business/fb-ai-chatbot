/**
 * Gửi tin nhắn ngược lại cho khách qua Facebook Send API
 */
async function sendTextMessage(psid, text) {
  const pageAccessToken = process.env.PAGE_ACCESS_TOKEN;
  if (!pageAccessToken) throw new Error("Thiếu PAGE_ACCESS_TOKEN trong file .env");

  // Facebook giới hạn ~2000 ký tự/tin nhắn, cắt phòng trường hợp bot trả lời quá dài
  const safeText = text.length > 1900 ? text.slice(0, 1900) + "..." : text;

  const url = `https://graph.facebook.com/v20.0/me/messages?access_token=${pageAccessToken}`;

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      recipient: { id: psid },
      message: { text: safeText },
      messaging_type: "RESPONSE",
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    console.error("Lỗi gửi tin nhắn Facebook:", res.status, errText);
  }
}

/** Hiển thị hiệu ứng "đang nhập..." cho tự nhiên hơn */
async function sendTypingOn(psid) {
  const pageAccessToken = process.env.PAGE_ACCESS_TOKEN;
  const url = `https://graph.facebook.com/v20.0/me/messages?access_token=${pageAccessToken}`;
  try {
    await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        recipient: { id: psid },
        sender_action: "typing_on",
      }),
    });
  } catch (e) {
    // không quan trọng nếu lỗi, bỏ qua
  }
}

module.exports = { sendTextMessage, sendTypingOn };
