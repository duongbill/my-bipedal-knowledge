// Bài do giáo viên soạn trên web (trang Giáo viên / Bài tôi soạn). File này đổi nội dung đã lưu (nd) thành một bài trong BAILT và KIENTHUC.KT.
// Mọi chữ giáo viên nhập đều được thoát ký tự HTML; chỉ nhận vài kí hiệu trình bày (xem khoi_). Điều kiện chấm chọn trong DK, không nhận mã.
// nd: { ten, cap, mon, tom, kt, doan, hinh: {loai, ten, url, mota}, thu, hoi[], nho, dudoan: {q, dv}, doLa, kieu, canh, de, dk: [{k, a, b, c}], goc, giu: [số thứ tự], ma, khoi, goi[], mo, phieu[], khen, ket, tiep[] }
(() => {
  const esc = s =>
    String(s ?? '').replace(
      /[&<>"']/g,
      c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    );
  const chu = (x, n = 300) => (typeof x == 'string' ? x.slice(0, n).trim() : ''),
    so = (x, macDinh = 0) => {
      const v = typeof x == 'string' ? parseFloat(x.replace(/[−–]/g, '-').replace(',', '.')) : x;
      return Number.isFinite(v) ? v : macDinh;
    },
    ds = (x, n = 30) => (Array.isArray(x) ? x.slice(0, n) : []);
  const vn = x => String(+(+x).toFixed(3)).replace('.', ',').replace('-', '−'),
    boDau = s =>
      String(s)
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/g, 'd');
  const CAP = { 'tieu-hoc': 'Tiểu học', thcs: 'THCS', thpt: 'THPT' };

  /* ---------- kí hiệu trình bày <-> HTML ---------- */
  // Trong dòng: **đậm**, `code`, x^{2}, x_{1}, [chữ](https://...)
  const dong = s =>
    esc(s)
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
      .replace(/\^\{([^{}]{1,60})\}/g, '<sup>$1</sup>')
      .replace(/_\{([^{}]{1,60})\}/g, '<sub>$1</sub>')
      .replace(
        /\[([^\]]+)\]\((https:\/\/[^\s)]+|#\/[^\s)]*)\)/g,
        '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>',
      );
  // Theo dòng: dòng trống ngắt đoạn; "- " gạch đầu dòng; "1. " danh sách số; "= " công thức; "## " đề mục; "| a | b |" bảng, dòng đầu là tiêu đề
  function khoi_(s) {
    const L = chu(s, 12000).split(/\r?\n/),
      r = [];
    let i = 0;
    const lay = re => {
      const a = [];
      while (i < L.length && re.test(L[i])) a.push(L[i++].replace(re, ''));
      return a;
    };
    while (i < L.length) {
      const l = L[i];
      if (!l.trim()) i++;
      else if (/^\s*[-•] /.test(l))
        r.push(
          `<ul>${lay(/^\s*[-•] /)
            .map(x => `<li>${dong(x)}</li>`)
            .join('')}</ul>`,
        );
      else if (/^\s*\d+[.)] /.test(l))
        r.push(
          `<ol>${lay(/^\s*\d+[.)] /)
            .map(x => `<li>${dong(x)}</li>`)
            .join('')}</ol>`,
        );
      else if (/^\s*= /.test(l))
        r.push(
          `<p class="kt-ct">${lay(/^\s*= /)
            .map(dong)
            .join('<br>')}</p>`,
        );
      else if (/^\s*## /.test(l)) {
        r.push(`<h3>${dong(l.replace(/^\s*## /, ''))}</h3>`);
        i++;
      } else if (/^\s*\|/.test(l)) {
        const b = lay(/^\s*\|/).map(x => x.replace(/\|\s*$/, '').split('|'));
        r.push(
          `<div class="cuon"><table>${b.map((h, j) => `<tr>${h.map(o => (j ? `<td>${dong(o.trim())}</td>` : `<th>${dong(o.trim())}</th>`)).join('')}</tr>`).join('')}</table></div>`,
        );
      } else {
        const a = [];
        while (i < L.length && L[i].trim() && !/^\s*([-•] |\d+[.)] |= |## |\|)/.test(L[i])) a.push(L[i++]);
        r.push(`<p>${a.map(dong).join('<br>')}</p>`);
      }
    }
    return r.join('');
  }
  // Bài có sẵn của web viết bằng HTML: đổi ngược về kí hiệu để giáo viên sửa được
  function veChu(html) {
    const d = new DOMParser().parseFromString(`<div>${html || ''}</div>`, 'text/html').body.firstChild;
    const t = n => {
      if (n.nodeType == 3) return n.data.replace(/\s+/g, ' ');
      if (n.nodeType != 1) return '';
      const c = () => [...n.childNodes].map(t).join(''),
        T = n.tagName;
      if (T == 'B' || T == 'STRONG') return `**${c()}**`;
      if (T == 'CODE' || T == 'KBD') return '`' + c() + '`';
      if (T == 'SUP') return `^{${c()}}`;
      if (T == 'SUB') return `_{${c()}}`;
      if (T == 'BR') return n.parentNode.className == 'kt-ct' ? '\n= ' : '\n';
      if (T == 'A') {
        const h = n.getAttribute('href') || '';
        return /^(https:|#\/)/.test(h) ? `[${c()}](${h})` : c();
      }
      if (T == 'P') return `\n\n${n.className == 'kt-ct' ? '= ' : ''}${c().trim()}\n\n`;
      if (/^H\d$/.test(T)) return `\n\n## ${c().trim()}\n\n`;
      if (T == 'UL' || T == 'OL')
        return (
          '\n\n' +
          [...n.children]
            .map(
              (x, i) =>
                (T == 'UL' ? '- ' : `${i + 1}. `) +
                t(x)
                  .trim()
                  .replace(/\s*\n\s*/g, ' '),
            )
            .join('\n') +
          '\n\n'
        );
      if (T == 'TABLE')
        return (
          '\n\n' +
          [...n.querySelectorAll('tr')]
            .map(r => '| ' + [...r.children].map(o => t(o).trim()).join(' | ') + ' |')
            .join('\n') +
          '\n\n'
        );
      return c();
    };
    return t(d)
      .replace(/[ \t]+\n/g, '\n')
      .replace(/\n[ \t]+/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }

  /* ---------- điều kiện web tự chấm ---------- */
  const LENH = {
    di: 'đi theo tốc độ (walk)',
    khoang_cach: 'đo khoảng cách (get_distance)',
    imu: 'đọc cảm biến nghiêng (get_imu)',
    goc: 'đọc góc khớp (get_joint_position)',
    toc_do: 'đọc tốc độ khớp (get_joint_velocity)',
    momen: 'đọc mô-men khớp (get_joint_torque)',
    khop: 'đặt góc khớp (set_joint_command)',
    tay_cam: 'đọc tay cầm (get_joystick_command)',
  };
  // Code sinh từ khối có kèm hàm phụ trợ (def ...): bỏ đi để chỉ xét phần học sinh ghép
  const maHS = X =>
      /__khoi__\(/.test(X.ma)
        ? X.ma.replace(/^(async )?def .*\n(?:[ \t]+.*\n|\n(?=[ \t]))*/gm, '')
        : X.ma.replace(/#.*$/gm, ''),
    soIn = n => (n.in.match(/-?\d+(?:\.\d+)?/g) || []).map(Number);
  // o: các ô phải điền [tên, nhãn, đơn vị, mặc định, nhỏ nhất, lớn nhất]. giu: phải đúng suốt buổi chạy
  const DK = {
    vung: { ten: 'Không để robot ngã', o: [], t: () => 'Không để robot ngã', f: () => S => !S.nga, giu: 1 },
    dich: { ten: 'Tới vùng xanh', o: [], t: () => 'Tới vùng xanh', f: () => S => S.toiDich() },
    xa: {
      ten: 'Tiến về phía trước ít nhất … m',
      o: [['a', 'Ít nhất', 'm', 1.5, 0.1, 50]],
      t: d => `Tiến về phía trước ít nhất ${vn(d.a)} m`,
      f: d => S => S.viTri[0] >= d.a,
    },
    duong: {
      ten: 'Đi quãng đường ít nhất … m',
      o: [['a', 'Ít nhất', 'm', 2, 0.1, 50]],
      t: d => `Đi quãng đường ít nhất ${vn(d.a)} m`,
      f: d => S => S.quangDuong >= d.a,
    },
    lech: {
      ten: 'Luôn lệch ngang dưới … cm',
      o: [['a', 'Dưới', 'cm', 15, 1, 300]],
      t: d => `Luôn cách đường thẳng dưới ${vn(d.a)} cm`,
      f: d => S => Math.abs(S.viTri[1]) < d.a / 100,
      giu: 1,
    },
    xoay: {
      ten: 'Xoay được ít nhất … độ',
      o: [['a', 'Ít nhất', 'độ', 90, 5, 3600]],
      t: d => `Xoay được ít nhất ${vn(d.a)} độ`,
      f: d => (S, n, X) => (Math.abs(X.xoayDau) * 180) / Math.PI >= d.a - 8,
    },
    giay: {
      ten: 'Chạy ít nhất … giây',
      o: [['a', 'Ít nhất', 'giây', 5, 0.5, 300]],
      t: d => `Chạy ít nhất ${vn(d.a)} giây`,
      f: d => S => S.t >= d.a,
    },
    thap: {
      ten: 'Hạ thân xuống dưới … m',
      o: [['a', 'Dưới', 'm', 0.32, 0.2, 0.36]],
      t: d => `Hạ thân xuống dưới ${vn(d.a)} m mà không ngã`,
      f: d => S => !S.nga && S.viTri[2] < d.a,
    },
    so: {
      ten: 'In ra một số từ … tới …',
      o: [
        ['a', 'Từ', '', 0, -1e6, 1e6],
        ['b', 'tới', '', 10, -1e6, 1e6],
      ],
      t: d => `In ra một số từ ${vn(d.a)} tới ${vn(d.b)}`,
      f: d => (S, n) => soIn(n).some(x => x >= Math.min(d.a, d.b) && x <= Math.max(d.a, d.b)),
    },
    chu: {
      ten: 'In ra chữ …',
      o: [['c', 'Chữ cần in', '', 'XONG']],
      t: d => `In ra chữ "${d.c}"`,
      f: d => (S, n) => !!d.c && boDau(n.in).includes(boDau(d.c)),
    },
    lenh: {
      ten: 'Dùng lệnh … ít nhất … lần',
      o: [
        ['c', 'Lệnh', '', 'di', LENH],
        ['a', 'ít nhất', 'lần', 1, 1, 5000],
      ],
      t: d => `Dùng lệnh ${LENH[d.c].replace(/ \(.*/, '')} ít nhất ${vn(d.a)} lần`,
      f: d => (S, n) => (n.goi[d.c] || 0) >= d.a,
    },
    lap: {
      ten: 'Dùng vòng lặp',
      o: [],
      t: () => 'Dùng vòng lặp',
      f: () => (S, n, X) => /^\s*(for|while)\b/m.test(maHS(X)),
    },
    neu: {
      ten: 'Dùng câu lệnh "nếu"',
      o: [],
      t: () => 'Dùng câu lệnh "nếu"',
      f: () => (S, n, X) => /^\s*if\b/m.test(maHS(X)),
    },
  };
  const coDK = k => Object.hasOwn(DK, k);
  // Đưa một điều kiện về dạng hợp lệ; null nếu không nhận ra
  function sachDK(d) {
    if (!d || typeof d != 'object' || !coDK(d.k)) return null;
    const r = { k: d.k };
    for (const [n, , , md, x, y] of DK[d.k].o)
      r[n] =
        typeof md == 'number'
          ? Math.max(x, Math.min(y, so(d[n], md)))
          : typeof x == 'object'
            ? Object.hasOwn(x, d[n])
              ? d[n]
              : md
            : chu(d[n], 60);
    return r;
  }
  // Số robot đo được khi đạt bài, để so với dự đoán
  const DO = {
    '': ['Không đo', null],
    xa: ['Khoảng cách tiến được (m)', S => S.viTri[0]],
    duong: ['Quãng đường đã đi (m)', S => S.quangDuong],
    giay: ['Thời gian chạy (giây)', S => S.t],
    xoay: ['Góc đã xoay (độ)', (S, n, X) => (Math.abs(X.xoayDau) * 180) / Math.PI],
    so: ['Số cuối cùng in ra', (S, n) => soIn(n).at(-1) ?? null],
  };
  const CANH = {
      phang: 'Sân phẳng',
      'dich-gan': 'Vùng xanh cách 1,6 m',
      tuong: 'Bức tường phía trước',
      'vat-can': 'Đường vật cản',
      doc: 'Dốc 5 độ',
      'go-ghe': 'Đường gồ ghề',
      bac: 'Bậc thềm 1 cm',
      tron: 'Sàn trơn',
      treo: 'Robot treo trên giá',
      'treo-lac': 'Giá treo nghiêng qua lại',
    },
    CO_DICH = ['dich-gan', 'tuong', 'vat-can', 'doc', 'go-ghe', 'bac'];
  const MO = { '': 'Không mở trang nào', '#/lap-rap': 'Mở trang lắp robot', '#/san-choi': 'Mở sân chơi mô phỏng' },
    KIEU = { khoi: 'Kéo thả', ca: 'Kéo thả hoặc Python', py: 'Gõ Python', phieu: 'Thực hành, điền phiếu' };

  /* ---------- ảnh, video qua đường link ---------- */
  const anh = u => {
    try {
      const x = new URL(chu(u, 600));
      return x.protocol == 'https:' ? x.href : '';
    } catch (e) {
      return '';
    }
  };
  const video = u =>
    (chu(u, 300).match(
      /(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/))([\w-]{11})(?![\w-])/,
    ) || [])[1] || '';
  function minhHoa(h) {
    const mt = esc(chu(h?.mota, 300)),
      a = h?.loai == 'anh' && anh(h.url),
      v = h?.loai == 'video' && video(h.url),
      cap = mt ? `<figcaption>${mt}</figcaption>` : '';
    return a
      ? `<figure class="kt-anh"><img src="${esc(a)}" alt="${mt}" referrerpolicy="no-referrer">${cap}</figure>`
      : v
        ? `<figure class="kt-anh"><iframe src="https://www.youtube-nocookie.com/embed/${v}" title="${mt || 'Video của bài'}" allow="fullscreen" allowfullscreen loading="lazy"></iframe>${cap}</figure>`
        : '';
  }

  /* ---------- nội dung đã lưu -> bài học ---------- */
  const RONG = (cap = 'thcs') => ({
    v: 1,
    ten: '',
    cap,
    mon: '',
    tom: '',
    kt: '',
    doan: '',
    hinh: { loai: '', ten: '', url: '', mota: '' },
    thu: '',
    hoi: [],
    nho: '',
    dudoan: { q: '', dv: '' },
    doLa: '',
    kieu: cap == 'thpt' ? 'py' : cap == 'thcs' ? 'ca' : 'khoi',
    canh: 'phang',
    de: '',
    dk: [{ k: 'vung' }],
    goc: '',
    giu: [],
    ma: 'import math\nimport myrobot_sdk as robot\n\n',
    khoi: null,
    goi: [],
    mo: '',
    phieu: [],
    khen: '',
    ket: '',
    tiep: [],
  });
  const doc = s => {
    try {
      const n = typeof s == 'string' ? JSON.parse(s) : s;
      return { ...RONG(), ...(n && typeof n == 'object' && !Array.isArray(n) ? n : {}) };
    } catch (e) {
      return RONG();
    }
  };
  const laGoc = id => {
    const b = typeof id == 'string' && id && BAILT.find(b => b.id == id && !b.soan);
    return b || null;
  };
  // Câu hỏi: ch (chọn), so (điền số), tu (tự viết, chỉ trong phiếu)
  function cau(h, phieu) {
    if (!h || typeof h != 'object') return null;
    const q = chu(h.q, 600),
      g = chu(h.g, 600);
    if (!q) return null;
    if (h.loai == 'tu') return phieu ? { q: dong(q), tu: 1 } : null;
    if (h.loai == 'so') return { q: dong(q), so: so(h.so), ss: Math.abs(so(h.ss)), dv: esc(chu(h.dv, 30)), g };
    const goc = ds(h.ch, 6),
      c = goc.map(x => chu(x, 200)),
      d = c[h.d];
    const ch = c.filter(Boolean);
    return ch.length > 1 && d ? { q: dong(q), ch, d: ch.indexOf(d), g } : null;
  }
  function dich(id, nd, them = {}) {
    nd = doc(nd);
    const cap = CAP[nd.cap] ? nd.cap : 'thcs',
      kieu = KIEU[nd.kieu] ? nd.kieu : 'ca',
      g = laGoc(nd.goc),
      gk = g && KIENTHUC.KT[g.id],
      cung = g && g.kieu != 'phieu' && kieu != 'phieu';
    const kiem = [
      ...(cung
        ? ds(nd.giu)
            .filter(i => Number.isInteger(i) && g.kiem[i])
            .map(i => g.kiem[i])
        : []),
      ...ds(nd.dk)
        .map(sachDK)
        .filter(Boolean)
        .map(d => ({ t: esc(DK[d.k].t(d)), f: DK[d.k].f(d), ...(DK[d.k].giu ? { giu: 1 } : {}) })),
    ];
    if (kieu != 'phieu' && kiem.every(k => k.giu)) kiem.push({ t: 'Chạy ít nhất 3 giây', f: S => S.t >= 3 }); // nếu chỉ có điều kiện "giữ suốt" thì bài đạt ngay khi bấm Chạy
    const canh = Object.hasOwn(CANH, nd.canh) ? nd.canh : 'phang',
      ke = cung && canh == (g.canh || 'phang') ? g : {};
    const b = {
      id,
      soan: 1,
      tacGia: esc(chu(them.tenGV, 80)),
      cap,
      kieu,
      nhom: 'Bài của thầy cô',
      ten: esc(chu(nd.ten, 120)) || 'Bài chưa đặt tên',
      tom: esc(chu(nd.tom, 300)),
      de: khoi_(nd.de),
      canh,
      kiem,
      goi: ds(nd.goi, 10)
        .map(x => chu(x, 400))
        .filter(Boolean),
      khen: dong(chu(nd.khen, 300)),
      ma: chu(nd.ma, 20000) + '\n',
      khoiS: nd.khoi && typeof nd.khoi == 'object' && nd.khoi.blocks ? nd.khoi : null,
      anh: nd.hinh?.loai == 'anh' ? anh(nd.hinh.url) : '',
      nga: !kiem.some(k => k.t == 'Không để robot ngã') || undefined,
      suKien: ke.suKien,
      luc: ke.luc,
      lai: ke.lai,
      bo: ke.bo && cap == g.cap ? ke.bo : undefined,
    };
    if (kieu == 'phieu') {
      b.mo = nd.mo && Object.hasOwn(MO, nd.mo) ? [nd.mo, MO[nd.mo]] : null;
      b.phieu = ds(nd.phieu)
        .map(h => cau(h, 1))
        .filter(Boolean);
    }
    const mau = nd.hinh?.loai == 'mau' && Object.hasOwn(KIENTHUC.HINH, nd.hinh.ten) ? nd.hinh.ten : null,
      dq = chu(nd.dudoan?.q, 300),
      doLa = Object.hasOwn(DO, nd.doLa) ? nd.doLa : '';
    const kt = {
      mon: chu(nd.mon, 120)
        .split(',')
        .map(x => esc(x.trim()))
        .filter(Boolean),
      ten: esc(chu(nd.kt, 160)) || b.ten,
      doan: khoi_(nd.doan),
      hinh: mau,
      minhHoa: mau ? '' : minhHoa(nd.hinh),
      thu: dong(chu(nd.thu, 400)),
      hoi: ds(nd.hoi)
        .map(h => cau(h))
        .filter(Boolean),
      nho: dong(chu(nd.nho, 300)),
      ket: khoi_(nd.ket) || '<p>Em ghi lại một điều mới học được vào vở.</p>',
      tiep: ds(nd.tiep, 10)
        .map(x => dong(chu(x, 400)))
        .filter(Boolean),
      dudoan: dq ? { q: dong(dq), dv: esc(chu(nd.dudoan.dv, 30)) } : undefined,
      theo: ke.id ? gk.theo : undefined,
      do: DO[doLa][1] || (ke.id && nd.doLa == 'goc' ? gk.do : undefined),
    };
    return { b, kt };
  }
  const go = id => {
    const i = BAILT.findIndex(b => b.id == id && b.soan);
    if (i >= 0) {
      BAILT.splice(i, 1);
      delete KIENTHUC.KT[id];
    }
  };
  function dangKy(id, nd, them) {
    const { b, kt } = dich(id, nd, them);
    go(id);
    KIENTHUC.KT[id] = kt;
    BAILT.push(b);
    return b;
  }

  /* ---------- nhân bản bài có sẵn ---------- */
  async function tuBai(id) {
    const b = laGoc(id),
      k = b && KIENTHUC.KT[id];
    if (!b) return RONG();
    await napKhoi();
    const h = x =>
      x.tu
        ? { loai: 'tu', q: veChu(x.q) }
        : x.ch
          ? { loai: 'ch', q: veChu(x.q), ch: [...x.ch], d: x.d, g: x.g || '' }
          : 'so' in x
            ? { loai: 'so', q: veChu(x.q), so: x.so, ss: x.ss, dv: veChu(x.dv || ''), g: x.g || '' }
            : null;
    return {
      ...RONG(b.cap),
      ten: b.ten + ' (bản của tôi)',
      mon: k.mon.join(', '),
      tom: veChu(b.tom),
      kt: veChu(k.ten),
      doan: veChu(k.doan),
      hinh: { loai: 'mau', ten: k.hinh, url: '', mota: '' },
      thu: veChu(k.thu),
      hoi: k.hoi.map(h).filter(Boolean),
      nho: veChu(k.nho),
      dudoan: { q: veChu(k.dudoan?.q), dv: veChu(k.dudoan?.dv) },
      doLa: k.do ? 'goc' : '',
      kieu: b.kieu,
      canh: b.canh || 'phang',
      de: veChu(b.de),
      dk: [],
      goc: b.id,
      giu: (b.kiem || []).map((_, i) => i),
      ma: b.ma || RONG().ma,
      khoi: KHOIROBOT.dungSan(b.khoi),
      goi: [...(b.goi || [])],
      mo: b.mo?.[0] && Object.hasOwn(MO, b.mo[0]) ? b.mo[0] : '',
      phieu: (b.phieu || []).map(h).filter(Boolean),
      khen: veChu(b.khen),
      ket: veChu(k.ket),
      tiep: k.tiep.map(veChu),
    };
  }

  /* ---------- việc còn thiếu trước khi xuất bản: [số bước, lời nhắc] ---------- */
  function thieu(nd) {
    nd = doc(nd);
    const r = [],
      co = x => !!chu(x, 9999),
      hoi = (d, p, b, t) =>
        ds(d).forEach((h, i) => {
          if (!cau(h, p))
            r.push([
              b,
              `${t} ${i + 1}: cần có câu hỏi${h?.loai == 'ch' ? ', ít nhất hai lựa chọn và chọn đáp án đúng' : ''}.`,
            ]);
          else if (h.loai == 'so' && !Number.isFinite(so(h.so, NaN))) r.push([b, `${t} ${i + 1}: chưa có đáp số.`]);
        });
    if (!co(nd.ten)) r.push([0, 'Chưa đặt tên bài.']);
    if (!co(nd.kt)) r.push([1, 'Chưa ghi kiến thức chính.']);
    if (!co(nd.doan)) r.push([1, 'Chưa có lời giảng.']);
    if (nd.hinh?.loai == 'anh' && !anh(nd.hinh.url)) r.push([1, 'Link ảnh phải bắt đầu bằng https://']);
    if (nd.hinh?.loai == 'video' && !video(nd.hinh.url)) r.push([1, 'Chưa nhận ra link video YouTube.']);
    hoi(nd.hoi, 0, 1, 'Câu hỏi kiến thức');
    if (!co(nd.de)) r.push([2, 'Chưa có đề bài.']);
    if (nd.kieu == 'phieu') {
      if (!ds(nd.phieu).length) r.push([2, 'Phiếu chưa có câu nào.']);
      hoi(nd.phieu, 1, 2, 'Phiếu, câu');
    } else {
      const g = laGoc(nd.goc),
        cd = [
          ...ds(nd.giu).map(i => g?.kiem?.[i]),
          ...ds(nd.dk)
            .map(sachDK)
            .map(d => d && DK[d.k]),
        ].filter(Boolean);
      if (cd.every(k => k.giu))
        r.push([2, 'Cần ít nhất một điều kiện để biết học sinh đã làm xong, ngoài "không ngã" hoặc "lệch ngang".']);
      if (ds(nd.dk).some(d => d.k == 'dich') && !CO_DICH.includes(nd.canh))
        r.push([2, 'Cảnh đang chọn không có vùng xanh, nên không dùng được điều kiện "Tới vùng xanh".']);
    }
    if (!co(nd.ket)) r.push([3, 'Chưa viết phần đúc kết.']);
    return r;
  }

  /* ---------- tra một bài bất kì theo mã: bài lập trình, bài thầy cô soạn, bài lí thuyết "bai:...", trò chơi "choi:..." ---------- */
  const LT = id => {
    for (const c in LOTRINH) for (const x of LOTRINH[c].chang) for (const y of x.bai) if (y.ma == id) return c;
    return 'thcs';
  };
  function tim(id) {
    const [l, m] = String(id).split(':');
    if (l == 'bai' && Object.hasOwn(BAI, m || '')) return { ten: BAI[m].ten, link: '#/bai/' + m, cap: LT(m) };
    if (l == 'choi' && Object.hasOwn(BAICHOI, m || ''))
      return { ten: BAICHOI[m].ten, link: '#/choi/' + m, cap: 'tieu-hoc' };
    const b = BAILT.find(b => b.id == id);
    return b
      ? { ten: b.ten, link: '#/lap-trinh/' + id, cap: b.cap, b, tuCham: b.kieu == 'phieu' && b.phieu.some(h => h.tu) }
      : null;
  }
  // Học sinh làm tới đâu: m = '' chưa làm | 'dang' | 'qua'; luc: lần đạt gần nhất, luc1: lần đạt đầu tiên (bài làm trước khi có mục này thì không có)
  function tienDo(id, hl) {
    hl = hl && typeof hl == 'object' ? hl : {};
    const [l, m] = String(id).split(':');
    if (l == 'bai' && m) {
      const a = ds(hl.lan, 9999).filter(x => x?.id == m),
        d = a.filter(x => x.diem >= 7);
      return {
        m: hl.qua?.[m] ? 'qua' : a.length || hl.xong?.[m]?.length || hl.buoc?.[m] ? 'dang' : '',
        luc: d.at(-1)?.t,
        luc1: d[0]?.t,
        diem: hl.qua?.[m] ?? a.at(-1)?.diem,
      };
    }
    if (l == 'choi' && m) {
      const c = hl[BAICHOI[m]?.khoa];
      return { m: !c ? '' : c.man >= BAICHOI[m].so ? 'qua' : 'dang' };
    }
    const n = hl.lt?.[id];
    return !n || typeof n != 'object' || !Object.keys(n).length
      ? { m: '' }
      : { m: n.qua ? 'qua' : 'dang', luc: n.luc, luc1: n.luc1, n };
  }
  // Gộp tiến độ, nhận xét của thầy cô và hạn nộp thành một trạng thái [mã, chữ]
  function trangThai(id, hl, nx, han) {
    const t = tienDo(id, hl),
      nl = nx?.luc?.toMillis?.() ?? nx?.luc ?? 0;
    if (nx?.kq == 'dat') return ['duyet', 'Thầy cô chấm đạt'];
    if (nx?.kq == 'lam-lai') return t.luc > nl ? ['nop', 'Đã nộp lại'] : ['lai', 'Cần làm lại'];
    if (t.m == 'qua') return han && t.luc1 > han ? ['tre', 'Đạt, nộp trễ'] : ['qua', 'Đã đạt'];
    if (han && Date.now() > han) return ['han', t.m ? 'Quá hạn, đang làm' : 'Quá hạn, chưa làm'];
    return t.m ? ['dang', 'Đang làm'] : ['chua', 'Chưa làm'];
  }
  window.BAISOAN = {
    RONG,
    CAP,
    CANH,
    CO_DICH,
    KIEU,
    MO,
    DK,
    DO,
    LENH,
    esc,
    dong,
    khoi: khoi_,
    veChu,
    doc,
    dich,
    dangKy,
    go,
    tuBai,
    thieu,
    tim,
    tienDo,
    trangThai,
    laGoc,
    minhHoa,
  };
})();
