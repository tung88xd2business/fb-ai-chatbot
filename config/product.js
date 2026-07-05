/**
 * ============================================================
 *  FILE CẤU HÌNH SẢN PHẨM & KỊCH BẢN BÁN HÀNG
 * ============================================================
 *  Đây là file DUY NHẤT bạn cần sửa thường xuyên.
 *  Không cần biết code — chỉ cần sửa nội dung trong dấu ` ` (backtick)
 *  hoặc trong ngoặc kép "..." bên dưới.
 * ============================================================
 */

module.exports = {
  // Tên shop / thương hiệu hiển thị khi bot tự giới thiệu
  shopName: "AI Business OS",

  // Ngôn ngữ bot sẽ dùng để trả lời khách (mặc định tiếng Lào theo sản phẩm gốc).
  // Đổi thành "tiếng Việt" nếu khách của bạn là người Việt.
  replyLanguage: "tiếng Lào (ພາສາລາວ)",

  // Thông tin sản phẩm — bot sẽ dùng để tư vấn, KHÔNG bịa thông tin ngoài đây
  product: {
    name: "ຊຸດ 50 AI Prompts – Facebook Sales Pack (ຂາຍເຄື່ອງເທິງ Facebook)",
    shortDescription:
      "Bộ 50 prompt AI giúp chủ shop/nhân viên fanpage tại Lào tự viết caption, trả lời inbox, chốt đơn, chăm sóc sau bán và chạy Ads — chỉ cần copy-paste vào ChatGPT/Gemini.",
    groups: [
      { name: "Caption & nội dung post", count: 24, desc: "Viết caption AIDA/PAS, flash sale, ra mắt sản phẩm, post dịp lễ Lào, kịch bản Reels, minigame" },
      { name: "Bán hàng qua Inbox/Comment", count: 12, desc: "Trả lời giá, kéo khách vào inbox, xử lý mặc cả, upsell, follow-up khách im lặng, FAQ" },
      { name: "Chăm sóc sau bán", count: 7, desc: "Cảm ơn + xin review, xử lý đổi trả, chúc mừng lễ tết, chương trình khách thân thiết" },
      { name: "Ads & tăng trưởng", count: 5, desc: "Target đối tượng, nội dung quảng cáo, A/B test, hợp tác KOL địa phương, xử lý bình luận tiêu cực" },
      { name: "Vận hành Page", count: 4, desc: "Viết phần About, tin nhắn tự động, SOP cho team, checklist trước khi đăng" },
    ],
    format:
      "Mỗi prompt có 8 phần: mục đích, thời điểm nên dùng, prompt chính, ví dụ input, ví dụ output, lưu ý tránh lỗi, bản nâng cao, prompt tiếp theo.",
    // ⚠️ SỬA GIÁ THẬT CỦA BẠN Ở ĐÂY
    price: "Giá gốc 150.000 kip giảm còn 99.000 kip",
    promotion: "giảm 50% đến hết 30/07",
    deliveryMethod: "Nhận link truy cập trọn đời trên ngay sau khi thanh toán",
    paymentMethods: "chuyển khoản ngân hàng",
  },

  // Các câu hỏi thường gặp — bot ưu tiên trả lời theo đây trước khi tự suy luận
  faq: [
    { q: "Sản phẩm là file gì?", a: "Là một trang Notion chứa 50 prompt, không phải phần mềm hay app, khách tự copy-paste vào AI để dùng." },
    { q: "Có cần biết dùng AI không?", a: "Không cần. Mỗi prompt đã có sẵn ví dụ, chỉ cần copy dán vào ChatGPT/Gemini và thay thông tin của shop mình." },
    { q: "Có được cập nhật thêm không?", a: "Có, khi có prompt mới hoặc bản cập nhật sẽ được thêm vào cùng một link Notion." },
  ],

  // Quy trình chốt đơn: các bước bot sẽ dẫn dắt khách qua
  closingSteps: [
    "Xác nhận khách hiểu rõ sản phẩm và lợi ích",
    "Hỏi khách có muốn nhận ưu đãi hiện tại không",
    "Xin thông tin liên hệ (tên + số điện thoại) để gửi hướng dẫn thanh toán",
    "Gửi thông tin thanh toán và xác nhận sau khi khách chuyển khoản",
    "Cảm ơn và gửi link truy cập",
  ],

  // Khi nào bot nên chuyển cho người thật xử lý (không tự trả lời)
  handoffTriggers: [
    "Khách khiếu nại gay gắt hoặc đòi hoàn tiền",
    "Khách hỏi vấn đề kỹ thuật ngoài phạm vi sản phẩm",
    "Khách yêu cầu nói chuyện với người thật",
  ],
};
