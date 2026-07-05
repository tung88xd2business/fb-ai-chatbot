# Chatbot AI Messenger — Tư vấn & Chốt đơn tự động (GPT-4o mini)

Bot tự động trả lời tin nhắn Facebook Messenger, tư vấn sản phẩm và dẫn dắt khách đến chốt đơn, dùng model **GPT-4o mini** của OpenAI để tiết kiệm chi phí.

## Cấu trúc project

```
fb-chatbot/
├── server.js              ← file chính, nhận & xử lý tin nhắn
├── config/product.js       ← ⭐ SỬA FILE NÀY để đổi thông tin sản phẩm/giá/kịch bản
├── lib/openai.js           ← gọi GPT-4o mini
├── lib/facebook.js         ← gửi tin nhắn về Facebook
├── lib/store.js            ← lưu lịch sử chat + danh sách khách tiềm năng (leads)
├── data/                   ← nơi lưu file JSON (tự động tạo khi chạy)
├── .env.example             ← mẫu file cấu hình, copy thành .env
└── package.json
```

---

## PHẦN A — Chuẩn bị tài khoản (làm 1 lần)

### A1. Lấy OpenAI API Key
1. Vào https://platform.openai.com/api-keys
2. Đăng nhập/đăng ký, bấm **Create new secret key**
3. Copy key (dạng `sk-...`) — lưu lại, chỉ hiện 1 lần
4. Vào mục **Billing** nạp một ít tiền (vài USD là đủ dùng thử nhiều tháng vì GPT-4o mini rất rẻ)

### A2. Tạo Facebook App
1. Vào https://developers.facebook.com/apps → **Create App**
2. Chọn loại app: **Business**
3. Đặt tên app tuỳ ý (VD: "Lao Sales Pack Bot") → Create App
4. Trong Dashboard app, tìm mục **Add Product** → chọn **Messenger** → **Set Up**

### A3. Kết nối Facebook Page với App
1. Trong phần **Messenger → Settings** (hoặc "Messenger API Settings")
2. Mục **Access Tokens** → chọn **Add or Remove Pages** → đăng nhập, chọn đúng **Fanpage bạn muốn gắn bot**
3. Sau khi thêm xong, bấm **Generate Token** cho page đó
4. Copy **Page Access Token** này — sẽ dùng ở bước C

> ⚠️ Lưu ý: nếu app ở chế độ "Development", chỉ tài khoản admin/tester của app mới chat được với bot. Muốn public cho mọi khách, cần nộp app để Facebook **review** (xin quyền `pages_messaging`) — xem phần D bên dưới.

---

## PHẦN B — Cấu hình sản phẩm & kịch bản bán hàng

Mở file **`config/product.js`**, sửa các phần sau theo đúng thông tin thật của bạn:

- `price` — giá bán thật
- `promotion` — ưu đãi hiện tại (nếu có)
- `paymentMethods` — cách thanh toán (chuyển khoản ngân hàng nào, ví điện tử nào...)
- `replyLanguage` — đổi thành `"tiếng Việt"` nếu khách của bạn là người Việt, hoặc giữ tiếng Lào nếu bán cho thị trường Lào

File này đã được soạn sẵn dựa trên nội dung sản phẩm **"ຊຸດ 50 AI Prompts – Facebook Sales Pack"** của bạn — bao gồm mô tả, 5 nhóm nội dung, FAQ, quy trình chốt đơn. Bạn không cần sửa gì thêm ngoài phần giá/thanh toán nếu muốn dùng ngay.

---

## PHẦN C — Chạy thử trên máy tính (tuỳ chọn, để test trước khi deploy)

Cần cài sẵn **Node.js** (bản 18 trở lên) — tải tại https://nodejs.org

```bash
cd fb-chatbot
npm install
cp .env.example .env
```

Mở file `.env` vừa tạo, điền:
```
OPENAI_API_KEY=sk-...          ← key lấy ở bước A1
PAGE_ACCESS_TOKEN=EAA...       ← token lấy ở bước A3
VERIFY_TOKEN=tuchontuychoi123  ← bạn tự đặt chuỗi bất kỳ, nhớ để dùng ở bước D
ADMIN_KEY=matkhaurieng          ← bạn tự đặt để xem danh sách leads sau này
```

Chạy server:
```bash
npm start
```
Nếu thấy dòng `🚀 Server đang chạy tại port 3000` là thành công.

Test nhanh bằng lệnh (thay `TIN_NHAN` bằng câu hỏi bất kỳ):
```bash
curl -X POST http://localhost:3000/webhook -H "Content-Type: application/json" -d '{"object":"page","entry":[{"messaging":[{"sender":{"id":"test123"},"message":{"text":"Gia bao nhieu?"}}]}]}'
```

Máy cá nhân không có địa chỉ public nên Facebook chưa gọi được webhook này — bước tiếp theo là deploy lên server thật (miễn phí).

---

## PHẦN D — Deploy lên server thật (dùng Render.com — miễn phí, không cần biết DevOps)

### D1. Đưa code lên GitHub
1. Tạo tài khoản GitHub (nếu chưa có): https://github.com
2. Tạo repository mới (Private hoặc Public đều được)
3. Upload toàn bộ thư mục `fb-chatbot` này lên repo đó
   (Cách đơn giản nhất: vào repo → **Add file → Upload files** → kéo thả toàn bộ file/folder vào, trừ thư mục `node_modules` nếu có)

