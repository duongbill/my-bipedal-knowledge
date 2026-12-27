// Xem một bài làm của học sinh và gửi nhận xét.
import {
  doc,
  setDoc,
  deleteDoc,
  serverTimestamp,
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';
import { db } from '../tai-khoan/firebase.js';
import { TK } from '../tai-khoan/phien.js';
import { esc } from '../tai-khoan/tien-ich.js';
import { BS, $, bao, vn, luc, don } from './chung.js';
import { D, hien, tenBai, tt, chip } from './du-lieu-lop.js';

function mucBaiLam(than, goc, uid, id) {
  let cu = '',
    ws = null,
    soLan = 0;
  const huyWs = () => {
    ws?.dispose();
    ws = null;
  };
  don.push(huyWs);
  than.innerHTML = `<p class="duong"></p><div class="cms-lam"><section class="cms-xem"></section><form class="cms-form cms-nx"><h2>Nhận xét của thầy cô</h2><div class="cms-kq" role="radiogroup" aria-label="Kết quả">${[
    ['', 'Chỉ nhận xét'],
    ['dat', 'Đạt'],
    ['lam-lai', 'Cần làm lại'],
  ]
    .map(([v, t]) => `<label><input type="radio" name="kq" value="${v}"><span>${t}</span></label>`)
    .join(
      '',
    )}</div><label>Lời nhận xét<textarea name="loi" rows="5" maxlength="1000" placeholder="Em làm tốt ở đâu, cần sửa gì?"></textarea></label><div class="hang"><button class="nut">Gửi cho em</button><button type="button" class="nut phu cms-go" hidden>Gỡ nhận xét</button></div><p class="nho" role="status"></p><nav class="cms-ke" aria-label="Học sinh khác cùng bài"></nav></form></div>`;
  const F = $('form', than),
    E = F.elements,
    nx = () => D.nx[uid + '|' + id],
    n0 = nx(),
    tinh = $('[role=status]', F),
    khoa = [D.ma, uid, id].join('_');
  E.kq.value = n0?.kq || '';
  E.loi.value = n0?.loi || '';
  F.onsubmit = async e => {
    e.preventDefault();
    const kq = E.kq.value,
      loi = E.loi.value.trim();
    if (!kq && !loi) {
      tinh.textContent = 'Hãy chọn kết quả hoặc viết vài lời.';
      return;
    }
    tinh.textContent = 'Đang gửi…';
    try {
      await setDoc(doc(db, 'nhan_xet', khoa), {
        lop: D.ma,
        gv: TK.nguoi.uid,
        tenGV: (TK.hoSo.ten || '').slice(0, 80),
        hs: uid,
        bai: id,
        kq,
        loi,
        luc: serverTimestamp(),
      });
    } catch (er) {
      console.error(er);
      tinh.textContent = 'Chưa gửi được: ' + (er.code || er.message);
    }
  };
  $('.cms-go', F).onclick = () =>
    deleteDoc(doc(db, 'nhan_xet', khoa))
      .then(() => {
        E.kq.value = '';
        E.loi.value = '';
      })
      .catch(bao);
  const f = () => {
    const h = D.hs.find(h => h.id == uid),
      xem = $('.cms-xem', than);
    if (!h) {
      huyWs();
      than.innerHTML = '<p>Không tìm thấy học sinh này trong lớp.</p>';
      return;
    }
    $('.duong', than).innerHTML = `<a href="${goc}">Theo dõi</a> / <a href="${goc}/hs/${esc(uid)}">${esc(h.ten)}</a>`;
    const n = nx(),
      moi = n?.luc?.toMillis?.();
    $('.cms-go', F).hidden = !n;
    if (n) tinh.textContent = `Đã gửi lúc ${luc(moi)}.`;
    else if (/^Đã gửi/.test(tinh.textContent)) tinh.textContent = '';
    const ds = hien(),
      i = ds.findIndex(x => x.id == uid),
      ke = (x, t) =>
        x ? `<a href="${goc}/hs/${esc(x.id)}/${esc(id)}"><small>${t}</small>${esc(x.ten)}</a>` : '<span></span>';
    $('.cms-ke', F).innerHTML = i < 0 ? '' : ke(ds[i - 1], 'Em trước') + ke(ds[i + 1], 'Em tiếp theo');
    const t = tt(h, id),
      dau = JSON.stringify([t, id.startsWith('bai:') ? h.hl.lan : BS.tienDo(id, h.hl)]);
    if (dau == cu) return;
    cu = dau;
    huyWs();
    xem.innerHTML = `<h2 class="cms-ten">${tenBai(id)}</h2><p>${chip(t)}</p>${baiLam(h, id)}`;
    const c = $('.cms-khoi', xem),
      k = BS.tienDo(id, h.hl).n?.khoi,
      l = ++soLan;
    if (c)
      napKhoi()
        .then(() => {
          if (l != soLan || !c.isConnected) return;
          ws = Blockly.inject(c, {
            readOnly: true,
            renderer: 'zelos',
            media: 'js/lib/blockly/media/',
            sounds: false,
            zoom: { controls: true, wheel: false, startScale: 0.75, minScale: 0.4, maxScale: 1.5 },
            move: { scrollbars: true, drag: true, wheel: false },
            theme: chuDeKhoi(),
          });
          Blockly.serialization.workspaces.load(k, ws);
          const m = $('.cms-ma pre', xem);
          if (m && !m.textContent) m.innerHTML = toPython(KHOIROBOT.python(ws));
        })
        .catch(e => {
          console.error(e);
          huyWs();
          c.innerHTML = '<p class="nho">Không mở được phần khối lệnh của bài này.</p>';
        });
  };
  f();
  return f;
}
function baiLam(h, id) {
  const x = BS.tim(id),
    t = BS.tienDo(id, h.hl);
  if (!t.m) return '<p>Em chưa bắt đầu bài này.</p>';
  if (id.startsWith('bai:')) {
    const m = id.slice(4),
      a = (Array.isArray(h.hl.lan) ? h.hl.lan : []).filter(y => y?.id == m);
    return a.length
      ? `<h3>Các lần kiểm tra</h3><div class="cuon"><table><thead><tr><th>Lúc</th><th>Điểm</th><th>Mức</th></tr></thead><tbody>${a.map(y => `<tr><td>${luc(+y.t)}</td><td>${vn(+y.diem || 0)}/10</td><td>${esc(y.muc)}</td></tr>`).join('')}</tbody></table></div>`
      : '<p>Em đang học, chưa làm bài kiểm tra cuối bài.</p>';
  }
  if (id.startsWith('choi:')) {
    const c = h.hl[BAICHOI[id.slice(5)].khoa];
    return `<p>Đã xong ${Math.min(BAICHOI[id.slice(5)].so, +c.man || 0)}/${BAICHOI[id.slice(5)].so} màn. Thử tài: ${c.diem == null ? 'chưa làm' : (+c.diem || 0) + '/5 câu đúng'}.</p>`;
  }
  const n = t.n,
    b = x?.b,
    k = KIENTHUC.KT[id],
    dv = k?.dudoan?.dv || '',
    coKhoi = n.khoi?.blocks && n.kieu != 'py' && b?.kieu != 'py',
    ma = typeof n.ma == 'string' && (b?.kieu == 'py' || n.kieu == 'py') ? n.ma : '',
    P = n.phieu && typeof n.phieu == 'object' ? n.phieu : {};
  return `<dl class="cms-tt"><div><dt>Kiến thức</dt><dd>${n.hieu ? 'Đã trả lời đúng hết' : 'Chưa xong câu hỏi'}</dd></div>${b?.kieu == 'phieu' ? '' : `<div><dt>Số lần chạy</dt><dd>${+n.chay || 'không ghi lại'}</dd></div>`}<div><dt>Đạt lần đầu</dt><dd>${n.qua ? luc(+n.luc1) || 'không rõ lúc nào' : 'chưa đạt'}</dd></div>${k?.dudoan ? `<div><dt>Em dự đoán</dt><dd>${n.doan != null ? vn(n.doan) + ' ' + dv : 'chưa ghi'}</dd></div><div><dt>Robot đo được</dt><dd>${n.do != null ? vn(n.do) + ' ' + dv : 'chưa có'}</dd></div>` : ''}</dl>
 ${b?.kieu == 'phieu' ? `<h3>Phiếu thực hành</h3><ol class="cms-phieu">${b.phieu.map((q, j) => `<li><p>${q.q}</p>${q.tu ? (P[j] ? `<blockquote>${esc(P[j])}</blockquote>` : '<p class="nho">Em chưa viết.</p>') : `<p class="${P[j] === true ? 'dung' : 'nho'}">${P[j] === true ? 'Em trả lời đúng.' : 'Em chưa trả lời đúng.'}</p>`}</li>`).join('')}</ol>` : ''}
 ${coKhoi ? '<h3>Chương trình em ghép</h3><div class="cms-khoi"></div><details class="cms-ma"><summary>Xem dạng Python</summary><pre class="py-xem"></pre></details>' : ''}${ma ? `<h3>Chương trình em viết</h3><pre class="py-xem">${toPython(ma)}</pre>` : ''}${b && b.kieu != 'phieu' && !coKhoi && !ma ? '<p class="nho">Em chưa sửa gì trong chương trình mẫu.</p>' : ''}<p><a href="${x.link}">Mở bài để xem đề</a></p>`;
}

export { mucBaiLam };
