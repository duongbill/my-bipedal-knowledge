// Câu hỏi nhanh trong bài và gợi ý theo nấc.
(() => {
  const { $, $$, vn, tron, el, nut } = KHUNG;

  const docSo = s => {
    s = s.trim().replace(/[−–]/g, '-').replace(/\s/g, '').replace(',', '.');
    return /^-?\d*\.?\d+$/.test(s) ? +s : NaN;
  };
  const dungSo = (x, y) => Math.abs(x - y) <= Math.max(0.006, Math.abs(y) * 0.01);
  function goiY(goi) {
    let n = 0;
    const box = el('', 'goi'),
      b = nut(
        'Xem gợi ý',
        () => {
          if (n < goi.length) {
            box.insertBefore(el(`<b>Gợi ý ${n + 1}.</b> ${goi[n++]}`), b);
            b.textContent = 'Xem thêm gợi ý';
            b.hidden = n >= goi.length;
          }
        },
        'phu nhonho',
      );
    box.append(b);
    return box;
  }
  function goiSo(q, input) {
    const dap = +q.so,
      buoc = Math.max(Math.abs(dap) * 0.5, 1),
      dau = dap < 0 ? -1 : 1;
    const giaTri = [
      dap,
      dap * 2,
      dap / 2,
      dap + dau * buoc,
      dap - dau * buoc,
      dap + dau * buoc * 2,
      dap - dau * buoc * 2,
      0,
    ]
      .map(x => +x.toFixed(4))
      .reduce((a, x) => (a.some(y => y === x) || (x !== +dap.toFixed(4) && dungSo(x, dap)) ? a : [...a, x]), [])
      .slice(0, 4);
    const d = el('<b>Đáp án gợi ý (demo)</b><span> — chọn để điền:</span>', 'chon chon-so'),
      bs = [];
    tron(giaTri).forEach(x => {
      const b = nut(
        vn(x, 4) + ' ' + q.dv,
        () => {
          input.value = vn(x, 4);
          bs.forEach(y => y.setAttribute('aria-pressed', y === b));
        },
        'da',
      );
      b.setAttribute('aria-pressed', 'false');
      bs.push(b);
      d.append(b);
    });
    input.addEventListener('input', () => bs.forEach(b => b.setAttribute('aria-pressed', 'false')));
    return d;
  }
  function hoiNhanh(q, xong, tieude = 'Câu hỏi nhanh') {
    const d = el(`<h3>${tieude}</h3><p class="cau">${q.q}</p>`, 'hoi'),
      kq = el('', 'kq');
    kq.setAttribute('role', 'status');
    const bao = ok => {
      kq.className = 'kq ' + (ok ? 'dung' : 'sai');
      kq.innerHTML = ok
        ? '<b>Đúng.</b> ' + q.g
        : '<b>Chưa đúng.</b> ' + (q.goi ? 'Em mở gợi ý rồi thử lại nhé.' : 'Em thử lại nhé.');
      if (ok) {
        $('.goi', d)?.remove();
        xong();
      }
    };
    if ('so' in q) {
      const f = document.createElement('form');
      f.className = 'dien';
      f.innerHTML = `<input type="text" inputmode="decimal" autocomplete="off" aria-label="Đáp số"><span>${q.dv}</span>`;
      const input = $('input', f);
      f.append(Object.assign(nut('Trả lời', null), { type: 'submit' }));
      f.onsubmit = e => {
        e.preventDefault();
        const x = docSo(input.value);
        if (isNaN(x)) {
          kq.className = 'kq sai';
          kq.textContent = 'Em nhập một con số, ví dụ 12,5.';
          return;
        }
        bao(dungSo(x, q.so));
      };
      d.append(f, goiSo(q, input));
    } else {
      const o = el('', 'chon');
      tron(q.a.map((t, i) => [t, i])).forEach(([t, i]) => {
        const b = nut(
          t,
          () => {
            b.classList.add(i ? 'sai' : 'dung');
            if (!i) $$('button', o).forEach(x => (x.disabled = true));
            bao(!i);
          },
          'da',
        );
        o.append(b);
      });
      d.append(o);
    }
    d.append(kq);
    if (q.goi) d.append(goiY(q.goi));
    return d;
  }

  Object.assign(KHUNG, { docSo, dungSo, goiY, goiSo, hoiNhanh });
})();
