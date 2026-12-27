// Nút và bảng tài khoản trên thanh đầu trang.
import { K_HOC, K_TL, doc_, esc } from './tien-ich.js';
import { phien, nut, TK } from './phien.js';
import { lienKetGoogle, ketThuc } from './dang-nhap.js';
import { nutGoogle, ganGoogle } from './bieu-mau.js';

const dat = t => {
  phien.trangThai = t;
  ve();
};
const TT = {
  dong: 'Đang đồng bộ…',
  xong: 'Tiến độ đã lưu lên tài khoản',
  loi: 'Chưa đồng bộ được. Sẽ thử lại khi có mạng.',
  tat: '',
};
const ICON_NGUOI =
  '<svg class="tk-ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.5" r="3.6"/><path d="M4.8 19.5c1.3-3.3 4-5 7.2-5s5.9 1.7 7.2 5"/></svg>';
function ve() {
  if (!nut) return;
  if (!phien.nguoi || (!phien.hoSo && phien.dangVaoLop)) {
    nut.innerHTML = ICON_NGUOI + '<span class="tk-chu">Đăng nhập</span>';
    nut.title = 'Đăng nhập';
    nut.setAttribute('aria-label', 'Đăng nhập');
  } else {
    const ten = phien.hoSo?.ten || phien.nguoi.displayName || 'Học sinh';
    nut.innerHTML =
      (phien.nguoi.photoURL
        ? `<img src="${esc(phien.nguoi.photoURL)}" alt="" referrerpolicy="no-referrer">`
        : `<b>${esc(ten[0].toUpperCase())}</b>`) + `<i class="tk-dau tk-${phien.trangThai}"></i>`;
    nut.title = `${ten}${phien.hoSo?.tenLop ? ' · ' + phien.hoSo.tenLop : ''} · ${TT[phien.trangThai] || ''}`;
    nut.setAttribute('aria-label', 'Tài khoản: ' + ten);
  }
  const b = document.getElementById('tk-bang');
  if (b && !b.hidden) moBang();
}
const dongBang = () => {
  const b = document.getElementById('tk-bang');
  if (b) b.hidden = true;
  nut?.setAttribute('aria-expanded', 'false');
};
const ICON_HS =
    '<svg class="tk-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 9.5 12 5l9.5 4.5L12 14 2.5 9.5zM6.5 11.6v4.2c1.4 1.5 3.3 2.2 5.5 2.2s4.1-.7 5.5-2.2v-4.2M21.5 9.5V15"/></svg>',
  ICON_GV =
    '<svg class="tk-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M10.5 15.5H20a1 1 0 0 0 1-1V5a1 1 0 0 0-1-1H9.500M13 8h4.500M13 11.500h4.500"/><circle cx="6" cy="9" r="2.400"/><path d="M2.500 20v-3a3.500 3.500 0 0 1 7 0v3"/></svg>';
