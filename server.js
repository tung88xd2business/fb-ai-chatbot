require("dotenv").config();
const express = require("express");
const bodyParser = require("body-parser");

const { askAI } = require("./lib/openai");
const { sendTextMessage, sendTypingOn } = require("./lib/facebook");
const { getHistory, appendToHistory, saveLead, getAllLeads } = require("./lib/store");

const app = express();
app.use(bodyParser.json());

const PORT = process.env.PORT || 3000;
const VERIFY_TOKEN = process.env.VERIFY_TOKEN || "change_this_verify_token";

// ============================================================
// 1) XÁC MINH WEBHOOK (Facebook gọi GET khi bạn cấu hình webhook lần đầu)
// ============================================================
app.get("/webhook", (req, res) => {
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  if (mode === "subscribe" && token === VERIFY_TOKEN) {
    console.log("✅ Webhook xác minh thành công.");
    return res.status(200).send(challenge);
  }
  console.warn("❌ Webhook xác minh thất bại. Kiểm tra lại VERIFY_TOKEN.");
  return res.sendStatus(403);
});

// ============================================================
// 2) NHẬN TIN NHẮN TỪ FACEBOOK (Facebook gọi POST mỗi khi có tin nhắn mới)
// ============================================================
app.post("/webhook", async (req, res) => {
  const body = req.body;

  // Phản hồi 200 ngay lập tức để Facebook không gửi lại (yêu cầu bắt buộc)
  res.status(200).send("EVENT_RECEIVED");

  if (body.object !== "page") return;

  for (const entry of body.entry || []) {
    for (const event of entry.messaging || []) {
      try {
        await handleMessagingEvent(event);
      } catch (err) {
        console.error("Lỗi xử lý sự kiện:", err);
      }
    }
  }
});

async function handleMessagingEvent(event) {
  const psid = event.sender?.id;
  if (!psid) return;

  // Bỏ qua các sự kiện không phải tin nhắn văn bản (VD: đã xem, phản hồi nút bấm...)
  const userMessage = event.message?.text;
  if (!userMessage) return;

  // Bỏ qua tin nhắn do chính bot gửi (tránh vòng lặp)
  if (event.message?.is_echo) return;

  await sendTypingOn(psid);

  const history = getHistory(psid);
  const aiReply = await askAI(history, userMessage);

  appendToHistory(psid, "user", userMessage);
  appendToHistory(psid, "assistant", aiReply);

  // Nhận diện đơn giản: nếu khách để lại số điện thoại trong tin nhắn, lưu thành lead
  const phoneMatch = userMessage.match(/(0\d{8,10}|\+?\d{9,12})/);
  if (phoneMatch) {
    saveLead(psid, { message: userMessage, phone: phoneMatch[0] });
    console.log(`📌 Lead mới từ ${psid}: ${phoneMatch[0]}`);
  }

  await sendTextMessage(psid, aiReply);
}

// ============================================================
// 3) TRANG XEM DANH SÁCH LEAD ĐƠN GIẢN (chỉ để bạn tự kiểm tra, có bảo vệ bằng mật khẩu đơn giản)
// ============================================================
app.get("/leads", (req, res) => {
  if (req.query.key !== process.env.ADMIN_KEY) {
    return res.status(401).send("Unauthorized. Thêm ?key=... đúng ADMIN_KEY trong .env");
  }
  res.json(getAllLeads());
});

// ============================================================
// 4) KIỂM TRA SERVER SỐNG (dùng để test nhanh sau khi deploy)
// ============================================================
app.get("/", (req, res) => {
  res.send("✅ FB Messenger AI Chatbot đang chạy.");
});

app.listen(PORT, () => {
  console.log(`🚀 Server đang chạy tại port ${PORT}`);
});
