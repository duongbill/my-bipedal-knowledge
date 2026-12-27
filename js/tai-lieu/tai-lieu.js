// Trang "Tài liệu": đọc giáo trình "Từ ngã đến đi" (dữ liệu trong js/tai-lieu/data.js, tạo bởi tools/build-tai-lieu.mjs).
// Đường dẫn: #/tai-lieu            → trang tổng quan
//            #/tai-lieu/<id>       → một mục, ví dụ #/tai-lieu/5.4-quan-sat-chinh-sach
//            #/tai-lieu/<id>/<neo> → cuộn tới tiêu đề có id <neo>
(() => {
  const T = window.TAILIEU;
  if (!T) return;
  const $ = (s, r = document) => r.querySelector(s),
    $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const norm = s =>
    s
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd');
  const link = (id, neo) => '#/tai-lieu' + (id ? '/' + id : '') + (neo ? '/' + neo : '');
  const KEY = 'my-bipedal-tai-lieu';
  let daDoc = {};
  try {
    daDoc = JSON.parse(localStorage.getItem(KEY) || '{}');
  } catch (e) {}
  const luu = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(daDoc));
    } catch (e) {}
    dispatchEvent(new Event('tien-do-doi'));
  };
  addEventListener('tien-do-nap', () => {
    try {
      daDoc = JSON.parse(localStorage.getItem(KEY) || '{}');
    } catch (e) {}
  });

  // Vị trí của từng mục trong mục lục
  const viTri = {};
  T.muc.forEach((p, pi) =>
    p.chuong.forEach((c, ci) =>
      c.bai.forEach(b => {
        viTri[b.id] = { p, c, pi, ci, b };
      }),
    ),
  );
  let chiMuc = null; // chỉ mục tìm kiếm, tạo khi cần
  const timKiem = q => {
    if (!chiMuc)
      chiMuc = Object.entries(T.trang).map(([id, t]) => ({
        id,
        ten: t.ten,
        tn: norm(t.ten),
        chu: t.chu,
        cn: norm(t.chu),
      }));
    const tu = norm(q).split(/\s+/).filter(Boolean);
    if (!tu.length) return [];
    return chiMuc
      .map(x => {
        if (!tu.every(w => x.cn.includes(w) || x.tn.includes(w))) return null;
        const diem = tu.reduce((s, w) => s + (x.tn.includes(w) ? 10 : 0) + Math.min(5, x.cn.split(w).length - 1), 0);
        const i = x.cn.indexOf(tu[0]),
          a = Math.max(0, i - 50);
        const doan = i < 0 ? x.chu.slice(0, 110) : (a ? '…' : '') + x.chu.slice(a, i + 90) + '…';
        return { ...x, diem, doan };
      })
      .filter(Boolean)
      .sort((a, b) => b.diem - a.diem)
      .slice(0, 30);
  };

  // Cấp 3: các tiểu mục (h3) của từng mục. Mục đang đọc mở sẵn, mục khác bấm ▸ để mở.
  const moCon = new Set();
  const mucCon = (b, id) => {
    const con = (T.trang[b.id]?.muc || []).filter(m => m[0] == 3),
      mo = b.id == id || moCon.has(b.id);
    const a = `<a href="${link(b.id)}" class="${b.id == id ? 'dang' : ''} ${daDoc[b.id] ? 'roi' : ''}" ${b.id == id ? 'aria-current="page"' : ''}>${esc(b.ten)}</a>`;
    if (!con.length) return `<li>${a}</li>`;
    return `<li class="tl-cha ${mo ? 'mo' : ''}"><div class="tl-dong">${a}<button type="button" class="tl-mocon" data-id="${esc(b.id)}" aria-expanded="${mo}" aria-label="${mo ? 'Thu gọn' : 'Mở'} tiểu mục của ${esc(b.ten)}">▸</button></div>${
      mo
        ? `<ul class="tl-con">${con
            .map(m => `<li><a href="${link(b.id, m[1])}" data-neo="${esc(m[1])}">${esc(m[2])}</a></li>`)
            .join('')}</ul>`
        : ''
    }</li>`;
  };

  const mucLuc = id =>
    T.muc
      .map(
        p =>
          `<section class="tl-phan"><h2>${esc(p.ten)}</h2>${p.chuong
            .map(c => {
              const co = c.bai.some(b => b.id == id),
                xong = c.bai.filter(b => daDoc[b.id]).length;
              return `<details ${co ? 'open' : ''}><summary><span>${c.so ? c.so + '. ' : ''}${esc(c.ten)}</span><small>${xong}/${c.bai.length}</small></summary><ol>${c.bai
                .map(b => mucCon(b, id))
                .join('')}</ol></details>`;
            })
            .join('')}</section>`,
      )
      .join('');

  const ketQua = q => {
    const r = timKiem(q);
    return r.length
      ? `<p class="nho">${r.length} kết quả</p><ul class="tl-kq">${r.map(x => `<li><a href="${link(x.id)}"><b>${esc(x.ten)}</b><small>${esc(x.doan)}</small></a></li>`).join('')}</ul>`
      : '<p class="nho">Không tìm thấy. Thử từ khác, ví dụ "encoder", "Kp", "tay cầm".</p>';
  };

  // ---------- Trang tổng quan: dựng riêng cho dễ nhìn ----------
  const tim = p => T.thuTu.find(x => x.startsWith(p));
  const MO_TA = {
    0: 'MyBipedal là gì và cách đọc tài liệu',
    Q: 'Lái robot trên web, viết chương trình đầu tiên, vận hành robot thật',
    P: 'Thông số, khớp, động cơ, thiết kế chân, in 3D, điện',
    R: 'Danh sách kiểm tra, ID động cơ, điểm 0, IMU, chạy lần đầu, lỗi thường gặp',
    S: 'Thư viện Python, cảm biến, tay cầm, dáng đi if/else',
    M: 'Robot hai tay: đổi chân thành tay, tay kẹp, các bài tập trong mô phỏng',
    9: 'Mẫu môi trường chạy được trên CPU và so sánh các lựa chọn',
    N: 'Toán, vật lý và lý thuyết RL dùng trong cả giáo trình',
    1: 'Cài Isaac Lab, kho huấn luyện, kho deploy, MuJoCo',
    2: 'URDF, MJCF, khối lượng và quán tính',
    3: 'Thả robot vào mô phỏng: nó đổ sụp',
    4: 'Kp, Kd, giới hạn mô-men, máy trạng thái',
    5: 'Lệnh, hành động, quan sát, phần thưởng',
    6: 'Chạy PPO và đọc TensorBoard',
    7: 'Chạy thử chính sách, xuất ONNX',
    8: 'Chạy chính sách bằng C++ và AimRT, lái bằng tay cầm',
    '': 'Bảng tra, lệnh nhanh, thuật ngữ, cần kiểm chứng',
  };
  const LO_TRINH = [
    {
      ten: 'Tôi muốn dùng thử',
      mo: 'Lái robot và viết chương trình ngay trên trình duyệt.',
      ds: [
        ['Q.1', 'Lái robot trên trình duyệt'],
        ['Q.2', 'Chương trình đầu tiên'],
        ['S.2', 'Danh sách hàm'],
      ],
    },
    {
      ten: 'Tôi muốn làm robot',
      mo: 'Thông số, động cơ, thiết kế chân, in 3D, đấu nối và vận hành.',
      ds: [
        ['P.1', 'Thông số kỹ thuật'],
        ['P.4', 'Thiết kế chân'],
        ['P.7', 'Điện và truyền thông'],
        ['M.2', 'Đổi chân thành tay'],
        ['R.1', 'Danh sách kiểm tra trước khi chạy'],
        ['Q.3', 'Vận hành robot thật'],
      ],
    },
    {
      ten: 'Tôi muốn huấn luyện robot',
      mo: 'Chọn môi trường, cài đặt, huấn luyện rồi chạy Sim2Sim.',
      ds: [
        ['9.1', 'Chọn môi trường'],
        ['5.1', 'Học tăng cường và PPO'],
        ['6.3', 'Chạy huấn luyện'],
        ['8.5', 'Chạy trên MuJoCo'],
      ],
    },
  ];
  const tongQuan = html => {
    const tong = T.thuTu.length,
      xong = T.thuTu.filter(x => daDoc[x]).length,
      tiep = T.thuTu.find(x => !daDoc[x]) || T.thuTu[0];
    const pt = Math.round((xong / tong) * 100);
    const iHr = html.indexOf('<hr>'),
      sau = iHr < 0 ? html : html.slice(iHr + 4);
    const iMl = sau.indexOf('<h2 id="muc-luc">'),
      iHr2 = sau.indexOf('<hr>', iMl);
    const hinh = iMl < 0 ? '' : sau.slice(0, iMl),
      khuon = iMl < 0 ? sau : sau.slice(iHr2 + 4);
    // Mục lục kiểu sách: trái là chương, phải là từng mục. Mục lớn chỉ có một chương thì không lặp lại tên ở tiêu đề
    const hang = c => {
      const x = c.bai.filter(b => daDoc[b.id]).length;
      return `<section class="tq-hang"><div><h3>${c.so ? `<span>${c.so}</span>` : ''}${esc(c.ten)}</h3><p>${esc(MO_TA[c.so] || '')}</p>${x ? `<small>Đã đọc ${x}/${c.bai.length}</small>` : ''}</div>
        <ol>${c.bai
          .map(b => {
            const m = b.ten.match(/^([A-Z0-9]+(?:\.\d+)?)\.?\s+(.+)$/);
            return `<li><a href="${link(b.id)}" class="${daDoc[b.id] ? 'roi' : ''}"><span>${m ? m[1] : ''}</span>${esc(m ? m[2] : b.ten)}</a></li>`;
          })
          .join('')}</ol></section>`;
    };
    return `<header class="tq-dau">
        <h1>Tài liệu MyBiRobot</h1>
        <p class="tq-mo">Tài liệu kỹ thuật của robot hai chân MyBipedal và robot hai tay MyBimanual: phần cứng, lập trình bằng Python, và quy trình dạy robot bằng học tăng cường.</p>
        <div class="hang tl-mo"><a class="nut" href="${link(xong ? tiep : T.thuTu[0])}">${xong ? 'Đọc tiếp' : 'Đọc từ đầu'}</a><a class="nut phu" href="${link(tim('S.2'))}">Danh sách hàm</a></div>
        <div class="tq-tiendo" aria-label="Tiến độ đọc"><span class="tq-tien"><i style="width:${pt}%"></i></span><small>${xong ? `Đã đọc ${xong}/${tong} mục (${pt}%)` : 'Tiến độ đọc được lưu trên trình duyệt này'}</small></div>
      </header>
      <h2 class="tq-h">Bạn cần gì?</h2>
      <div class="tq-lo">${LO_TRINH.map(
        l =>
          `<section class="tq-lt"><h3>${l.ten}</h3><p>${l.mo}</p><ol>${l.ds
            .map(([p, ten]) => {
              const i = tim(p);
              return i ? `<li><a href="${link(i)}">${ten}</a></li>` : '';
            })
            .join('')}</ol></section>`,
      ).join('')}</div>
      <h2 class="tq-h">Mục lục</h2>
      <div class="tq-ml">${T.muc.map(p => (p.chuong.length > 1 ? `<h2 class="tq-phan">${esc(p.ten)}</h2><div class="tl-than tq-hinh">${hinh}</div>${p.chuong.map(hang).join('')}` : hang(p.chuong[0]))).join('')}</div>
      <h2 class="tq-h">Hai kho mã nguồn</h2>
      <p class="tq-phu">Mọi con số, tên file và tham số trong tài liệu đều lấy từ hai kho này. Đường dẫn trong tài liệu tính từ gốc của từng kho.</p>
      <div class="tq-kho">
        <a class="tq-k" href="https://github.com/mybirobot/mybipedal_rl_lab" target="_blank" rel="noopener"><b>Mybipedal_rl_lab</b><span>Huấn luyện chính sách đi bằng PPO trên Isaac Lab</span><small><i>Python</i><code>@1dadd48</code></small></a>
        <a class="tq-k" href="https://github.com/mybirobot/Mybipedal-deploy" target="_blank" rel="noopener"><b>Mybipedal-deploy</b><span>Chạy chính sách trên MuJoCo hoặc robot thật, dùng middleware AimRT</span><small><i>C++20</i><code>@6032fdf</code></small></a>
      </div>
      <div class="tl-than">${khuon}</div>`;
  };

  // ---------- Chú thích từ khó: gạch chân lần xuất hiện đầu tiên của mỗi thuật ngữ, rê chuột hoặc chạm để xem ----------
  const TU = T.tu || [],
    SOTAY = {};
  (window.THUATNGU || []).forEach(t => {
    SOTAY[t.id] = t;
  });
  const laVietTat = m => /^[A-Z0-9]{2,6}$/.test(m);
  const theoMau = new Map(); // mẫu (chữ thường) → thuật ngữ
  TU.forEach((t, i) =>
    t.mau.forEach(m => {
      const k = m.toLowerCase();
      if (!theoMau.has(k)) theoMau.set(k, i);
    }),
  );
  const tatCaMau = [...new Set(TU.flatMap(t => t.mau))].sort((a, b) => b.length - a.length);
  const reTu = tatCaMau.length
    ? new RegExp(
        `(?<![\\p{L}\\p{N}_])(${tatCaMau.map(m => m.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})(?![\\p{L}\\p{N}_])`,
        'giu',
      )
    : null;
  const BO_QUA = 'PRE,CODE,A,H1,H2,H3,H4,SVG,BUTTON,SUMMARY,TH,SCRIPT,STYLE,LABEL,INPUT,FIGCAPTION';
  function chuThich(goc, idTrang) {
    if (!reTu || /^G-/.test(idTrang)) return;
    const daCo = new Set(),
      nut = [];
    const di = document.createTreeWalker(goc, NodeFilter.SHOW_TEXT, {
      acceptNode: n => {
        for (let p = n.parentElement; p && p != goc; p = p.parentElement)
          if (
            BO_QUA.includes(p.tagName) ||
            p.classList.contains('tuongtac') ||
            p.classList.contains('nhan') ||
            p.classList.contains('tu-tl')
          )
            return NodeFilter.FILTER_REJECT;
        return n.nodeValue.trim().length > 1 ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      },
    });
    while (di.nextNode()) nut.push(di.currentNode);
    for (const n of nut) {
      const s = n.nodeValue;
      reTu.lastIndex = 0;
      let m,
        cuoi = 0,
        manh = null;
      while ((m = reTu.exec(s))) {
        const k = m[1],
          i = theoMau.get(k.toLowerCase());
        if (i == null || daCo.has(i)) continue;
        const goc_ = TU[i].mau.find(x => x.toLowerCase() == k.toLowerCase());
        if (laVietTat(goc_) && k !== goc_) continue; // viết tắt phải đúng chữ hoa
        if (TU[i].muc == idTrang && !TU[i].st) continue; // đang ở chính mục định nghĩa, không có thêm gì để xem
        daCo.add(i);
        manh = manh || document.createDocumentFragment();
        manh.append(s.slice(cuoi, m.index));
        const sp = document.createElement('span');
        sp.className = 'tu-tl';
        sp.tabIndex = 0;
        sp.setAttribute('role', 'button');
        sp.dataset.tu = i;
        sp.textContent = k;
        manh.append(sp);
        cuoi = m.index + k.length;
      }
      if (manh) {
        manh.append(s.slice(cuoi));
        n.replaceWith(manh);
      }
    }
  }
  let oTu = null,
    tuDang = null,
    henDong = 0,
    henMo = 0;
  const dongTu = () => {
    clearTimeout(henMo);
    if (oTu) oTu.hidden = true;
    tuDang?.setAttribute('aria-expanded', 'false');
    tuDang = null;
  };
  function moTu(sp, idTrang) {
    clearTimeout(henDong);
    if (tuDang == sp && !oTu.hidden) return;
    if (!oTu) {
      oTu = document.createElement('div');
      oTu.className = 'tu-o';
      oTu.id = 'tu-o';
      oTu.setAttribute('role', 'tooltip');
      document.body.append(oTu);
      oTu.addEventListener('mouseenter', () => clearTimeout(henDong));
      oTu.addEventListener('mouseleave', () => {
        henDong = setTimeout(dongTu, 250);
      });
    }
    tuDang?.setAttribute('aria-expanded', 'false');
    const t = TU[sp.dataset.tu],
      s = t.st && SOTAY[t.st],
      ten = T.trang[t.muc]?.ten;
    oTu.innerHTML = `<p class="tu-dau"><b>${esc(t.vi)}</b>${t.en && t.en != t.vi ? `<small lang="en">${esc(t.en)}</small>` : ''}</p>
      ${
        s
          ? `<p>${esc(s.tom)}</p>${s.pt ? `<p class="tu-sau">${esc(s.pt)}</p>` : ''}${s.vd ? `<p class="tu-vd"><b>Trên robot:</b> ${esc(s.vd)}</p>` : ''}${s.nham ? `<p class="tu-nham"><b>Dễ nhầm:</b> ${esc(s.nham)}</p>` : ''}`
          : `<p>${esc(t.giai || 'Xem giải thích ở mục chính.')}</p>`
      }
      ${s && !s.vd && t.giai && t.giai != s.tom ? `<p class="tu-vd"><b>Trong dự án:</b> ${esc(t.giai)}</p>` : ''}
      <p class="tu-lk">${t.muc && t.muc != idTrang && ten ? `<a href="${link(t.muc)}">Đọc kỹ: ${esc(ten)}</a>` : ''}${s ? `<a href="#/so-tay/${esc(t.st)}">Sổ tay</a>` : ''}<a href="${link(T.thuTu.find(x => x.startsWith('G-')) || '')}">Bảng thuật ngữ</a></p>`;
    oTu.hidden = false;
    tuDang = sp;
    sp.setAttribute('aria-expanded', 'true');
    sp.setAttribute('aria-describedby', 'tu-o');
    const r = sp.getBoundingClientRect(),
      w = oTu.offsetWidth,
      h = oTu.offsetHeight;
    oTu.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + 'px';
    const day = document.querySelector('.day')?.offsetHeight || 0,
      dinh = document.querySelector('.top')?.offsetHeight || 0;
    oTu.style.top =
      (r.bottom + h + 12 < innerHeight - day ? r.bottom + 6 : Math.max(dinh + 8, r.top - h - 6)) + scrollY + 'px';
  }
  function ganTu(goc, idTrang) {
    const huy = new AbortController(),
      o = { signal: huy.signal },
      moChuot = matchMedia('(hover: hover)').matches;
    goc.addEventListener(
      'mouseover',
      e => {
        const sp = e.target.closest?.('.tu-tl');
        if (!sp || !moChuot) return;
        clearTimeout(henDong);
        clearTimeout(henMo);
        henMo = setTimeout(() => moTu(sp, idTrang), 180);
      },
      o,
    );
    goc.addEventListener(
      'mouseout',
      e => {
        const sp = e.target.closest?.('.tu-tl');
        if (!sp || !moChuot) return;
        clearTimeout(henMo);
        henDong = setTimeout(dongTu, 250);
      },
      o,
    );
    goc.addEventListener(
      'click',
      e => {
        const sp = e.target.closest('.tu-tl');
        if (!sp) return;
        e.preventDefault();
        tuDang == sp && !oTu.hidden ? dongTu() : moTu(sp, idTrang);
      },
      o,
    );
    goc.addEventListener(
      'keydown',
      e => {
        const sp = e.target.closest('.tu-tl');
        if (sp && (e.key == 'Enter' || e.key == ' ')) {
          e.preventDefault();
          moTu(sp, idTrang);
        }
      },
      o,
    );
    document.addEventListener(
      'click',
      e => {
        if (oTu && !oTu.hidden && !e.target.closest('.tu-tl') && !oTu.contains(e.target)) dongTu();
      },
      o,
    );
    document.addEventListener(
      'keydown',
      e => {
        if (e.key == 'Escape' && oTu && !oTu.hidden) {
          const sp = tuDang;
          dongTu();
          sp?.focus();
        }
      },
      o,
    );
    return () => {
      huy.abort();
      dongTu();
    };
  }

  let qCu = '',
    donDep = null;
  const don = () => {
    if (donDep) donDep();
    donDep = null;
  };
  addEventListener('hashchange', () => {
    if (!location.hash.startsWith('#/tai-lieu')) don();
  });
  window.trangTaiLieu = (app, id = '', neo = '') => {
    don();
    id = decodeURIComponent(id || '');
    neo = decodeURIComponent(neo || '');
    const t = T.trang[id];
    if (!t) {
      app.innerHTML = `<div class="hep"><h1>Không có mục này</h1><p><a href="${link('')}">Về trang tổng quan tài liệu</a></p></div>`;
      return;
    }
    const vt = viTri[id],
      k = T.thuTu.indexOf(id),
      truoc = k > 0 ? T.thuTu[k - 1] : k == 0 ? '' : null,
      sau = T.thuTu[k + 1];
    const tenT = x => (x === '' ? 'Tổng quan' : T.trang[x].ten);
    const duong = vt
      ? `<a href="${link('')}">Tài liệu</a> / ${esc(vt.p.ten.replace(/^PHẦN\s+[IVX]+:\s*/i, ''))}${/^\d/.test(vt.c.so) ? ' / Chương ' + vt.c.so : ''}`
      : 'Tài liệu';
    const trenTrang = t.muc.filter(m => m[0] <= 3);
    app.innerHTML = `<div class="lop tl${vt ? ' tl-ba' : ''}"><article class="noi ${vt ? '' : 'tq'}">
      ${
        vt
          ? `<p class="duong">${duong}</p><h1>${esc(t.ten)}</h1>
      <p class="phu1">Mục ${k + 1} trên ${T.thuTu.length}${daDoc[id] ? ' · <span class="tl-roi">Đã đọc</span>' : ''}</p>
      ${trenTrang.length > 3 ? `<details class="tl-tren"><summary>Trên trang này</summary><ol>${trenTrang.map(m => `<li class="c${m[0]}"><a href="${link(id, m[1])}">${esc(m[2])}</a></li>`).join('')}</ol></details>` : ''}
      <div class="tl-than">${t.html}</div>`
          : tongQuan(t.html)
      }
      ${vt ? `<p class="tl-danh"><label><input type="checkbox" ${daDoc[id] ? 'checked' : ''}> Đánh dấu đã đọc mục này</label></p>` : ''}
      <nav class="tl-chuyen" aria-label="Chuyển mục">${truoc !== null && truoc !== undefined ? `<a href="${link(truoc)}"><small>Mục trước</small>${esc(tenT(truoc))}</a>` : '<span></span>'}${sau ? `<a class="sau" href="${link(sau)}"><small>Mục tiếp</small>${esc(tenT(sau))}</a>` : ''}</nav>
    </article>
    ${vt && trenTrang.length > 1 ? `<nav class="tl-phai" aria-label="Trên trang này"><b>Trên trang này</b><ol>${trenTrang.map(m => `<li class="c${m[0]}"><a href="${link(id, m[1])}" data-neo="${esc(m[1])}">${esc(m[2])}</a></li>`).join('')}</ol><button type="button" class="tl-in">In trang này</button></nav>` : ''}
    <aside class="ben" id="ben"><header><b>Mục lục tài liệu</b><button type="button" class="nut phu nhonho dong">Đóng</button></header>
      <form class="tl-tim" role="search"><input type="search" placeholder="Tìm trong tài liệu (không cần dấu)" aria-label="Tìm trong tài liệu" value="${esc(qCu)}"></form>
      <nav aria-label="Mục lục tài liệu"><a class="tl-tq ${id === '' ? 'dang' : ''}" href="${link('')}">Tổng quan và mục lục</a><div class="tl-ds"></div></nav>
    </aside></div>
    <footer class="day"><button type="button" class="nut phu moben">Mục lục</button><p class="nhac"></p>${truoc !== null && truoc !== undefined ? `<a class="nut phu" href="${link(truoc)}">Mục trước</a>` : ''}${sau ? `<a class="nut" href="${link(sau)}">Mục tiếp</a>` : ''}</footer>`;

    const ben = $('#ben', app),
      ds = $('.tl-ds', ben),
      o = $('.tl-tim input', ben);
    const ve = () => {
      ds.innerHTML = qCu.trim() ? ketQua(qCu) : mucLuc(id);
    };
    ve();
    ds.addEventListener('click', e => {
      const n = e.target.closest('.tl-mocon');
      if (!n) return;
      e.preventDefault();
      e.stopPropagation();
      const i = n.dataset.id;
      if (i == id) {
        const li = n.closest('li');
        li.classList.toggle('dong-lai');
        n.setAttribute('aria-expanded', !li.classList.contains('dong-lai'));
        return;
      }
      moCon.has(i) ? moCon.delete(i) : moCon.add(i);
      ve();
    });
    // Tô sáng tiểu mục đang nằm trên màn hình
    let quan = null;
    if (vt && 'IntersectionObserver' in window) {
      const hs = $$('.tl-than :is(h2,h3)[id]', app),
        thay = new Map();
      const dat = () => {
        const dang = hs.filter(h => h.getBoundingClientRect().top < innerHeight * 0.35).pop() || hs[0];
        $$('.tl-phai a', app).forEach(x => x.classList.toggle('dang-xem', !!dang && x.dataset.neo == dang.id));
        $$('.tl-con a', ds).forEach(x =>
          x.classList.toggle(
            'dang-xem',
            !!dang && x.dataset.neo == dang.id && x.closest('.tl-cha')?.querySelector('a[aria-current]'),
          ),
        );
      };
      quan = new IntersectionObserver(dat, { rootMargin: '0px 0px -60% 0px' });
      hs.forEach(h => quan.observe(h));
      dat();
    }
    o.oninput = () => {
      qCu = o.value;
      ve();
    };
    $('.tl-tim', ben).onsubmit = e => {
      e.preventDefault();
      const a = $('.tl-kq a', ds);
      if (a) location.hash = a.getAttribute('href');
    };
    $('.moben', app).onclick = () => ben.classList.toggle('mo');
    $('.dong', ben).onclick = () => {
      ben.classList.remove('mo');
      $('.moben', app).focus();
    };
    ben.addEventListener('click', e => {
      const a = e.target.closest('a');
      if (!a) return;
      ben.classList.remove('mo');
      const neo = a.dataset.neo,
        h = neo && a.closest('.tl-cha')?.querySelector('a[aria-current]') && document.getElementById(neo);
      if (h) {
        e.preventDefault();
        history.replaceState(null, '', a.getAttribute('href'));
        h.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
    const phai = $('.tl-phai', app);
    if (phai) {
      $('.tl-in', phai).onclick = () => print();
      phai.addEventListener('click', e => {
        const a = e.target.closest('a[data-neo]'),
          h = a && document.getElementById(a.dataset.neo);
        if (!h) return;
        e.preventDefault();
        history.replaceState(null, '', a.getAttribute('href'));
        h.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
      });
    }
    const hop = $('.tl-danh input', app);
    const danhDau = () => {
      if (hop.checked) daDoc[id] = 1;
      else delete daDoc[id];
      luu();
      ve();
      const r = $('.phu1', app);
      if (r)
        r.innerHTML = `Mục ${k + 1} trên ${T.thuTu.length}${hop.checked ? ' · <span class="tl-roi">Đã đọc</span>' : ''}`;
    };
    // Người đọc tự kéo tới cuối mục thì đánh dấu đã đọc. Nhảy bằng mục lục không tính; đã bỏ dấu bằng tay thì không đánh dấu lại trong lần mở này
    let donCuoi = null;
    if (hop) {
      hop.onchange = () => {
        donCuoi?.();
        danhDau();
      };
      if (!daDoc[id] && 'IntersectionObserver' in window) {
        let tuKeo = false,
          thayCuoi = false,
          hen = 0;
        const xet = () => {
          if (tuKeo && thayCuoi && !hop.checked) {
            donCuoi();
            hop.checked = true;
            danhDau();
            $('.tl-danh', app).classList.add('vua-xong');
          }
        };
        const keo = e => {
          if (
            e.target.closest?.('.ben,.top') ||
            (e.type == 'keydown' && !['ArrowDown', 'PageDown', 'End', ' '].includes(e.key)) ||
            (e.type == 'pointerdown' && e.target != document.documentElement)
          )
            return;
          tuKeo = true;
          xet();
        };
        const SK = ['wheel', 'touchmove', 'keydown', 'pointerdown'],
          cuoi = new IntersectionObserver(
            e => {
              thayCuoi = e[e.length - 1].isIntersecting;
              xet();
            },
            { rootMargin: '0px 0px -56px 0px' },
          );
        SK.forEach(x => addEventListener(x, keo, { passive: true }));
        cuoi.observe($('.tl-danh', app));
        // mục ngắn nằm gọn trong một màn hình, không có gì để kéo: tính là đọc xong sau 5 giây
        hen = setTimeout(() => {
          if (document.documentElement.scrollHeight <= innerHeight + 4) {
            tuKeo = true;
            xet();
          }
        }, 5000);
        donCuoi = () => {
          clearTimeout(hen);
          cuoi.disconnect();
          SK.forEach(x => removeEventListener(x, keo));
        };
      }
    }

    // Nút chép lệnh cho khối code
    $$('.tl-than pre', app).forEach(pre => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'tl-chep';
      b.textContent = 'Chép';
      b.onclick = () =>
        navigator.clipboard?.writeText(($('code', pre) || pre).textContent).then(() => {
          b.textContent = 'Đã chép';
          setTimeout(() => (b.textContent = 'Chép'), 1500);
        });
      pre.append(b);
    });

    const donTT = window.TLTT ? TLTT.gan($('.tl-than', app)) : null;
    let donTu = null;
    if (vt) {
      const than = $('.tl-than', app);
      chuThich(than, id);
      donTu = ganTu(than, id);
    }
    donDep = () => {
      if (donTT) donTT();
      if (quan) quan.disconnect();
      donCuoi?.();
      donTu?.();
    };
    const dangO = $('a.dang', ben);
    if (dangO) {
      const r = dangO.getBoundingClientRect(),
        k = ben.getBoundingClientRect();
      if (r.bottom > k.bottom || r.top < k.top) ben.scrollTop += r.top - k.top - k.height / 3;
    }
    const dich = neo && document.getElementById(neo);
    if (dich) dich.scrollIntoView();
    else scrollTo(0, 0);
  };
})();
