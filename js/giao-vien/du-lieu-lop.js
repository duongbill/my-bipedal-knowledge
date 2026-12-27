// Dữ liệu của lớp đang mở (D), giữ nguyên khi đổi mục trong cùng lớp.
import {
  collection,
  doc,
  query,
  where,
  onSnapshot,
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';
import { db } from '../tai-khoan/firebase.js';
import { TK } from '../tai-khoan/phien.js';
import { esc } from '../tai-khoan/tien-ich.js';
import { BS, par, ve } from './chung.js';

let D = null;
const dongLop = () => {
  D?.huy.forEach(f => f());
  D = null;
};
function moLop(ma) {
  if (D?.ma == ma) return;
  dongLop();
  const u = TK.nguoi.uid,
    d = (D = { ma, huy: [], L: null, hs: null, giao: null, nx: null, xb: null, loi: '' }),
    nghe = (q, f) =>
      d.huy.push(
        onSnapshot(
          q,
          s => {
            f(s);
            if (D == d) ve?.();
          },
          e => {
            console.error(e);
            d.loi = e.code || e.message;
            if (D == d) ve?.();
          },
        ),
      ),
    cua = k => query(collection(db, k), where('gv', '==', u), where('lop', '==', ma));
  nghe(doc(db, 'lop', ma), s => (d.L = s.exists() && s.data().giaoVien == u ? s.data() : 0));
  nghe(
    query(collection(db, 'tien_do'), where('gvLop', '==', u), where('lop', '==', ma)),
    s =>
      (d.hs = s.docs
        .map(x => {
          const v = x.data();
          return { id: x.id, ...v, hl: par(v.hocLieu) };
        })
        .sort((a, b) => (a.ten || '').localeCompare(b.ten || '', 'vi'))),
  );
  nghe(
    cua('giao_bai'),
    s =>
      (d.giao = s.docs
        .map(x => {
          const v = x.data({ serverTimestamps: 'estimate' });
          return { id: x.id, ...v, han: v.han?.toMillis() || 0, luc: v.luc?.toMillis() || 0 };
        })
        .sort((a, b) => a.luc - b.luc)),
  );
  nghe(cua('nhan_xet'), s => {
    d.nx = {};
    s.docs.forEach(x => {
      const v = x.data({ serverTimestamps: 'estimate' });
      d.nx[v.hs + '|' + v.bai] = v;
    });
  });
  nghe(
    query(collection(db, 'bai_xb'), where('gv', '==', u)),
    s => (d.xb = s.docs.map(x => ({ id: 's-' + x.id, ...x.data() }))),
  );
  // Tài khoản lớp (js/tai-khoan/tk-lop.js): lỗi đọc ở đây không chặn cả trang lớp, chỉ báo trong mục Học sinh
  d.tk = null;
  d.huy.push(
    onSnapshot(
      collection(db, 'lop', ma, 'tk'),
      s => {
        d.tk = s.docs.map(x => ({ so: x.id, ...x.data() })).sort((a, b) => a.so - b.so);
        d.loiTk = '';
        if (D == d) ve?.();
      },
      e => {
        console.error(e);
        d.tk = [];
        d.loiTk = e.code || e.message;
        if (D == d) ve?.();
      },
    ),
  );
}
const du = () => D.L && D.hs && D.giao && D.nx && D.xb,
  hien = () => D.hs.filter(h => !(D.L.an || []).includes(h.id)),
  tenBai = id => {
    const b = BS.tim(id);
    return b ? b.ten : esc(D?.giao?.find(g => g.bai == id)?.ten || 'Bài đã gỡ');
  };
const tt = (h, id) => BS.trangThai(id, h.hl, D.nx[h.id + '|' + id], D.giao.find(g => g.bai == id)?.han),
  chip = ([k, t]) => `<span class="tt tt-${k}">${t}</span>`;
// Các bài một em đã đụng tới
const daLam = h =>
  [
    ...Object.keys(h.hl.lt || {}).filter(k => k != 'xem-thu' && BS.tienDo(k, h.hl).m),
    ...Object.keys(BAI)
      .map(k => 'bai:' + k)
      .filter(k => BS.tienDo(k, h.hl).m),
    ...Object.keys(BAICHOI)
      .map(k => 'choi:' + k)
      .filter(k => BS.tienDo(k, h.hl).m),
  ].filter(k => BS.tim(k));
const canXem = h =>
  [...new Set([...D.giao.map(g => g.bai), ...daLam(h)])].filter(id => {
    const t = BS.tienDo(id, h.hl),
      n = D.nx[h.id + '|' + id];
    return tt(h, id)[0] == 'nop' || (BS.tim(id)?.tuCham && t.m == 'qua' && !n?.kq);
  });

function taiCSV(ten, r) {
  const o = v => {
      v = String(v ?? '');
      if (/^[=+\-@\t\r]/.test(v)) v = "'" + v;
      return '"' + v.replace(/"/g, '""') + '"';
    },
    a = document.createElement('a');
  a.href = URL.createObjectURL(
    new Blob(['\ufeff' + r.map(x => x.map(o).join(';')).join('\r\n')], { type: 'text/csv' }),
  );
  a.download = ten;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
const chuThuong = h => {
  const d = document.createElement('i');
  d.innerHTML = h;
  return d.textContent;
};

export { D, dongLop, moLop, du, hien, tenBai, tt, chip, daLam, canXem, taiCSV, chuThuong };
