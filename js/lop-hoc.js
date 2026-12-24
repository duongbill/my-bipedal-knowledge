// Phần "Lớp học" trên trang Giáo viên: tạo lớp, chiếu mã, danh sách lớp, duyệt giáo viên. Trang của từng lớp và trang soạn bài ở js/cms.js.
import { collection, doc, getDoc, setDoc, updateDoc, deleteDoc, getDocs, query, where, onSnapshot, serverTimestamp, arrayRemove } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';
const CAP = { 'tieu-hoc': 'Tiểu học', thcs: 'THCS', thpt: 'THPT' };
import { db, TK, esc, dangNhapGoogle, dangNhapTen, xinLamGV } from './tai-khoan.js';

let huy = [];   // các lắng nghe onSnapshot đang mở
const dungHet = () => { huy.forEach(f => f()); huy = [] };
addEventListener('hashchange', () => { if (location.hash != '#/giao-vien') dungHet() });

export const ngay = t => t?.toDate ? t.toDate().toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' }) : '—';
export const truoc = t => { if (!t?.toDate) return '—'; const s = (Date.now() - t.toDate()) / 1000; return s < 60 ? 'vừa xong' : s < 3600 ? Math.floor(s / 60) + ' phút trước' : s < 86400 ? Math.floor(s / 3600) + ' giờ trước' : ngay(t) };
export const maDep = m => m.slice(0, 3) + ' ' + m.slice(3);
const linkVao = ma => location.origin + location.pathname + '#/vao-lop/' + ma;

async function taoMa() {
  for (let i = 0; i < 20; i++) {
    const m = String(Math.floor(100000 + Math.random() * 900000));
    if (!(await getDoc(doc(db, 'lop', m))).exists()) return m;
  }
  throw new Error('Không tạo được mã mới, thử lại.');
}

export function chieuMa(ma, L) {
  const d = document.createElement('div'); d.className = 'lh-chieu'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Mã vào lớp');
  d.innerHTML = `<div><p>${esc(L.ten)} · ${esc(L.truong)}</p><h2>Vào web, bấm <b>Vào lớp</b> và nhập mã</h2><strong>${maDep(ma)}</strong><p class="lh-url">${esc(linkVao(ma))}</p><button type="button" class="nut">Đóng (Esc)</button></div>`;
  const dong = () => { d.remove(); removeEventListener('keydown', k) }, k = e => { if (e.key == 'Escape') dong() };
  d.querySelector('button').onclick = dong; addEventListener('keydown', k); document.body.append(d); d.querySelector('button').focus();
}

// Gỡ bài đã giao và bài soạn khỏi lớp trước, rồi mới xóa lớp
async function xoaLop(ma) {
  const uid = TK.nguoi.uid, [g, x] = await Promise.all([getDocs(query(collection(db, 'giao_bai'), where('gv', '==', uid), where('lop', '==', ma))), getDocs(query(collection(db, 'bai_xb'), where('gv', '==', uid)))]);
  await Promise.all([...g.docs.map(d => deleteDoc(d.ref)), ...x.docs.filter(d => d.data().lop.includes(ma)).map(d => updateDoc(d.ref, { lop: arrayRemove(ma), capNhat: serverTimestamp() }))]);
  await deleteDoc(doc(db, 'lop', ma));
}

