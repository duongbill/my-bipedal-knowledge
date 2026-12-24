// Tài khoản, lớp học và đồng bộ tiến độ qua Firebase.
//  - Chưa đăng nhập: web chạy như cũ, tiến độ chỉ nằm trong localStorage.
//  - Vào lớp bằng mã 6 số (tài khoản ẩn danh): nhanh cho một tiết học, không cần email.
//  - Đăng nhập Google: giữ tiến độ trên mọi máy; nhập mã để vào lớp.
//
// Dữ liệu Firestore:
//   lop/{ma}       : ten, truong, cap ('tieu-hoc'|'thcs'|'thpt', lớp cũ không có), giaoVien (uid), tenGV, mo, an[], taoLuc
//   users/{uid}    : ten, email, anh, vaiTro ('hoc_vien'|'giao_vien'|'quan_tri'), lop, gvLop, truong, tenLop, anDanh, xinGV, lanCuoi, taoLuc
//   giao_bai/{ma_bai}, nhan_xet/{ma_hs_bai}, bai_soan/{id}, bai_xb/{id}: xem js/cms.js
//   tien_do/{uid}  : hocLieu (JSON), taiLieu (JSON), soMucDaDoc, soBaiQua, ten, lop, gvLop, anDanh, capNhat
// Luật bảo mật: firestore.rules (dán vào Firebase console, không đưa lên GitHub).
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect, signInWithEmailAndPassword, signInAnonymously, linkWithPopup, deleteUser, signOut, onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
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
  get laGV() { return !!hoSo && ['giao_vien', 'quan_tri'].includes(hoSo.vaiTro) }, get laQT() { return hoSo?.vaiTro == 'quan_tri' }
};
window.TK = TK;
// Cấp học của lớp em đang vào; '' nếu chưa vào lớp hoặc lớp tạo trước khi có mục chọn cấp
window.capHoc = () => hoSo?.lop ? capLop : '';
const CAPHOC = ['tieu-hoc', 'thcs', 'thpt'], datCap = L => { capLop = CAPHOC.includes(L?.cap) ? L.cap : '' };

