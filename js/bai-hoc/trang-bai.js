// Trang bài học #/bai/<mã>/<phần>.
(() => {
  const { $, app, DAT, tron, el, st, luu, DS, tim1, mau, tt, TT, icon, lau, hoiNhanh, KHOI, kiemTra, phanHoi } = KHUNG;

  const tenPhan = l => [...l.phan.map(p => p.ten), 'Kiểm tra', 'Phản hồi'];
  const dsBai = (b, cur) =>
    LOTRINH[b].chang
      .map((c, ci) => {
        const x = DS[b].filter(l => l.ci == ci);
        return `<section><h2>${cur ? '' : `<img src="anh/chang/${c.anh}.webp" alt="" width="960" height="540" loading="lazy">`}<span>${ci + 1}. ${c.ten}</span><small>${x.filter(l => st.qua[l.id]).length}/${x.length} bài đạt</small></h2>${cur ? '' : `<p class="ht-tt">${c.robot || '<b>Robot lúc này:</b> ' + HANHTRINH[ci].robot}</p>`}${x
          .map(l => {
            const t = tt(l),
              noi = `${icon(t)}<span>${l.so} ${l.ten}<small>${l.loai}, ${lau(l)}${t == 'hoc' ? '' : '. ' + TT[t]}</small>${l.di && !cur ? `<small class="kt-nho">Kiến thức: ${KIENTHUC.KT[l.di.split('/')[2]].ten}</small>` : ''}</span>`,
              me = cur && cur.id == l.id;
            return (
              (t == 'khoa'
                ? `<div class="bai khoa">${noi}</div>`
                : `<a class="bai ${me ? 'dang' : ''}" ${me ? 'aria-current="page"' : ''} href="#/bai/${l.id}">${noi}</a>`) +
              (me && l.ma
                ? `<ol class="phan">${tenPhan(l)
                    .map((p, i) => {
                      const mo = moPhan(l, i),
                        cls = `${i == cur.p ? 'dang' : ''} ${(st.xong[l.id] || []).includes(i) ? 'roi' : ''}`;
                      return `<li class="${cls}">${mo ? `<a href="#/bai/${l.id}/${i + 1}" ${i == cur.p ? 'aria-current="step"' : ''}>${p}</a>` : `<span>${p}</span>`}</li>`;
                    })
                    .join('')}</ol>`
                : '')
            );
          })
          .join('')}${
          cur
            ? ''
            : (THUCHANH[b][ci] || [])
                .map(id => {
                  const x = BAILT.find(y => y.id == id),
                    r = st.lt?.[id]?.qua;
                  return `<a class="bai" href="#/lap-trinh/${id}">${icon(r ? 'qua' : 'hoc')}<span>Bài thêm: ${x.ten}<small>Lập trình${r ? '. Đã đạt' : ''}</small><small class="kt-nho">Kiến thức: ${KIENTHUC.KT[id].ten}</small></span></a>`;
                })
                .join('')
        }</section>`;
      })
      .join('');
  const moPhan = (l, i) => st.gv || !!st.qua[l.id] || i == 0 || (st.xong[l.id] || []).includes(i - 1);
  const anhChang = l => LOTRINH[l.b].chang[l.ci].anh,
    anhBai = l => el(`<img src="anh/chang/${anhChang(l)}.webp" alt="" width="960" height="540">`, 'bia');
  // hai nhân vật tác giả: a giơ ngón cái (dẫn bài THCS), b giơ hai ngón (dẫn bài THPT)
  const TG = {
    a: ['tac-gia-a.webp', 648, 'Nhân vật tác giả đeo kính, giơ ngón tay cái'],
    b: ['tac-gia-b.webp', 777, 'Nhân vật tác giả tóc xoăn, giơ hai ngón tay'],
  };
  const anhTG = (n, alt = TG[n][2]) => `<img src="anh/${TG[n][0]}" alt="${alt}" width="${TG[n][1]}" height="1000">`;
  // trang truyện tranh mở bài: ba khung kể chuyện, khung thứ tư là câu dự đoán
  function truyen(l, viec) {
    const t = l.truyen,
      c = t.canh,
      bong = x => `<p class="bong">${x}</p>`,
      d = el(
        `<section class="k k1"><h2>${t.ten}</h2>${bong(t.mo[1])}${anhTG(t.mo[0])}</section>
  <section class="k k2"><p class="ke">${c.ke}</p><img class="${c.kieu}" src="anh/${c.anh}" alt="${c.alt}"><b class="am">${c.am}</b></section>
  <section class="k k3">${bong(t.sau[1])}${anhTG(t.sau[0])}</section>
  <section class="k k4"><img src="anh/chang/${anhChang(l)}.webp" alt="" width="960" height="540"></section>`,
        'trang',
      );
    $('.k4', d).append(KHOI.du({ du: 1 }, l, viec));
    const w = el('', 'truyen');
    w.append(d);
    return w;
  }
  let dangO = 0;
  const veBen = l => {
    const a = $('.ben nav');
    if (a) a.innerHTML = dsBai(l.b, { ...l, p: dangO });
  };
  function trangBai(id, p) {
    const l = tim1(id);
    if (!l) return KHUNG.trangChu();
    const lt = LOTRINH[l.b],
      t = tt(l);
    if (t == 'khoa') {
      const m = mau(l.b);
      app.innerHTML = `<div class="hep"><h1>${l.ten}</h1><div class="the"><p>Bài này chưa mở. Em cần đạt bài kiểm tra của bài trước.</p><a class="nut" href="#/bai/${m.id}">Đến bài "${m.ten}"</a></div></div>`;
      return;
    }
    const co = !!l.ma,
      P = co ? tenPhan(l) : [];
    p = co ? Math.max(0, Math.min(P.length - 1, p)) : 0;
    if (co && !moPhan(l, p)) {
      p = (st.xong[l.id] || []).length ? Math.max(...st.xong[l.id]) + 1 : 0;
      history.replaceState(null, '', `#/bai/${id}/${p + 1}`);
    }
    dangO = p;
    if (co) {
      st.mo = `#/bai/${id}/${p + 1}`;
      luu();
    }
    app.innerHTML = `<div class="lop"><article class="noi"><p class="duong"><a href="#/lo-trinh/${l.b}">${lt.bac}: ${lt.ten}</a> / Bài ${l.so}${l.buoc ? ` / <a href="#/hoc/${l.id}">Học từng bước</a>` : ''}</p><h1>${co ? P[p] : l.ten}</h1>${co ? `<p class="phu1">${l.ten}. Phần ${p + 1} trên ${P.length}</p><div class="tien" aria-hidden="true">${P.map((_, i) => `<i class="${i < p ? 'a' : i == p ? 'b' : ''}"></i>`).join('')}</div>` : ''}<div class="than"></div></article><aside class="ben" id="ben"><header><b>Nội dung lộ trình</b><button type="button" class="nut phu nhonho dong">Đóng</button></header><nav aria-label="Các bài trong lộ trình">${dsBai(l.b, { ...l, p })}</nav></aside></div>
 <footer class="day"><button type="button" class="nut phu moben">Mục lục</button><p class="nhac" role="status"></p><a class="nut phu lui">Phần trước</a><button type="button" class="nut tiep">Phần tiếp</button></footer>`;
    const than = $('.than'),
      tiep = $('.tiep'),
      nhac = $('.nhac'),
      lui = $('.lui'),
      ben = $('.ben');
    $('.moben').onclick = () => ben.classList.toggle('mo');
    $('.dong').onclick = () => {
      ben.classList.remove('mo');
      $('.moben').focus();
    };
    $('.bai.dang', ben)?.scrollIntoView({ block: 'nearest' });
    scrollTo(0, 0);
    if (!co) {
      // bài chưa soạn: chỉ có trang giới thiệu, kèm 2 câu ôn bài trước nếu có
      const tr = DS[l.b][l.i - 1];
      than.append(
        anhBai(l),
        el(
          `<h3>Mục tiêu</h3><p>${l.mt}</p><p class="nho">Thời lượng dự kiến ${lau(l)}. Hình thức: ${l.loai}. Cần biết trước: ${l.can}.</p>`,
          'the',
        ),
        l.di
          ? el(
              `<h3>Học kiến thức rồi lập trình robot</h3><p>Bài gồm ba bước: học kiến thức "${KIENTHUC.KT[l.di.split('/')[2]].ten}", viết chương trình, rồi đúc kết bằng số robot đo được.</p><a class="nut" href="${l.di}">${t == 'qua' ? 'Đã đạt. Mở lại bài' : 'Mở bài lập trình'}</a>`,
              'the',
            )
          : el(
              `Bài này đang được soạn.${l.tl ? ` Trong lúc chờ, em có thể đọc <a href="#/tai-lieu/${l.tl}">mục ${l.tl.split('-')[0]} của giáo trình</a>.` : ''}`,
              'luuy',
            ),
      );
      if (l.tiet) than.append(el(`<h3>Từng tiết học gì</h3>${dsTiet(l.tiet)}`, 'the'));
      if (tr?.ma) {
        const d = el(`<h3>Khởi động: ôn lại bài "${tr.ten}"</h3>`, 'the');
        tron(tr.kt.cau.filter(c => c.a))
          .slice(0, 2)
          .forEach((q, i) => d.append(hoiNhanh(q, () => {}, 'Câu ' + (i + 1))));
        than.append(d);
      }
      lui.href = `#/lo-trinh/${l.b}`;
      lui.textContent = 'Về lộ trình';
      tiep.textContent = l.di ? 'Mở bài lập trình' : `Đến bài mẫu ${mau(l.b).so}`;
      tiep.onclick = () => (location.hash = l.di || `#/bai/${mau(l.b).id}`);
      return;
    }
    if (p) lui.href = `#/bai/${id}/${p}`;
    else {
      lui.href = `#/lo-trinh/${l.b}`;
      lui.textContent = 'Về lộ trình';
    }
    const cho = new Set(),
      viec = ten => {
        const o = { ten };
        cho.add(o);
        return () => {
          cho.delete(o);
          cap();
        };
      };
    const ghi = () => {
      const x = (st.xong[id] = st.xong[id] || []);
      if (!x.includes(p)) {
        x.push(p);
        luu();
        veBen(l);
      }
    };
    const cap = () => {
      const xong = !cho.size,
        duoc = xong || st.gv || (st.xong[id] || []).includes(p);
      if (xong) ghi();
      tiep.disabled = !duoc;
      nhac.textContent = duoc ? '' : [...cho][0].ten;
    };
    tiep.onclick = () => (location.hash = `#/bai/${id}/${p + 2}`);
    if (!p) than.append(truyen(l, viec));
    if (p < l.phan.length) {
      l.phan[p].nd.forEach(k => {
        const x = KHOI[Object.keys(k).find(a => KHOI[a])](k, l, viec);
        than.append(x);
        if (x.sau) x.sau();
      });
      cap();
    } else if (p == l.phan.length) {
      const v = viec(`Cần đạt ${DAT}/10 và xong nhiệm vụ 3D để qua bài`);
      than.append(kiemTra(l, v));
      tiep.textContent = 'Gửi phản hồi';
      if (st.qua[id]) v();
      else cap();
    } else {
      than.append(phanHoi(l));
      const ke = DS[l.b][l.i + 1];
      tiep.textContent = 'Bài tiếp theo';
      tiep.disabled = tt(ke) == 'khoa';
      tiep.onclick = () => (location.hash = `#/bai/${ke.id}`);
    }
  }

  Object.assign(KHUNG, { dsBai, anhTG, veBen, trangBai });
})();
