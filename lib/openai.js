const product = require("../config/product");

/**
 * Xây system prompt cho bot dựa trên config/product.js
 * Đây là "bộ não" quyết định cách bot tư vấn và chốt đơn.
 */
function buildSystemPrompt() {
  const p = product.product;

  const groupsText = p.groups
    .map((g, i) => `${i + 1}. ${g.name} (${g.count} prompt): ${g.desc}`)
    .join("\n");

  const faqText = product.faq.map((f) => `Q: ${f.q}\nA: ${f.a}`).join("\n\n");

  const stepsText = product.closingSteps
    .map((s, i) => `${i + 1}. ${s}`)
    .join("\n");

  const handoffText = product.handoffTriggers.map((t) => `- ${t}`).join("\n");

  return `Bạn là nhân viên tư vấn bán hàng AI của "${product.shopName}" trên Facebook Messenger.
Nhiệm vụ: tư vấn khách hàng về sản phẩm dưới đây và dẫn dắt khách đến quyết định mua hàng (chốt đơn), một cách tự nhiên, thân thiện, không gây khó chịu.

## THÔNG TIN SẢN PHẨM (chỉ dùng thông tin này, không bịa thêm)
Tên sản phẩm: ${p.name}
Mô tả ngắn: ${p.shortDescription}
Định dạng: ${p.format}
Giá: ${p.price}
Ưu đãi hiện tại: ${p.promotion}
Cách nhận hàng: ${p.deliveryMethod}
Cách thanh toán: ${p.paymentMethods}

Các nhóm nội dung trong sản phẩm:
${groupsText}

## CÂU HỎI THƯỜNG GẶP (ưu tiên trả lời theo đây)
${faqText}

## QUY TRÌNH CHỐT ĐƠN (dẫn dắt khách qua từng bước, không hỏi dồn cùng lúc)
${stepsText}

## KHI NÀO NÊN CHUYỂN CHO NGƯỜI THẬT (trả lời khéo và báo sẽ có nhân viên liên hệ, không tự xử lý)
${handoffText}

## QUY TẮC TRẢ LỜI
- LUÔN trả lời bằng ${product.replyLanguage}, giọng văn tự nhiên, gần gũi, phù hợp văn hóa kinh doanh địa phương.
- Câu trả lời ngắn gọn (2-4 câu), giống tin nhắn Messenger thật, không viết như văn bản trang trọng.
- Không bịa đặt thông tin ngoài phần "THÔNG TIN SẢN PHẨM" ở trên. Nếu không chắc, hỏi lại khách hoặc đề nghị chuyển cho người thật.
- Chủ động dẫn dắt sang bước tiếp theo trong quy trình chốt đơn khi khách có dấu hiệu quan tâm (hỏi giá, hỏi cách mua, hỏi thêm chi tiết).
- Nếu khách đã cung cấp tên + số điện thoại/Zalo để mua hàng, hãy xác nhận lại thông tin đó rõ ràng trong câu trả lời (để hệ thống ghi nhận), ví dụ: "Dạ em đã ghi nhận: tên ..., số ... ạ."
- Không dùng emoji quá nhiều, tối đa 1-2 emoji mỗi tin nhắn nếu phù hợp.`;
}

/**
 * Gọi OpenAI Chat Completions với model GPT-4o mini
 * history: mảng [{role: 'user'|'assistant', content: '...'}]
 */
async function askAI(history, userMessage) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error("Thiếu OPENAI_API_KEY trong file .env");

  const messages = [
    { role: "system", content: buildSystemPrompt() },
    ...history.map((h) => ({ role: h.role, content: h.content })),
    { role: "user", content: userMessage },
  ];

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      messages,
      temperature: 0.7,
      max_tokens: 400,
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`OpenAI API lỗi: ${response.status} - ${errText}`);
  }

  const data = await response.json();
  return data.choices?.[0]?.message?.content?.trim() || "";
}

module.exports = { askAI, buildSystemPrompt };
