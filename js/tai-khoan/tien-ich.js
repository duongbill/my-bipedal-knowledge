// Hàm nhỏ của phần tài khoản: đọc/ghi localStorage, kiểm mã lớp, chống chèn HTML (esc).

const K_HOC = 'my-bipedal-hoc-lieu',
  K_TL = 'my-bipedal-tai-lieu';
const doc_ = k => {
  try {
    return JSON.parse(localStorage.getItem(k) || '{}');
  } catch (e) {
    return {};
  }
};
const ghi_ = (k, v) => {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch (e) {}
};
const xoaMay = () => {
  try {
    localStorage.removeItem(K_HOC);
    localStorage.removeItem(K_TL);
  } catch (e) {}
};
const coTienDoMay = () => Object.keys(doc_(K_TL)).length > 0 || Object.keys(doc_(K_HOC).qua || {}).length > 0;
export const esc = s =>
  String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const maHopLe = m => /^\d{6}$/.test(m);
// Tài khoản lớp: học sinh gõ mã lớp + "hs12" (hoặc "12"), web ghép thành email riêng của lớp
export const emailLop = (ma, so) => `${ma}.hs${so}@my-bipedal.firebaseapp.com`;
const soTK = t => {
  const m = String(t || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '')
    .match(/^(?:hs)?(\d{1,3})$/);
  return m ? String(+m[1]) : '';
};

export { K_HOC, K_TL, doc_, ghi_, xoaMay, coTienDoMay, soTK };
