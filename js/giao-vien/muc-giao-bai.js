// Mục Giao bài.
import {
  doc,
  setDoc,
  deleteDoc,
  serverTimestamp,
  Timestamp,
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';
import { db } from '../tai-khoan/firebase.js';
import { TK } from '../tai-khoan/phien.js';
import { esc } from '../tai-khoan/tien-ich.js';
import { ngayHan } from '../tai-khoan/lop-cua-em.js';
import { BS, CAP, $, $$, bao } from './chung.js';
import { D, hien, tenBai, tt, chuThuong } from './du-lieu-lop.js';

function mucGiao(than, goc) {
  const nhom = () => {
    const c = Object.keys(CAP).sort((a, b) => (b == D.L.cap) - (a == D.L.cap)),
      o = (id, t) => `<option value="${esc(id)}">${t}${D.giao.some(g => g.bai == id) ? ' (đã giao)' : ''}</option>`,
      g = (t, x) => (x ? `<optgroup label="${t}">${x}</optgroup>` : '');
    return (
      '<option value="">Chọn một bài</option>' +
      g(
        'Bài tôi soạn',
        D.xb
          .filter(x => x.lop?.includes(D.ma))
          .map(x => o(x.id, esc(x.ten)))
          .join(''),
      ) +
      c
        .map(k =>
          g(
            'Bài lập trình và thực hành, ' + CAP[k],
            BAILT.filter(b => b.cap == k && !b.soan)
              .map((b, i) => o(b.id, `${i + 1}. ${b.ten}`))
              .join(''),
          ),
        )
        .join('') +
      g(
        'Bài lí thuyết và trò chơi',
        [...Object.keys(BAI).map(k => 'bai:' + k), ...Object.keys(BAICHOI).map(k => 'choi:' + k)]
          .map(id => {
            const b = BS.tim(id);
            return o(id, `${b.ten} (${CAP[b.cap]})`);
          })
          .join(''),
      )
    );
  };
  than.innerHTML = `<div class="cms-hai cms-giao"><form class="cms-form"><h2>Giao bài mới</h2><label>Bài<select name="bai" required></select></label><p class="nho cms-link"></p><label>Hạn nộp (không bắt buộc)<input type="datetime-local" name="han"></label><label>Lời dặn (không bắt buộc)<textarea name="dan" rows="3" maxlength="500" placeholder="Ví dụ: Làm theo nhóm hai người, ghi lại số đo vào vở."></textarea></label><div class="hang"><button class="nut">Giao bài</button><button type="button" class="nut phu" hidden>Thôi sửa</button></div><p class="vl-loi" role="alert"></p></form><section><h2>Bài đã giao</h2><div class="cms-ds"></div></section></div>`;
  const f = $('form', than),
    E = f.elements,
    [gui, thoi] = $$('.hang button', f),
    link = () => {
      const b = BS.tim(E.bai.value);
      $('.cms-link', f).innerHTML = b
        ? `<a href="${b.link}" target="_blank" rel="noopener">Mở xem bài này</a>`
        : `Muốn giao bài của riêng mình? <a href="#/giao-vien/soan">Soạn bài</a> rồi xuất bản cho lớp này.`;
    };
  const lai = () => {
    f.reset();
    E.bai.disabled = false;
    $('h2', f).textContent = 'Giao bài mới';
    gui.textContent = 'Giao bài';
    thoi.hidden = true;
    $('.vl-loi', f).textContent = '';
    link();
  };
  thoi.onclick = lai;
  E.bai.onchange = link;
  f.onsubmit = async e => {
    e.preventDefault();
    const id = E.bai.value,
      loi = $('.vl-loi', f),
      b = BS.tim(id);
    loi.textContent = '';
    if (!b) {
      loi.textContent = 'Hãy chọn một bài.';
      return;
    }
    const h = E.han.value ? new Date(E.han.value) : null;
    if (h && h < Date.now() && !E.bai.disabled) {
      loi.textContent = 'Hạn nộp đã qua. Hãy chọn thời điểm sau hiện tại.';
      return;
    }
    gui.disabled = true;
    try {
      await setDoc(doc(db, 'giao_bai', D.ma + '_' + id), {
        lop: D.ma,
        gv: TK.nguoi.uid,
        bai: id,
        ten: chuThuong(b.ten).slice(0, 200),
        dan: E.dan.value.trim(),
        han: h ? Timestamp.fromDate(h) : null,
        luc: serverTimestamp(),
      });
      lai();
    } catch (er) {
      console.error(er);
      loi.textContent = 'Chưa giao được: ' + (er.code || er.message);
    }
    gui.disabled = false;
  };
  const c = () => {
    const chon = E.bai.value;
    E.bai.innerHTML = nhom();
    E.bai.value = chon;
    if (E.bai.selectedIndex < 0) E.bai.selectedIndex = 0;
    link();
    const hs = hien(),
      ds = $('.cms-ds', than);
    ds.innerHTML = D.giao.length
      ? `<ul class="cms-the">${[...D.giao]
          .reverse()
          .map(g => {
            const t = hs.map(h => [h, tt(h, g.bai)]),
              xong = t.filter(x => ['qua', 'duyet', 'tre', 'nop'].includes(x[1][0])),
              con = t.filter(x => !xong.includes(x));
            return `<li data-id="${esc(g.id)}"><h3>${BS.tim(g.bai) ? `<a href="${BS.tim(g.bai).link}">${tenBai(g.bai)}</a>` : tenBai(g.bai)}</h3><p>${g.han ? `Hạn ${ngayHan(g.han)}${g.han < Date.now() ? ' (đã hết hạn)' : ''}` : 'Không đặt hạn'} · ${xong.length}/${hs.length} em đạt</p><i class="vach"><em style="width:${hs.length ? (xong.length / hs.length) * 100 : 0}%"></em></i>${g.dan ? `<p class="cms-dan">${esc(g.dan)}</p>` : ''}${con.length && hs.length ? `<details><summary>${con.length} em chưa xong</summary><p>${con.map(([h]) => `<a href="${goc}/hs/${esc(h.id)}/${esc(g.bai)}">${esc(h.ten)}</a>`).join(', ')}</p></details>` : ''}<div class="hang"><button type="button" class="nut phu nhonho" data-x="sua">Sửa</button><button type="button" class="nut phu nhonho lh-xoa" data-x="bo">Bỏ giao</button></div></li>`;
          })
          .join('')}</ul>`
      : '<p class="nho">Chưa giao bài nào. Học sinh vẫn tự học được mọi bài trên web.</p>';
  };
  $('.cms-ds', than).onclick = e => {
    const x = e.target.closest('[data-x]')?.dataset.x,
      g = x && D.giao.find(g => g.id == e.target.closest('[data-id]').dataset.id);
    if (!g) return;
    if (x == 'bo') {
      if (confirm(`Bỏ giao bài "${chuThuong(tenBai(g.bai))}"? Bài làm của học sinh không bị xóa.`))
        deleteDoc(doc(db, 'giao_bai', g.id)).catch(bao);
      return;
    }
    if (![...E.bai.options].some(o => o.value == g.bai)) {
      alert('Bài này không còn dùng được cho lớp. Hãy bỏ giao, hoặc xuất bản lại cho lớp.');
      return;
    }
    E.bai.value = g.bai;
    E.bai.disabled = true;
    E.dan.value = g.dan || '';
    E.han.value = g.han ? new Date(g.han - new Date(g.han).getTimezoneOffset() * 6e4).toISOString().slice(0, 16) : '';
    $('h2', f).textContent = 'Sửa bài đã giao';
    gui.textContent = 'Lưu';
    thoi.hidden = false;
    link();
    const y = f.getBoundingClientRect().top;
    if (y < 60) scrollTo({ top: scrollY + y - 90 });
    E.han.focus({ preventScroll: true });
  };
  c();
  return c;
}

export { mucGiao };
