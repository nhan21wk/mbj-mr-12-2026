/* Mật khẩu không nằm trong file này. Nó được dùng để tạo khóa giải mã nội dung trong noi-dung.js. */
(() => {
'use strict';
const $ = s => document.querySelector(s), gate = $('#gate'), form = $('#gate form'), pw = $('#pw'), err = $('#pwerr'), go = $('#gate .go'), KEY = 'khoa-bao-cao';
const bytes = b64 => Uint8Array.from(atob(b64), c => c.charCodeAt(0));
const b64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf)));
const store = { get() { try { return sessionStorage.getItem(KEY); } catch { return null; } }, set(v) { try { v ? sessionStorage.setItem(KEY, v) : sessionStorage.removeItem(KEY); } catch {} } };

async function keyFrom(text) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(text.trim().normalize('NFC')), 'PBKDF2', false, ['deriveBits']);
  return crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: bytes(KHO.salt), iterations: KHO.vong }, base, 256);
}
async function open(raw) {
  const k = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']);
  return new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes(KHO.iv) }, k, bytes(KHO.noidung)));
}
function run(code) {
  document.body.classList.remove('locked'); gate.classList.add('open'); pw.value = '';
  const s = document.createElement('script'); s.textContent = code; document.body.append(s);
  setTimeout(() => gate.remove(), 600);
}
const fail = t => { err.textContent = t; form.classList.remove('sai'); void form.offsetWidth; form.classList.add('sai'); pw.focus(); pw.select(); };

$('#eye').onclick = e => { const b = e.currentTarget, on = pw.type === 'password'; pw.type = on ? 'text' : 'password'; b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', on ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'); pw.focus(); };
pw.oninput = () => { err.textContent = ''; };
form.onsubmit = async e => {
  e.preventDefault();
  if (!pw.value.trim()) return fail('Vui lòng nhập mật khẩu.');
  go.disabled = true; go.textContent = 'Đang mở báo cáo';
  let code, raw;
  try { raw = await keyFrom(pw.value); code = await open(raw); } catch {}
  go.disabled = false; go.textContent = 'Xem báo cáo';
  if (!code) return fail('Mật khẩu chưa đúng. Vui lòng nhập lại.');
  store.set(b64(raw)); run(code);
};

if (!globalThis.crypto?.subtle) { err.textContent = 'Không mở được báo cáo. Vui lòng truy cập bằng đường dẫn bắt đầu bằng https.'; go.disabled = pw.disabled = true; return; }
/* tải lại trang trong cùng một tab thì không phải nhập lại */
const old = store.get();
old ? open(bytes(old)).then(run).catch(() => { store.set(''); pw.focus(); }) : pw.focus();
})();
