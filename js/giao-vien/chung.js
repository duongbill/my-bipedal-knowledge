// Trang làm việc của giáo viên: từng lớp (#/giao-vien/lop/<mã>[/giao|/hs[/<uid>[/<bài>]]]) và bài tự soạn (#/giao-vien/soan[/<id>]).
// Dữ liệu Firestore (luật ở firestore.rules):
//   giao_bai/{mã lớp}_{bài}        : lop, gv, bai, ten, dan, han (Timestamp hoặc null), luc
//   nhan_xet/{mã lớp}_{uid}_{bài}  : lop, gv, tenGV, hs, bai, kq ('' | 'dat' | 'lam-lai'), loi, luc
//   bai_soan/{id}                  : gv, ten, cap, nd (JSON, bản nháp), capNhat       chỉ giáo viên soạn đọc được
//   bai_xb/{id}                    : gv, tenGV, ten, cap, nd, lop[] , capNhat         học sinh các lớp trong lop[] đọc được
//   lop/{mã}/tk/{số}               : uid, mk, tuDoi, luc   tài khoản lớp hs1, hs2… (js/tai-khoan/tk-lop.js), chỉ giáo viên của lớp đọc
// Mã bài: id trong BAILT ('kp-kd'), 's-<id>' bài tự soạn, 'bai:<mã>' bài lí thuyết, 'choi:<mã>' trò chơi. Cách đổi nd thành bài: js/lap-trinh/bai-soan.js.

const BS = BAISOAN,
  CAP = BS.CAP,
  $ = (s, r) => r.querySelector(s),
  $$ = (s, r) => [...r.querySelectorAll(s)],
  bao = e => {
    console.error(e);
    alert('Chưa lưu được: ' + (e.code || e.message));
  };
const vn = x => String(+(+x).toFixed(2)).replace('.', ',').replace('-', '−'),
  luc = t => (t ? new Date(t).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' }) : ''),
  par = s => {
    try {
      const x = JSON.parse(s || '{}');
      return x && typeof x == 'object' ? x : {};
    } catch (e) {
      return {};
    }
  };
let don = [],
  ve = null; // don: việc phải dọn khi rời trang; ve: vẽ lại phần đang xem khi dữ liệu lớp đổi
const donTrang = () => {
  const d = don;
  don = [];
  ve = null;
  d.forEach(f => f());
};

export { BS, CAP, $, $$, bao, vn, luc, par, don, ve, donTrang };

// Nơi khác không ghi thẳng vào ve được (import chỉ đọc) nên đi qua hàm này
export const datVe = f => {
  ve = f;
};
