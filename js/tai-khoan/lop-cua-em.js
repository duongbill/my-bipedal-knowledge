// Phía học sinh: nghe bài thầy cô giao, nhận xét và bài thầy cô soạn của lớp em đang vào; hiện ở trang Vào lớp, trang chủ, trang Bài lập trình và ngay trong bài.
// Giáo viên cũng nghe các bài mình đã xuất bản để mở xem được.
import { collection, query, where, onSnapshot } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';
import { db } from './firebase.js';
import { TK } from './phien.js';
import { esc } from './tien-ich.js';

let huy = [],
  khoa = '',
  giao = [],
  nx = {};
const soan = { lop: new Set(), gv: new Set() };
const hl = () => {
  try {
    return JSON.parse(localStorage.getItem('my-bipedal-hoc-lieu') || '{}');
  } catch (e) {
    return {};
  }
};
const loi = e => console.warn('Chưa đọc được dữ liệu lớp', e.code || e.message);
export const ngayHan = t =>
  t
    ? new Date(t).toLocaleString('vi-VN', {
        weekday: 'short',
        day: '2-digit',
        month: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      })
    : '';

function nap(nguon, s) {
  const cu = soan[nguon],
    moi = new Set();
  s.docs.forEach(d => {
    moi.add('s-' + d.id);
    BAISOAN.dangKy('s-' + d.id, d.data().nd, d.data());
  });
  soan[nguon] = moi;
  for (const id of cu) if (!soan.lop.has(id) && !soan.gv.has(id)) BAISOAN.go(id);
  baoDoi();
}
function baoDoi() {
  ve();
  const c = document.querySelector('[data-cho]');
  if (c && BAISOAN.tim(c.dataset.cho)) dispatchEvent(new Event('hashchange'));
  else if (/^#\/lap-trinh(\/cap-[\w-]+)?$/.test(location.hash)) {
    const y = scrollY;
    dispatchEvent(new Event('hashchange'));
    scrollTo(0, y);
  }
  dispatchEvent(new Event('lop-doi'));
}
function nghe() {
  const u = TK.nguoi,
    h = TK.hoSo,
    k = u && h ? [u.uid, h.lop, TK.laGV].join() : '';
  if (k == khoa) return ve();
  khoa = k;
  huy.forEach(f => f());
  huy = [];
  giao = [];
  nx = {};
  for (const id of [...soan.lop, ...soan.gv]) BAISOAN.go(id);
  soan.lop = new Set();
  soan.gv = new Set();
  ve();
  if (!k) return;
  if (h.lop)
    huy.push(
      onSnapshot(
        query(collection(db, 'giao_bai'), where('lop', '==', h.lop)),
        s => {
          giao = s.docs
            .map(d => {
              const x = d.data();
              return { ...x, han: x.han?.toMillis() || 0, luc: x.luc?.toMillis() || Date.now() };
            })
            .sort((a, b) => (a.han || 9e15) - (b.han || 9e15) || b.luc - a.luc);
          baoDoi();
        },
        loi,
      ),
      onSnapshot(query(collection(db, 'bai_xb'), where('lop', 'array-contains', h.lop)), s => nap('lop', s), loi),
      onSnapshot(
        query(collection(db, 'nhan_xet'), where('hs', '==', u.uid)),
        s => {
          nx = {};
          s.docs.forEach(d => {
            const x = d.data();
            if (x.lop == h.lop) nx[x.bai] = x;
          });
          baoDoi();
        },
        loi,
      ),
    );
  if (TK.laGV) huy.push(onSnapshot(query(collection(db, 'bai_xb'), where('gv', '==', u.uid)), s => nap('gv', s), loi));
}

const XONG = ['qua', 'duyet', 'tre', 'nop'],
  loiThay = x =>
    x?.loi || x?.kq
      ? `<p class="em-nx"><b>${esc(x.tenGV || 'Thầy cô')}${x.kq == 'dat' ? ' đã chấm đạt' : x.kq == 'lam-lai' ? ' muốn em làm lại' : ' nhận xét'}${x.loi ? ':' : '.'}</b> ${esc(x.loi || '')}</p>`
      : '';
function ve() {
  const d = hl(),
    oTrang = location.hash.split('/'),
    nha = !oTrang[1];
  document.querySelectorAll('.em-giao').forEach(k => {
    const ds = giao.map(g => ({ ...g, b: BAISOAN.tim(g.bai), t: BAISOAN.trangThai(g.bai, d, nx[g.bai], g.han) })),
      con = ds.filter(x => !XONG.includes(x.t[0])),
      xong = ds.filter(x => XONG.includes(x.t[0]));
    const them =
      k.dataset.du == null
        ? []
        : Object.values(nx)
            .filter(x => !giao.some(g => g.bai == x.bai))
            .map(x => ({ bai: x.bai, b: BAISOAN.tim(x.bai), t: BAISOAN.trangThai(x.bai, d, x), dan: '' }));
    if (nha ? !con.length : !ds.length && !them.length) {
      k.innerHTML = '';
      return;
    }
    const the = x =>
      `<li><div><a href="${x.b ? x.b.link : '#/vao-lop'}">${x.b ? x.b.ten : esc(x.ten || 'Bài đã gỡ')}</a>${x.han ? `<small>Hạn ${ngayHan(x.han)}</small>` : ''}${x.b ? '' : '<small>Thầy cô đã gỡ bài này.</small>'}</div><span class="tt tt-${x.t[0]}">${x.t[1]}</span>${x.dan ? `<p>${esc(x.dan)}</p>` : ''}${loiThay(nx[x.bai])}</li>`;
    k.innerHTML = `<section class="em-hop"><h2>Bài thầy cô giao${con.length ? ` <small>còn ${con.length} bài</small>` : ''}</h2>${con.length ? `<ul class="em-ds">${con.map(the).join('')}</ul>` : ds.length ? '<p>Em đã làm hết bài được giao.</p>' : ''}${nha || !(xong.length + them.length) ? '' : `<details><summary>Bài đã làm và nhận xét (${xong.length + them.length})</summary><ul class="em-ds">${[...xong, ...them].map(the).join('')}</ul></details>`}</section>`;
  });
  // Lời thầy cô hiện ngay trong bài đang mở
  document.querySelectorAll('.em-trong').forEach(x => x.remove());
  const id = oTrang[1] == 'lap-trinh' ? oTrang[2] : oTrang[1] == 'bai' ? 'bai:' + oTrang[2] : '',
    g = giao.find(x => x.bai == id),
    n = nx[id],
    dau = document.querySelector('.kt-dau, .noi .duong');
  if (dau && id && (n || g)) {
    const e = document.createElement('div');
    e.className = 'em-trong';
    e.innerHTML =
      (g ? `<p><b>Thầy cô giao bài này${g.han ? ', hạn ' + ngayHan(g.han) : ''}.</b> ${esc(g.dan)}</p>` : '') +
      loiThay(n);
    dau.after(e);
  }
}
window.veEmGiao = ve;
addEventListener('tk-doi', nghe);
addEventListener('tien-do-doi', () => {
  if (document.querySelector('.em-giao')) ve();
});
nghe();
