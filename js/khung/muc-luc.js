// Mục lục của một cấp học, luôn nằm bên trái khi đang học. Danh sách chặng và bài lấy từ TIEUHOC, LOTRINH, THUCHANH.
// Màn hẹp và bước Lập trình không đủ chỗ: mục lục thu lại, mở bằng nút "Mục lục" ở đầu trang.
(() => {
  const { $, $$, app, st, DS, tim1, tt, icon, lau } = KHUNG;
  const CAP = { 'tieu-hoc': 'Tiểu học', thcs: 'THCS', thpt: 'THPT' };
  const o = document.getElementById('ml');

  const quaLT = id => !!st.lt?.[id]?.qua;
  // số màn đã xong của một bài trò chơi: [đã xong, tổng]
  const manChoi = id => {
    const b = BAICHOI[id];
    return [Math.min(b.so, st[b.khoa]?.man || 0), b.so];
  };
  function baiTieuHoc(b, so) {
    const [, loai, id] = b.di.split('/'),
      [xong, tong] = loai == 'choi' ? manChoi(id) : [0, 0];
    return {
      id,
      so: String(so),
      ten: b.ten,
      mo: b.lam,
      di: b.di,
      qua: loai == 'choi' ? xong >= tong : quaLT(id),
      phu: xong && xong < tong ? `Đã xong ${xong}/${tong} màn` : `${b.tiet.length} tiết`,
    };
  }
  const baiTrungHoc = l => ({
    id: l.di ? l.di.split('/')[2] : l.id,
    so: l.so,
    ten: l.ten,
    mo: l.mt || '',
    di: l.di || '#/bai/' + l.id,
    qua: tt(l) == 'qua',
    phu: lau(l),
    l,
  });
  const baiThem = id => {
    const b = BAILT.find(x => x.id == id);
    return { id, so: '', ten: b.ten, mo: b.tom || '', di: '#/lap-trinh/' + id, qua: quaLT(id), phu: 'Bài thêm' };
  };
  // Các chặng của một cấp, mỗi chặng kèm danh sách bài
  function changCap(cap) {
    let so = 0;
    const th = cap == 'tieu-hoc';
    return (th ? TIEUHOC : LOTRINH[cap].chang).map((c, i) => ({
      ten: c.ten,
      anh: th ? `th-${i + 1}` : c.anh,
      robot: c.robot || HANHTRINH[i].robot,
      bai: [
        ...(th ? c.bai.map(b => baiTieuHoc(b, ++so)) : DS[cap].filter(l => l.ci == i).map(baiTrungHoc)),
        ...(THUCHANH[cap][i] || []).map(baiThem),
      ],
    }));
  }
  const phang = cap => changCap(cap).flatMap((c, i) => c.bai.map(b => ({ ...b, i })));
  // Bài nên học bây giờ: bài đang dở, nếu không có thì bài chính đầu tiên chưa đạt
  function baiNay(cap) {
    const ds = phang(cap),
      ma = (st.mo || '').split('/')[2];
    return ds.find(b => b.id == ma && !b.qua) || ds.find(b => b.so && !b.qua);
  }
  const capCua = id => Object.keys(CAP).find(c => phang(c).some(b => b.id == id));
  // "Bài 2.2", "Bài thêm", hoặc "Bài của thầy cô" khi bài không nằm trong lộ trình
  function tenSo(id) {
    const c = capCua(id),
      b = c && phang(c).find(x => x.id == id);
    return !b ? 'Bài của thầy cô' : b.so ? 'Bài ' + b.so : 'Bài thêm';
  }
  function baiSau(id) {
    const c = capCua(id);
    if (!c) return;
    const ds = phang(c);
    return ds.slice(ds.findIndex(b => b.id == id) + 1).find(b => b.so);
  }

  // Trang đang mở thuộc cấp nào, chặng nào, bài nào
  function noi() {
    const [, a, b, c] = location.hash.split('/');
    if (a == 'lo-trinh' && CAP[b]) {
      const n = changCap(b).length,
        i = c >= 1 && c <= n ? c - 1 : c ? -1 : (baiNay(b)?.i ?? 0);
      return { cap: b, i, gt: i < 0 };
    }
    if (a == 'ke-hoach') return { cap: CAP[b] ? b : 'tieu-hoc', i: -1, kh: true };
    if (a == 'bai') {
      const l = tim1(b);
      return l && { cap: l.b, i: l.ci, id: l.di ? l.di.split('/')[2] : l.id, phan: (parseInt(c) || 1) - 1 };
    }
    if (a == 'lap-trinh') {
      const x = b != 'xem-thu' && BAILT.find(y => y.id == b);
      return x && { cap: x.cap, i: phang(x.cap).find(y => y.id == b)?.i ?? -1, id: b };
    }
  }

  const cacPhan = (l, nay) =>
    `<ol class="phan">${KHUNG.tenPhan(l)
      .map((p, i) => {
        const cls = `${i == nay ? 'dang' : ''} ${(st.xong[l.id] || []).includes(i) ? 'roi' : ''}`;
        return `<li class="${cls}">${KHUNG.moPhan(l, i) ? `<a href="#/bai/${l.id}/${i + 1}" ${i == nay ? 'aria-current="step"' : ''}>${p}</a>` : `<span>${p}</span>`}</li>`;
      })
      .join('')}</ol>`;

  let mo = new Set(), // chặng đang mở ra trong mục lục
    cho = '', // cấp và chặng của lần vẽ trước
    cu = '',
    cuBai = '';
  function ve() {
    const n = noi();
    document.body.classList.toggle('co-ml', !!n);
    if (!n) {
      o.innerHTML = cu = cho = cuBai = '';
      return;
    }
    const C = changCap(n.cap),
      chinh = C.flatMap(c => c.bai).filter(b => b.so),
      q = chinh.filter(b => b.qua).length;
    if (cho != n.cap + n.i) {
      cho = n.cap + n.i;
      mo = new Set([n.i]);
    }
    const dong = b => {
      const nay = b.id == n.id;
      return `<a class="ml-bai${nay ? ' nay' : ''}" href="${b.di}" ${nay ? 'aria-current="page"' : ''}><i>${b.qua ? icon('qua') : ''}</i><span>${b.so ? b.so + (n.cap == 'tieu-hoc' ? '. ' : ' ') : 'Thêm: '}${b.ten}${b.qua ? '<small class="sc-an">Đã đạt</small>' : ''}</span></a>${nay && b.l?.ma ? cacPhan(b.l, n.phan) : ''}`;
    };
    const moi = `<header><b>Mục lục</b><button type="button" class="nut phu nhonho" data-ml-dong>Đóng</button></header>
 <div class="ml-cap" role="group" aria-label="Cấp học">${Object.entries(CAP)
   .map(([k, t]) => `<a href="#/lo-trinh/${k}" ${k == n.cap ? 'aria-current="true"' : ''}>${t}</a>`)
   .join('')}</div>
 <p class="ml-dem">Đã đạt ${q}/${chinh.length} bài</p><i class="vach"><em style="width:${(q / chinh.length) * 100}%"></em></i>
 <div class="ml-ds"><nav aria-label="Các bài ${CAP[n.cap]}">${C.map((c, i) => {
   const x = c.bai.filter(b => b.so);
   return `<details data-i="${i}" ${mo.has(i) ? 'open' : ''}><summary ${i == n.i && !n.id ? 'aria-current="true"' : ''}><span>${i + 1}. ${c.ten}</span><small>${x.filter(b => b.qua).length}/${x.length}</small></summary>${c.bai.map(dong).join('')}</details>`;
 }).join(
   '',
 )}</nav><p class="ml-khac"><a href="#/lo-trinh/${n.cap}/gioi-thieu" ${n.gt ? 'aria-current="page"' : ''}>Giới thiệu chương trình</a><a href="#/ke-hoach/${n.cap}" ${n.kh ? 'aria-current="page"' : ''}>Kế hoạch từng tiết</a></p></div>`;
    if (moi == cu) return;
    const cuon = $('.ml-ds', o)?.scrollTop || 0;
    o.innerHTML = cu = moi;
    const ds = $('.ml-ds', o);
    ds.scrollTop = cuon;
    const ma = n.cap + n.i + n.id;
    if (ma != cuBai) {
      cuBai = ma;
      const x = $('.nay', o) || $('details[open]', o);
      if (x) {
        const a = ds.getBoundingClientRect(),
          r = x.getBoundingClientRect();
        if (r.top < a.top || r.bottom > a.bottom) ds.scrollTop += r.top - a.top - 60;
      }
    }
  }
  // Nút mở mục lục, đặt vào dòng đường dẫn ở đầu mỗi trang học. Chỉ hiện khi mục lục đang thu lại
  function gan() {
    const d = $('.duong', app);
    if (!document.body.classList.contains('co-ml') || !d || $('[data-ml]', d)) return;
    d.insertAdjacentHTML(
      'afterbegin',
      '<button type="button" class="ml-mo" data-ml aria-controls="ml" aria-expanded="false"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h10"/></svg>Mục lục</button>',
    );
  }
  const dat = m => {
    o.classList.toggle('mo', m);
    $$('[data-ml]').forEach(x => x.setAttribute('aria-expanded', m));
  };
  const dong = () => dat(false);

  o.addEventListener(
    'toggle',
    e => {
      const i = +e.target.dataset.i;
      e.target.open ? mo.add(i) : mo.delete(i);
    },
    true,
  );
  o.addEventListener('click', e => {
    if (e.target.closest('[data-ml-dong]')) {
      dong();
      $('[data-ml]')?.focus();
    }
    // Ở trang học, bấm tên chặng là mở luôn trang của chặng đó. Trong bài thì chỉ xổ danh sách ra xem
    const s = e.target.closest('summary');
    if (s && document.body.dataset.trang == 'lo-trinh') {
      e.preventDefault();
      location.hash = `#/lo-trinh/${noi().cap}/${+s.parentNode.dataset.i + 1}`;
    }
  });
  document.addEventListener('click', e => {
    if (e.target.closest('[data-ml]')) {
      dat(!o.classList.contains('mo'));
      if (o.classList.contains('mo')) $('[data-ml-dong]', o).focus();
    } else if (o.classList.contains('mo') && e.target.isConnected && !o.contains(e.target)) dong();
  });
  document.addEventListener('keydown', e => {
    if (e.key == 'Escape' && o.classList.contains('mo')) {
      dong();
      $('[data-ml]')?.focus();
    }
  });
  addEventListener('hashchange', dong);
  addEventListener('tien-do-doi', () => document.body.classList.contains('co-ml') && ve());

  KHUNG.mucLuc = { CAP, ve, gan, changCap, baiNay, baiSau, tenSo, noi };
})();
