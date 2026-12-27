// Tài khoản, lớp học và đồng bộ tiến độ qua Firebase.
//  - Chưa đăng nhập: web chạy như cũ, tiến độ chỉ nằm trong localStorage.
//  - Vào lớp bằng mã 6 số (tài khoản ẩn danh): nhanh cho một tiết học, không cần email.
//  - Đăng nhập Google: giữ tiến độ trên mọi máy; nhập mã để vào lớp.
//
// Dữ liệu Firestore:
//   lop/{ma}       : ten, truong, cap ('tieu-hoc'|'thcs'|'thpt', lớp cũ không có), giaoVien (uid), tenGV, mo, an[], taoLuc
//   users/{uid}    : ten, email, anh, vaiTro ('hoc_vien'|'giao_vien'|'quan_tri'), lop, gvLop, truong, tenLop, anDanh, xinGV, lanCuoi, taoLuc
//                    so, moi: chỉ có ở tài khoản lớp giáo viên tạo sẵn (<mã>.hs<so>), xem js/tk-lop.js
//   giao_bai/{ma_bai}, nhan_xet/{ma_hs_bai}, bai_soan/{id}, bai_xb/{id}: xem js/cms.js
//   tien_do/{uid}  : hocLieu (JSON), taiLieu (JSON), soMucDaDoc, soBaiQua, ten, lop, gvLop, anDanh, capNhat
// Luật bảo mật: firestore.rules (dán vào Firebase console, không đưa lên GitHub).
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import { getAuth, GoogleAuthProvider, EmailAuthProvider, signInWithPopup, signInWithRedirect, signInWithEmailAndPassword, signInAnonymously, linkWithPopup, reauthenticateWithCredential, updatePassword, deleteUser, signOut, onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import { getFirestore, doc, getDoc, setDoc, updateDoc, serverTimestamp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

// Cấu hình web của Firebase được phép công khai; bảo mật nằm ở luật Firestore.
export const app = initializeApp({
  apiKey: 'AIzaSyD3bTLFJcRrJ08CZEx5jLbDhvaCrGYcFpI',
  authDomain: 'my-bipedal.firebaseapp.com',
  projectId: 'my-bipedal',
  storageBucket: 'my-bipedal.firebasestorage.app',
  messagingSenderId: '653014056167',
  appId: '1:653014056167:web:ff82aa4afc36f3d37ef642'
});
export const auth = getAuth(app), db = getFirestore(app);
auth.languageCode = 'vi';

const K_HOC = 'my-bipedal-hoc-lieu', K_TL = 'my-bipedal-tai-lieu';
const doc_ = k => { try { return JSON.parse(localStorage.getItem(k) || '{}') } catch (e) { return {} } };
const ghi_ = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch (e) {} };
const xoaMay = () => { try { localStorage.removeItem(K_HOC); localStorage.removeItem(K_TL) } catch (e) {} };
const coTienDoMay = () => Object.keys(doc_(K_TL)).length > 0 || Object.keys(doc_(K_HOC).qua || {}).length > 0;
export const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const maHopLe = m => /^\d{6}$/.test(m);
// Tài khoản lớp: học sinh gõ mã lớp + "hs12" (hoặc "12"), web ghép thành email riêng của lớp
export const emailLop = (ma, so) => `${ma}.hs${so}@my-bipedal.firebaseapp.com`;
const soTK = t => { const m = String(t || '').trim().toLowerCase().replace(/\s+/g, '').match(/^(?:hs)?(\d{1,3})$/); return m ? String(+m[1]) : '' };

/* ---------- gộp tiến độ máy này với bản trên mây (không làm mất dữ liệu bên nào) ---------- */
const hop = (a = [], b = []) => [...new Set([...a, ...b])];
const hopTheo = (a = [], b = [], khoa) => { const m = new Map(); [...a, ...b].forEach(x => m.set(khoa(x), x)); return [...m.values()].sort((x, y) => (x.t || 0) - (y.t || 0)) };
function gopHoc(m = {}, l = {}) {
  const r = { ...m, ...l };
  r.qua = { ...(m.qua || {}) }; for (const k in l.qua || {}) r.qua[k] = Math.max(r.qua[k] || 0, l.qua[k]);
  r.xong = { ...(m.xong || {}) }; for (const k in l.xong || {}) r.xong[k] = hop(r.xong[k], l.xong[k]);
  r.buoc = { ...(m.buoc || {}), ...(l.buoc || {}) };
  r.du = { ...(m.du || {}), ...(l.du || {}) };
  r.lt = { ...(m.lt || {}) }; for (const k in l.lt || {}) r.lt[k] = { ...r.lt[k], ...l.lt[k], ...(r.lt[k]?.qua || l.lt[k].qua ? { qua: 1 } : {}) }; // bài lập trình: giữ bài làm trên máy này
  r.lan = hopTheo(m.lan, l.lan, x => x.id + '@' + x.t);
  r.ph = hopTheo(m.ph, l.ph, x => x.id + '@' + x.t);
  r.sao = hop(m.sao, l.sao);
  r.mo = l.mo || m.mo || '';
  if ('gv' in l) r.gv = l.gv;
  return r;
}
const par = x => { try { return JSON.parse(x || '{}') } catch (e) { return {} } };

/* ---------- trạng thái ---------- */
let capLop = '', nguoi = null, hoSo = null, trangThai = 'tat', hen = null, dangNap = false, dangVaoLop = false;
const nut = document.getElementById('tk');
const baoDoi = () => dispatchEvent(new Event('tk-doi'));
export const TK = {
  get nguoi() { return nguoi }, get hoSo() { return hoSo }, get trangThai() { return trangThai },
  get laGV() { return !!hoSo && ['giao_vien', 'quan_tri'].includes(hoSo.vaiTro) }, get laQT() { return hoSo?.vaiTro == 'quan_tri' },
  get laTKLop() { return !!hoSo?.so }
};
window.TK = TK;
// Cấp học của lớp em đang vào; '' nếu chưa vào lớp hoặc lớp tạo trước khi có mục chọn cấp
window.capHoc = () => hoSo?.lop ? capLop : '';
const CAPHOC = ['tieu-hoc', 'thcs', 'thpt'], datCap = L => { capLop = CAPHOC.includes(L?.cap) ? L.cap : '' };

/* ---------- đồng bộ ---------- */
async function dayLen(lanLai = false) {
  if (!nguoi || !hoSo || dangNap) return;
  dat('dong');
  const hl = doc_(K_HOC), tl = doc_(K_TL);
  try {
    await setDoc(doc(db, 'tien_do', nguoi.uid), {
      hocLieu: JSON.stringify(hl), taiLieu: JSON.stringify(tl), soMucDaDoc: Object.keys(tl).length, soBaiQua: Object.keys(hl.qua || {}).length + Object.values(hl.lt || {}).filter(x => x.qua).length,
      ten: hoSo.ten || '', lop: hoSo.lop || '', gvLop: hoSo.gvLop || '', anDanh: !!nguoi.isAnonymous, capNhat: serverTimestamp()
    });
    dat('xong');
  } catch (e) {
    // Thầy cô vừa sửa tên hoặc lớp trên hồ sơ (tài khoản lớp): luật đòi tên/lớp khớp hồ sơ, nên đọc lại hồ sơ rồi thử lại một lần
    if (e.code == 'permission-denied' && !lanLai) { try { const s = await getDoc(doc(db, 'users', nguoi.uid)); if (s.exists()) { hoSo = s.data(); baoDoi(); return dayLen(true) } } catch (e2) {} }
    console.error('Đồng bộ lỗi', e); dat('loi'); clearTimeout(hen); hen = setTimeout(dayLen, 30000)
  }
}
export const dongBo = dayLen;
addEventListener('tien-do-doi', () => { if (!nguoi) return; clearTimeout(hen); hen = setTimeout(dayLen, 1500) });
addEventListener('online', () => { if (nguoi && trangThai == 'loi') dayLen() });

// Gộp tiến độ trên mây vào máy, báo các trang vẽ lại, rồi đẩy bản đã gộp lên
async function napTienDo(u) {
  const s = await getDoc(doc(db, 'tien_do', u.uid)), m = s.exists() ? s.data() : {};
  ghi_(K_HOC, gopHoc(par(m.hocLieu), doc_(K_HOC)));
  ghi_(K_TL, { ...par(m.taiLieu), ...doc_(K_TL) });
  dispatchEvent(new Event('tien-do-nap'));
}
const tenGoogle = u => (u.displayName || (u.email || '').split('@')[0] || 'Người học').slice(0, 60);

async function napVe(u) {
  dangNap = true; dat('dong');
  try {
    const ru = doc(db, 'users', u.uid), su = await getDoc(ru);
    if (su.exists()) {
      hoSo = su.data();
      if (!u.isAnonymous) { const ho = { email: u.email || '', anh: u.photoURL || '', lanCuoi: serverTimestamp() }; await updateDoc(ru, ho); Object.assign(hoSo, ho) }
    } else if (!u.isAnonymous) {
      hoSo = { ten: tenGoogle(u), email: u.email || '', anh: u.photoURL || '', vaiTro: 'hoc_vien', lop: '', gvLop: '', truong: '', tenLop: '', anDanh: false, xinGV: false, lanCuoi: serverTimestamp(), taoLuc: serverTimestamp() };
      await setDoc(ru, hoSo);
    } else { hoSo = null; dangNap = false; await signOut(auth); return } // ẩn danh mà chưa có hồ sơ: phiên vào lớp bị dở dang
    datCap(null); if (hoSo.lop) await getDoc(doc(db, 'lop', hoSo.lop)).then(s => datCap(s.data())).catch(() => {});
    await napTienDo(u);
    dangNap = false; baoDoi();
    await dayLen();
  } catch (e) { dangNap = false; console.error('Nạp tài khoản lỗi', e); dat('loi'); baoDoi() }
}

onAuthStateChanged(auth, u => {
  nguoi = u; clearTimeout(hen); dongBang();
  if (!u) { hoSo = null; dat('tat'); baoDoi(); return }
  if (!dangVaoLop) { napVe(u); dispatchEvent(new Event('tk-dang-nap')) } else ve();
});

/* ---------- đăng nhập, vào lớp, kết thúc ---------- */
const nhaCungCap = () => { const p = new GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' }); return p };
export async function dangNhapGoogle() {
  try { await signInWithPopup(auth, nhaCungCap()) }
  catch (e) {
    if (e.code == 'auth/popup-blocked') return signInWithRedirect(auth, nhaCungCap());
    if (!['auth/popup-closed-by-user', 'auth/cancelled-popup-request'].includes(e.code)) throw e;
  }
}

// Giáo viên đăng nhập bằng tên và mật khẩu. Tài khoản do quản trị tạo trong Firebase console (Authentication), tên "abc" ứng với email abc@my-bipedal.firebaseapp.com
export async function dangNhapTen(ten, mk) {
  ten = String(ten).trim().toLowerCase();
  try { await signInWithEmailAndPassword(auth, ten.includes('@') ? ten : ten + '@my-bipedal.firebaseapp.com', mk) }
  catch (e) { throw new Error({ 'auth/operation-not-allowed': 'Web chưa bật cách đăng nhập này. Quản trị cần bật Email/Password trong Firebase.', 'auth/too-many-requests': 'Đã thử sai quá nhiều lần. Hãy đợi ít phút rồi thử lại.', 'auth/network-request-failed': 'Không có mạng. Hãy kiểm tra rồi thử lại.' }[e.code] || (/credential|password|user-not-found|invalid-email/.test(e.code) ? 'Sai tên đăng nhập hoặc mật khẩu.' : e.code || e.message)) }
}

export const LOI_LOP = { 'khong-co': 'Không có lớp nào với mã này. Kiểm tra lại 6 chữ số.', 'dong': 'Lớp này đã đóng. Hỏi thầy cô mã của buổi học hôm nay.', 'ten': 'Hãy nhập tên của em (tối đa 60 ký tự).', 'ma': 'Mã lớp gồm đúng 6 chữ số.', 'an-danh-tat': 'Web chưa cho phép vào lớp bằng mã. Báo thầy cô bật đăng nhập ẩn danh trong Firebase.',
  'tk-ten': 'Tên đăng nhập có dạng hs và số, ví dụ hs12.', 'tk-sai': 'Sai mã lớp, tên đăng nhập hoặc mật khẩu. Em xem lại thẻ đăng nhập nhé.', 'tk-nap': 'Đăng nhập được nhưng chưa tải được tài khoản. Em thử lại nhé.',
  'tk-nhieu': 'Em đã thử sai nhiều lần. Đợi vài phút rồi thử lại, hoặc nhờ thầy cô.', 'mang': 'Không có mạng. Kiểm tra mạng rồi thử lại.', 'mk-trong': 'Em chưa nhập mật khẩu.', 'chua-dang-nhap': 'Chưa tải được tài khoản. Tải lại trang rồi thử lại.',
  'mk-ngan': 'Mật khẩu mới cần từ 6 đến 32 ký tự.', 'mk-cu-sai': 'Mật khẩu đang dùng chưa đúng.', 'mk-khac': 'Hai lần nhập mật khẩu mới chưa giống nhau.' };
async function docLop(ma) {
  const s = await getDoc(doc(db, 'lop', ma));
  if (!s.exists()) throw new Error('khong-co');
  const L = s.data(); if (!L.mo) throw new Error('dong'); datCap(L);
  return L;
}
const truongLop = (ma, L) => ({ lop: ma, gvLop: L.giaoVien, truong: L.truong || '', tenLop: L.ten || '' });

// Học sinh chưa đăng nhập: tạo tài khoản ẩn danh rồi vào lớp
export async function vaoLopAnDanh(ma, ten, mangTienDo) {
  ma = String(ma).replace(/\D/g, ''); ten = String(ten || '').trim().replace(/\s+/g, ' ');
  if (!maHopLe(ma)) throw new Error('ma'); if (!ten || ten.length > 60) throw new Error('ten');
  dangVaoLop = true; let cred = null;
  try {
    try { cred = await signInAnonymously(auth) } catch (e) { throw new Error(e.code == 'auth/admin-restricted-operation' || e.code == 'auth/operation-not-allowed' ? 'an-danh-tat' : e.code || e.message) }
    let L; try { L = await docLop(ma) } catch (e) { await deleteUser(cred.user).catch(() => signOut(auth)); throw e }
    if (!mangTienDo) { xoaMay(); dispatchEvent(new Event('tien-do-nap')) }
    hoSo = { ten, email: '', anh: '', vaiTro: 'hoc_vien', ...truongLop(ma, L), anDanh: true, xinGV: false, lanCuoi: serverTimestamp(), taoLuc: serverTimestamp() };
    await setDoc(doc(db, 'users', cred.user.uid), hoSo);
    nguoi = cred.user; dangNap = true; await napTienDo(cred.user); dangNap = false;
    await dayLen(); baoDoi();
    return L;
  } finally { dangVaoLop = false; dangNap = false }
}

// Người đã đăng nhập (Google hoặc ẩn danh) đổi lớp / vào lớp
export async function vaoLop(ma, ten) {
  if (!nguoi || !hoSo) throw new Error('chua-dang-nhap');
  ma = String(ma).replace(/\D/g, ''); if (!maHopLe(ma)) throw new Error('ma');
  const L = await docLop(ma), moi = { ...truongLop(ma, L) };
  if (ten && ten.trim()) moi.ten = ten.trim().replace(/\s+/g, ' ').slice(0, 60);
  await updateDoc(doc(db, 'users', nguoi.uid), moi); Object.assign(hoSo, moi);
  await dayLen(); baoDoi(); return L;
}
export async function roiLop() {
  if (!nguoi || !hoSo) return;
  const moi = { lop: '', gvLop: '', truong: '', tenLop: '' };
  await updateDoc(doc(db, 'users', nguoi.uid), moi); Object.assign(hoSo, moi); await dayLen(); baoDoi();
}
// Tài khoản lớp giáo viên tạo sẵn: mã lớp + hs12 + mật khẩu. Xóa tiến độ máy này trước để không lẫn với bạn dùng máy trước.
export async function dangNhapLop(ma, ten, mk) {
  ma = String(ma).replace(/\D/g, ''); if (!maHopLe(ma)) throw new Error('ma');
  const so = soTK(ten); if (!so) throw new Error('tk-ten');
  dangVaoLop = true;
  try {
    let cred; try { cred = await signInWithEmailAndPassword(auth, emailLop(ma, so), String(mk || '')) }
    catch (e) { throw new Error({ 'auth/too-many-requests': 'tk-nhieu', 'auth/network-request-failed': 'mang' }[e.code] || (/credential|password|user-not-found|invalid-email/.test(e.code || '') ? 'tk-sai' : e.code || e.message)) }
    xoaMay(); dispatchEvent(new Event('tien-do-nap'));
    nguoi = cred.user; await napVe(cred.user);
    if (!hoSo?.so) { await signOut(auth); throw new Error(hoSo ? 'tk-sai' : 'tk-nap') }
  } finally { dangVaoLop = false }
}
// Lần đầu vào tài khoản lớp: em tự điền tên gọi
export async function datTen(ten) {
  ten = String(ten || '').trim().replace(/\s+/g, ' '); if (!ten || ten.length > 40) throw new Error('ten');
  await updateDoc(doc(db, 'users', nguoi.uid), { ten, moi: false }); Object.assign(hoSo, { ten, moi: false }); await dayLen(); baoDoi();
}
// Học sinh có tài khoản lớp tự đổi mật khẩu. Ghi mật khẩu mới lên lớp để thầy cô còn đặt lại được khi em quên.
export async function doiMatKhauHS(cu, moi) {
  if (!nguoi || !hoSo?.so) throw new Error('chua-dang-nhap');
  if (String(moi).length < 6 || String(moi).length > 32) throw new Error('mk-ngan');
  try { await reauthenticateWithCredential(nguoi, EmailAuthProvider.credential(nguoi.email, String(cu))) }
  catch (e) { throw new Error(e.code == 'auth/too-many-requests' ? 'tk-nhieu' : 'mk-cu-sai') }
  await updatePassword(nguoi, String(moi));
  try { await updateDoc(doc(db, 'lop', hoSo.lop, 'tk', hoSo.so), { mk: String(moi), tuDoi: true, luc: serverTimestamp() }) }
  catch (e) { console.error(e); return 'chua-bao-lop' }
  return 'xong';
}
// Tài khoản ẩn danh gắn thêm Google: giữ nguyên uid và dữ liệu
export async function lienKetGoogle() {
  try {
    const cred = await linkWithPopup(nguoi, nhaCungCap()); await cred.user.getIdToken(true);
    const moi = { email: cred.user.email || '', anh: cred.user.photoURL || '', anDanh: false };
    await updateDoc(doc(db, 'users', nguoi.uid), moi); Object.assign(hoSo, moi); await dayLen(); baoDoi(); ve();
  } catch (e) {
    if (e.code == 'auth/credential-already-in-use' || e.code == 'auth/email-already-in-use') throw new Error('Tài khoản Google này đã được dùng trên web. Hãy kết thúc buổi học, đăng nhập bằng Google rồi nhập lại mã lớp.');
    if (!['auth/popup-closed-by-user', 'auth/cancelled-popup-request'].includes(e.code)) throw e;
  }
}
// Kết thúc buổi học / đăng xuất. xoa = xóa tiến độ trên máy (máy dùng chung)
export async function ketThuc(xoa) {
  clearTimeout(hen); try { await dayLen() } catch (e) {}
  await signOut(auth);
  if (xoa) { xoaMay(); dispatchEvent(new Event('tien-do-nap')) }
}
export async function xinLamGV() {
  // Thử nâng quyền quản trị trước: luật Firestore chỉ cho tài khoản quản trị làm được
  try { await updateDoc(doc(db, 'users', nguoi.uid), { vaiTro: 'quan_tri', xinGV: false }); hoSo.vaiTro = 'quan_tri'; hoSo.xinGV = false; baoDoi(); return 'quan_tri' } catch (e) {}
  await updateDoc(doc(db, 'users', nguoi.uid), { xinGV: true }); hoSo.xinGV = true; baoDoi(); return 'cho';
}

/* ---------- mảnh giao diện dùng chung cho các form đăng nhập ---------- */
const ICON_GG = '<svg class="gg-ic" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.7 1.2 9.2 3.6l6.9-6.9C35.9 2.4 30.5 0 24 0 14.6 0 6.5 5.4 2.6 13.2l8 6.2C12.4 13.7 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M47 24.6c0-1.6-.2-3.1-.4-4.6H24v9h12.9c-.6 3-2.3 5.5-4.8 7.2l7.7 6c4.5-4.2 7.2-10.4 7.2-17.6z"/><path fill="#FBBC05" d="M10.5 28.6A14.5 14.5 0 0 1 9.8 24c0-1.6.3-3.1.8-4.6l-8-6.2A24 24 0 0 0 0 24c0 3.9.9 7.5 2.6 10.8l7.9-6.2z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.7-6c-2.2 1.5-4.9 2.3-8.2 2.3-6.3 0-11.6-4.2-13.5-9.9l-7.9 6.2C6.5 42.6 14.6 48 24 48z"/></svg>';
export const nutGoogle = chu => `<button type="button" class="nut phu nut-gg">${ICON_GG}<span>${chu}</span></button><p class="vl-loi" role="alert"></p>`;
const loiGoogle = e => ({ 'auth/unauthorized-domain': `Địa chỉ ${location.hostname} chưa được phép dùng đăng nhập Google. Quản trị cần thêm địa chỉ này trong Firebase.`, 'auth/network-request-failed': LOI_LOP.mang, 'auth/operation-not-allowed': 'Web chưa bật đăng nhập Google.', 'auth/user-disabled': 'Tài khoản này đã bị khóa.' }[e.code] || (e.code ? 'Chưa đăng nhập được bằng Google. Hãy thử lại. (' + e.code + ')' : e.message));
// Gắn việc cho nút Google vừa vẽ bằng nutGoogle: đang mở thì khóa nút, lỗi hiện ngay dưới nút
export function ganGoogle(goc, viec = dangNhapGoogle) {
  const b = goc.querySelector('.nut-gg'); if (!b) return;
  const s = b.querySelector('span'), l = b.nextElementSibling, chu = s.textContent;
  b.onclick = async () => { l.textContent = ''; b.disabled = true; s.textContent = 'Đang mở Google…'; try { await viec() } catch (e) { console.error(e); l.textContent = loiGoogle(e) } b.disabled = false; s.textContent = chu };
}
// Ô mật khẩu có nút Hiện / Ẩn
export const oMatKhau = (nhan, ten, them = '') => `<div class="vl-o"><label for="mk-${ten}">${nhan}</label><span class="vl-mk-o"><input type="password" id="mk-${ten}" name="${ten}" ${them} required><button type="button" class="vl-hien" aria-pressed="false" aria-controls="mk-${ten}" aria-label="Hiện mật khẩu">Hiện</button></span></div>`;
addEventListener('click', e => {
  const b = e.target.closest?.('.vl-hien'); if (!b) return;
  const i = b.previousElementSibling, h = i.type == 'password'; i.type = h ? 'text' : 'password'; b.textContent = h ? 'Ẩn' : 'Hiện'; b.setAttribute('aria-pressed', h); b.setAttribute('aria-label', h ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'); i.focus();
});

// Form của giáo viên, dùng ở trang đăng nhập và khi mở thẳng trang Giáo viên
export const formGV = () => `<div class="lh-cua"><section><h3>Tài khoản Google</h3>${nutGoogle('Tiếp tục với Google')}<p class="nho">Lần đầu đăng nhập, web tự tạo tài khoản. Sau đó thầy cô gửi yêu cầu để được duyệt quyền giáo viên.</p></section>
  <form class="vl-form lh-dn" novalidate><h3>Tài khoản được cấp</h3><label>Tên đăng nhập<input type="text" name="ten" autocomplete="username" autocapitalize="none" spellcheck="false" required></label>${oMatKhau('Mật khẩu', 'mk', 'autocomplete="current-password"')}<p class="vl-loi" role="alert"></p><button class="nut">Đăng nhập</button></form></div>`;
export function ganFormGV(goc) {
  ganGoogle(goc);
  const f = goc.querySelector('.lh-dn'); f.onsubmit = async e => {
    e.preventDefault(); const b = f.querySelector('.nut'), l = f.querySelector('.vl-loi'), E = f.elements; l.textContent = ''; [E.ten, E.mk].forEach(x => x.removeAttribute('aria-invalid'));
    const loi = (x, t) => { l.textContent = t; x.setAttribute('aria-invalid', 'true'); x.focus() };
    if (!E.ten.value.trim()) return loi(E.ten, 'Hãy nhập tên đăng nhập.'); if (!E.mk.value) return loi(E.mk, 'Hãy nhập mật khẩu.');
    b.disabled = true; b.textContent = 'Đang đăng nhập…';
    try { await dangNhapTen(E.ten.value, E.mk.value) } catch (er) { b.disabled = false; b.textContent = 'Đăng nhập'; loi(E.mk, er.message) }
  };
}

/* ---------- nút và bảng tài khoản trên header ---------- */
const dat = t => { trangThai = t; ve() };
const TT = { dong: 'Đang đồng bộ…', xong: 'Tiến độ đã lưu lên tài khoản', loi: 'Chưa đồng bộ được. Sẽ thử lại khi có mạng.', tat: '' };
const ICON_NGUOI = '<svg class="tk-ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.5" r="3.6"/><path d="M4.8 19.5c1.3-3.3 4-5 7.2-5s5.9 1.7 7.2 5"/></svg>';
function ve() {
  if (!nut) return;
  if (!nguoi || (!hoSo && dangVaoLop)) {
    nut.innerHTML = ICON_NGUOI + '<span class="tk-chu">Đăng nhập</span>'; nut.title = 'Đăng nhập'; nut.setAttribute('aria-label', 'Đăng nhập');
  } else {
    const ten = hoSo?.ten || nguoi.displayName || 'Học sinh';
    nut.innerHTML = (nguoi.photoURL ? `<img src="${esc(nguoi.photoURL)}" alt="" referrerpolicy="no-referrer">` : `<b>${esc(ten[0].toUpperCase())}</b>`) + `<i class="tk-dau tk-${trangThai}"></i>`;
    nut.title = `${ten}${hoSo?.tenLop ? ' · ' + hoSo.tenLop : ''} · ${TT[trangThai] || ''}`; nut.setAttribute('aria-label', 'Tài khoản: ' + ten);
  }
  const b = document.getElementById('tk-bang'); if (b && !b.hidden) moBang();
}
const dongBang = () => { const b = document.getElementById('tk-bang'); if (b) b.hidden = true; nut?.setAttribute('aria-expanded', 'false') };
const ICON_HS = '<svg class="tk-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 9.5 12 5l9.5 4.5L12 14 2.5 9.5zM6.5 11.6v4.2c1.4 1.5 3.3 2.2 5.5 2.2s4.1-.7 5.5-2.2v-4.2M21.5 9.5V15"/></svg>', ICON_GV = '<svg class="tk-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M10.5 15.5H20a1 1 0 0 0 1-1V5a1 1 0 0 0-1-1H9.500M13 8h4.500M13 11.500h4.500"/><circle cx="6" cy="9" r="2.400"/><path d="M2.500 20v-3a3.500 3.500 0 0 1 7 0v3"/></svg>';
function moBang() {
  let b = document.getElementById('tk-bang');
  if (!b) { b = document.createElement('div'); b.id = 'tk-bang'; b.className = 'tk-bang'; b.setAttribute('role', 'dialog'); b.setAttribute('aria-label', 'Tài khoản'); document.body.append(b) }
  if (!nguoi) {
    b.innerHTML = `<p class="tk-ten"><b>Bạn là ai?</b></p>
      <a class="tk-lua" href="#/vao-lop/hs">${ICON_HS}<span><b>Học sinh</b><small>Vào lớp bằng mã, tài khoản lớp hoặc Google</small></span></a>
      <a class="tk-lua" href="#/vao-lop/gv">${ICON_GV}<span><b>Giáo viên</b><small>Tạo lớp, giao bài, xem bài làm</small></span></a>
      <p class="tk-nho">Không đăng nhập vẫn học được, tiến độ chỉ lưu trên máy này.</p>`;
  } else {
    const lp = TK.laTKLop, an = nguoi.isAnonymous || lp, tl = doc_(K_TL), hl = doc_(K_HOC);
    b.innerHTML = `<p class="tk-ten"><b>${esc(hoSo?.ten || nguoi.displayName || 'Học sinh')}</b><small>${lp ? 'Tài khoản lớp: hs' + esc(hoSo.so) : an ? 'Vào bằng mã lớp (không cần tài khoản)' : esc(nguoi.email)}</small>${TK.laGV ? `<small class="tk-vt">${TK.laQT ? 'Quản trị' : 'Giáo viên'}</small>` : ''}</p>
      ${hoSo?.moi ? '<a class="nut tk-rong" href="#/vao-lop">Điền tên của em</a>' : ''}
      ${hoSo?.lop ? `<p class="tk-lop"><span>Lớp</span><b>${esc(hoSo.tenLop)}</b><small>${esc(hoSo.truong)} · mã ${esc(hoSo.lop)}</small></p>` : (hoSo && !TK.laGV ? `<p class="tk-lop"><span>Chưa vào lớp nào</span><a href="#/vao-lop">Nhập mã lớp</a></p>` : '')}
      <p class="tk-so"><span><b>${Object.keys(tl).length}</b> mục tài liệu đã đọc</span><span><b>${Object.keys(hl.qua || {}).length + Object.values(hl.lt || {}).filter(x => x.qua).length}</b> bài đã đạt</span></p>
      <p class="tk-tt tk-${trangThai}">${TT[trangThai]}</p>
      ${lp ? `<a class="nut phu tk-rong" href="#/vao-lop/mk">Đổi mật khẩu</a>
        <button type="button" class="nut tk-rong tk-ra">Kết thúc buổi học</button>
        <p class="tk-nho">Tiến độ đã lưu vào tài khoản lớp. Kết thúc sẽ xóa khỏi máy này để bạn sau dùng máy không bị lẫn.</p>`
      : an ? `${nutGoogle('Giữ tiến độ bằng Google')}
        <button type="button" class="nut tk-rong tk-ra">Kết thúc buổi học</button>
        <p class="tk-nho">Kết thúc sẽ lưu tiến độ lên lớp rồi xóa khỏi máy này, để bạn sau dùng máy không bị lẫn.</p>`
      : `${TK.laGV ? '<a class="nut tk-rong" href="#/giao-vien">Quản lý lớp</a>' : ''}
        <label class="tk-xoa"><input type="checkbox"> Máy dùng chung: xóa tiến độ trên máy này khi đăng xuất</label>
        <button type="button" class="nut phu tk-rong tk-ra">Đăng xuất</button>${TK.laGV ? '' : '<p class="tk-gv">Là thầy cô? <a href="#/giao-vien">Xin quyền giáo viên</a></p>'}`}`;
    b.querySelector('.tk-ra').onclick = async () => { const x = an || b.querySelector('.tk-xoa input')?.checked; if (an && !confirm('Kết thúc buổi học trên máy này?')) return; b.hidden = true; await ketThuc(x); if (location.hash.startsWith('#/vao-lop')) dispatchEvent(new Event('hashchange')) };
    ganGoogle(b, lienKetGoogle);
  }
  b.hidden = false; datCho(); nut.setAttribute('aria-expanded', 'true');
}
// Bảng đứng yên theo thanh đầu trang (thanh này dính khi cuộn), không cao quá màn hình
function datCho() { const b = document.getElementById('tk-bang'); if (!b) return; const r = nut.getBoundingClientRect(), W = document.documentElement.clientWidth; b.style.maxWidth = W - 16 + 'px'; b.style.top = r.bottom + 8 + 'px'; b.style.maxHeight = `calc(100dvh - ${Math.round(r.bottom + 16)}px)`; b.style.right = Math.max(8, Math.min(W - r.right, W - b.offsetWidth - 8)) + 'px' }
addEventListener('resize', datCho); addEventListener('hashchange', dongBang);
addEventListener('click', e => { const b = document.getElementById('tk-bang'); if (b && !b.hidden && !b.contains(e.target) && !nut.contains(e.target)) dongBang(); if (b && e.target.closest?.('#tk-bang a')) dongBang() });
addEventListener('keydown', e => { const b = document.getElementById('tk-bang'); if (e.key == 'Escape' && b && !b.hidden) { dongBang(); nut.focus() } });
if (nut) nut.onclick = () => { const b = document.getElementById('tk-bang'); if (b && !b.hidden) dongBang(); else { moBang(); document.getElementById('tk-bang').querySelector('a,button')?.focus() } };
addEventListener('tk-doi', ve);

/* ---------- trang #/vao-lop[/ma | /tk] ---------- */
// Hai cách vào: "Mã lớp" (gõ mã + tên, tài khoản ẩn danh) và "Tài khoản lớp" (mã + hs12 + mật khẩu thầy cô phát)
const K_CACH = 'my-bipedal-cach-vao'; let lanVe = null;
const oMa = ma => `<label>Mã lớp (6 số)<input class="vl-ma" name="ma" inputmode="numeric" autocomplete="off" maxlength="7" placeholder="000 000" value="${esc(ma)}" required></label>`;
// Lỗi thuộc ô nào thì tô ô đó và đưa con trỏ về
const O_LOI = { 'ma': 'ma', 'khong-co': 'ma', 'dong': 'ma', 'ten': 'ten', 'tk-ten': 'ten', 'mk-trong': 'mk', 'tk-sai': 'mk' };
window.trangVaoLop = (khung, maSan = '') => {
  let cach = /^(tk|ma)$/.test(maSan) ? maSan : (() => { try { return localStorage.getItem(K_CACH) || 'ma' } catch (e) { return 'ma' } })();
  // Giữ chữ đang gõ khi đổi cách vào hoặc khi trang vẽ lại
  const nhap = { ma: maSan.replace(/\D/g, '').slice(0, 6), hoTen: '', tk: '' };
  // Hai luồng: học sinh (mã lớp, tài khoản lớp, Google) và giáo viên (Google, tài khoản được cấp)
  let vai = maSan == 'gv' ? 'gv' : 'hs';
  const chonVai = () => `<div class="vl-cach vl-vai" role="group" aria-label="Bạn là ai">${[['hs', ICON_HS, 'Học sinh'], ['gv', ICON_GV, 'Giáo viên']].map(([v, i, t]) => `<button type="button" data-v="${v}" aria-pressed="${v == vai}">${i}${t}</button>`).join('')}</div>`;
  const ganVai = () => khung.querySelectorAll('.vl-vai [data-v]').forEach(b => b.onclick = () => { if (b.dataset.v == vai) return; vai = b.dataset.v; history.replaceState(null, '', '#/vao-lop/' + vai); ve2(); khung.querySelector(`.vl-vai [data-v="${vai}"]`)?.focus() });
  const lan = lanVe = {}; // chỉ lần mở trang mới nhất được vẽ lại khi tài khoản đổi
  const ve2 = () => {
    let f = null;
    if (vai == 'gv' && nguoi && !nguoi.isAnonymous && !TK.laTKLop) { location.replace('#/giao-vien'); return } // đã đăng nhập: trang Giáo viên lo tiếp phần quyền
    if (nguoi && !hoSo && trangThai == 'dong') {
      khung.innerHTML = '<div class="hep vl"><div class="vl-the vl-cho" role="status"><i class="vl-quay" aria-hidden="true"></i><p>Đang tải tài khoản…</p></div></div>'; return;
    }
    if (nguoi && hoSo?.moi) {
      khung.innerHTML = `<div class="hep vl"><div class="vl-the"><p class="vl-nhan">Chào em!</p><h1>Em tên là gì?</h1>
        <p class="vl-mo">Đây là lần đầu em vào tài khoản <b>hs${esc(hoSo.so)}</b> của lớp <b>${esc(hoSo.tenLop)}</b>. Viết tên gọi của em để thầy cô biết bài nào là của em.</p>
        <form class="vl-form vl-ten"><label>Tên của em<input name="ten" autocomplete="given-name" maxlength="40" placeholder="Ví dụ: Minh" required></label>
          <p class="nho">Chỉ thầy cô của lớp thấy tên này. Viết tên gọi là đủ, không cần ngày sinh hay số điện thoại.</p>
          <button class="nut vl-vao">Bắt đầu học</button><p class="vl-loi" role="alert"></p></form></div></div>`;
      f = khung.querySelector('form');
      f.onsubmit = async e => { e.preventDefault(); const loi = f.querySelector('.vl-loi'), bt = f.querySelector('button'); loi.textContent = ''; bt.disabled = true;
        try { await datTen(f.elements.ten.value); ve2() } catch (er) { console.error(er); loi.textContent = LOI_LOP[er.message] || 'Chưa lưu được: ' + (er.code || er.message); bt.disabled = false } };
      f.elements.ten.focus(); return;
    }
    if (nguoi && hoSo?.lop) {
      const lp = TK.laTKLop;
      khung.innerHTML = `<div class="hep vl"><div class="vl-the vl-xong"><p class="vl-nhan">Em đang ở lớp</p><h1>${esc(hoSo.tenLop)}</h1><p class="vl-truong">${esc(hoSo.truong)}</p>
        <p>Xin chào <b>${esc(hoSo.ten)}</b>. Tiến độ và bài làm của em được lưu lên lớp tự động để thầy cô xem.</p>
        <div class="hang"><a class="nut" href="#/lo-trinh${window.capHoc() ? '/' + window.capHoc() : ''}">Vào học</a><a class="nut phu" href="#/lap-trinh">Bài lập trình</a></div><div class="em-giao" data-du></div>
        ${lp ? `<details class="vl-doi" ${maSan == 'mk' ? 'open' : ''}><summary>Đổi mật khẩu</summary><form class="vl-form vl-mk"><p class="nho">Tên đăng nhập của em: <b>hs${esc(hoSo.so)}</b>. Thầy cô vẫn xem được mật khẩu mới để giúp em khi em quên.</p>
          ${oMatKhau('Mật khẩu đang dùng', 'cu', 'autocomplete="current-password"')}
          ${oMatKhau('Mật khẩu mới (6 ký tự trở lên)', 'moi', 'autocomplete="new-password" minlength="6" maxlength="32"')}
          ${oMatKhau('Nhập lại mật khẩu mới', 'lai', 'autocomplete="new-password" minlength="6" maxlength="32"')}
          <button class="nut phu">Đổi mật khẩu</button><p class="vl-loi" role="alert"></p></form></details>`
        : `<details class="vl-doi"><summary>Đổi sang lớp khác</summary><form class="vl-form vl-doi-lop"><label>Mã lớp mới<input name="ma" inputmode="numeric" autocomplete="off" maxlength="7" pattern="[0-9 ]*" required></label><button class="nut phu">Đổi lớp</button><p class="vl-loi" role="alert"></p></form></details>`}</div></div>`;
      const m = khung.querySelector('.vl-mk');
      if (m) m.onsubmit = async e => { e.preventDefault(); const loi = m.querySelector('.vl-loi'), bt = m.querySelector('.nut'), E = m.elements; loi.className = 'vl-loi'; loi.textContent = '';
        if (E.moi.value != E.lai.value) { loi.textContent = LOI_LOP['mk-khac']; return }
        bt.disabled = true;
        try { const kq = await doiMatKhauHS(E.cu.value, E.moi.value); m.reset(); loi.className = 'vl-loi vl-ok'; loi.textContent = kq == 'xong' ? 'Đã đổi mật khẩu. Lần sau em đăng nhập bằng mật khẩu mới.' : 'Đã đổi mật khẩu, nhưng chưa báo được cho thầy cô. Em nhớ kỹ mật khẩu mới nhé.' }
        catch (er) { console.error(er); loi.textContent = LOI_LOP[er.message] || 'Chưa đổi được: ' + (er.code || er.message) }
        bt.disabled = false };
      f = khung.querySelector('.vl-doi-lop');
    } else if (vai == 'gv') {
      khung.innerHTML = `<div class="hep vl"><div class="vl-the"><h1>Đăng nhập</h1>${chonVai()}
        <p class="vl-mo">Tạo lớp, giao bài, xem bài làm và nhận xét cho học sinh.</p>${formGV()}</div></div>`;
      ganVai(); ganFormGV(khung); return;
    } else {
      const g = nguoi && !nguoi.isAnonymous, tk = cach == 'tk' && !g;
      khung.innerHTML = `<div class="hep vl"><div class="vl-the"><h1>${g ? 'Vào lớp' : 'Đăng nhập'}</h1>${g ? '' : chonVai()}
        ${g ? '' : `<div class="vl-cach vl-kieu" role="tablist" aria-label="Cách vào lớp">${[['ma', 'Mã lớp'], ['tk', 'Tài khoản lớp']].map(([c, t]) => `<button type="button" role="tab" id="vl-tab-${c}" data-c="${c}" aria-controls="vl-khung" aria-selected="${c == 'tk' == tk}" tabindex="${c == 'tk' == tk ? 0 : -1}">${t}</button>`).join('')}</div>`}
        <div id="vl-khung" ${g ? '' : `role="tabpanel" aria-labelledby="vl-tab-${tk ? 'tk' : 'ma'}"`}>
        ${tk ? `<p class="vl-mo">Nhìn vào thẻ đăng nhập thầy cô phát cho em.</p>
        <form class="vl-form vl-tk" novalidate>${oMa(nhap.ma)}
          <label>Tên đăng nhập<input name="ten" autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="10" placeholder="hs12" value="${esc(nhap.tk)}" required></label>
          ${oMatKhau('Mật khẩu', 'mk', 'autocomplete="current-password" maxlength="32"')}
          ${coTienDoMay() ? '<p class="vl-luu">Máy này đang có tiến độ học chưa gắn với tài khoản lớp. Đăng nhập sẽ xóa tiến độ đó khỏi máy.</p>' : ''}
          <p class="vl-loi" role="alert"></p><button class="nut vl-vao">Đăng nhập</button>
          <p class="nho">Quên mật khẩu hoặc mất thẻ? Nhờ thầy cô đặt lại giúp em.</p></form>`
        : `<p class="vl-mo">${g ? 'Nhập mã 6 số thầy cô chiếu trên bảng.' : 'Nhập mã thầy cô chiếu trên bảng và tên của em. Không cần tài khoản.'}</p>
        <form class="vl-form" novalidate>${oMa(nhap.ma)}
          ${g ? `<p class="nho">Em đang đăng nhập Google: <b>${esc(hoSo?.ten || nguoi.displayName)}</b></p>` : `<label>Họ và tên<input name="ten" autocomplete="name" maxlength="60" placeholder="Ví dụ: Nguyễn Văn An" value="${esc(nhap.hoTen)}" required></label>
          <p class="nho">Chỉ thầy cô của lớp thấy tên, bài làm và tiến độ của em.</p>
          ${coTienDoMay() ? '<label class="vl-chon"><input type="checkbox" name="mang"><span>Mang tiến độ trên máy này vào lớp. Chỉ chọn nếu đây là máy của em; không chọn thì tiến độ đó bị xóa khỏi máy.</span></label>' : ''}`}
          <p class="vl-loi" role="alert"></p><button class="nut vl-vao">Vào lớp</button>
        </form>`}</div>
        ${g ? '' : `<p class="tk-ke"><span>hoặc học riêng</span></p>${nutGoogle('Tiếp tục với Google')}<p class="nho vl-gg-mo">Giữ tiến độ trên mọi máy. Lần đầu dùng, web tự tạo tài khoản.</p>`}</div>
        <p class="vl-khac"><a href="#/lo-trinh">${g ? 'Chưa có mã lớp? Vào học luôn' : 'Học thử, không đăng nhập'}</a></p></div>`;
      ganGoogle(khung); ganVai();
      const tab = [...khung.querySelectorAll('.vl-kieu [data-c]')];
      tab.forEach(b => {
        b.onclick = () => { if (b.dataset.c == cach) return; cach = b.dataset.c; try { localStorage.setItem(K_CACH, cach) } catch (e) {} ve2(); khung.querySelector(`.vl-cach [data-c="${cach}"]`)?.focus() };
        b.onkeydown = e => { if (['ArrowLeft', 'ArrowRight'].includes(e.key)) { e.preventDefault(); tab.find(x => x != b).click() } };
      });
      f = khung.querySelector('.vl-form');
    }
    window.veEmGiao?.(); if (!f) return;
    const o = f.elements.ma, laTK = f.classList.contains('vl-tk'), oTen = f.elements.ten, loi = f.querySelector('.vl-loi'), bt = f.querySelector('.nut');
    const xepMa = () => { const d = o.value.replace(/\D/g, '').slice(0, 6); o.value = d.length > 3 ? d.slice(0, 3) + ' ' + d.slice(3) : d; nhap.ma = d; return d };
    if (o.value) xepMa();
    f.addEventListener('input', e => {
      e.target.removeAttribute('aria-invalid');
      if (e.target == oTen) nhap[laTK ? 'tk' : 'hoTen'] = oTen.value;
      if (e.target == o && xepMa().length == 6 && oTen && !oTen.value) oTen.focus(); // đủ 6 số thì sang ô tiếp
    });
    const baoLoi = m => { loi.textContent = LOI_LOP[m] || 'Chưa vào được: ' + m; const x = f.elements[O_LOI[m]]; if (x) { x.setAttribute('aria-invalid', 'true'); x.focus(); if (m == 'tk-sai') x.select() } };
    f.onsubmit = async e => {
      e.preventDefault(); const chu = bt.textContent; loi.textContent = ''; f.querySelectorAll('[aria-invalid]').forEach(x => x.removeAttribute('aria-invalid'));
      if (!maHopLe(o.value.replace(/\D/g, ''))) return baoLoi('ma');
      if (oTen && !(laTK ? soTK(oTen.value) : oTen.value.trim())) return baoLoi(laTK ? 'tk-ten' : 'ten');
      if (laTK && !f.elements.mk.value) return baoLoi('mk-trong');
      bt.disabled = true; bt.textContent = laTK ? 'Đang đăng nhập…' : 'Đang vào lớp…';
      try {
        if (laTK) await dangNhapLop(o.value, oTen.value, f.elements.mk.value);
        else if (nguoi && hoSo) await vaoLop(o.value); else await vaoLopAnDanh(o.value, oTen?.value, f.elements.mang?.checked);
        history.replaceState(null, '', '#/vao-lop'); ve2();
      } catch (er) { console.error(er); bt.disabled = false; bt.textContent = chu; baoLoi(er.message) }
    };
    (o.value ? f.elements.ten || o : o).focus?.();
  };
  ve2();
  const doi = () => { if (location.hash.startsWith('#/vao-lop') && khung.isConnected && lan == lanVe && !dangVaoLop) ve2() };
  addEventListener('tk-doi', doi); addEventListener('tk-dang-nap', doi);
  const go = () => { if (!location.hash.startsWith('#/vao-lop')) { removeEventListener('tk-doi', doi); removeEventListener('tk-dang-nap', doi); removeEventListener('hashchange', go) } };
  addEventListener('hashchange', go);
};

ve();
// Module tải sau app.js: nếu đang ở trang cần module này thì vẽ lại
if (/^#\/(vao-lop|giao-vien$)/.test(location.hash)) dispatchEvent(new Event('hashchange'));