function veGV(khung) {
  const uid = TK.nguoi.uid;
  khung.innerHTML = `<div class="lh"><div class="lh-dau"><h2>Lớp học của tôi</h2><span class="tk-vt">${TK.laQT ? 'Quản trị' : 'Giáo viên'}</span></div>
    <form class="lh-tao"><label>Tên lớp<input name="ten" maxlength="80" placeholder="Ví dụ: 10A1 – Tiết robot" required></label>
      <label>Trường<input name="truong" maxlength="120" placeholder="Ví dụ: THPT Lê Quý Đôn" required></label>
      <label>Cấp học<select name="cap" required><option value="">Chọn cấp</option>${Object.entries(CAP).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></label>
      <button class="nut">Tạo lớp và lấy mã</button><p class="vl-loi" role="alert"></p></form>
    <div class="lh-ds"><p class="nho">Đang tải…</p></div>
    ${TK.laQT ? '<div class="lh-qt"></div>' : ''}</div>`;
  const f = khung.querySelector('.lh-tao');
  try { const nho = JSON.parse(localStorage.getItem('my-bipedal-truong') || '""'); if (nho) f.elements.truong.value = nho } catch (e) {}
  f.onsubmit = async e => {
    e.preventDefault(); const bt = f.querySelector('button'), loi = f.querySelector('.vl-loi'); bt.disabled = true; loi.textContent = '';
    try {
      const ma = await taoMa(), L = { ten: f.elements.ten.value.trim(), truong: f.elements.truong.value.trim(), cap: f.elements.cap.value, giaoVien: uid, tenGV: TK.hoSo.ten || '', mo: true, an: [], taoLuc: serverTimestamp() };
      await setDoc(doc(db, 'lop', ma), L); localStorage.setItem('my-bipedal-truong', JSON.stringify(L.truong));
      f.elements.ten.value = ''; chieuMa(ma, L);
    } catch (er) { console.error(er); loi.textContent = 'Không tạo được lớp: ' + (er.code || er.message) }
    bt.disabled = false;
  };
  const ds = khung.querySelector('.lh-ds');
  huy.push(onSnapshot(query(collection(db, 'lop'), where('giaoVien', '==', uid)), s => {
    const lop = s.docs.map(d => ({ ma: d.id, ...d.data() })).sort((a, b) => (b.taoLuc?.seconds || 0) - (a.taoLuc?.seconds || 0));
    if (!lop.length) { ds.innerHTML = '<p class="nho">Chưa có lớp nào. Tạo lớp ở trên để nhận mã 6 số.</p>'; return }
    ds.innerHTML = lop.map(L => `<article class="lh-lop ${L.mo ? '' : 'lh-dong'}" data-ma="${L.ma}">
      <div class="lh-ma"><small>Mã lớp</small><b>${maDep(L.ma)}</b></div>
      <div class="lh-tt"><h3><a href="#/giao-vien/lop/${L.ma}">${esc(L.ten)}</a></h3><p>${CAP[L.cap] ? CAP[L.cap] + ' · ' : ''}${esc(L.truong)} · tạo ${ngay(L.taoLuc)}</p><span class="lh-nhan">${L.mo ? 'Đang mở: học sinh vào được' : 'Đã đóng: không nhận thêm học sinh'}</span></div>
      <div class="lh-nut"><a class="nut nhonho" href="#/giao-vien/lop/${L.ma}">Mở lớp</a><a class="nut phu nhonho" href="#/giao-vien/lop/${L.ma}/giao">Giao bài</a><button type="button" class="nut phu nhonho" data-x="chieu">Chiếu mã</button>
        <button type="button" class="nut phu nhonho" data-x="mo">${L.mo ? 'Đóng lớp' : 'Mở lại'}</button><button type="button" class="nut phu nhonho" data-x="chep">Chép link</button><button type="button" class="nut phu nhonho lh-xoa" data-x="xoa">Xóa</button></div></article>`).join('');
    ds.querySelectorAll('.lh-lop').forEach(a => {
      const L = lop.find(x => x.ma == a.dataset.ma);
      a.querySelector('.lh-nut').onclick = async e => {
        const x = e.target.closest('[data-x]')?.dataset.x; if (!x) return;
        if (x == 'chieu') chieuMa(L.ma, L);
        if (x == 'mo') updateDoc(doc(db, 'lop', L.ma), { mo: !L.mo }).catch(er => alert(er.code || er.message));
        if (x == 'chep') navigator.clipboard?.writeText(linkVao(L.ma)).then(() => { e.target.textContent = 'Đã chép'; setTimeout(() => e.target.textContent = 'Chép link', 1500) });
        if (x == 'xoa' && confirm(`Xóa lớp "${L.ten}"? Các bài đã giao cho lớp cũng bị gỡ. Tiến độ của học sinh vẫn còn trong tài khoản của các em.`)) xoaLop(L.ma).catch(er => alert(er.code || er.message));
      };
    });
  }, e => { console.error(e); ds.innerHTML = `<p class="vl-loi">Không đọc được danh sách lớp: ${esc(e.code || e.message)}</p>` }));

  const qt = khung.querySelector('.lh-qt');
  if (qt) huy.push(onSnapshot(query(collection(db, 'users'), where('xinGV', '==', true)), s => {
    const ds2 = s.docs.map(d => ({ id: d.id, ...d.data() }));
    qt.innerHTML = `<h3>Yêu cầu làm giáo viên</h3>${ds2.length ? `<ul class="lh-xin">${ds2.map(u => `<li><span><b>${esc(u.ten)}</b><small>${esc(u.email)}</small></span><button type="button" class="nut nhonho" data-ok="${u.id}">Duyệt</button><button type="button" class="nut phu nhonho" data-no="${u.id}">Từ chối</button></li>`).join('')}</ul>` : '<p class="nho">Không có yêu cầu nào đang chờ.</p>'}`;
    qt.querySelectorAll('[data-ok]').forEach(b => b.onclick = () => updateDoc(doc(db, 'users', b.dataset.ok), { vaiTro: 'giao_vien', xinGV: false }).catch(er => alert(er.code || er.message)));
    qt.querySelectorAll('[data-no]').forEach(b => b.onclick = () => updateDoc(doc(db, 'users', b.dataset.no), { xinGV: false }).catch(er => alert(er.code || er.message)));
  }, e => { qt.innerHTML = `<p class="vl-loi">${esc(e.code || e.message)}</p>` }));
}

