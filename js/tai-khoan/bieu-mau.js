// Mảnh giao diện dùng chung cho các form đăng nhập: nút Google, ô mật khẩu, form giáo viên.
import { dangNhapGoogle, dangNhapTen, LOI_LOP } from './dang-nhap.js';

const ICON_GG =
  '<svg class="gg-ic" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.7 1.2 9.2 3.6l6.9-6.9C35.9 2.4 30.5 0 24 0 14.6 0 6.5 5.4 2.6 13.2l8 6.2C12.4 13.7 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M47 24.6c0-1.6-.2-3.1-.4-4.6H24v9h12.9c-.6 3-2.3 5.5-4.8 7.2l7.7 6c4.5-4.2 7.2-10.4 7.2-17.6z"/><path fill="#FBBC05" d="M10.5 28.6A14.5 14.5 0 0 1 9.8 24c0-1.6.3-3.1.8-4.6l-8-6.2A24 24 0 0 0 0 24c0 3.9.9 7.5 2.6 10.8l7.9-6.2z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.7-6c-2.2 1.5-4.9 2.3-8.2 2.3-6.3 0-11.6-4.2-13.5-9.9l-7.9 6.2C6.5 42.6 14.6 48 24 48z"/></svg>';
export const nutGoogle = chu =>
  `<button type="button" class="nut phu nut-gg">${ICON_GG}<span>${chu}</span></button><p class="vl-loi" role="alert"></p>`;
const loiGoogle = e =>
  ({
    'auth/unauthorized-domain': `Địa chỉ ${location.hostname} chưa được phép dùng đăng nhập Google. Quản trị cần thêm địa chỉ này trong Firebase.`,
    'auth/network-request-failed': LOI_LOP.mang,
    'auth/operation-not-allowed': 'Web chưa bật đăng nhập Google.',
    'auth/user-disabled': 'Tài khoản này đã bị khóa.',
  })[e.code] || (e.code ? 'Chưa đăng nhập được bằng Google. Hãy thử lại. (' + e.code + ')' : e.message);
// Gắn việc cho nút Google vừa vẽ bằng nutGoogle: đang mở thì khóa nút, lỗi hiện ngay dưới nút
export function ganGoogle(goc, viec = dangNhapGoogle) {
  const b = goc.querySelector('.nut-gg');
  if (!b) return;
  const s = b.querySelector('span'),
    l = b.nextElementSibling,
    chu = s.textContent;
  b.onclick = async () => {
    l.textContent = '';
    b.disabled = true;
    s.textContent = 'Đang mở Google…';
    try {
      await viec();
    } catch (e) {
      console.error(e);
      l.textContent = loiGoogle(e);
    }
    b.disabled = false;
    s.textContent = chu;
  };
}
// Ô mật khẩu có nút Hiện / Ẩn
export const oMatKhau = (nhan, ten, them = '') =>
  `<div class="vl-o"><label for="mk-${ten}">${nhan}</label><span class="vl-mk-o"><input type="password" id="mk-${ten}" name="${ten}" ${them} required><button type="button" class="vl-hien" aria-pressed="false" aria-controls="mk-${ten}" aria-label="Hiện mật khẩu">Hiện</button></span></div>`;
addEventListener('click', e => {
  const b = e.target.closest?.('.vl-hien');
  if (!b) return;
  const i = b.previousElementSibling,
    h = i.type == 'password';
  i.type = h ? 'text' : 'password';
  b.textContent = h ? 'Ẩn' : 'Hiện';
  b.setAttribute('aria-pressed', h);
  b.setAttribute('aria-label', h ? 'Ẩn mật khẩu' : 'Hiện mật khẩu');
  i.focus();
});

// Form của giáo viên, dùng ở trang đăng nhập và khi mở thẳng trang Giáo viên
export const formGV =
  () => `<div class="lh-cua"><section><h3>Tài khoản Google</h3>${nutGoogle('Tiếp tục với Google')}<p class="nho">Lần đầu đăng nhập, web tự tạo tài khoản. Sau đó thầy cô gửi yêu cầu để được duyệt quyền giáo viên.</p></section>
  <form class="vl-form lh-dn" novalidate><h3>Tài khoản được cấp</h3><label>Tên đăng nhập<input type="text" name="ten" autocomplete="username" autocapitalize="none" spellcheck="false" required></label>${oMatKhau('Mật khẩu', 'mk', 'autocomplete="current-password"')}<p class="vl-loi" role="alert"></p><button class="nut">Đăng nhập</button></form></div>`;
export function ganFormGV(goc) {
  ganGoogle(goc);
  const f = goc.querySelector('.lh-dn');
  f.onsubmit = async e => {
    e.preventDefault();
    const b = f.querySelector('.nut'),
      l = f.querySelector('.vl-loi'),
      E = f.elements;
    l.textContent = '';
    [E.ten, E.mk].forEach(x => x.removeAttribute('aria-invalid'));
    const loi = (x, t) => {
      l.textContent = t;
      x.setAttribute('aria-invalid', 'true');
      x.focus();
    };
    if (!E.ten.value.trim()) return loi(E.ten, 'Hãy nhập tên đăng nhập.');
    if (!E.mk.value) return loi(E.mk, 'Hãy nhập mật khẩu.');
    b.disabled = true;
    b.textContent = 'Đang đăng nhập…';
    try {
      await dangNhapTen(E.ten.value, E.mk.value);
    } catch (er) {
      b.disabled = false;
      b.textContent = 'Đăng nhập';
      loi(E.mk, er.message);
    }
  };
}