function moBang() {
  let b = document.getElementById('tk-bang');
  if (!b) {
    b = document.createElement('div');
    b.id = 'tk-bang';
    b.className = 'tk-bang';
    b.setAttribute('role', 'dialog');
    b.setAttribute('aria-label', 'Tài khoản');
    document.body.append(b);
  }
  if (!phien.nguoi) {
    b.innerHTML = `<p class="tk-ten"><b>Bạn là ai?</b></p>
      <a class="tk-lua" href="#/vao-lop/hs">${ICON_HS}<span><b>Học sinh</b><small>Vào lớp bằng mã, tài khoản lớp hoặc Google</small></span></a>
      <a class="tk-lua" href="#/vao-lop/gv">${ICON_GV}<span><b>Giáo viên</b><small>Tạo lớp, giao bài, xem bài làm</small></span></a>
      <p class="tk-nho">Không đăng nhập vẫn học được, tiến độ chỉ lưu trên máy này.</p>`;
  } else {
    const lp = TK.laTKLop,
      an = phien.nguoi.isAnonymous || lp,
      tl = doc_(K_TL),
      hl = doc_(K_HOC);
    b.innerHTML = `<p class="tk-ten"><b>${esc(phien.hoSo?.ten || phien.nguoi.displayName || 'Học sinh')}</b><small>${lp ? 'Tài khoản lớp: hs' + esc(phien.hoSo.so) : an ? 'Vào bằng mã lớp (không cần tài khoản)' : esc(phien.nguoi.email)}</small>${TK.laGV ? `<small class="tk-vt">${TK.laQT ? 'Quản trị' : 'Giáo viên'}</small>` : ''}</p>
      ${phien.hoSo?.moi ? '<a class="nut tk-rong" href="#/vao-lop">Điền tên của em</a>' : ''}
      ${phien.hoSo?.lop ? `<p class="tk-lop"><span>Lớp</span><b>${esc(phien.hoSo.tenLop)}</b><small>${esc(phien.hoSo.truong)} · mã ${esc(phien.hoSo.lop)}</small></p>` : phien.hoSo && !TK.laGV ? `<p class="tk-lop"><span>Chưa vào lớp nào</span><a href="#/vao-lop">Nhập mã lớp</a></p>` : ''}
      <p class="tk-so"><span><b>${Object.keys(tl).length}</b> mục tài liệu đã đọc</span><span><b>${Object.keys(hl.qua || {}).length + Object.values(hl.lt || {}).filter(x => x.qua).length}</b> bài đã đạt</span></p>
      <p class="tk-tt tk-${phien.trangThai}">${TT[phien.trangThai]}</p>
      ${
        lp
          ? `<a class="nut phu tk-rong" href="#/vao-lop/mk">Đổi mật khẩu</a>
        <button type="button" class="nut tk-rong tk-ra">Kết thúc buổi học</button>
        <p class="tk-nho">Tiến độ đã lưu vào tài khoản lớp. Kết thúc sẽ xóa khỏi máy này để bạn sau dùng máy không bị lẫn.</p>`
          : an
            ? `${nutGoogle('Giữ tiến độ bằng Google')}
        <button type="button" class="nut tk-rong tk-ra">Kết thúc buổi học</button>
        <p class="tk-nho">Kết thúc sẽ lưu tiến độ lên lớp rồi xóa khỏi máy này, để bạn sau dùng máy không bị lẫn.</p>`
            : `${TK.laGV ? '<a class="nut tk-rong" href="#/giao-vien">Quản lý lớp</a>' : ''}
        <label class="tk-xoa"><input type="checkbox"> Máy dùng chung: xóa tiến độ trên máy này khi đăng xuất</label>
        <button type="button" class="nut phu tk-rong tk-ra">Đăng xuất</button>${TK.laGV ? '' : '<p class="tk-gv">Là thầy cô? <a href="#/giao-vien">Xin quyền giáo viên</a></p>'}`
      }`;
    b.querySelector('.tk-ra').onclick = async () => {
      const x = an || b.querySelector('.tk-xoa input')?.checked;
      if (an && !confirm('Kết thúc buổi học trên máy này?')) return;
      b.hidden = true;
      await ketThuc(x);
      if (location.hash.startsWith('#/vao-lop')) dispatchEvent(new Event('hashchange'));
    };
    ganGoogle(b, lienKetGoogle);
  }
  b.hidden = false;
  datCho();
  nut.setAttribute('aria-expanded', 'true');
}
// Bảng đứng yên theo thanh đầu trang (thanh này dính khi cuộn), không cao quá màn hình
function datCho() {
  const b = document.getElementById('tk-bang');
  if (!b) return;
  const r = nut.getBoundingClientRect(),
    W = document.documentElement.clientWidth;
  b.style.maxWidth = W - 16 + 'px';
  b.style.top = r.bottom + 8 + 'px';
  b.style.maxHeight = `calc(100dvh - ${Math.round(r.bottom + 16)}px)`;
  b.style.right = Math.max(8, Math.min(W - r.right, W - b.offsetWidth - 8)) + 'px';
}
addEventListener('resize', datCho);
addEventListener('hashchange', dongBang);
addEventListener('click', e => {
  const b = document.getElementById('tk-bang');
  if (b && !b.hidden && !b.contains(e.target) && !nut.contains(e.target)) dongBang();
  if (b && e.target.closest?.('#tk-bang a')) dongBang();
});
addEventListener('keydown', e => {
  const b = document.getElementById('tk-bang');
  if (e.key == 'Escape' && b && !b.hidden) {
    dongBang();
    nut.focus();
  }
});
if (nut)
  nut.onclick = () => {
    const b = document.getElementById('tk-bang');
    if (b && !b.hidden) dongBang();
    else {
      moBang();
      document.getElementById('tk-bang').querySelector('a,button')?.focus();
    }
  };
addEventListener('tk-doi', ve);

export { dat, ve, dongBang, ICON_HS, ICON_GV };
