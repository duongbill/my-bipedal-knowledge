// Khung trang một lớp #/giao-vien/lop/<mã>: tiêu đề, ba mục, chọn mục để vẽ.
import { esc } from '../tai-khoan/tien-ich.js';
import { chieuMa, maDep } from './lop-hoc.js';
import { BS, CAP, $, datVe, ve } from './chung.js';
import { D, moLop, du, hien } from './du-lieu-lop.js';
import { mucTheoDoi } from './muc-theo-doi.js';
import { mucGiao } from './muc-giao-bai.js';
import { mucHS, mucEm } from './muc-hoc-sinh.js';
import { mucBaiLam } from './bai-lam.js';

function trangLop(k, ma, muc, uid, bai) {
  if (!/^\d{6}$/.test(ma || '')) {
    location.hash = '#/giao-vien';
    return;
  }
  moLop(ma);
  const goc = '#/giao-vien/lop/' + ma;
  k.innerHTML = `${navGV('')}<div class="cms-dau"><div><h1>Lớp</h1><p class="phu1"></p></div><button type="button" class="nut phu">Chiếu mã</button></div><nav class="cms-tab" aria-label="Các mục của lớp">${[
    ['', 'Theo dõi'],
    ['giao', 'Giao bài'],
    ['hs', 'Học sinh'],
  ]
    .map(([m, t]) => `<a href="${goc}${m ? '/' + m : ''}" ${m == (muc || '') ? 'aria-current="page"' : ''}>${t}</a>`)
    .join('')}</nav><div class="cms-than"><p class="nho" role="status">Đang tải dữ liệu lớp…</p></div>`;
  const than = $('.cms-than', k);
  $('.cms-dau button', k).onclick = () => D?.L && chieuMa(ma, D.L);
  let capNhat = null;
  datVe(() => {
    if (!than.isConnected) return;
    if (D.L === 0 || D.loi) {
      than.innerHTML = `<p class="vl-loi">${D.L === 0 ? 'Không có lớp này trong tài khoản của bạn.' : 'Không đọc được dữ liệu lớp: ' + esc(D.loi) + (/permission/.test(D.loi) ? '. Có thể luật Firestore mới chưa được Publish.' : '')}</p>`;
      return;
    }
    if (!du()) return;
    $('h1', k).textContent = D.L.ten;
    $('.phu1', k).textContent = [CAP[D.L.cap], D.L.truong, 'mã ' + maDep(ma), hien().length + ' học sinh']
      .filter(Boolean)
      .join(' · ');
    document.title = D.L.ten + ' | MyBiRobot';
    D.xb.forEach(x => BS.tim(x.id) || BS.dangKy(x.id, x.nd, x));
    if (capNhat) capNhat();
    else {
      than.innerHTML = '';
      capNhat = (muc == 'giao' ? mucGiao : muc == 'hs' ? (uid ? (bai ? mucBaiLam : mucEm) : mucHS) : mucTheoDoi)(
        than,
        goc,
        uid,
        bai,
      );
    }
  });
  ve();
}

export { trangLop };