### D2. Deploy trên Render
1. Vào https://render.com → đăng ký (có thể dùng tài khoản GitHub để đăng nhập nhanh)
2. Bấm **New +** → **Web Service**
3. Chọn **Connect a repository** → chọn đúng repo bạn vừa tạo
4. Điền cấu hình:
   - **Name**: tuỳ ý, VD `fb-ai-chatbot`
   - **Region**: chọn gần Việt Nam/Lào nhất (Singapore nếu có)
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Instance Type**: chọn **Free**
5. Kéo xuống mục **Environment Variables** → bấm **Add Environment Variable**, thêm đủ 4 biến giống file `.env` bạn đã điền ở Phần C:
   - `OPENAI_API_KEY`
   - `PAGE_ACCESS_TOKEN`
   - `VERIFY_TOKEN`
   - `ADMIN_KEY`
6. Bấm **Create Web Service** — đợi vài phút để Render build và chạy

Sau khi deploy xong, Render sẽ cho bạn một địa chỉ dạng:
```
https://fb-ai-chatbot.onrender.com
```
Đây chính là "server công khai" mà Facebook sẽ gọi tới.

> 💡 Lưu ý về gói Free của Render: server sẽ "ngủ" sau ~15 phút không có ai truy cập, và mất vài giây để "thức dậy" khi có tin nhắn mới tới — khách có thể chờ hơi lâu ở tin nhắn đầu tiên. Nếu cần phản hồi tức thì 24/7, nên nâng cấp gói trả phí thấp nhất (khoảng 7 USD/tháng).

---

## PHẦN E — Gắn Webhook vào Facebook Page

1. Quay lại Facebook Developers App → **Messenger → Settings**
2. Mục **Webhooks** → bấm **Add Callback URL** (hoặc **Edit**)
3. Điền:
   - **Callback URL**: `https://fb-ai-chatbot.onrender.com/webhook` (địa chỉ Render + `/webhook`)
   - **Verify Token**: đúng chuỗi bạn đặt ở biến `VERIFY_TOKEN`
4. Bấm **Verify and Save** — nếu đúng, Facebook sẽ báo xanh thành công (chính là đoạn code `app.get("/webhook"...)` trong `server.js` xử lý bước này)
5. Ngay bên dưới, ở mục **Webhook Fields**, bấm **Add Subscriptions** và tick chọn ít nhất:
   - `messages`
   - `messaging_postbacks`
6. Bấm **Save**

---

## PHẦN F — Test trên Facebook Page thật

1. Mở Messenger, nhắn tin cho chính Fanpage của bạn (bằng tài khoản admin/tester của app nếu app đang ở chế độ Development)
2. Hỏi thử: *"Giá bao nhiêu?"* hoặc *"Sản phẩm này có gì?"*
3. Bot sẽ trả lời tự động theo kịch bản đã cấu hình ở `config/product.js`

Nếu chưa thấy bot trả lời:
- Kiểm tra log trên Render (mục **Logs** trong dashboard) xem có lỗi gì
- Kiểm tra đúng `PAGE_ACCESS_TOKEN` chưa hết hạn (token loại "never expire" nên lấy theo hướng dẫn ở Meta for Developers khi generate)
- Kiểm tra tài khoản Facebook bạn dùng để test có phải admin/tester của app không (nếu app chưa qua review)

---

## PHẦN G — Public cho mọi khách hàng (App Review)

Khi app ở chế độ Development, chỉ admin/tester mới chat được với bot. Để **mọi khách hàng** đều dùng được:

1. Vào **App Review → Permissions and Features**
2. Xin quyền `pages_messaging`
3. Facebook yêu cầu: video demo cách bot hoạt động, mô tả mục đích sử dụng, Privacy Policy URL của bạn
4. Review thường mất vài ngày đến 1-2 tuần

> Trong lúc chờ, bạn vẫn dùng bot bình thường với vai trò admin/tester để tinh chỉnh kịch bản trước khi public.

---

## PHẦN H — Xem danh sách khách hàng tiềm năng (leads)

Mỗi khi khách để lại số điện thoại trong tin nhắn, hệ thống tự lưu lại. Xem danh sách tại:
```
https://fb-ai-chatbot.onrender.com/leads?key=ADMIN_KEY_CUA_BAN
```
(thay `ADMIN_KEY_CUA_BAN` bằng giá trị bạn đặt trong biến môi trường `ADMIN_KEY`)

---

## Câu hỏi thường gặp

**Đổi giá/nội dung sản phẩm có cần sửa code không?**
Không — chỉ cần sửa file `config/product.js` rồi push code mới lên GitHub, Render sẽ tự động deploy lại.

**Chi phí vận hành hàng tháng khoảng bao nhiêu?**
- OpenAI GPT-4o mini: rất rẻ, ước tính vài chục nghìn VNĐ/tháng với vài trăm tin nhắn (giá thực tế thay đổi theo lượng dùng, xem bảng giá tại platform.openai.com/pricing)
- Render: miễn phí (gói Free) hoặc ~7 USD/tháng nếu muốn bot phản hồi tức thì 24/7

**Dữ liệu lưu trong file JSON có an toàn không khi lượng khách tăng lên?**
Với vài trăm khách/tháng thì ổn. Nếu shop phát triển lớn hơn (nghìn khách trở lên), nên thay `lib/store.js` bằng một database thật (VD: PostgreSQL, MongoDB) — có thể nhờ hỗ trợ nâng cấp khi cần.

**Muốn bot chuyển cho nhân viên thật khi khách phàn nàn?**
Đã có sẵn logic trong `config/product.js` (mục `handoffTriggers`) — bot sẽ trả lời khéo là "sẽ có nhân viên liên hệ" thay vì tự xử lý. Bạn cần tự theo dõi hộp thư Messenger để nhân viên vào xử lý các case này.