// Chưa đủ quyền giáo viên thì vẽ lời mời đăng nhập hoặc xin quyền rồi trả về false
export function congGV(khung) {
    const u = TK.nguoi;
    if (!u || u.isAnonymous) {
      khung.innerHTML = `<div class="lh lh-moi"><h2>Lớp học trực tuyến</h2><p>Tạo lớp và chiếu mã 6 số cho học sinh nhập. Sau đó thầy cô giao bài, xem bài làm, nhận xét và tự soạn bài cho lớp. Học sinh không cần tài khoản.</p>
        <button type="button" class="nut lh-gg">Đăng nhập Google để quản lý lớp</button>
        <form class="cms-form lh-dn"><h3>Hoặc dùng tài khoản được cấp</h3><label>Tên đăng nhập<input type="text" name="ten" autocomplete="username" autocapitalize="none" spellcheck="false" required></label><label>Mật khẩu<input type="password" name="mk" autocomplete="current-password" required></label><button class="nut phu">Đăng nhập</button><p class="vl-loi" role="alert"></p></form></div>`;
      const f = khung.querySelector('.lh-dn'); f.onsubmit = async e => { e.preventDefault(); const b = f.querySelector('button'), l = f.querySelector('.vl-loi'); b.disabled = true; l.textContent = ''; try { await dangNhapTen(f.elements.ten.value, f.elements.mk.value) } catch (er) { l.textContent = er.message; b.disabled = false } };
      khung.querySelector('.lh-gg').onclick = () => dangNhapGoogle().catch(e => alert(e.code || e.message));
    } else if (!TK.hoSo) khung.innerHTML = '<div class="lh"><p class="nho">Đang tải hồ sơ…</p></div>';
    else if (!TK.laGV) {
      khung.innerHTML = `<div class="lh lh-moi"><h2>Lớp học trực tuyến</h2>${TK.hoSo.xinGV
        ? '<p>Yêu cầu làm giáo viên của bạn <b>đang chờ duyệt</b>. Trang này sẽ tự mở khi được duyệt.</p>'
        : `<p>Tài khoản <b>${esc(u.email)}</b> chưa có quyền giáo viên. Gửi yêu cầu để quản trị duyệt.</p><button type="button" class="nut lh-xin">Gửi yêu cầu làm giáo viên</button>`}</div>`;
      const b = khung.querySelector('.lh-xin'); if (b) b.onclick = async () => { b.disabled = true; try { await xinLamGV() } catch (e) { alert(e.code || e.message); b.disabled = false } };
    } else return true;
    return false;
}

// Gọi từ trang Giáo viên (app.js)
window.veLopGV = khung => {
  if (!khung) return;
  dungHet();
  const ve = () => {
    if (!khung.isConnected) { removeEventListener('tk-doi', ve); return }
    dungHet();
    if (congGV(khung)) veGV(khung);
  };
  addEventListener('tk-doi', ve); ve();
};
if (location.hash == '#/giao-vien') window.veLopGV(document.getElementById('gv-lop'));
