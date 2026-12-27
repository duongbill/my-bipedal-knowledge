// Màn hình học từng bước (#/hoc/<bài>/<bước>): robot 3D luôn ở trên màn hình, mỗi bước một việc.
// Nội dung nằm trong BAI[...].buoc, ví dụ js/noi-dung/hoc-moment.js. khung/dieu-huong.js gọi HOC(bộ hàm dùng chung).
window.HOC = K => {
  const { $, $$, el, nut, keo, chu, tron, docSo, dungSo, st, luu, goiY, anhTG } = K;
  let o = null,
    luot = 0; // o: bài đang mở {l, kind, c}; luot: đổi mỗi khi sang bước, để bỏ qua kết quả đến muộn

  /* ---------- âm thanh ngắn, tạo bằng Web Audio nên không cần tệp ---------- */
  let ac = null;
  const not = (f, t, dai, kieu = 'sine', to = 0.12) => {
    const x = ac.createOscillator(),
      g = ac.createGain(),
      T = ac.currentTime + t;
    x.type = kieu;
    x.frequency.setValueAtTime(f, T);
    g.gain.setValueAtTime(to, T);
    g.gain.exponentialRampToValueAtTime(0.001, T + dai);
    x.connect(g).connect(ac.destination);
    x.start(T);
    x.stop(T + dai);
    return x;
  };
  const TIENG = {
    dung: () => {
      not(660, 0, 0.18);
      not(990, 0.1, 0.3);
    },
    sai: () => {
      not(240, 0, 0.16, 'triangle');
      not(190, 0.12, 0.24, 'triangle');
    },
    nga: () => {
      not(120, 0, 0.45, 'triangle', 0.3).frequency.exponentialRampToValueAtTime(38, ac.currentTime + 0.4);
    },
    het: () => [523, 659, 784, 1047].forEach((f, i) => not(f, i * 0.1, 0.35)),
  };
  TIENG.buoc = () => not(440, 0, 0.09, 'triangle', 0.1);
  const keu = t => {
    if (st.tat) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      ac.resume();
      TIENG[t]();
    } catch (e) {}
  };

  const xongToi = id => st.buoc[id] || 0;
  const moBuoc = (l, i) => st.gv || !!st.qua[l.id] || i <= xongToi(l.id);

  function nutAm(b) {
    const ve = () => {
      b.setAttribute('aria-label', st.tat ? 'Bật âm thanh' : 'Tắt âm thanh');
      b.title = b.getAttribute('aria-label');
      b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.500v5h3.500l4.500 4V5.500l-4.500 4z"/>${st.tat ? '<path d="M16 9.500l5 5M21 9.500l-5 5"/>' : '<path d="M15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>'}</svg>`;
    };
    b.onclick = () => {
      st.tat = !st.tat;
      luu();
      ve();
      keu('dung');
    };
    ve();
  }

  function khung(l) {
    K.app.innerHTML = `<div class="hoc"><header><a class="hoc-ve" href="#/lo-trinh/${l.b}" aria-label="Thoát về lộ trình"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></a><b>${l.ten}</b><div class="hoc-tien" role="progressbar" aria-label="Tiến độ bài" aria-valuemin="0" aria-valuemax="${l.buoc.length}"><i></i></div>
 <div class="hoc-ds"><button type="button" class="hoc-so" aria-expanded="false"></button><ol hidden></ol></div><button type="button" class="hoc-am"></button></header>
 <div class="hoc-than"><div class="hoc-san"></div><section class="hoc-bang"><div class="hoc-nd"></div><footer><a class="nut phu">Quay lại</a><button type="button" class="nut">Tiếp</button></footer></section></div></div>`;
    nutAm($('.hoc-am'));
    const s = $('.hoc-so'),
      ds = $('.hoc-ds ol'),
      dong = () => {
        ds.hidden = true;
        s.setAttribute('aria-expanded', false);
      };
    s.onclick = () => {
      ds.hidden = !ds.hidden;
      s.setAttribute('aria-expanded', !ds.hidden);
    };
    $('.hoc').addEventListener('click', e => {
      if (!e.target.closest('.hoc-so')) dong();
    });
    $('.hoc').addEventListener('keydown', e => {
      if (e.key == 'Escape' && !ds.hidden) {
        dong();
        s.focus();
      }
    });
    o = { l, kind: '', c: null };
  }

  function canh(kind) {
    if (o.kind == kind) return;
    o.c?.destroy();
    o.kind = kind;
    const d = $('.hoc-san');
    d.innerHTML = '';
    const s = el('', 'san');
    d.append(s);
    o.c = window.R3 ? R3.mount(s, kind) : null;
    if (!o.c) {
      s.append(el('Chưa tải được mô hình 3D. Em vẫn làm được các câu hỏi.', 'nogl'));
      o.c = { set() {}, destroy() {} };
    }
  }

  function buoc(i) {
    const { l } = o,
      n = l.buoc.length,
      B = l.buoc[i],
      nd = $('.hoc-nd'),
      tiep = $('.hoc-bang footer button'),
      lui = $('.hoc-bang footer a'),
      L = ++luot,
      con = () => o && L == luot;
    canh(B.canh);
    const v = { ...B.dat };
    (B.keo || []).forEach(k => (v[k[0]] = k[6]));
    o.c.set({ yen: 1, ...v, nhip: B.nhip || null });
    st.mo = `#/hoc/${l.id}/${i + 1}`;
    luu();
    nd.innerHTML = `${B.noi ? `<div class="hoc-noi">${anhTG(B.noi, '')}</div>` : ''}<h1 tabindex="-1">${B.ten}</h1>${B.h ? `<div class="van">${chu(B.h)}</div>` : ''}`;
    $('.hoc-tien i').style.width = ((i + 1) / n) * 100 + '%';
    $('.hoc-tien').setAttribute('aria-valuenow', i + 1);
    $('.hoc-so').textContent = `Bước ${i + 1}/${n}`;
    const veDs = () =>
      ($('.hoc-ds ol').innerHTML =
        l.buoc
          .map(
            (x, j) =>
              `<li>${moBuoc(l, j) ? `<a href="#/hoc/${l.id}/${j + 1}" ${j == i ? 'aria-current="step"' : ''}>${x.ten}</a>` : `<span>${x.ten}</span>`}</li>`,
          )
          .join('') + `<li class="doc"><a href="#/bai/${l.id}/1">Mở bản đọc đầy đủ</a></li>`);
    veDs();

    const kq = el('', 'kq');
    kq.setAttribute('role', 'status');
    const bao = (ok, t) => {
      kq.className = 'kq ' + (ok === null ? '' : ok ? 'dung' : 'sai');
      kq.innerHTML = t;
      const r = kq.getBoundingClientRect(),
        k = nd.getBoundingClientRect();
      if (r.bottom > k.bottom) kq.scrollIntoView({ block: 'end', behavior: 'smooth' });
    };
    let daXong = false;
    const xong = (t, tieng = 'dung') => {
      if (!con()) return;
      if (t) bao(true, t);
      if (daXong) return;
      daXong = true;
      $('.goi', nd)?.remove();
      if (tieng) keu(tieng);
      st.buoc[l.id] = Math.max(xongToi(l.id), i + 1);
      if (i == n - 1 || st.buoc[l.id] >= n)
        st.xong[l.id] = [...new Set([...(st.xong[l.id] || []), ...l.phan.map((_, j) => j)])];
      luu();
      veDs();
      tiep.disabled = false;
      tiep.classList.add('san-sang');
    };
    // chạy thử trên robot; nếu mô hình không chạy được thì vẫn trả lời sau 5 giây
    const thu = (lech, sau) => {
      let roi = false;
      const f = () => {
        if (roi || !con()) return;
        roi = true;
        sau();
      };
      o.c.set({ thu: { lech, xong: f, va: () => con() && keu('nga') } });
      setTimeout(f, o.kind == 'goi' ? 6000 : 0);
    };

    // thanh trượt, số tính ngay, nút đẩy
    const daDay = [];
    let hen = 0,
      doc = null;
    const xet = () => {
      clearTimeout(hen);
      hen = setTimeout(() => {
        if (!con() || daXong || !B.viec) return;
        if (B.viec[1](v, daDay)) {
          $('.hoc-viec', nd).classList.add('xong');
          xong(B.viec[2]);
          o.c.set({ vui: 1 });
        }
      }, 450);
    };
    if (B.viec) nd.append(el(B.viec[0], 'hoc-viec'));
    if (B.keo) {
      const b = el('', 'bang');
      B.keo.forEach(k =>
        b.append(
          keo(...k.slice(1, 7), x => {
            v[k[0]] = x;
            o.c.set({ [k[0]]: x });
            if (doc) doc.innerHTML = B.doc(v);
            if (!B.day || B.doc) xet();
          }),
        ),
      );
      if (B.day)
        b.append(
          nut(
            B.day,
            () => {
              daDay.push(v.d);
              o.c.set({ push: 1 });
              setTimeout(xet, 700);
            },
            'phu',
          ),
        );
      if (B.doc) {
        doc = el(B.doc(v), 'ct');
        b.append(doc);
      }
      nd.append(b);
    }
    if (B.nut) {
      const b = nut(B.nut[0], () => {
        b.disabled = true;
        thu(B.nut[1].lech, () => xong(B.nut[2], ''));
      });
      nd.append(b);
    }

    // câu chọn đáp án
    const chon = (q, khi, giu) => {
      const w = el(`<p class="cau">${q.q}</p>`, 'hoc-hoi'),
        c = el('', 'chon');
      (giu ? q.a.map((t, j) => [t, j]) : tron(q.a.map((t, j) => [t, j]))).forEach(([t, j]) =>
        c.append(nut(t, e => khi(j, e.currentTarget, $$('button', c)), 'da')),
      );
      w.append(c);
      nd.append(w);
      return c;
    };
    if (B.hoi)
      chon(B.hoi, (j, b, bs) => {
        b.classList.add(j ? 'sai' : 'dung');
        if (j) {
          keu('sai');
          b.disabled = true;
          bao(false, '<b>Chưa đúng.</b> Em xem lại mô hình rồi chọn lại nhé.');
        } else {
          bs.forEach(x => (x.disabled = true));
          xong('<b>Đúng.</b> ' + B.hoi.g);
          o.c.set({ vui: 1 });
        }
      });
    if (B.doan)
      chon(B.doan, (j, b, bs) => {
        bs.forEach(x => (x.disabled = true));
        b.classList.add('chonroi');
        bao(null, 'Xem robot thử nhé…');
        thu(B.doan.lech, () =>
          xong(`<b>${j ? 'Robot khuỵu mất rồi.' : 'Em đoán đúng.'}</b> ${B.doan.g}`, j ? '' : 'dung'),
        );
      });
    if (B.du) {
      const q = l.dudoan,
        k = B.du - 1,
        c = chon(
          q,
          j => {
            const u = (st.du[l.id] = st.du[l.id] || [null, null]);
            u[k] = j;
            luu();
            ve(true);
          },
          true,
        );
      const ve = moi => {
        const u = st.du[l.id] || [],
          x = u[k];
        if (x == null) return;
        $$('button', c).forEach((b, j) => {
          b.classList.toggle('chonroi', j == x);
          b.setAttribute('aria-pressed', j == x);
        });
        o.c.set({ th: B.tu[x] });
        if (!k) return xong('Đã ghi lại dự đoán của em. Mình cùng đi tìm bằng chứng.', moi ? 'dung' : '');
        const ok = x == q.d,
          a = u[0];
        if (moi && !ok) keu('sai');
        const t =
          (ok
            ? '<b>Đúng.</b> Chùng càng sâu, cánh tay đòn càng dài nên động cơ càng phải gắng. '
            : `<b>Chưa đúng.</b> Em nhìn số M trên mô hình rồi chọn lại nhé. `) +
          (!ok || a == null ? '' : a == x ? 'Em đã đoán đúng ngay từ đầu!' : `Lúc đầu em đoán "${q.a[a]}".`);
        ok ? xong(t, moi ? 'dung' : '') : bao(false, t);
      };
      ve(false);
    }

    // câu điền số: robot làm theo đúng số em nhập
    if (B.so) {
      const q = B.so,
        w = el(`<p class="cau">${q.q}</p>`, 'hoc-hoi'),
        f = document.createElement('form');
      f.className = 'dien';
      f.innerHTML = `<input type="text" inputmode="decimal" autocomplete="off" aria-label="Moment của động cơ"><span>${q.dv}</span>`;
      const g = Object.assign(nut('Chạy thử', null), { type: 'submit' });
      f.append(g);
      w.append(f);
      nd.append(w);
      f.onsubmit = e => {
        e.preventDefault();
        const x = docSo($('input', f).value);
        if (isNaN(x)) return bao(false, 'Em nhập một con số, ví dụ 12,5.');
        const ok = dungSo(x, q.so),
          lech = ok ? 0 : (q.so - x) / q.so;
        g.disabled = true;
        $('input', f).blur();
        bao(null, 'Robot đang thử…');
        thu(lech, () => {
          g.disabled = false;
          if (ok) return xong(q.g);
          keu('sai');
          bao(false, `<b>Chưa được.</b> ${lech > 0 ? q.nho : q.lon} Em tính lại nhé.`);
        });
      };
    }

    nd.append(kq);
    const goi = B.viec?.[3] || B.hoi?.goi || B.so?.goi;
    if (goi) nd.append(goiY(goi));
    if (B.them) {
      const x = document.createElement('details');
      x.className = 'sau';
      x.innerHTML = `<summary>${B.them[0]}</summary><div class="van">${chu(B.them[1])}</div>`;
      nd.append(x);
    }
    tiep.classList.remove('san-sang');
    tiep.disabled = !moBuoc(l, i + 1);
    tiep.textContent = B.cuoi ? 'Làm bài kiểm tra' : 'Tiếp';
    tiep.onclick = () => (location.hash = B.cuoi ? `#/bai/${l.id}/${l.phan.length + 1}` : `#/hoc/${l.id}/${i + 2}`);
    lui.href = i ? `#/hoc/${l.id}/${i}` : `#/lo-trinh/${l.b}`;
    lui.textContent = i ? 'Quay lại' : 'Về lộ trình';
    if (B.cuoi) {
      const lanDau = xongToi(l.id) < n;
      xong('', lanDau ? 'het' : '');
    }
    nd.scrollTop = 0;
    $('h1', nd).focus({ preventScroll: true });
  }

  return {
    keu,
    nutAm,
    co: id => !!K.tim1(id)?.buoc,
    dong() {
      luot++;
      o?.c?.destroy();
      o = null;
    },
    mo(id, so) {
      const l = K.tim1(id),
        n = l.buoc.length;
      let i = so ? Math.max(0, Math.min(n - 1, so - 1)) : st.qua[id] ? 0 : Math.min(n - 1, xongToi(id));
      if (!moBuoc(l, i)) i = xongToi(id);
      if (so != i + 1) history.replaceState(null, '', `#/hoc/${id}/${i + 1}`);
      if (!o || o.l.id != id) {
        this.dong();
        khung(l);
      }
      buoc(i);
    },
  };
};
