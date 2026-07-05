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
app.get("/privacy-policy", (req, res) => {
  res.send(`<!DOCTYPE html>
<html lang="vi"><head><meta charset="UTF-8"><title>Chinh sach quyen rieng tu</title>
<style>body{font-family:Arial,sans-serif;max-width:700px;margin:40px auto;padding:0 20px;line-height:1.6;color:#222}h1{font-size:22px}h2{font-size:18px;margin-top:28px}</style>
</head><body>
<h1>Chinh sach quyen rieng tu</h1>
<p>Cap nhat lan cuoi: 2026</p>
<p>Chatbot AI Messenger cua chung toi ("Dich vu") duoc su dung de tu dong tra loi tin nhan, tu van san pham va ho tro chot don tren Facebook Messenger.</p>
<h2>1. Thong tin chung toi thu thap</h2>
<p>Khi ban nhan tin cho Fanpage, chung toi co the luu: noi dung tin nhan trao doi voi bot, so dien thoai neu ban chu dong cung cap trong tin nhan de duoc lien he ve don hang.</p>
<h2>2. Muc dich su dung</h2>
<p>Du lieu chi duoc dung de: tra loi tu van, xu ly don hang, cham soc khach hang. Chung toi khong ban hoac chia se du lieu cho ben thu ba vi muc dich quang cao.</p>
<h2>3. Luu tru va bao mat</h2>
<p>Du lieu duoc luu tren he thong may chu rieng, co gioi han truy cap, chi nhan vien quan tri duoc xem.</p>
<h2>4. Quyen cua ban</h2>
<p>Ban co the yeu cau xem, chinh sua hoac xoa du lieu ca nhan bat cu luc nao bang cach lien he qua email ben duoi hoac truy cap trang <a href="/data-deletion">Huong dan xoa du lieu</a>.</p>
<h2>5. Lien he</h2>
<p>Email: evacueescarshf3826@gmail.com</p>
</body></html>`);
});

app.get("/data-deletion", (req, res) => {
  res.send(`<!DOCTYPE html>
<html lang="vi"><head><meta charset="UTF-8"><title>Huong dan xoa du lieu</title>
<style>body{font-family:Arial,sans-serif;max-width:700px;margin:40px auto;padding:0 20px;line-height:1.6;color:#222}h1{font-size:22px}</style>
</head><body>
<h1>Huong dan yeu cau xoa du lieu</h1>
<p>Neu ban muon xoa toan bo du lieu ca nhan (lich su tin nhan, so dien thoai) ma chung toi da luu khi ban nhan tin cho Fanpage, vui long thuc hien mot trong hai cach sau:</p>
<ol>
<li>Gui email den: <b>evacueescarshf3826@gmail.com</b> voi tieu de "Yeu cau xoa du lieu", kem theo ten Facebook hoac so dien thoai ban da dung khi nhan tin.</li>
<li>Nhan tin truc tiep cho Fanpage voi noi dung: "Toi muon xoa du lieu ca nhan cua toi".</li>
</ol>
<p>Chung toi se xu ly va xoa du lieu trong vong 7 ngay lam viec, sau do gui email xac nhan da hoan tat.</p>
</body></html>`);
});
app.get("/", (req, res) => {
  res.send("✅ FB Messenger AI Chatbot đang chạy.");
});

app.listen(PORT, () => {
  console.log(`🚀 Server đang chạy tại port ${PORT}`);
});
