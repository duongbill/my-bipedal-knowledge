// Khung ba bước của một bài lập trình: Kiến thức, Lập trình, Đúc kết. Mở ra ngoài qua window.KIENTHUC.
(() => {
  const { vn, RAD, KT, dg, tr, cn, ch, duong, chan, truc, HINH, veHinh } = KTCHUNG;

  const BUOC = [
      ['kien-thuc', 'Kiến thức'],
      ['code', 'Lập trình'],
      ['duc-ket', 'Đúc kết'],
    ],
    tenBuoc = (b, k, t) => (k == 'code' && b.kieu == 'phieu' ? 'Thực hành' : t),
    doc = s => parseFloat(String(s).trim().replace(/[−–]/g, '-').replace(',', '.'));
  const thanhBuoc = (b, n, nay) =>
    `<nav class="kt-buoc" aria-label="Các bước của bài">${BUOC.map(([k, t], i) => `<a href="#/lap-trinh/${b.id}/${k}" ${k == nay ? 'aria-current="step"' : ''} class="${[n.hieu, n.qua, n.qua && n.ket][i] ? 'roi' : ''}"><i>${i + 1}</i>${tenBuoc(b, k, t)}</a>`).join('')}</nav>`;
  const dau = (b, i, cap, n, nay) =>
    `<div class="kt-dau"><p class="duong"><a href="#/lap-trinh/cap-${b.cap}">Lập trình robot, ${cap}</a> / Bài ${i + 1}</p>${thanhBuoc(b, n, nay)}</div>`;
  function moKienThuc(app, b, i, cap, n, luu) {
    const k = KT[b.id],
      dung = k.hoi.map(() => !!n.hieu);
    app.innerHTML = `<div class="kt">${dau(b, i, cap, n, 'kien-thuc')}<div class="kt-hai${k.hinh || k.minhHoa || k.thu ? '' : ' mot'}"><article><p class="kt-mon">${k.mon.join(' · ')}</p><h1>${k.ten}</h1>${k.doan}</article>${k.hinh || k.minhHoa || k.thu ? `<aside>${k.thu ? `<p class="kt-thu"><b>Thử xem</b> ${k.thu}</p>` : ''}${k.hinh ? '<div class="kt-hinh"></div>' : k.minhHoa || ''}</aside>` : ''}</div>
  <section class="kt-hoi" ${k.hoi.length ? '' : 'hidden'}><h2>Em hiểu tới đâu?</h2><ol></ol></section>
  ${k.dudoan ? `<section class="kt-doan"><h2>Dự đoán trước khi chạy robot</h2><form><label for="kt-dd">${k.dudoan.q}</label><span><input id="kt-dd" type="text" inputmode="decimal" autocomplete="off" value="${n.doan != null ? vn(n.doan, 3) : ''}"> ${k.dudoan.dv}</span></form><p class="nho">Không chấm đúng sai. Robot sẽ đo và em so lại ở bước Đúc kết.</p></section>` : ''}
  <div class="kt-cuoi"><p role="status"></p><a class="nut" href="#/lap-trinh/${b.id}/code">${b.kieu == 'phieu' ? 'Vào thực hành' : 'Vào lập trình'}</a></div></div>`;
    const ol = app.querySelector('.kt-hoi ol'),
      tt = app.querySelector('.kt-cuoi p'),
      nutTiep = app.querySelector('.kt-cuoi .nut');
    const xet = () => {
      const c = dung.filter(x => !x).length;
      if (!c && !n.hieu) {
        n.hieu = 1;
        luu();
        app.querySelector('.kt-buoc a').classList.add('roi');
      }
      tt.textContent = c
        ? `Còn ${c} câu chưa đúng. Nếu đã biết phần này, em có thể sang bước sau luôn.`
        : b.kieu == 'phieu'
          ? 'Em đã nắm phần kiến thức. Giờ tới phần thực hành.'
          : 'Em đã nắm phần kiến thức. Giờ dùng nó để viết chương trình.';
      nutTiep.classList.toggle('phu', !!c);
    };
    veHoi(ol, k.hoi, (j, ok) => {
      dung[j] = ok || dung[j];
      xet();
    });
    const fd = app.querySelector('.kt-doan form'),
      ghi = () => {
        const v = doc(fd.elements[0].value);
        if (isNaN(v)) delete n.doan;
        else n.doan = v;
        luu();
      };
    if (fd) {
      fd.onsubmit = e => {
        e.preventDefault();
        ghi();
        nutTiep.focus();
      };
      fd.elements[0].addEventListener('change', ghi);
    }
    xet();
    scrollTo(0, 0);
    return k.hinh ? veHinh(app.querySelector('.kt-hinh'), k.hinh) : null;
  }
  // Danh sách câu hỏi. bao(số câu, đúng không); câu tự luận (tu) gọi bao(j, true, chữ đã viết)
  function veHoi(ol, ds, bao1, cu = []) {
    ds.forEach((h, j) => {
      const li = document.createElement('li'),
        bao = document.createElement('p');
      bao.className = 'kt-kq';
      bao.setAttribute('role', 'status');
      li.innerHTML = `<p>${h.q}</p>`;
      const cham = ok => {
        bao.className = 'kt-kq ' + (ok ? 'dung' : 'sai');
        bao.textContent = ok
          ? 'Đúng. ' + h.g
          : h.xep
            ? 'Chưa đúng thứ tự. Bấm lại vào một ô để bỏ số từ ô đó trở đi.'
            : 'Chưa đúng. Xem lại phần bên trên hoặc thử với hình rồi chọn lại.';
        bao1(j, ok);
      };
      if (h.tu) {
        const t = document.createElement('textarea');
        t.rows = 2;
        t.maxLength = 600;
        t.value = cu[j] || '';
        t.setAttribute('aria-label', h.q);
        t.oninput = () => bao1(j, t.value.trim().length > 3, t.value.trim());
        li.append(t);
      } else if (h.xep) {
        const d = document.createElement('div'),
          chon = [];
        d.className = 'kt-ch kt-xep';
        const ve = () =>
          d.querySelectorAll('button').forEach(x => {
            const i = chon.indexOf(+x.dataset.i);
            x.firstChild.textContent = i < 0 ? '' : i + 1;
            x.setAttribute('aria-pressed', i >= 0);
          });
        h.tron.forEach(q => {
          const x = document.createElement('button');
          x.type = 'button';
          x.dataset.i = q;
          x.innerHTML = `<i></i>${h.xep[q]}`;
          x.onclick = () => {
            const i = chon.indexOf(q);
            i < 0 ? chon.push(q) : chon.splice(i);
            ve();
            bao.textContent = '';
            if (chon.length == h.xep.length) cham(chon.every((v, j) => v == j));
          };
          d.append(x);
        });
        ve();
        li.append(d);
      } else if (h.ch) {
        const d = document.createElement('div');
        d.className = 'kt-ch';
        h.ch.forEach((c, q) => {
          const x = document.createElement('button');
          x.type = 'button';
          x.textContent = c;
          x.onclick = () => {
            d.querySelectorAll('button').forEach(y => y.removeAttribute('aria-pressed'));
            x.setAttribute('aria-pressed', 'true');
            cham(q == h.d);
          };
          d.append(x);
        });
        li.append(d);
      } else {
        const f = document.createElement('form');
        f.innerHTML = `<input type="text" inputmode="${h.so < 0 ? 'text' : 'decimal'}" autocomplete="off" aria-label="Đáp số"> ${h.dv} <button class="nut phu">Kiểm tra</button>`;
        f.onsubmit = e => {
          e.preventDefault();
          const v = doc(f.firstChild.value);
          if (isNaN(v)) {
            bao.className = 'kt-kq sai';
            bao.textContent = 'Em hãy nhập một số.';
            return;
          }
          cham(Math.abs(v - h.so) <= h.ss + 1e-9);
        };
        li.append(f);
      }
      li.append(bao);
      ol.append(li);
    });
  }
  // Bài thực hành không viết code: làm theo hướng dẫn rồi điền phiếu
  function moPhieu(app, b, i, cap, n, luu) {
    if (b.mo?.[0] == '#/lap-rap') sessionStorage.phieuLap = b.id;
    const P = (n.phieu = n.phieu || {}),
      dat = b.phieu.map((h, j) => !!n.qua || (h.tu ? (P[j] || '').length > 3 : P[j] === true));
    app.innerHTML = `<div class="kt">${dau(b, i, cap, n, 'code')}<div class="kt-phieu"><h1>${b.ten}</h1>${b.de}${b.mo ? `<p><a class="nut phu" href="${b.mo[0]}">${b.mo[1]}</a></p>` : ''}</div><section class="kt-hoi"><h2>Phiếu thực hành</h2><ol></ol></section><div class="kt-cuoi"><p role="status"></p><a class="nut" href="#/lap-trinh/${b.id}/duc-ket">Đúc kết</a></div></div>`;
    const xet = () => {
      const c = dat.filter(x => !x).length;
      if (!c && !n.qua) {
        n.qua = 1;
        app.querySelectorAll('.kt-buoc a')[1].classList.add('roi');
      }
      luu();
      app.querySelector('.kt-cuoi p').textContent = n.qua ? 'Em đã hoàn thành phiếu.' : `Còn ${c} mục trong phiếu.`;
      app.querySelector('.kt-cuoi .nut').hidden = !n.qua;
    };
    veHoi(
      app.querySelector('.kt-hoi ol'),
      b.phieu,
      (j, ok, chu) => {
        dat[j] = chu == null ? ok || dat[j] : ok;
        P[j] = chu == null ? dat[j] : chu;
        xet();
        if (n.qua) {
          n.luc = Date.now();
          n.luc1 ??= n.luc;
          luu();
        }
      },
      P,
    );
    xet();
    scrollTo(0, 0);
  }
  function moDucKet(app, b, i, cap, n, sau, luu) {
    const k = KT[b.id],
      dv = k.dudoan?.dv;
    if (n.qua && !n.ket) {
      n.ket = 1;
      luu();
    }
    app.innerHTML = `<div class="kt">${dau(b, i, cap, n, 'duc-ket')}<article class="kt-ket"><p class="kt-mon">${k.mon.join(' · ')}</p><h1>${b.ten}: em học được gì?</h1>${
      n.qua
        ? `${
            k.dudoan
              ? `
  <div class="kt-so"><div><small>Em dự đoán</small><b>${n.doan != null ? `${vn(n.doan, 2)} ${dv}` : 'chưa ghi'}</b></div><div><small>Robot đo được</small><b>${n.do != null ? `${vn(n.do, 2)} ${dv}` : 'chạy lại bài để đo'}</b></div></div><p>${k.dudoan.q}</p>${n.doan != null && n.do != null ? '<p><b>Hai số khác nhau bao nhiêu, và vì sao?</b> Em nghĩ trước rồi đọc phần dưới.</p>' : ''}`
              : ''
          }<h2>${k.dudoan ? 'Giải thích' : 'Điều cần nhớ'}</h2>${k.ket}${k.tiep.length ? `<h2>Thí nghiệm thêm</h2><ul>${k.tiep.map(x => `<li>${x}</li>`).join('')}</ul>` : ''}
  <div class="kt-cuoi"><a class="nut phu" href="#/lap-trinh/${b.id}/code">${b.kieu == 'phieu' ? 'Mở lại phiếu' : 'Mở lại chương trình'}</a><a class="nut" href="${sau ? '#/lap-trinh/' + sau.id : '#/san-choi'}">${sau ? 'Bài tiếp theo' : 'Ra sân chơi'}</a></div>`
        : `<p>${b.kieu == 'phieu' ? 'Em cần hoàn thành phiếu thực hành trước.' : 'Em cần chạy chương trình đạt yêu cầu trước. Khi đó robot sẽ có số đo để so với dự đoán của em.'}</p><div class="kt-cuoi"><a class="nut" href="#/lap-trinh/${b.id}/code">${b.kieu == 'phieu' ? 'Vào thực hành' : 'Vào lập trình'}</a></div>`
    }</article></div>`;
    scrollTo(0, 0);
  }
  window.KIENTHUC = {
    KT,
    HINH,
    veHinh,
    thanhBuoc,
    moKienThuc,
    moDucKet,
    moPhieu,
    ve: { vn, RAD, dg, tr, cn, ch, duong, truc, chan },
  };
})();
