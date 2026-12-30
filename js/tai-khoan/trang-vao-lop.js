// Trang #/vao-lop[/hs | /gv | /ma | /tk | /mk]. Là file vào của phần tài khoản: index.html nạp file này.
import { coTienDoMay, esc, maHopLe, soTK } from './tien-ich.js';
import { phien, TK } from './phien.js';
import { LOI_LOP, vaoLopAnDanh, vaoLop, dangNhapLop, datTen, doiMatKhauHS } from './dang-nhap.js';
import { nutGoogle, ganGoogle, oMatKhau, formGV, ganFormGV } from './bieu-mau.js';
import { ve, ICON_HS, ICON_GV } from './nut-tai-khoan.js';

// Hai cách vào: "Mã lớp" (gõ mã + tên, tài khoản ẩn danh) và "Tài khoản lớp" (mã + hs12 + mật khẩu thầy cô phát)
const K_CACH = 'my-bipedal-cach-vao';
let lanVe = null;
const oMa = ma =>
  `<label>Mã lớp (6 số)<input class="vl-ma" name="ma" inputmode="numeric" autocomplete="off" maxlength="7" placeholder="000 000" value="${esc(ma)}" required></label>`;
// Lỗi thuộc ô nào thì tô ô đó và đưa con trỏ về
const O_LOI = { ma: 'ma', 'khong-co': 'ma', dong: 'ma', ten: 'ten', 'tk-ten': 'ten', 'mk-trong': 'mk', 'tk-sai': 'mk' };
window.trangVaoLop = (khung, maSan = '') => {
  let cach = /^(tk|ma)$/.test(maSan)
    ? maSan
    : (() => {
        try {
          return localStorage.getItem(K_CACH) || 'ma';
        } catch (e) {
          return 'ma';
        }
      })();
  // Giữ chữ đang gõ khi đổi cách vào hoặc khi trang vẽ lại
  const nhap = { ma: maSan.replace(/\D/g, '').slice(0, 6), hoTen: '', tk: '' };
  // Hai luồng: học sinh (mã lớp, tài khoản lớp, Google) và giáo viên (Google, tài khoản được cấp)
  let vai = maSan == 'gv' ? 'gv' : 'hs';
  const chonVai = () =>
    `<div class="vl-cach vl-vai" role="group" aria-label="Bạn là ai">${[
      ['hs', ICON_HS, 'Học sinh'],
      ['gv', ICON_GV, 'Giáo viên'],
    ]
      .map(([v, i, t]) => `<button type="button" data-v="${v}" aria-pressed="${v == vai}">${i}${t}</button>`)
      .join('')}</div>`;
  const ganVai = () =>
    khung.querySelectorAll('.vl-vai [data-v]').forEach(
      b =>
        (b.onclick = () => {
          if (b.dataset.v == vai) return;
          vai = b.dataset.v;
          history.replaceState(null, '', '#/vao-lop/' + vai);
          ve2();
          khung.querySelector(`.vl-vai [data-v="${vai}"]`)?.focus();
        }),
    );
  const lan = (lanVe = {}); // chỉ lần mở trang mới nhất được vẽ lại khi tài khoản đổi
  const ve2 = () => {
    let f = null;
    if (vai == 'gv' && phien.nguoi && !phien.nguoi.isAnonymous && !TK.laTKLop) {
      location.replace('#/giao-vien');
      return;
    } // đã đăng nhập: trang Giáo viên lo tiếp phần quyền
    if (phien.nguoi && !phien.hoSo && phien.trangThai == 'dong') {
      khung.innerHTML =
        '<div class="hep vl"><div class="vl-the vl-cho" role="status"><i class="vl-quay" aria-hidden="true"></i><p>Đang tải tài khoản…</p></div></div>';
      return;
    }
    if (phien.nguoi && phien.hoSo?.moi) {
      // Tài khoản nạp xong thì trang vẽ lại: giữ tên em đang gõ dở
      const dangGo = khung.querySelector('.vl-ten [name=ten]')?.value || '';
      khung.innerHTML = `<div class="hep vl"><div class="vl-the"><p class="vl-nhan">Chào em!</p><h1>Em tên là gì?</h1>
        <p class="vl-mo">Đây là lần đầu em vào tài khoản <b>hs${esc(phien.hoSo.so)}</b> của lớp <b>${esc(phien.hoSo.tenLop)}</b>. Viết tên gọi của em để thầy cô biết bài nào là của em.</p>
        <form class="vl-form vl-ten"><label>Tên của em<input name="ten" autocomplete="given-name" maxlength="40" placeholder="Ví dụ: Minh" required></label>
          <p class="nho">Chỉ thầy cô của lớp thấy tên này. Viết tên gọi là đủ, không cần ngày sinh hay số điện thoại.</p>
          <button class="nut vl-vao">Bắt đầu học</button><p class="vl-loi" role="alert"></p></form></div></div>`;
      f = khung.querySelector('form');
      f.onsubmit = async e => {
        e.preventDefault();
        const loi = f.querySelector('.vl-loi'),
          bt = f.querySelector('button');
        loi.textContent = '';
        bt.disabled = true;
        try {
          await datTen(f.elements.ten.value);
          ve2();
        } catch (er) {
          console.error(er);
          loi.textContent = LOI_LOP[er.message] || 'Chưa lưu được: ' + (er.code || er.message);
          bt.disabled = false;
        }
      };
      f.elements.ten.value = dangGo;
      f.elements.ten.focus();
      return;
    }
    if (phien.nguoi && phien.hoSo?.lop) {
      const lp = TK.laTKLop;
      khung.innerHTML = `<div class="hep vl"><div class="vl-the vl-xong"><p class="vl-nhan">Em đang ở lớp</p><h1>${esc(phien.hoSo.tenLop)}</h1><p class="vl-truong">${esc(phien.hoSo.truong)}</p>
        <p>Xin chào <b>${esc(phien.hoSo.ten)}</b>. Tiến độ và bài làm của em được lưu lên lớp tự động để thầy cô xem.</p>
        <div class="hang"><a class="nut" href="#/lo-trinh${window.capHoc() ? '/' + window.capHoc() : ''}">Vào học</a><a class="nut phu" href="#/lap-trinh">Bài lập trình</a></div><div class="em-giao" data-du></div>
        ${
          lp
            ? `<details class="vl-doi" ${maSan == 'mk' ? 'open' : ''}><summary>Đổi mật khẩu</summary><form class="vl-form vl-mk"><p class="nho">Tên đăng nhập của em: <b>hs${esc(phien.hoSo.so)}</b>. Thầy cô vẫn xem được mật khẩu mới để giúp em khi em quên.</p>
          ${oMatKhau('Mật khẩu đang dùng', 'cu', 'autocomplete="current-password"')}
          ${oMatKhau('Mật khẩu mới (6 ký tự trở lên)', 'moi', 'autocomplete="new-password" minlength="6" maxlength="32"')}
          ${oMatKhau('Nhập lại mật khẩu mới', 'lai', 'autocomplete="new-password" minlength="6" maxlength="32"')}
          <button class="nut phu">Đổi mật khẩu</button><p class="vl-loi" role="alert"></p></form></details>`
            : `<details class="vl-doi"><summary>Đổi sang lớp khác</summary><form class="vl-form vl-doi-lop"><label>Mã lớp mới<input name="ma" inputmode="numeric" autocomplete="off" maxlength="7" pattern="[0-9 ]*" required></label><button class="nut phu">Đổi lớp</button><p class="vl-loi" role="alert"></p></form></details>`
        }</div></div>`;
      const m = khung.querySelector('.vl-mk');
      if (m)
        m.onsubmit = async e => {
          e.preventDefault();
          const loi = m.querySelector('.vl-loi'),
            bt = m.querySelector('.nut'),
            E = m.elements;
          loi.className = 'vl-loi';
          loi.textContent = '';
          if (E.moi.value != E.lai.value) {
            loi.textContent = LOI_LOP['mk-khac'];
            return;
          }
          bt.disabled = true;
          try {
            const kq = await doiMatKhauHS(E.cu.value, E.moi.value);
            m.reset();
            loi.className = 'vl-loi vl-ok';
            loi.textContent =
              kq == 'xong'
                ? 'Đã đổi mật khẩu. Lần sau em đăng nhập bằng mật khẩu mới.'
                : 'Đã đổi mật khẩu, nhưng chưa báo được cho thầy cô. Em nhớ kỹ mật khẩu mới nhé.';
          } catch (er) {
            console.error(er);
            loi.textContent = LOI_LOP[er.message] || 'Chưa đổi được: ' + (er.code || er.message);
          }
          bt.disabled = false;
        };
      f = khung.querySelector('.vl-doi-lop');
    } else if (vai == 'gv') {
      khung.innerHTML = `<div class="hep vl"><div class="vl-the"><h1>Đăng nhập</h1>${chonVai()}
        <p class="vl-mo">Tạo lớp, giao bài, xem bài làm và nhận xét cho học sinh.</p>${formGV()}</div></div>`;
      ganVai();
      ganFormGV(khung);
      return;
    } else {
      const g = phien.nguoi && !phien.nguoi.isAnonymous,
        tk = cach == 'tk' && !g;
      khung.innerHTML = `<div class="hep vl"><div class="vl-the"><h1>${g ? 'Vào lớp' : 'Đăng nhập'}</h1>${g ? '' : chonVai()}
        ${
          g
            ? ''
            : `<div class="vl-cach vl-kieu" role="tablist" aria-label="Cách vào lớp">${[
                ['ma', 'Mã lớp'],
                ['tk', 'Tài khoản lớp'],
              ]
                .map(
                  ([c, t]) =>
                    `<button type="button" role="tab" id="vl-tab-${c}" data-c="${c}" aria-controls="vl-khung" aria-selected="${(c == 'tk') == tk}" tabindex="${(c == 'tk') == tk ? 0 : -1}">${t}</button>`,
                )
                .join('')}</div>`
        }
        <div id="vl-khung" ${g ? '' : `role="tabpanel" aria-labelledby="vl-tab-${tk ? 'tk' : 'ma'}"`}>
        ${
          tk
            ? `<p class="vl-mo">Nhìn vào thẻ đăng nhập thầy cô phát cho em.</p>
        <form class="vl-form vl-tk" novalidate>${oMa(nhap.ma)}
          <label>Tên đăng nhập<input name="ten" autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="10" placeholder="hs12" value="${esc(nhap.tk)}" required></label>
          ${oMatKhau('Mật khẩu', 'mk', 'autocomplete="current-password" maxlength="32"')}
          ${coTienDoMay() ? '<p class="vl-luu">Máy này đang có tiến độ học chưa gắn với tài khoản lớp. Đăng nhập sẽ xóa tiến độ đó khỏi máy.</p>' : ''}
          <p class="vl-loi" role="alert"></p><button class="nut vl-vao">Đăng nhập</button>
          <p class="nho">Quên mật khẩu hoặc mất thẻ? Nhờ thầy cô đặt lại giúp em.</p></form>`
            : `<p class="vl-mo">${g ? 'Nhập mã 6 số thầy cô chiếu trên bảng.' : 'Nhập mã thầy cô chiếu trên bảng và tên của em. Không cần tài khoản.'}</p>
        <form class="vl-form" novalidate>${oMa(nhap.ma)}
          ${
            g
              ? `<p class="nho">Em đang đăng nhập Google: <b>${esc(phien.hoSo?.ten || phien.nguoi.displayName)}</b></p>`
              : `<label>Họ và tên<input name="ten" autocomplete="name" maxlength="60" placeholder="Ví dụ: Nguyễn Văn An" value="${esc(nhap.hoTen)}" required></label>
          <p class="nho">Chỉ thầy cô của lớp thấy tên, bài làm và tiến độ của em.</p>
          ${coTienDoMay() ? '<label class="vl-chon"><input type="checkbox" name="mang"><span>Mang tiến độ trên máy này vào lớp. Chỉ chọn nếu đây là máy của em; không chọn thì tiến độ đó bị xóa khỏi máy.</span></label>' : ''}`
          }
          <p class="vl-loi" role="alert"></p><button class="nut vl-vao">Vào lớp</button>
        </form>`
        }</div>
        ${g ? '' : `<p class="tk-ke"><span>hoặc học riêng</span></p>${nutGoogle('Tiếp tục với Google')}<p class="nho vl-gg-mo">Giữ tiến độ trên mọi máy. Lần đầu dùng, web tự tạo tài khoản.</p>`}</div>
        <p class="vl-khac"><a href="#/lo-trinh">${g ? 'Chưa có mã lớp? Vào học luôn' : 'Học thử, không đăng nhập'}</a></p></div>`;
      ganGoogle(khung);
      ganVai();
      const tab = [...khung.querySelectorAll('.vl-kieu [data-c]')];
      tab.forEach(b => {
        b.onclick = () => {
          if (b.dataset.c == cach) return;
          cach = b.dataset.c;
          try {
            localStorage.setItem(K_CACH, cach);
          } catch (e) {}
          ve2();
          khung.querySelector(`.vl-cach [data-c="${cach}"]`)?.focus();
        };
        b.onkeydown = e => {
          if (['ArrowLeft', 'ArrowRight'].includes(e.key)) {
            e.preventDefault();
            tab.find(x => x != b).click();
          }
        };
      });
      f = khung.querySelector('.vl-form');
    }
    window.veEmGiao?.();
    if (!f) return;
    const o = f.elements.ma,
      laTK = f.classList.contains('vl-tk'),
      oTen = f.elements.ten,
      loi = f.querySelector('.vl-loi'),
      bt = f.querySelector('.nut');
    const xepMa = () => {
      const d = o.value.replace(/\D/g, '').slice(0, 6);
      o.value = d.length > 3 ? d.slice(0, 3) + ' ' + d.slice(3) : d;
      nhap.ma = d;
      return d;
    };
    if (o.value) xepMa();
    f.addEventListener('input', e => {
      e.target.removeAttribute('aria-invalid');
      if (e.target == oTen) nhap[laTK ? 'tk' : 'hoTen'] = oTen.value;
      if (e.target == o && xepMa().length == 6 && oTen && !oTen.value) oTen.focus(); // đủ 6 số thì sang ô tiếp
    });
    const baoLoi = m => {
      loi.textContent = LOI_LOP[m] || 'Chưa vào được: ' + m;
      const x = f.elements[O_LOI[m]];
      if (x) {
        x.setAttribute('aria-invalid', 'true');
        x.focus();
        if (m == 'tk-sai') x.select();
      }
    };
    f.onsubmit = async e => {
      e.preventDefault();
      const chu = bt.textContent;
      loi.textContent = '';
      f.querySelectorAll('[aria-invalid]').forEach(x => x.removeAttribute('aria-invalid'));
      if (!maHopLe(o.value.replace(/\D/g, ''))) return baoLoi('ma');
      if (oTen && !(laTK ? soTK(oTen.value) : oTen.value.trim())) return baoLoi(laTK ? 'tk-ten' : 'ten');
      if (laTK && !f.elements.mk.value) return baoLoi('mk-trong');
      bt.disabled = true;
      bt.textContent = laTK ? 'Đang đăng nhập…' : 'Đang vào lớp…';
      try {
        if (laTK) await dangNhapLop(o.value, oTen.value, f.elements.mk.value);
        else if (phien.nguoi && phien.hoSo) await vaoLop(o.value);
        else await vaoLopAnDanh(o.value, oTen?.value, f.elements.mang?.checked);
        history.replaceState(null, '', '#/vao-lop');
        ve2();
      } catch (er) {
        console.error(er);
        bt.disabled = false;
        bt.textContent = chu;
        baoLoi(er.message);
      }
    };
    (o.value ? f.elements.ten || o : o).focus?.();
  };
  ve2();
  const doi = () => {
    if (location.hash.startsWith('#/vao-lop') && khung.isConnected && lan == lanVe && !phien.dangVaoLop) ve2();
  };
  addEventListener('tk-doi', doi);
  addEventListener('tk-dang-nap', doi);
  const go = () => {
    if (!location.hash.startsWith('#/vao-lop')) {
      removeEventListener('tk-doi', doi);
      removeEventListener('tk-dang-nap', doi);
      removeEventListener('hashchange', go);
    }
  };
  addEventListener('hashchange', go);
};

ve();
// Module tải sau js/khung/dieu-huong.js: nếu đang ở trang cần module này thì vẽ lại
if (/^#\/(vao-lop|giao-vien$)/.test(location.hash)) dispatchEvent(new Event('hashchange'));
