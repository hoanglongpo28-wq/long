// JavaScript | popup.js | Safari Web Extension
"use strict";
const toggle = document.getElementById("enable");
const statusText = document.getElementById("state");
const db = browser.storage.local;
function show(enabled, changed) {
  toggle.checked = enabled;
  toggle.disabled = false;
  statusText.textContent = changed ? "Tải lại các trang đang mở để áp dụng." :
    enabled ? "Áp dụng trên các trang bạn cho phép." : "Đã tạm dừng trên mọi trang.";
}
db.get("dotadsEnabled").then(data => show(data.dotadsEnabled !== false, false)).catch(() => {
  statusText.textContent = "Chưa đọc được cài đặt. Hãy mở lại tiện ích.";
});
toggle.addEventListener("change", async () => {
  const value = toggle.checked;
  toggle.disabled = true;
  try {
    await db.set({dotadsEnabled:value});
    show(value, true);
  } catch (_) {
    show(!value, false);
    statusText.textContent = "Chưa lưu được thay đổi. Hãy thử lại.";
  }
});
