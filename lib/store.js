/**
 * Lưu trữ đơn giản bằng file JSON — đủ dùng cho shop nhỏ/vừa.
 * Khi lượng khách lớn hơn, có thể thay bằng database thật (xem README phần "Nâng cấp").
 */
const fs = require("fs");
const path = require("path");

const DATA_DIR = path.join(__dirname, "..", "data");
const CONV_FILE = path.join(DATA_DIR, "conversations.json");
const LEADS_FILE = path.join(DATA_DIR, "leads.json");

function ensureFile(filePath, defaultValue) {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify(defaultValue, null, 2));
  }
}

function readJSON(filePath, defaultValue) {
  ensureFile(filePath, defaultValue);
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf-8"));
  } catch (e) {
    return defaultValue;
  }
}

function writeJSON(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

// ---- Hội thoại theo từng khách (key = Facebook PSID) ----
const MAX_HISTORY_TURNS = 12; // giữ 12 lượt trao đổi gần nhất để không phình prompt quá dài

function getHistory(psid) {
  const all = readJSON(CONV_FILE, {});
  return all[psid] || [];
}

function appendToHistory(psid, role, content) {
  const all = readJSON(CONV_FILE, {});
  const history = all[psid] || [];
  history.push({ role, content, ts: Date.now() });
  all[psid] = history.slice(-MAX_HISTORY_TURNS * 2); // *2 vì mỗi lượt có user+assistant
  writeJSON(CONV_FILE, all);
}

// ---- Leads / khách hàng tiềm năng đã để lại thông tin ----
function saveLead(psid, info) {
  const leads = readJSON(LEADS_FILE, []);
  leads.push({ psid, ...info, createdAt: new Date().toISOString() });
  writeJSON(LEADS_FILE, leads);
}

function getAllLeads() {
  return readJSON(LEADS_FILE, []);
}

module.exports = { getHistory, appendToHistory, saveLead, getAllLeads };