/* ---------- đồng bộ ---------- */
async function dayLen() {
  if (!nguoi || !hoSo || dangNap) return;
  dat('dong');
  const hl = doc_(K_HOC), tl = doc_(K_TL);
  try {
    await setDoc(doc(db, 'tien_do', nguoi.uid), {
      hocLieu: JSON.stringify(hl), taiLieu: JSON.stringify(tl), soMucDaDoc: Object.keys(tl).length, soBaiQua: Object.keys(hl.qua || {}).length + Object.values(hl.lt || {}).filter(x => x.qua).length,
      ten: hoSo.ten || '', lop: hoSo.lop || '', gvLop: hoSo.gvLop || '', anDanh: !!nguoi.isAnonymous, capNhat: serverTimestamp()
    });
    dat('xong');
  } catch (e) { console.error('Đồng bộ lỗi', e); dat('loi'); clearTimeout(hen); hen = setTimeout(dayLen, 30000) }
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
  if (!dangVaoLop) napVe(u); else ve();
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

export const LOI_LOP = { 'khong-co': 'Không có lớp nào với mã này. Kiểm tra lại 6 chữ số.', 'dong': 'Lớp này đã đóng. Hỏi thầy cô mã của buổi học hôm nay.', 'ten': 'Hãy nhập tên của em (tối đa 60 ký tự).', 'ma': 'Mã lớp gồm đúng 6 chữ số.', 'an-danh-tat': 'Web chưa cho phép vào lớp bằng mã. Báo thầy cô bật đăng nhập ẩn danh trong Firebase.' };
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

/* ---------- nút và bảng tài khoản trên header ---------- */
const dat = t => { trangThai = t; ve() };
const TT = { dong: 'Đang đồng bộ…', xong: 'Tiến độ đã lưu lên tài khoản', loi: 'Chưa đồng bộ được. Sẽ thử lại khi có mạng.', tat: '' };
const ICON_NGUOI = '<svg class="tk-ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.5" r="3.6"/><path d="M4.8 19.5c1.3-3.3 4-5 7.2-5s5.9 1.7 7.2 5"/></svg>';
function ve() {
  if (!nut) return;
  if (!nguoi || (!hoSo && dangVaoLop)) {
    nut.innerHTML = ICON_NGUOI + '<span class="tk-chu">Vào lớp</span>'; nut.title = 'Vào lớp bằng mã hoặc đăng nhập Google'; nut.setAttribute('aria-label', 'Vào lớp hoặc đăng nhập');
  } else {
    const ten = hoSo?.ten || nguoi.displayName || 'Học sinh';
    nut.innerHTML = (nguoi.photoURL ? `<img src="${esc(nguoi.photoURL)}" alt="" referrerpolicy="no-referrer">` : `<b>${esc(ten[0].toUpperCase())}</b>`) + `<i class="tk-dau tk-${trangThai}"></i>`;
    nut.title = `${ten}${hoSo?.tenLop ? ' · ' + hoSo.tenLop : ''} · ${TT[trangThai] || ''}`; nut.setAttribute('aria-label', 'Tài khoản: ' + ten);
  }
  const b = document.getElementById('tk-bang'); if (b && !b.hidden) moBang();
}
const dongBang = () => { const b = document.getElementById('tk-bang'); if (b) b.hidden = true };
function moBang() {
  let b = document.getElementById('tk-bang');
  if (!b) { b = document.createElement('div'); b.id = 'tk-bang'; b.className = 'tk-bang'; b.setAttribute('role', 'dialog'); b.setAttribute('aria-label', 'Tài khoản'); document.body.append(b) }
  if (!nguoi) {
    b.innerHTML = `<p class="tk-ten"><b>Vào học</b><small>Không đăng nhập vẫn học được, nhưng tiến độ chỉ nằm trên máy này.</small></p>
      <a class="nut tk-rong" href="#/vao-lop">Vào lớp bằng mã 6 số</a>
      <button type="button" class="nut phu tk-rong tk-gg">Đăng nhập bằng Google</button>
      <p class="tk-nho">Thầy cô: đăng nhập Google rồi vào trang <a href="#/giao-vien">Giáo viên</a> để tạo lớp.</p>`;
    b.querySelector('.tk-gg').onclick = () => { b.hidden = true; dangNhapGoogle().catch(e => alert('Không đăng nhập được: ' + (e.code || e.message))) };
  } else {
    const an = nguoi.isAnonymous, tl = doc_(K_TL), hl = doc_(K_HOC);
    b.innerHTML = `<p class="tk-ten"><b>${esc(hoSo?.ten || nguoi.displayName || 'Học sinh')}</b><small>${an ? 'Vào bằng mã lớp (không cần tài khoản)' : esc(nguoi.email)}</small>${TK.laGV ? `<small class="tk-vt">${TK.laQT ? 'Quản trị' : 'Giáo viên'}</small>` : ''}</p>
      ${hoSo?.lop ? `<p class="tk-lop"><span>Lớp</span><b>${esc(hoSo.tenLop)}</b><small>${esc(hoSo.truong)} · mã ${esc(hoSo.lop)}</small></p>` : (hoSo ? `<p class="tk-lop"><span>Chưa vào lớp nào</span><a href="#/vao-lop">Nhập mã lớp</a></p>` : '')}
      <p class="tk-so"><span><b>${Object.keys(tl).length}</b> mục tài liệu đã đọc</span><span><b>${Object.keys(hl.qua || {}).length + Object.values(hl.lt || {}).filter(x => x.qua).length}</b> bài đã đạt</span></p>
      <p class="tk-tt tk-${trangThai}">${TT[trangThai]}</p>
      ${an ? `<button type="button" class="nut phu tk-rong tk-lk">Liên kết Google để giữ tiến độ</button>
        <button type="button" class="nut tk-rong tk-ra">Kết thúc buổi học</button>
        <p class="tk-nho">Kết thúc sẽ lưu tiến độ lên lớp rồi xóa khỏi máy này, để bạn sau dùng máy không bị lẫn.</p>`
      : `${TK.laGV ? '<a class="nut phu tk-rong" href="#/giao-vien">Quản lý lớp</a>' : ''}
        <label class="tk-xoa"><input type="checkbox"> Máy dùng chung: xóa tiến độ trên máy này khi đăng xuất</label>
        <button type="button" class="nut phu tk-rong tk-ra">Đăng xuất</button>`}`;
    b.querySelector('.tk-ra').onclick = async () => { const x = an || b.querySelector('.tk-xoa input')?.checked; if (an && !confirm('Kết thúc buổi học trên máy này?')) return; b.hidden = true; await ketThuc(x); if (location.hash.startsWith('#/vao-lop')) dispatchEvent(new Event('hashchange')) };
    const lk = b.querySelector('.tk-lk'); if (lk) lk.onclick = () => lienKetGoogle().catch(e => alert(e.message));
  }
  const r = nut.getBoundingClientRect(); b.style.top = (r.bottom + 8 + scrollY) + 'px'; b.style.right = Math.max(8, innerWidth - r.right) + 'px';
  b.hidden = false;
}
addEventListener('click', e => { const b = document.getElementById('tk-bang'); if (b && !b.hidden && !b.contains(e.target) && !nut.contains(e.target)) b.hidden = true; if (b && e.target.closest('#tk-bang a')) b.hidden = true });
addEventListener('keydown', e => { const b = document.getElementById('tk-bang'); if (e.key == 'Escape' && b && !b.hidden) { b.hidden = true; nut.focus() } });
if (nut) nut.onclick = () => { const b = document.getElementById('tk-bang'); if (b && !b.hidden) b.hidden = true; else moBang() };
addEventListener('tk-doi', ve);

/* ---------- trang #/vao-lop[/ma] ---------- */
window.trangVaoLop = (khung, maSan = '') => {
  const ve2 = () => {
    if (nguoi && hoSo?.lop) {
      khung.innerHTML = `<div class="hep vl"><div class="vl-the vl-xong"><p class="vl-nhan">Em đang ở lớp</p><h1>${esc(hoSo.tenLop)}</h1><p class="vl-truong">${esc(hoSo.truong)}</p>
        <p>Xin chào <b>${esc(hoSo.ten)}</b>. Tiến độ và bài làm của em được lưu lên lớp tự động để thầy cô xem.</p>
        <div class="hang"><a class="nut" href="#/lo-trinh${window.capHoc() ? '/' + window.capHoc() : ''}">Vào học</a><a class="nut phu" href="#/lap-trinh">Bài lập trình</a></div><div class="em-giao" data-du></div>
        <details class="vl-doi"><summary>Đổi sang lớp khác</summary><form class="vl-form"><label>Mã lớp mới<input name="ma" inputmode="numeric" autocomplete="off" maxlength="7" pattern="[0-9 ]*" required></label><button class="nut phu">Đổi lớp</button><p class="vl-loi" role="alert"></p></form></details></div></div>`;
    } else {
      const g = nguoi && !nguoi.isAnonymous;
      khung.innerHTML = `<div class="hep vl"><div class="vl-the"><p class="vl-nhan">Vào lớp</p><h1>Nhập mã lớp</h1>
        <p class="vl-mo">Thầy cô sẽ chiếu mã 6 số lên bảng. Nhập mã${g ? '' : ' và tên'} là vào học được ngay${g ? '' : ', không cần tài khoản'}.</p>
        <form class="vl-form">
          <label>Mã lớp<input class="vl-ma" name="ma" inputmode="numeric" autocomplete="off" maxlength="7" placeholder="000 000" value="${esc(maSan)}" required></label>
          ${g ? `<p class="nho">Em đang đăng nhập Google: <b>${esc(hoSo?.ten || nguoi.displayName)}</b></p>` : `<label>Họ và tên<input name="ten" autocomplete="name" maxlength="60" placeholder="Ví dụ: Nguyễn Văn An" required></label>
          <p class="nho">Chỉ thầy cô của lớp thấy tên này. Thầy cô cũng xem được bài làm, câu trả lời và tiến độ học của em.</p>
          ${coTienDoMay() ? '<label class="vl-chon"><input type="checkbox" name="mang"> Mang tiến độ đang có trên máy này vào lớp (chỉ chọn nếu đây là máy của em)</label>' : ''}`}
          <button class="nut vl-vao">Vào lớp</button><p class="vl-loi" role="alert"></p>
        </form>
        ${g ? '' : `<p class="vl-hoac">hoặc</p><button type="button" class="nut phu tk-rong vl-gg">Đăng nhập bằng Google để giữ tiến độ trên mọi máy</button>`}</div></div>`;
      const gg = khung.querySelector('.vl-gg'); if (gg) gg.onclick = () => dangNhapGoogle().catch(e => alert('Không đăng nhập được: ' + (e.code || e.message)));
    }
    window.veEmGiao?.(); const f = khung.querySelector('.vl-form'); if (!f) return;
    const o = f.elements.ma; o.oninput = () => { const d = o.value.replace(/\D/g, '').slice(0, 6); o.value = d.length > 3 ? d.slice(0, 3) + ' ' + d.slice(3) : d };
    if (o.value) o.oninput();
    f.onsubmit = async e => {
      e.preventDefault(); const loi = f.querySelector('.vl-loi'), bt = f.querySelector('button'); loi.textContent = ''; bt.disabled = true; bt.textContent = 'Đang vào lớp…';
      try {
        if (nguoi && hoSo) await vaoLop(o.value); else await vaoLopAnDanh(o.value, f.elements.ten?.value, f.elements.mang?.checked);
        history.replaceState(null, '', '#/vao-lop'); ve2();
      } catch (er) { console.error(er); loi.textContent = LOI_LOP[er.message] || 'Chưa vào được lớp: ' + er.message; bt.disabled = false; bt.textContent = 'Vào lớp' }
    };
    (f.elements.ma.value ? f.elements.ten || o : o).focus?.();
  };
  ve2();
  const doi = () => { if (location.hash.startsWith('#/vao-lop') && khung.isConnected && !dangVaoLop) ve2() };
  addEventListener('tk-doi', doi);
  const go = () => { if (!location.hash.startsWith('#/vao-lop')) { removeEventListener('tk-doi', doi); removeEventListener('hashchange', go) } };
  addEventListener('hashchange', go);
};

ve();
// Module tải sau app.js: nếu đang ở trang cần module này thì vẽ lại
if (/^#\/(vao-lop|giao-vien$)/.test(location.hash)) dispatchEvent(new Event('hashchange'));
