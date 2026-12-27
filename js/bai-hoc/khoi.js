// Bộ khối lệnh kéo thả kiểu Scratch, dùng cho bài Tiểu học (js/bai-hoc/choi.js).
// Một chương trình là mảng khối: {k:'T'|'P'|'X'} hoặc khối lặp {k:'L', n: số lần, con: [các khối bên trong]}
(() => {
  const MUI = {
    T: 'M12 20V5M5.500 11.500 12 5l6.500 6.500',
    P: 'M6 20v-7a5 5 0 0 1 5-5h8M14.500 3.500 19 8l-4.500 4.500',
    X: 'M18 20v-7a5 5 0 0 0-5-5H5M9.500 3.500 5 8l4.500 4.500',
  };
  const TEN = { T: 'tiến 1 ô', P: 'quay phải', X: 'quay trái', L: 'lặp lại' };
  const CO =
    '<svg class="kb-co" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 21V4c5-2.500 9 2.500 14 0v10c-5 2.500-9-2.500-14 0"/></svg>';
  const mui = k => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${MUI[k]}"/></svg>`;
  const the = (c, h = '') => {
    const d = document.createElement('div');
    d.className = c;
    d.innerHTML = h;
    return d;
  };
  const tao = k => (k == 'L' ? { k, n: 2, con: [] } : { k });
  const doc = s => [...s].map(tao);
  const dem = ds => ds.reduce((a, b) => a + 1 + (b.con ? dem(b.con) : 0), 0);

  // vẽ một khối; tinh: chỉ để xem, không bấm được
  function ve(b, tinh, so) {
    const e = the(`kb k${b.k}`);
    e.kb = b;
    b.e = e;
    if (!tinh) {
      e.tabIndex = 0;
      e.setAttribute('role', 'button');
      e.setAttribute('aria-label', `Khối ${TEN[b.k]}${b.con ? ` ${b.n} lần` : ''}`);
    }
    if (b.k != 'L') {
      e.innerHTML = `<span>${TEN[b.k]}</span>${mui(b.k)}`;
      return e;
    }
    const dau = the('kb-dau', '<span>lặp lại</span>'),
      n = document.createElement(tinh ? 'b' : 'button');
    n.className = 'kb-so';
    n.textContent = b.n;
    if (!tinh) {
      n.type = 'button';
      n.setAttribute('aria-label', `Lặp ${b.n} lần, bấm để đổi số`);
      n.onclick = ev => {
        ev.stopPropagation();
        so?.(b);
      };
    }
    dau.append(n, the('', 'lần'));
    const t = the('kb-ds');
    t.ds = b.con;
    b.con.forEach(x => t.append(ve(x, tinh, so)));
    e.append(dau, t, the('kb-cuoi'));
    return e;
  }

  // hình chương trình chỉ để xem (câu hỏi, thẻ từ mới)
  const tinh = ds => {
    const d = the('kb-tinh');
    d.append(the('kb kH', `<span>khi bấm</span>${CO}`));
    ds.forEach(b => d.append(ve(b, true)));
    return d;
  };

  // host: khung chứa. o: {co: các khối được dùng, ds: chương trình có sẵn, toi: số khối tối đa, chay, dung: hàm khi bấm nút, noi: hàm nhắc em, keu}
  function KHOI(host, o) {
    const goc = o.ds || [];
    let khoa = false,
      chon = null,
      K = null;
    const kho = the('kb-kho'),
      viec = the('kb-viec'),
      cay = the('kb-ds kb-goc'),
      dem1 = the('kb-dem'),
      bo = the('kb-bo', 'Thả vào đây để bỏ');
    cay.ds = goc;
    kho.setAttribute('aria-label', 'Các khối lệnh');
    viec.setAttribute('aria-label', 'Chương trình của em');
    kho.setAttribute('role', 'group');
    viec.setAttribute('role', 'group');
    const chay = document.createElement('button'),
      xoa = document.createElement('button');
    chay.type = xoa.type = 'button';
    chay.className = 'nut kb-chay';
    xoa.className = 'nut phu kb-xoa';
    xoa.textContent = 'Xóa hết';
    const nutH = the('kb-nut');
    nutH.append(xoa, chay);
    host.append(kho, viec, nutH);
    const day = () =>
      o.toi && dem(goc) >= o.toi && (o.noi(`Màn này chỉ được dùng ${o.toi} khối thôi. Em kéo bớt khối ra nhé.`), true);
    const so = b => {
      if (khoa) return;
      b.n = b.n >= 5 ? 2 : b.n + 1;
      o.keu('buoc');
      veLai();
      b.e.querySelector('.kb-so').focus({ preventScroll: true });
    };
    function veLai() {
      viec.innerHTML = '';
      cay.innerHTML = '';
      const mu = the('kb kH', `<span>khi bấm</span>${CO}`);
      goc.forEach(b => cay.append(ve(b, false, so)));
      viec.append(mu, cay);
      if (!goc.length) viec.append(the('kb-trong', 'Kéo khối thả vào đây'));
      if (o.toi) {
        dem1.textContent = `Số khối: ${dem(goc)}/${o.toi}`;
        viec.append(dem1);
      }
      if (chon?.e?.isConnected) chon.e.classList.add('chon1');
      else chon = null;
      chay.innerHTML = khoa ? 'Dừng' : CO + 'Chạy';
      chay.classList.toggle('dang', khoa);
      chay.disabled = !khoa && !goc.length;
      xoa.disabled = khoa || !goc.length;
      kho.classList.toggle('khoa', khoa);
    }
    o.co.split('').forEach(k => {
      const e = ve(tao(k), false, null);
      e.setAttribute('aria-label', 'Thêm khối ' + TEN[k]);
      const s = e.querySelector('button');
      if (s) {
        s.tabIndex = -1;
        s.onclick = null;
      }
      kho.append(e);
    });
    kho.append(bo);
    const cha = (b, ds = goc) => {
      const i = ds.indexOf(b);
      if (i >= 0) return [ds, i];
      for (const x of ds)
        if (x.con) {
          const r = cha(b, x.con);
          if (r) return r;
        }
      return null;
    };
    const chen = (b, ds, i) => {
      ds.splice(i, 0, b);
      o.keu('buoc');
      veLai();
      b.e.scrollIntoView({ block: 'nearest' });
      o.doi?.();
    };
    // chạm thay cho kéo: chạm khối trong kho để thêm, chạm khối trong chương trình để chọn chỗ thêm
    function cham(e) {
      const b = e.kb;
      if (khoa) return;
      if (e.closest('.kb-kho')) {
        if (day()) return;
        const m = tao(b.k),
          c = chon && cha(chon);
        if (chon?.con && m.k != 'L') chen(m, chon.con, chon.con.length);
        else if (c && !(m.k == 'L' && c[0] != goc)) chen(m, c[0], c[1] + 1);
        else chen(m, goc, goc.length);
        if (!chon?.con) {
          chon = m;
          veLai();
        }
      } else {
        chon = chon == b ? null : b;
        viec.querySelectorAll('.chon1').forEach(x => x.classList.remove('chon1'));
        if (chon) b.e.classList.add('chon1');
      }
    }
    const boChon = b => {
      const c = cha(b);
      if (c) {
        c[0].splice(c[1], 1);
        chon = c[0][c[1] - 1] || null;
        o.keu('buoc');
        veLai();
        (chon?.e || kho.firstChild).focus({ preventScroll: true });
      }
    };
    host.addEventListener('keydown', ev => {
      const e = ev.target;
      if (!e.kb) return;
      if (ev.key == 'Enter' || ev.key == ' ') {
        ev.preventDefault();
        cham(e);
      }
      if ((ev.key == 'Delete' || ev.key == 'Backspace') && !khoa && e.closest('.kb-viec')) boChon(e.kb);
    });
    host.addEventListener('click', ev => {
      if (ev.detail == 0) {
        const e = ev.target.closest('.kb');
        if (e?.kb && !ev.target.closest('button')) cham(e);
      }
    });

    // kéo thả bằng chuột hoặc ngón tay
    host.addEventListener('pointerdown', ev => {
      const e = ev.target.closest('.kb');
      if (!e?.kb || K || khoa || ev.button > 0 || (ev.target.closest('.kb-so') && e.closest('.kb-viec'))) return;
      const r = e.getBoundingClientRect();
      K = {
        e,
        b: e.kb,
        id: ev.pointerId,
        x: ev.clientX,
        y: ev.clientY,
        dx: ev.clientX - r.left,
        dy: Math.min(ev.clientY - r.top, 26),
        moi: !!e.closest('.kb-kho'),
      };
      addEventListener('pointermove', keo);
      addEventListener('pointerup', tha);
      addEventListener('pointercancel', huy);
    });
    function cho(x, y) {
      // tìm chỗ gần nhất để khối khớp vào
      const v = viec.getBoundingClientRect(),
        k = kho.getBoundingClientRect(),
        px = x + K.dx,
        py = y + K.dy;
      if (
        px < v.left - 30 ||
        px > v.right + 30 ||
        py < v.top - 30 ||
        py > v.bottom + 30 ||
        (px < k.right && px > k.left && py > k.top && py < k.bottom)
      )
        return null;
      let tot = null,
        gan = 1e9;
      [cay, ...cay.querySelectorAll('.kb-ds')].forEach(d => {
        if (d != cay && K.b.k == 'L') return;
        const r = d.getBoundingClientRect(),
          con = [...d.children].filter(c => c.kb);
        for (let i = 0; i <= con.length; i++) {
          const yy =
              i < con.length
                ? con[i].getBoundingClientRect().top
                : con.length
                  ? con[i - 1].getBoundingClientRect().bottom
                  : r.top,
            g = Math.abs(yy - y) + Math.abs(r.left - x) * 0.35;
          if (g < gan) {
            gan = g;
            tot = [d, i, con[i]];
          }
        }
      });
      return tot;
    }
    function keo(ev) {
      if (!K || ev.pointerId != K.id) return;
      if (!K.g) {
        if (Math.hypot(ev.clientX - K.x, ev.clientY - K.y) < 6) return;
        if (K.moi && day()) return huy(); // bắt đầu kéo
        const w = K.e.offsetWidth;
        if (K.moi) K.b = tao(K.b.k);
        K.g = the('kb-keo');
        K.g.style.width = w + 'px';
        K.g.append(ve(K.b, true));
        document.body.append(K.g);
        K.vach = the('kb-vach k' + K.b.k);
        if (!K.moi) {
          const c = cha(K.b);
          c[0].splice(c[1], 1);
          veLai();
        }
        chon = null;
        host.classList.add('dang-keo');
      }
      const x = ev.clientX - K.dx,
        y = ev.clientY - K.dy;
      K.g.style.transform = `translate(${x}px,${y}px)`;
      K.vach.remove();
      K.cho = cho(x, y);
      if (K.cho) K.cho[0].insertBefore(K.vach, K.cho[2] || null);
      kho.classList.toggle('bo', !K.cho && !K.moi);
      const v = viec.getBoundingClientRect();
      if (K.cho && ev.clientY > v.bottom - 30) viec.scrollTop += 8;
      else if (K.cho && ev.clientY < v.top + 30) viec.scrollTop -= 8;
    }
    function don() {
      removeEventListener('pointermove', keo);
      removeEventListener('pointerup', tha);
      removeEventListener('pointercancel', huy);
      K.g?.remove();
      K.vach?.remove();
      host.classList.remove('dang-keo');
      kho.classList.remove('bo');
      K = null;
    }
    function huy() {
      if (!K) return;
      const c = K;
      don();
      if (c.g) {
        if (!c.moi) goc.push(c.b);
        veLai();
      }
    }
    function tha(ev) {
      if (!K || ev.pointerId != K.id) return;
      const c = K;
      don();
      if (!c.g) return cham(c.e);
      if (c.cho) chen(c.b, c.cho[0].ds, c.cho[1]);
      else {
        o.keu('buoc');
        veLai();
      }
    }
    chay.onclick = () => (khoa ? o.dung() : o.chay(goc));
    xoa.onclick = () => {
      goc.length = 0;
      chon = null;
      veLai();
    };
    veLai();
    return {
      ds: goc,
      kho,
      khoa(x) {
        khoa = x;
        if (x && K) huy();
        veLai();
      },
      bo: huy,
      sang(b) {
        viec.querySelectorAll('.dang').forEach(x => x.classList.remove('dang'));
        if (b?.e) {
          b.e.classList.add('dang');
          b.e.scrollIntoView({ block: 'nearest' });
        }
      },
      loi(b) {
        b?.e?.classList.add('loi');
      },
      lan(b, i) {
        const s = b.e?.querySelector('.kb-so');
        if (s) s.textContent = i ? `${i}/${b.n}` : b.n;
      },
    };
  }
  Object.assign(KHOI, { tinh, doc, dem, tao });
  window.KHOILENH = KHOI;
})();
