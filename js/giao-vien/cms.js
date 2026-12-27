// Điều hướng trong trang giáo viên. Là file vào: index.html nạp file này.
import { TK } from '../tai-khoan/phien.js';
import { congGV } from './lop-hoc.js';
import { donTrang } from './chung.js';
import { dongLop } from './du-lieu-lop.js';
import { trangLop } from './trang-lop.js';
import { trangSoan } from './ds-bai-soan.js';
import { trangSuaBai } from './sua-bai-soan.js';

let duongCu = '';
window.veCMS = () => {
  const k0 = document.getElementById('cms');
  if (!k0) return;
  donTrang();
  if (duongCu != location.hash) {
    duongCu = location.hash;
    scrollTo(0, 0);
  }
  const k = document.createElement('div');
  k0.replaceChildren(k);
  const [, , a, b, c, d, e] = decodeURIComponent(location.hash).split('/');
  if (a != 'lop') dongLop();
  if (!congGV(k)) {
    dongLop();
    return;
  }
  if (a == 'lop') trangLop(k, b, c, d, e);
  else if (b) trangSuaBai(k, b);
  else trangSoan(k);
};
let quyen = '';
addEventListener('tk-doi', () => {
  const q = [TK.nguoi?.uid, !!TK.hoSo, TK.laGV, TK.hoSo?.xinGV].join();
  if (q == quyen) return;
  quyen = q;
  dongLop();
  veCMS();
});
addEventListener('hashchange', () => {
  if (!/^#\/giao-vien\/(lop|soan)/.test(location.hash)) {
    donTrang();
    dongLop();
  }
});
veCMS();
