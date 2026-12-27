// Trang sổ tay thuật ngữ #/so-tay/<id>. Nội dung ở js/noi-dung/so-tay*.js.
(() => {
  const { $, $$, app, norm, nut, st, luu, TATCA } = KHUNG;

  let qSo = '',
    lvSo = -1;
  function tim(q) {
    q = norm(q);
    if (!q) return [];
    return THUATNGU.map(t => {
      const a = norm(t.vi),
        b = norm(t.en);
      let s = 0;
      if (a == q || b == q) s = 9;
      else if (a.startsWith(q) || b.startsWith(q)) s = 7;
      else if (a.includes(q) || b.includes(q)) s = 6;
      else if (norm(t.tk).includes(q)) s = 4;
      else if (q.length > 2 && norm(t.tom).includes(q)) s = 2;
      return [s, t];
    })
      .filter(x => x[0])
      .sort((x, y) => y[0] - x[0])
      .map(x => x[1]);
  }
  const tn1 = id => THUATNGU.find(t => t.id == id);
  function trangSo(id) {
    // Giữ nguyên cột danh sách (vị trí cuộn, ô tìm kiếm) khi chuyển giữa các thuật ngữ; chỉ thay phần nội dung bên phải
    const t = tn1(id);
    let khung = $('.so', app);
    if (!khung) {
      app.innerHTML = `<div class="so"><aside><h1>Sổ tay thuật ngữ</h1><input type="search" id="qs" aria-label="Tìm thuật ngữ" placeholder="Tìm thuật ngữ Việt / Anh" autocomplete="off"><div class="loc" role="toolbar" aria-label="Lọc theo lĩnh vực">${['Tất cả', ...LINHVUC, 'Đã lưu'].map((x, i) => `<button type="button" data-lv="${i - 1}">${x}</button>`).join('')}</div><p class="so-dem nho" aria-live="polite"></p><nav aria-label="Danh sách thuật ngữ"></nav></aside><article tabindex="-1"></article></div>`;
      khung = $('.so', app);
      const i = $('#qs');
      i.value = qSo;
      i.oninput = () => {
        qSo = i.value;
        veDsSo();
      };
      i.onkeydown = e => {
        if (e.key == 'Enter') {
          const a = $('.so nav a:not([hidden])');
          if (a) location.hash = a.getAttribute('href');
        }
      };
      $('.loc').onclick = e => {
        const b = e.target.closest('[data-lv]');
        if (!b) return;
        lvSo = +b.dataset.lv;
        veDsSo();
        const l = b.parentElement;
        l.scrollLeft = b.offsetLeft - l.clientWidth / 2 + b.offsetWidth / 2;
      };
      veDsSo();
    }
    khung.classList.toggle('co', !!t);
    $$('.so nav a').forEach(a => {
      const on = a.dataset.id == id;
      a.classList.toggle('dang', on);
      on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
    });
    const a = $('.so article');
    if (!t)
      a.innerHTML =
        '<p class="trong"><img src="anh/chang/thcs-1.webp" alt="" width="960" height="540">Chọn một thuật ngữ để xem giải thích cho THCS, phần đào sâu cho THPT và ví dụ trên robot.</p>';
    else {
      const bai = TATCA.filter(l => l.ma && JSON.stringify(l.phan).includes(`[[${t.id}|`));
      a.innerHTML = `<a class="ve" href="#/so-tay">← Danh sách thuật ngữ</a><p class="nho">${LINHVUC[t.lv]}</p><h2>${t.vi}</h2><p class="en" lang="en">${t.en}</p><p class="tom">${t.tom}</p><section><h3>Giải thích dễ hiểu <small>THCS</small></h3><p>${t.cs}</p></section><section><h3>Đào sâu <small>THPT</small></h3><p>${t.pt}</p></section><section><h3>Trên robot của nhóm</h3><p>${t.vd}</p></section>${t.oa ? `<section><h3>Ở dự án OpenArm</h3><p>${t.oa} <a href="${t.ng}" target="_blank" rel="noopener">Xem trang nguồn (tiếng Anh)</a></p></section>` : ''}<section class="nham"><h3>Hiểu lầm hay gặp</h3><p>${t.nham}</p></section><section><h3>Liên quan</h3><p class="lq">${t.lq.map(x => `<a href="#/so-tay/${x}">${tn1(x).vi}</a>`).join('')}</p></section>${bai.length ? `<section><h3>Xuất hiện trong bài</h3><p>${bai.map(l => `<a href="#/bai/${l.id}">${l.ten}</a>`).join('<br>')}</p></section>` : ''}`;
      const s = nut(
          '',
          () => {
            st.sao = st.sao.includes(t.id) ? st.sao.filter(x => x != t.id) : [...st.sao, t.id];
            luu();
            ten();
            if (lvSo == LINHVUC.length) veDsSo();
          },
          'phu nhonho',
        ),
        ten = () => {
          const o = st.sao.includes(t.id);
          s.textContent = o ? '★ Đã lưu' : '☆ Lưu';
          s.setAttribute('aria-pressed', o);
        };
      ten();
      $('.en', a).after(s);
    }
    // Đưa phần nội dung vào tầm nhìn (chỉ cuộn khi đầu nội dung đang khuất), giữ mục đang chọn trong tầm mắt ở danh sách
    const dau_ = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--dau')) || 66,
      tren = a.getBoundingClientRect().top - dau_;
    if (tren < 0 || (innerWidth <= 720 && t)) scrollTo({ top: Math.max(0, scrollY + tren - 8), behavior: 'instant' });
    // Chỉ cuộn bên trong cột danh sách, không kéo cả trang
    const ben = $('.so nav'),
      chon = $('.so nav a.dang');
    if (chon && innerWidth > 720) {
      const r = chon.getBoundingClientRect(),
        k = ben.getBoundingClientRect();
      if (r.top < k.top || r.bottom > k.bottom) ben.scrollTop += r.top - k.top - k.height / 3;
    }
  }
  // Vẽ danh sách một lần, lọc bằng cách ẩn/hiện để không giật
  function veDsSo() {
    const n = $('.so nav');
    if (!n) return;
    if (!n.dataset.ve) {
      n.innerHTML =
        [...THUATNGU]
          .sort((a, b) => a.vi.localeCompare(b.vi, 'vi'))
          .map(x => `<a href="#/so-tay/${x.id}" data-id="${x.id}">${x.vi}<small>${x.en}</small></a>`)
          .join('') + '<p class="nho so-rong" hidden></p>';
      n.dataset.ve = 1;
    }
    const kq = qSo.trim() ? tim(qSo).map(x => x.id) : null,
      dang = location.hash.split('/')[2],
      rong = $('.so-rong', n);
    const ds = $$('a', n);
    let dem = 0;
    ds.forEach(a => {
      const x = tn1(a.dataset.id),
        on = (!kq || kq.includes(x.id)) && (lvSo == LINHVUC.length ? st.sao.includes(x.id) : lvSo < 0 || x.lv == lvSo);
      a.hidden = !on;
      if (on) dem++;
      a.classList.toggle('dang', x.id == dang);
    });
    // Khi tìm: xếp theo độ khớp; không tìm: theo bảng chữ cái
    const xep = kq
      ? (p, q) => kq.indexOf(p.dataset.id) - kq.indexOf(q.dataset.id)
      : (p, q) => tn1(p.dataset.id).vi.localeCompare(tn1(q.dataset.id).vi, 'vi');
    ds.sort(xep).forEach(a => n.insertBefore(a, rong));
    rong.hidden = dem > 0;
    rong.textContent =
      lvSo == LINHVUC.length && !qSo
        ? 'Chưa lưu thuật ngữ nào. Mở một thuật ngữ rồi bấm "Lưu".'
        : 'Không tìm thấy. Thử từ ngắn hơn hoặc bỏ bộ lọc.';
    $('.so-dem').textContent = `${dem} thuật ngữ`;
    $$('.loc button').forEach(b => b.setAttribute('aria-pressed', b.dataset.lv == lvSo));
  }

  Object.assign(KHUNG, { tn1, trangSo });
})();
