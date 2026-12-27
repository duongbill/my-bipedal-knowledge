// Bài kiểm tra cuối bài.
(() => {
  const { $, DAT, vn, tron, el, nut, st, luu, DS, huy, docSo, dungSo, goiSo, LAB } = KHUNG;

  const daHoi = {}; // câu đã gặp ở lần trước, ưu tiên đổi câu khác
  function layDe(l) {
    const cu = (daHoi[l.id] = daHoi[l.id] || new Set()),
      ra = [];
    l.kt.so.forEach((n, m) => {
      const kho = l.kt.cau.filter(c => c.m == m),
        moi = tron(kho.filter(c => !cu.has(c))),
        lai = tron(kho.filter(c => cu.has(c)));
      const lay = [...moi, ...lai].slice(0, n);
      kho.forEach(c => cu.delete(c));
      lay.forEach(c => {
        cu.add(c);
        ra.push(c.sinh ? { ...c.sinh(), m } : c);
      });
    });
    return ra;
  }
  function kiemTra(l, xongKT) {
    const w = el('', 'kt'),
      lan = st.lan.filter(x => x.id == l.id),
      dqua = st.qua[l.id];
    const gt = () => {
      w.innerHTML = `<div class="the"><h3>Bài kiểm tra để qua bài</h3><ul><li>10 câu: 9 câu hỏi và 1 nhiệm vụ trên mô hình 3D.</li><li>Đạt từ <b>${DAT}/10</b> và hoàn thành nhiệm vụ 3D thì bài tiếp theo mở khóa.</li><li>Chưa đạt thì được làm lại, câu hỏi sẽ đổi.</li></ul>${
        lan.length
          ? `<p class="nho">Các lần trước: ${lan
              .slice(-5)
              .map(x => x.diem + '/10')
              .join(', ')}.</p>`
          : ''
      }${dqua ? `<p class="nho">Em đã đạt bài này với ${dqua}/10.</p>` : ''}</div>`;
      w.append(nut(lan.length ? 'Làm lại với đề mới' : 'Bắt đầu làm bài', lam));
    };
    function lam() {
      const de = layDe(l).map(q => (q.a ? { ...q, td: tron(q.a.map((_, i) => i)) } : q)),
        nv = l.kt.nv[lan.length % l.kt.nv.length];
      let nvXong = false;
      w.innerHTML = '';
      const f = document.createElement('form');
      f.noValidate = true;
      f.innerHTML =
        de
          .map(
            (q, i) =>
              `<fieldset id="cau${i}"><legend>Câu ${i + 1}</legend><p class="cau">${q.q}</p>${q.a ? q.td.map(j => `<label class="lc"><input type="radio" name="c${i}" value="${j}"><span>${q.a[j]}</span></label>`).join('') : `<div class="dien"><input type="text" inputmode="decimal" autocomplete="off" name="c${i}" aria-label="Đáp số câu ${i + 1}"><span>${q.dv}</span></div>`}</fieldset>`,
          )
          .join('') + '<fieldset id="cau9"><legend>Câu 10: nhiệm vụ trên mô hình 3D</legend></fieldset>';
      de.forEach((q, i) => {
        if (!q.a) $('#cau' + i, f).append(goiSo(q, f.elements['c' + i]));
      });
      const lab = LAB[l.ma == 'moment' ? 'moment' : 'thuong'](
        [{ t: nv.t, ok: nv.ok }],
        () => {
          nvXong = true;
        },
        'Kiểm tra mô hình',
      );
      $('#cau9', f).append(lab);
      const bao = el('', 'kq');
      bao.setAttribute('role', 'status');
      f.append(bao, Object.assign(nut('Nộp bài', null), { type: 'submit' }));
      w.append(f);
      lab.sau();
      w.scrollIntoView({ block: 'start' });
      f.onsubmit = e => {
        e.preventDefault();
        const tl = de.map((q, i) =>
            q.a
              ? f.elements['c' + i].value === ''
                ? null
                : +f.elements['c' + i].value
              : isNaN(docSo(f.elements['c' + i].value))
                ? null
                : docSo(f.elements['c' + i].value),
          ),
          thieu = tl.findIndex(x => x == null);
        if (thieu >= 0) {
          bao.className = 'kq sai';
          bao.textContent = `Câu ${thieu + 1} chưa có câu trả lời hợp lệ.`;
          $('#cau' + thieu, f).scrollIntoView({ block: 'center' });
          f.elements['c' + thieu].focus?.();
          return;
        }
        if (!nvXong && !bao.dataset.hoi) {
          bao.dataset.hoi = 1;
          bao.className = 'kq sai';
          bao.textContent =
            'Nhiệm vụ 3D chưa hoàn thành nên bài sẽ không đạt. Em làm tiếp nhiệm vụ, hoặc bấm "Nộp bài" lần nữa để nộp luôn.';
          return;
        }
        cham(de, tl, nvXong);
      };
    }
    function cham(de, tl, nv) {
      huy();
      const ok = de.map((q, i) => (q.a ? tl[i] === 0 : dungSo(tl[i], q.so))),
        diem = ok.filter(Boolean).length + (nv ? 1 : 0),
        dat = diem >= DAT && nv,
        muc = !dat ? 'Chưa đạt' : diem == 7 ? 'Đạt' : diem == 8 ? 'Khá' : 'Tốt';
      const theo = l.muctieu.map((_, m) => {
        const x = ok.filter((_, i) => de[i].m == m);
        return x.filter(Boolean).length / x.length;
      });
      const ban = { id: l.id, diem, muc, t: Date.now(), mt: theo.map(x => Math.round(x * 100)) };
      st.lan.push(ban);
      lan.push(ban);
      if (dat) st.qua[l.id] = Math.max(st.qua[l.id] || 0, diem);
      luu();
      const ke = DS[l.b][l.i + 1];
      w.innerHTML = `<div class="the ketqua ${dat ? 'dat' : 'chua'}" tabindex="-1"><p class="diem">${diem}<small>/10</small></p><div><h3>${muc}</h3><p>${dat ? `Em đã chinh phục bài này. Bài "${ke.ten}" vừa mở khóa.<br><a href="#/lo-trinh/${l.b}">Robot của em có thêm ${LOTRINH[l.b].lap[l.ci][1]}</a>` : diem >= DAT ? 'Em đủ điểm câu hỏi nhưng chưa hoàn thành nhiệm vụ 3D.' : `Cần ít nhất ${DAT} câu đúng. Em xem lại các phần dưới đây rồi làm đề mới nhé.`}</p></div>${dat ? KHUNG.anhTG('b', '') : ''}</div>
   <h3>Kết quả theo mục tiêu</h3><ul class="theo">${l.muctieu.map((m, i) => `<li><span>${m[2]}</span><i><em style="width:${theo[i] * 100}%"></em></i><b>${Math.round(theo[i] * 100)} %</b>${theo[i] < 0.99 ? `<a href="#/bai/${l.id}/${m[3] + 1}">Xem lại: ${l.phan[m[3]].ten}</a>` : '<span class="vung">Đã vững</span>'}</li>`).join('')}</ul>
   <h3>Từng câu</h3><ol class="chitiet">${de.map((q, i) => `<li class="${ok[i] ? 'dung' : 'sai'}"><p>${q.q}</p><p class="nho"><b>${ok[i] ? 'Đúng.' : 'Chưa đúng.'}</b> Em trả lời: ${q.a ? q.a[tl[i]] : vn(tl[i], 4) + ' ' + q.dv}.${dat ? ' ' + q.g : ''}</p></li>`).join('')}<li class="${nv ? 'dung' : 'sai'}"><p>Nhiệm vụ trên mô hình 3D</p><p class="nho"><b>${nv ? 'Hoàn thành.' : 'Chưa hoàn thành.'}</b></p></li></ol>${dat ? '' : '<p class="nho">Lời giải chi tiết hiện ra khi em đạt, để lần làm lại vẫn là tự em nghĩ.</p>'}`;
      const h = el('', 'hang');
      if (!dat) h.append(nut('Làm lại với đề mới', lam));
      w.append(h);
      if (dat) xongKT();
      KHUNG.veBen(l);
      $('.ketqua', w).focus({ preventScroll: true });
      w.scrollIntoView({ block: 'start' });
    }
    gt();
    return w;
  }

  Object.assign(KHUNG, { kiemTra });
})();
