// Mục Học sinh: danh sách, tài khoản lớp, trang của từng em.
import {
  doc,
  updateDoc,
  arrayUnion,
  arrayRemove,
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';
import { db } from '../tai-khoan/firebase.js';
import { esc } from '../tai-khoan/tien-ich.js';
import { maDep, truoc } from './lop-hoc.js';
import {
  taoTaiKhoan,
  doiMatKhau,
  suaTen,
  datLai,
  xoaTaiKhoan,
  inThe,
  loiTK,
  mkHopLe,
  TOI_DA,
} from '../tai-khoan/tk-lop.js';
import { $, $$, bao, luc } from './chung.js';
import { D, hien, tenBai, tt, chip, daLam, taiCSV } from './du-lieu-lop.js';

function mucHS(than, goc) {
  than.innerHTML = '<details class="cms-tk cms-hop"></details><div class="cms-hs"></div>';
  const T = $('.cms-tk', than),
    H = $('.cms-hs', than);
  // Phần đầu và form tạo thêm vẽ một lần, không bị vẽ lại khi dữ liệu lớp đổi (giữ chữ đang gõ)
  T.innerHTML = `<summary><h2>Tài khoản lớp <small class="cms-tk-dem"></small></h2></summary>
  <p>Tài khoản tạo sẵn cho học sinh: em đăng nhập bằng mã lớp <b>${maDep(D.ma)}</b>, tên <b>hs</b> kèm số và mật khẩu, lần đầu tự điền tên. Mật khẩu chỉ thầy cô của lớp xem được.</p>
  <form class="cms-tk-tao"><label>Tạo thêm<input name="so" type="number" inputmode="numeric" min="1" max="${TOI_DA}" value="5" required></label><label>Mật khẩu chung<input name="mk" type="text" autocomplete="off" spellcheck="false" minlength="6" maxlength="32" placeholder="Ví dụ: 123456" required></label><button class="nut phu">Tạo tài khoản</button><button type="button" class="nut phu cms-tk-in">In thẻ</button></form>
  <p class="cms-tk-tt nho" role="status"></p><div class="cms-tk-ds"></div>`;
  const tt = $('.cms-tk-tt', T),
    F = $('.cms-tk-tao', T);
  let ban = false,
    moLan1 = true;
  const lam = async (chu, viec) => {
    if (ban) return;
    ban = true;
    T.classList.add('cms-ban');
    tt.textContent = chu;
    try {
      await viec();
      return true;
    } catch (er) {
      console.error(er);
      tt.textContent = 'Chưa làm được: ' + loiTK(er);
      return false;
    } finally {
      ban = false;
      T.classList.remove('cms-ban');
    }
  };
  F.onsubmit = async e => {
    e.preventDefault();
    const n = Math.max(1, Math.min(TOI_DA, parseInt(F.elements.so.value) || 0)),
      mk = F.elements.mk.value.trim(),
      co = D.tk || [],
      cuoi = co.reduce((m, t) => Math.max(m, +t.so), 0);
    if (co.length + n > TOI_DA) {
      tt.textContent = `Mỗi lớp tối đa ${TOI_DA} tài khoản.`;
      return;
    }
    if (!mkHopLe(mk)) {
      tt.textContent = 'Mật khẩu chung cần từ 6 đến 32 ký tự.';
      return;
    }
    if (
      await lam('Đang tạo…', () =>
        taoTaiKhoan(
          D.ma,
          D.L,
          cuoi + 1,
          cuoi + n,
          mk,
          (x, t) => (tt.textContent = `Đang tạo tài khoản ${x}/${t}… Đừng đóng trang.`),
        ),
      )
    )
      tt.textContent = `Đã tạo hs${cuoi + 1} đến hs${cuoi + n}.`;
  };
  $('.cms-tk-in', T).onclick = () =>
    D.tk?.length
      ? inThe(
          D.ma,
          D.L,
          D.tk.map(t => ({ so: t.so, mk: t.tuDoi ? '' : t.mk, ten: tenTK(t) })),
        )
      : (tt.textContent = 'Lớp chưa có tài khoản nào để in.');
  const tenTK = t => {
    const h = D.hs.find(h => h.id == t.uid);
    return h && h.ten && h.ten != 'hs' + t.so ? h.ten : '';
  };
  $('.cms-tk-ds', T).onclick = async e => {
    const b = e.target.closest('[data-x]');
    if (!b || ban) return;
    const t = D.tk.find(t => t.so == b.closest('[data-so]').dataset.so);
    if (!t) return;
    const x = b.dataset.x,
      ten = tenTK(t),
      ai = `hs${t.so}${ten ? ' (' + ten + ')' : ''}`;
    if (x == 'xem') {
      const o = b.closest('td').querySelector('code');
      o.textContent = o.textContent == t.mk ? '••••••' : t.mk;
      b.textContent = o.textContent == t.mk ? 'Ẩn' : 'Xem';
      return;
    }
    if (x == 'ten') {
      const m = prompt(`Tên mới cho hs${t.so}:`, ten);
      if (m == null || !m.trim()) return;
      if (await lam(`Đang sửa tên hs${t.so}…`, () => suaTen(D.ma, t.so, t.mk, m)))
        tt.textContent = `Đã sửa tên hs${t.so}.`;
      return;
    }
    if (x == 'doi') {
      const m = prompt(`Mật khẩu mới cho ${ai} (6 đến 32 ký tự):`, '');
      if (m == null) return;
      if (!mkHopLe(m.trim())) {
        tt.textContent = 'Mật khẩu cần từ 6 đến 32 ký tự.';
        return;
      }
      if (await lam(`Đang đổi mật khẩu ${ai}…`, () => doiMatKhau(D.ma, t.so, t.mk, m.trim())))
        tt.textContent = `Đã đổi mật khẩu ${ai}.`;
      return;
    }
    if (x == 'lai') {
      const m = prompt(
        `Đặt lại ${ai} để phát cho em khác: xóa tên và toàn bộ tiến độ, bài làm của tài khoản này.\nMật khẩu mới cho em nhận tài khoản:`,
        t.tuDoi ? '' : t.mk,
      );
      if (m == null) return;
      if (!mkHopLe(m.trim())) {
        tt.textContent = 'Mật khẩu cần từ 6 đến 32 ký tự.';
        return;
      }
      if (await lam(`Đang đặt lại ${ai}…`, () => datLai(D.ma, t.so, t.mk, m.trim())))
        tt.textContent = `Đã đặt lại hs${t.so}.`;
      return;
    }
    if (
      x == 'xoa' &&
      confirm(`Xóa hẳn tài khoản ${ai}? Tiến độ và bài làm của tài khoản này mất theo, không lấy lại được.`)
    ) {
      if (
        await lam(`Đang xóa ${ai}…`, () =>
          xoaTaiKhoan(D.ma, t.so, t.mk).catch(er =>
            er?.code == 'auth/invalid-credential' &&
            confirm(
              'Mật khẩu đã lưu không còn đúng nên không xóa được tài khoản đăng nhập. Vẫn gỡ hs' + t.so + ' khỏi lớp?',
            )
              ? xoaTaiKhoan(D.ma, t.so, t.mk, true)
              : Promise.reject(er),
          ),
        )
      )
        tt.textContent = `Đã xóa hs${t.so}.`;
    }
  };
  const f = () => {
    const tk = D.tk,
      uidTK = new Map((tk || []).map(t => [t.uid, t.so]));
    if (tk && moLan1) {
      T.open = tk.length > 0;
      moLan1 = false;
      const mk = tk.find(t => !t.tuDoi)?.mk;
      if (mk && !F.elements.mk.value) F.elements.mk.value = mk;
    }
    $('.cms-tk-dem', T).textContent = tk ? tk.length + ' tài khoản' : '';
    $('.cms-tk-ds', T).innerHTML = !tk
      ? '<p class="nho">Đang tải…</p>'
      : D.loiTk
        ? `<p class="vl-loi">Không đọc được tài khoản lớp: ${esc(D.loiTk)}${/permission/.test(D.loiTk) ? '. Có thể luật Firestore mới chưa được Publish.' : ''}</p>`
        : !tk.length
          ? '<p class="nho">Lớp chưa có tài khoản tạo sẵn.</p>'
          : `<div class="cuon"><table><thead><tr><th>Tên đăng nhập</th><th>Học sinh</th><th>Mật khẩu</th><th>Hoạt động</th><th></th></tr></thead><tbody>${tk
              .map(t => {
                const h = D.hs.find(h => h.id == t.uid),
                  ten = tenTK(t);
                return `<tr data-so="${esc(t.so)}"><td><b>hs${esc(t.so)}</b></td><td>${ten ? (h ? `<a href="${goc}/hs/${esc(t.uid)}">${esc(ten)}</a>` : esc(ten)) : '<span class="nho">chưa nhận</span>'}</td><td><code>••••••</code> <button type="button" class="nut phu nhonho" data-x="xem">Xem</button>${t.tuDoi ? ' <small class="nho">em đã tự đổi</small>' : ''}</td><td>${h ? truoc(h.capNhat) : '—'}</td><td class="cms-tk-nut"><button type="button" class="nut phu nhonho" data-x="ten">Sửa tên</button><button type="button" class="nut phu nhonho" data-x="doi">Đổi mật khẩu</button><button type="button" class="nut phu nhonho" data-x="lai">Đặt lại</button><button type="button" class="nut phu nhonho lh-xoa" data-x="xoa">Xóa</button></td></tr>`;
              })
              .join('')}</tbody></table></div>`;
    const an = new Set(D.L.an || []),
      hs = [...D.hs].sort((a, b) => an.has(a.id) - an.has(b.id)),
      vao = h => (h.anDanh ? 'Mã lớp' : uidTK.has(h.id) ? 'Tài khoản hs' + uidTK.get(h.id) : 'Google');
    H.innerHTML = hs.length
      ? `<div class="cms-dong"><p>Ẩn một em để không tính em đó vào bảng theo dõi, ví dụ tên thử hoặc vào nhầm lớp.</p><button type="button" class="nut phu cms-csv">Tải CSV</button></div><div class="cuon"><table><thead><tr><th>Học sinh</th><th>Vào bằng</th><th>Bài đã đạt</th><th>Mục tài liệu đã đọc</th><th>Hoạt động</th><th></th></tr></thead><tbody>${hs.map(h => `<tr class="${an.has(h.id) ? 'lh-giau' : ''}"><td><a href="${goc}/hs/${esc(h.id)}"><b>${esc(h.ten || '(chưa có tên)')}</b></a></td><td>${vao(h)}</td><td>${+h.soBaiQua || 0}</td><td>${+h.soMucDaDoc || 0}</td><td>${truoc(h.capNhat)}</td><td><button type="button" class="nut phu nhonho" data-an="${esc(h.id)}">${an.has(h.id) ? 'Hiện lại' : 'Ẩn'}</button></td></tr>`).join('')}</tbody></table></div>`
      : '<p>Chưa có học sinh nào. Bấm <b>Chiếu mã</b> để các em nhập, hoặc tạo tài khoản lớp ở trên.</p>';
    $$('[data-an]', H).forEach(
      b =>
        (b.onclick = () =>
          updateDoc(doc(db, 'lop', D.ma), {
            an: an.has(b.dataset.an) ? arrayRemove(b.dataset.an) : arrayUnion(b.dataset.an),
          }).catch(bao)),
    );
    const v = $('.cms-csv', H);
    if (v)
      v.onclick = () =>
        taiCSV(`hoc-sinh-${D.L.ten.replace(/[\s\\/:*?"<>|]+/g, '-')}.csv`, [
          ['Trường', 'Lớp', 'Mã lớp', 'Học sinh', 'Vào bằng', 'Bài đã đạt', 'Mục tài liệu đã đọc', 'Cập nhật'],
          ...hien().map(h => [
            D.L.truong,
            D.L.ten,
            D.ma,
            h.ten,
            vao(h),
            h.soBaiQua || 0,
            h.soMucDaDoc || 0,
            luc(h.capNhat?.toMillis()),
          ]),
        ]);
  };
  f();
  return f;
}

// Một học sinh: mọi bài em đã làm hoặc được giao
function mucEm(than, goc, uid) {
  const f = () => {
    const h = D.hs.find(h => h.id == uid);
    if (!h) {
      than.innerHTML = '<p>Không tìm thấy học sinh này trong lớp.</p>';
      return;
    }
    const giao = D.giao.map(g => g.bai),
      ds = [...giao, ...daLam(h).filter(x => !giao.includes(x))];
    than.innerHTML = `<p class="duong"><a href="${goc}/hs">Học sinh</a> / ${esc(h.ten)}</p><h2 class="cms-ten">${esc(h.ten)}</h2><p>${+h.soBaiQua || 0} bài đã đạt · ${+h.soMucDaDoc || 0} mục tài liệu đã đọc · hoạt động ${truoc(h.capNhat)}</p>${
      ds.length
        ? `<ul class="cms-the">${ds
            .map(id => {
              const n = D.nx[uid + '|' + id];
              return `<li class="cms-bai"><h3><a href="${goc}/hs/${esc(uid)}/${esc(id)}">${tenBai(id)}</a></h3>${chip(tt(h, id))}<p>${giao.includes(id) ? 'Bài được giao' : 'Em tự học'}${n?.loi ? ` · Đã nhận xét: ${esc(n.loi)}` : ''}</p></li>`;
            })
            .join('')}</ul>`
        : '<p class="nho">Em chưa làm bài nào.</p>'
    }`;
  };
  f();
  return f;
}

export { mucHS, mucEm };
