// Khung chơi chung cho các bài Tiểu học, và bài "Ra lệnh cho robot" (#/choi/ra-lenh/<màn>): lập trình kéo thả kiểu Scratch, mỗi màn một kiến thức, cuối bài có Thử tài.
// Sửa lời nói, bản đồ và câu hỏi ở MAN, HOI. Khối: T = tiến 1 ô, P = quay phải, X = quay trái, L = lặp lại (js/bai-hoc/khoi.js).
// ban: c, r = số cột, số hàng; dau = [cột, hàng, hướng] (hướng 0 lên, 1 phải, 2 xuống, 3 trái); dich = ô có pin; hop = các ô có hộp
// tu: [từ mới, giải thích] hiện khi qua màn. toi: số khối tối đa. goi: lời gợi ý sau hai lần sai
(() => {
  const MAN = [
    {
      ten: 'Đánh thức robot',
      kieu: 'goi',
      loi: 'Suỵt, robot đang ngủ. Em chạm vào robot để gọi bạn ấy dậy nhé!',
      khen: 'Robot dậy rồi! Bạn ấy vui lắm.',
      tu: ['Robot', 'là máy làm việc theo lệnh của con người.'],
    },
    {
      ten: 'Em làm robot',
      kieu: 'theo',
      loi: 'Em đứng dậy, bấm từng nút rồi làm theo robot nhé!',
      khen: 'Giỏi quá! Em và robot vừa làm theo lệnh.',
      tu: ['Lệnh', 'là một việc em bảo robot làm. Mỗi lệnh chỉ là một việc nhỏ.'],
    },
    {
      ten: 'Lệnh tiến',
      kieu: 'bam',
      lenh: 'T',
      loi: 'Robot sắp hết pin. Em bấm "tiến 1 ô" để đưa robot tới cục pin.',
      khen: 'Em bấm 3 lần, robot đi đúng 3 ô.',
      tu: ['Tiến 1 ô', 'robot bước sang ô ngay trước mặt nó.'],
      ban: { c: 1, r: 4, dau: [0, 3, 0], dich: [0, 0] },
    },
    {
      ten: 'Lệnh quay',
      kieu: 'bam',
      lenh: 'XTP',
      loi: 'Cục pin ở góc kia. Em cho robot quay rồi đi tiếp nhé!',
      khen: 'Muốn rẽ thì quay trước, tiến sau.',
      tu: ['Quay phải, quay trái', 'robot xoay tại chỗ, chưa đi sang ô khác.'],
      ban: { c: 3, r: 3, dau: [0, 2, 0], dich: [2, 0] },
    },
    {
      ten: 'Chương trình đầu tiên',
      kieu: 'khoi',
      lenh: 'T',
      loi: 'Em kéo khối "tiến 1 ô", ghép vào dưới khối "khi bấm cờ". Rồi bấm "Chạy".',
      khen: 'Em vừa viết một chương trình đấy!',
      tu: ['Chương trình', 'là nhiều lệnh ghép lại. Robot làm từng lệnh từ trên xuống dưới.'],
      goi: 'Em đếm xem robot phải đi mấy ô.',
      ban: { c: 1, r: 3, dau: [0, 2, 0], dich: [0, 0] },
    },
    {
      ten: 'Đúng thứ tự',
      kieu: 'khoi',
      lenh: 'TPX',
      loi: 'Em lấy ngón tay dò đường, rồi ghép khối theo đường đó.',
      khen: 'Đúng thứ tự nên robot tới nơi rồi!',
      tu: ['Thứ tự', 'Đổi chỗ các lệnh thì robot sẽ đi đường khác.'],
      goi: 'Đi tới chỗ rẽ trước, rồi mới quay.',
      ban: { c: 3, r: 3, dau: [2, 2, 0], dich: [0, 1] },
    },
    {
      ten: 'Bắt lỗi',
      kieu: 'khoi',
      lenh: 'TPX',
      san: 'TXTT',
      loi: 'Có một khối bị sai. Bấm "Chạy" xem, rồi kéo khối sai ra và thay khối đúng.',
      khen: 'Em tìm ra lỗi rồi! Kĩ sư cũng làm như vậy.',
      tu: ['Gỡ lỗi', 'là tìm lệnh sai trong chương trình rồi sửa lại cho đúng.'],
      goi: 'Robot cần rẽ về bên nào nhỉ?',
      ban: { c: 3, r: 3, dau: [0, 2, 0], dich: [2, 1] },
    },
    {
      ten: 'Khối lặp lại',
      kieu: 'khoi',
      lenh: 'TL',
      toi: 2,
      loi: 'Đi 4 ô mà chỉ được dùng 2 khối! Em đặt "tiến 1 ô" vào trong khối "lặp lại".',
      khen: 'Chỉ 2 khối mà robot đi được 4 ô!',
      tu: ['Lặp lại', 'làm đi làm lại một việc. Chương trình ngắn hơn nhiều.'],
      goi: 'Em bấm vào con số để đổi số lần lặp.',
      ban: { c: 1, r: 5, dau: [0, 4, 0], dich: [0, 0] },
    },
    {
      ten: 'Lặp rồi rẽ',
      kieu: 'khoi',
      lenh: 'TPXL',
      toi: 5,
      loi: 'Đường dài hơn rồi. Em chỉ được dùng 5 khối thôi nhé!',
      khen: 'Em dùng khối lặp lại rất khéo!',
      tu: ['Chia nhỏ việc', 'Đường dài thì chia thành từng đoạn: đi thẳng, quay, rồi lại đi thẳng.'],
      goi: 'Lặp 3 lần, quay phải, rồi lại lặp 3 lần.',
      ban: { c: 4, r: 4, dau: [0, 3, 0], dich: [3, 0] },
    },
    {
      ten: 'Đi vòng qua hộp',
      kieu: 'khoi',
      lenh: 'TPXL',
      loi: 'Hộp chắn đường rồi! Em tìm cách cho robot đi vòng nhé.',
      khen: 'Tuyệt vời! Em tự tìm được đường đi.',
      tu: ['Lập trình viên', 'là người viết chương trình. Hôm nay em là lập trình viên!'],
      goi: 'Đi lên, đi ngang qua hộp, rồi đi xuống.',
      ban: {
        c: 4,
        r: 3,
        dau: [0, 2, 0],
        dich: [3, 2],
        hop: [
          [1, 2],
          [2, 2],
        ],
      },
    },
    { ten: 'Thử tài', kieu: 'hoi', loi: 'Em trả lời 5 câu nhé. Đúng từ 4 câu là nhận huy hiệu!' },
    {
      ten: 'Bản đồ mới',
      kieu: 'khoi',
      lenh: 'TPXL',
      loi: 'Mỗi lần chơi là một bản đồ khác. Em tìm đường nhé!',
      khen: 'Lại thành công nữa rồi!',
      goi: 'Em đi từng đoạn một nhé.',
      moi: 1,
    },
  ];
  // câu hỏi Thử tài: đáp án đúng viết đầu tiên. ma: chương trình hiện kèm câu hỏi, trả lời xong robot chạy thử trên bản đồ ban
  const HOI = [
    {
      q: 'Chương trình là gì?',
      a: ['Nhiều lệnh ghép theo thứ tự', 'Cục pin của robot', 'Tên của robot'],
      g: 'Robot làm từng lệnh từ trên xuống dưới.',
    },
    {
      q: 'Khối "quay phải" làm robot thế nào?',
      a: ['Xoay sang phải, vẫn ở ô cũ', 'Đi sang ô bên phải', 'Đi lùi một ô'],
      g: 'Quay là xoay tại chỗ. Muốn sang ô khác phải có lệnh tiến.',
      ma: 'P',
      ban: { c: 3, r: 1, dau: [1, 0, 0] },
    },
    {
      q: 'Robot sẽ đi mấy ô?',
      a: ['3 ô', '1 ô', '2 ô'],
      g: '"tiến 1 ô" lặp lại 3 lần là 3 ô.',
      ma: 'L3',
      ban: { c: 1, r: 5, dau: [0, 4, 0] },
    },
    {
      q: 'Chạy xong, robot đứng ở đâu?',
      a: ['Lên 1 ô, sang phải 1 ô', 'Lên 1 ô, sang trái 1 ô', 'Lên thẳng 2 ô'],
      g: 'Robot tiến lên, quay sang phải, rồi tiến thêm 1 ô.',
      ma: 'TPT',
      ban: { c: 3, r: 3, dau: [1, 2, 0] },
    },
    {
      q: 'Robot đi sai đường. Em nên làm gì trước?',
      a: ['Chạy lại, xem sai từ khối nào', 'Bỏ cuộc', 'Thêm thật nhiều khối'],
      g: 'Tìm đúng chỗ sai rồi mới sửa. Đó là gỡ lỗi.',
    },
  ];
  const SO = 11,
    DAT = 4,
    HUONG = [
      [0, -1],
      [1, 0],
      [0, 1],
      [-1, 0],
    ];
  const TEN = { T: 'tiến 1 ô', P: 'quay phải', X: 'quay trái' };
  const HINH = {
    T: '<path d="M12 20V5M5.500 11.500 12 5l6.500 6.500"/>',
    P: '<path d="M6 20v-7a5 5 0 0 1 5-5h8M14.500 3.500 19 8l-4.500 4.500"/>',
    X: '<path d="M18 20v-7a5 5 0 0 0-5-5H5M9.500 3.500 5 8l4.500 4.500"/>',
    chay: '<path d="M7 4.500v15l12-7.500z" fill="currentColor"/>',
    xoa: '<path d="M9 5h11v14H9l-6-7zM12 9.500l5 5M17 9.500l-5 5"/>',
    nghe: '<path d="M4 9.500v5h3.500l4.500 4V5.500l-4.500 4zM15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>',
  };
  const hinh = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${HINH[k]}</svg>`;
  const MAT = [
    ['Chưa thích', 'M8 17c1.500-2.500 6.500-2.500 8 0'],
    ['Bình thường', 'M8 15.500h8'],
    ['Rất vui', 'M7.500 14c1.500 4 7.500 4 9 0'],
  ];

  const khoa = (x, y) => x + ',' + y;
  function duong(b) {
    // đường ngắn nhất tới pin, dùng để gợi ý và để chắc chắn bản đồ chơi được
    const chan = new Set((b.hop || []).map(h => khoa(...h))),
      tu = { [khoa(b.dau[0], b.dau[1])]: null },
      q = [[b.dau[0], b.dau[1]]];
    while (q.length) {
      const [x, y] = q.shift();
      if (x == b.dich[0] && y == b.dich[1]) {
        const ra = [];
        let k = khoa(x, y);
        while (k) {
          ra.unshift(k.split(',').map(Number));
          k = tu[k];
        }
        return ra;
      }
      for (const [a, c] of HUONG) {
        const m = x + a,
          n = y + c,
          k = khoa(m, n);
        if (m >= 0 && n >= 0 && m < b.c && n < b.r && !chan.has(k) && !(k in tu)) {
          tu[k] = khoa(x, y);
          q.push([m, n]);
        }
      }
    }
    return null;
  }
  function lenhCua(b) {
    let d = b.dau[2],
      ra = '';
    const p = duong(b);
    for (let i = 1; i < p.length; i++) {
      const h = HUONG.findIndex(v => v[0] == p[i][0] - p[i - 1][0] && v[1] == p[i][1] - p[i - 1][1]),
        q = (h - d + 4) % 4;
      ra += ['', 'P', 'PP', 'X'][q] + 'T';
      d = h;
    }
    return ra;
  }
  function banMoi() {
    const so = n => Math.floor(Math.random() * n);
    for (;;) {
      const b = { c: 4, r: 3, dau: [so(4), 2, 0], dich: [so(4), so(2)], hop: [] };
      for (let i = 0; i < 3; i++) {
        const h = [so(4), so(3)];
        if (khoa(...h) != khoa(b.dau[0], b.dau[1]) && khoa(...h) != khoa(...b.dich)) b.hop.push(h);
      }
      const p = duong(b);
      if (p && p.length > 3 && lenhCua(b).length <= 9) return b;
    }
  }
  window.CHOI_DUONG = { MAN, HOI, lenhCua };

  // Mỗi bài: MAN, HOI, so (số màn tính điểm), khoa (nơi lưu tiến độ trong st), canh (cảnh 3D), KIEU (các kiểu màn riêng). Bài khác ở js/bai-hoc/choi-nga.js
  (window.BAICHOI = window.BAICHOI || {})['ra-lenh'] = {
    ten: 'Ra lệnh cho robot',
    so: SO,
    khoa: 'c1',
    canh: 'choi',
    MAN,
    HOI,
    huy: 'Lập trình viên nhí',
    biet: 'Em đã biết: lệnh, chương trình, thứ tự, gỡ lỗi và lặp lại.',
    lai: 5,
    tiep: ['Chơi bản đồ mới', '#/choi/ra-lenh/' + (SO + 1)],
    hoiTiep: 'Em muốn chơi thêm bản đồ mới không?',
  };

  window.CHOI = K => {
    let ma = 'ra-lenh',
      BC = BAICHOI[ma],
      MAN = BC.MAN,
      HOI = BC.HOI,
      SO = BC.so;
    const { $, $$, el, nut, st, luu, anhTG, keu, nutAm } = K;
    let c3 = null,
      luot = 0;
    const nho = () => (st[BC.khoa] = st[BC.khoa] || { man: 0 }),
      mo = i => st.gv || i <= nho().man;
    const cho = ms => new Promise(r => setTimeout(r, ms));

    /* đọc lời nói bằng giọng tiếng Việt của máy, nếu máy có */
    // Giọng nam: NamMinh có sẵn trong Edge, An có sẵn trong Windows. Máy chỉ có giọng nữ hoặc không rõ (điện thoại) thì hạ cao độ cho trầm hơn
    const NAM = [/nam\s*minh/i, /\ban\b/i, /\b(male|nam)\b/i],
      laNam = g => NAM.some(r => r.test(g.name));
    const giong = () => {
      const ds = (window.speechSynthesis?.getVoices() || []).filter(v => /^vi/i.test(v.lang));
      for (const r of NAM) {
        const g = ds.find(v => r.test(v.name));
        if (g) return g;
      }
      return ds[0];
    };
    function doc(t) {
      try {
        speechSynthesis.cancel();
        const g = giong();
        if (!g || st.tat) return;
        const u = new SpeechSynthesisUtterance(t);
        u.voice = g;
        u.lang = 'vi-VN';
        u.rate = 0.92;
        u.pitch = laNam(g) ? 1 : 0.6;
        speechSynthesis.speak(u);
      } catch (e) {}
    }

    /* em ngồi yên quá lâu: chỗ cần bấm nhấp nháy, bàn tay chỉ vào hoặc kéo mẫu một khối. Mỗi màn đặt hàm chi() cho biết cần chỉ vào đâu:
   {e: [phần tử nhấp nháy], tay: phần tử bàn tay chỉ vào, keo: [khối, phần tử đích], noi: lời gợi ý} */
    const CHO_NHAC = window.CHOI_CHO || 7000,
      TAY =
        '<svg viewBox="4 2 17 21" aria-hidden="true"><path d="M9 11.240V7.500a2.500 2.500 0 0 1 5 0v5.500h.5c.2 0 .4 0 .54.110l4.540 2.260c.5.220.9.760.9 1.380l-.77 5.470c-.1.730-.7 1.280-1.440 1.280h-6.790c-.4 0-.8-.170-1.060-.440L4.500 18.120l.8-.8c.3-.3.650-.35 1.030-.300L9 17.600z"/></svg>';
    let chi = null,
      dangDien = 0,
      henN = 0,
      tay = null,
      daDoc = false;
    function anNhac() {
      clearTimeout(henN);
      tay?.remove();
      tay = null;
      $$('.choi-nhac').forEach(x => x.classList.remove('choi-nhac'));
    }
    function henNhac() {
      anNhac();
      if (c3) henN = setTimeout(hienNhac, CHO_NHAC);
    }
    function hienNhac() {
      if (!c3) return;
      const t =
        document.hidden || dangDien || $('.kb-chay.dang') || $('.kb-keo')
          ? null
          : $('.choi-xong .choi-hang a')
            ? { tay: $('.choi-xong .choi-hang a') }
            : chi?.();
      if (!t) return henNhac();
      if (t.noi) {
        $('.choi-loi p').textContent = t.noi;
        doc(t.noi);
      } else if (!daDoc) doc($('.choi-loi p').textContent);
      daDoc = true;
      const e = t.e || [t.tay || t.keo[0]];
      (t.tay || e[0]).scrollIntoView({ block: 'nearest' });
      e.forEach(x => x.classList.add('choi-nhac'));
      if (!t.tay && !t.keo) return;
      tay = el(TAY, 'choi-tay');
      tay.setAttribute('aria-hidden', 'true');
      const a = (t.tay || t.keo[0]).getBoundingClientRect(),
        dat = (x, y) => `translate(${x}px,${y}px)`;
      $('.choi').append(tay);
      if (t.tay) {
        const thap = a.top + a.height * 0.6 + 70 > innerHeight;
        tay.classList.toggle('chituren', thap);
        tay.style.transform = thap
          ? dat(a.left + a.width / 2 - 29, a.top - 60)
          : dat(a.left + a.width * 0.62, a.top + a.height * 0.6);
        return;
      } // nút sát đáy: chỉ từ trên xuống
      const m = t.keo[0].cloneNode(true),
        z = t.keo[1].getBoundingClientRect();
      m.classList.remove('choi-nhac');
      m.removeAttribute('tabindex');
      m.style.width = a.width + 'px';
      tay.classList.add('mang');
      tay.prepend(m);
      const A = dat(a.left, a.top),
        Z = dat(z.left, z.top);
      tay.style.transform = A;
      if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
      tay.animate(
        [
          { transform: A, opacity: 0 },
          { transform: A, opacity: 1, offset: 0.15 },
          { transform: A, offset: 0.25 },
          { transform: Z, opacity: 1, offset: 0.75 },
          { transform: Z, opacity: 1, offset: 0.9 },
          { transform: Z, opacity: 0 },
        ],
        { duration: 2600, iterations: Infinity, easing: 'ease-in-out' },
      );
    }
    addEventListener('resize', () => c3 && henNhac());

    function khung() {
      K.app.innerHTML = `<div class="choi"><header><a class="hoc-ve" href="#/lo-trinh/tieu-hoc" aria-label="Thoát về trang Tiểu học"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></a><h1 tabindex="-1"></h1><nav aria-label="Các màn chơi"></nav><button type="button" class="hoc-am"></button></header>
 <div class="choi-san"><div class="choi-loi">${anhTG('a', '')}<p role="status"></p><button type="button" aria-label="Nghe đọc" title="Nghe đọc" hidden>${hinh('nghe')}</button></div></div><section class="choi-ban" aria-label="Bàn điều khiển"></section></div>`;
      ['pointerdown', 'pointerup', 'keydown'].forEach(x => $('.choi').addEventListener(x, henNhac));
      $('.choi-ban').addEventListener('wheel', () => tay && henNhac(), { passive: true });
      nutAm($('.hoc-am'));
      $('.hoc-am').addEventListener('click', () => st.tat && window.speechSynthesis?.cancel());
      const s = el('', 'san');
      $('.choi-san').prepend(s);
      c3 = window.R3 ? R3.mount(s, BC.canh) : null;
      if (!c3) {
        s.append(el('Chưa tải được robot 3D.', 'nogl'));
        c3 = { set() {}, destroy() {} };
      }
      const b = $('.choi-loi button'),
        hien = () => {
          b.hidden = !giong();
        };
      hien();
      if (window.speechSynthesis) speechSynthesis.onvoiceschanged = hien;
      b.onclick = () => {
        if (st.tat) $('.hoc-am').click();
        doc($('.choi-loi p').textContent);
      };
    }

    function man(i) {
      const M = MAN[i],
        L = ++luot,
        con = () => c3 && L == luot,
        ban = $('.choi-ban'),
        san = $('.choi-san .san'),
        B0 = M.moi ? banMoi() : M.ban;
      let B = B0;
      const noi = t => {
        $('.choi-loi p').textContent = t;
        doc(t);
      };
      const diem = () =>
        ($('.choi header nav').innerHTML = MAN.slice(0, SO)
          .map((x, j) => {
            const t = `Màn ${j + 1}: ${x.ten}`,
              c = nho().man > j ? 'roi' : '';
            return mo(j)
              ? `<a class="${c}" href="#/choi/${ma}/${j + 1}" aria-label="${t}" title="${t}" ${j == i ? 'aria-current="step"' : ''}>${j + 1}</a>`
              : `<span class="${c}">${j + 1}</span>`;
          })
          .join(''));
      K.giu?.huy();
      K.giu = null;
      $('.choi').classList.toggle('choi-lt', M.kieu == 'khoi' || M.kieu == 'hoi');
      $('.choi').classList.toggle('choi-nga', BC.canh == 'nga');
      st.mo = `#/choi/${ma}/${i + 1}`;
      luu();
      $('.choi h1').textContent = M.ten;
      diem();
      ban.innerHTML = '';
      ban.className = 'choi-ban';
      san.onclick = null;
      chi = null;
      daDoc = false;
      henNhac();
      const V = { x: 0, y: 0, d: 0 },
        datLai = () => {
          [V.x, V.y, V.d] = B.dau;
          c3.set({ dat: [V.x, V.y, V.d] });
        };
      // chờ robot diễn xong; nếu mô hình không chạy được thì vẫn đi tiếp
      const dien = (n, ms = 3000) =>
        new Promise(r => {
          let roi = false;
          dangDien++;
          const f = () => {
            if (!roi) {
              roi = true;
              dangDien--;
              r();
            }
          };
          c3.set({ ...n, xong: f });
          setTimeout(f, ms);
        });
      const veThe = W => {
        const t = el('', 'choi-the');
        if (M.tu) t.append(el(`<small>Từ mới</small><b>${M.tu[0]}</b><p>${M.tu[1]}</p>`, 'choi-tu'));
        if (W) t.append(KHOILENH.tinh(W.ds));
        return t;
      };
      const thang = (W, khen = M.khen) => {
        if (!con()) return;
        if (i < SO) nho().man = Math.max(nho().man, i + 1);
        luu();
        diem();
        noi(khen);
        if (M.tu && giong() && !st.tat) doc(`${khen} ${M.tu[0]}: ${M.tu[1]}`);
        keu('dung');
        c3.set({ vui: 1 });
        sao();
        ban.className = 'choi-ban choi-xong';
        ban.innerHTML = '';
        const t = Object.assign(document.createElement('a'), {
          className: 'nut',
          href: `#/choi/${ma}/${i + 2}`,
          textContent: M.moi ? 'Bản đồ khác' : 'Màn tiếp theo',
        });
        if (M.moi)
          t.onclick = e => {
            e.preventDefault();
            man(i);
          };
        const h = el('', 'choi-hang');
        h.append(
          nut('Chơi lại', () => man(i), 'phu'),
          t,
        );
        ban.append(veThe(W), h);
        t.focus({ preventScroll: true });
      };
      const sao = () => {
        const s = el(
          '★'
            .repeat(10)
            .split('')
            .map((x, j) => `<i style="--g:${j * 36}deg;--k:${j % 2 ? 1 : 0.65}">${x}</i>`)
            .join(''),
          'choi-sao',
        );
        s.setAttribute('aria-hidden', 'true');
        $('.choi-san').append(s);
        setTimeout(() => s.remove(), 1300);
      };
      const nutLenh = (k, f) => {
        const b = nut(hinh(k) + `<span>${TEN[k]}</span>`, f, 'choi-lenh l' + k);
        return b;
      };
      // một lệnh: trả về 'pin' khi tới đích, 'vap' khi gặp hộp hoặc mép bàn
      async function lam(k) {
        if (k != 'T') {
          V.d = (V.d + (k == 'P' ? 1 : 3)) % 4;
          keu('buoc');
          await dien({ quay: k == 'P' ? 1 : -1 });
          return '';
        }
        const [a, b] = HUONG[V.d],
          x = V.x + a,
          y = V.y + b;
        if (x < 0 || y < 0 || x >= B.c || y >= B.r || (B.hop || []).some(h => h[0] == x && h[1] == y)) {
          keu('sai');
          await dien({ vap: [a, b] });
          return 'vap';
        }
        V.x = x;
        V.y = y;
        keu('buoc');
        await dien({ di: [x, y] });
        return B.dich && x == B.dich[0] && y == B.dich[1] ? 'pin' : '';
      }
      let sai = 0;
      const truot = t => {
        sai++;
        if (sai >= 2) {
          c3.set({ goi: duong(B) });
          t = `Gợi ý: ${M.goi || 'em cho robot đi theo chấm vàng nhé!'}`;
        }
        noi(t);
      };

      if (M.kieu == 'goi') {
        c3.set({ ban: { c: 1, r: 1, dau: [0, 0, 2] }, gan: 1, ngu: 1 });
        let xong = false;
        const day = async () => {
          if (xong) return;
          xong = true;
          ban.innerHTML = '';
          keu('dung');
          c3.set({ ngu: 0 });
          await cho(700);
          thang();
        };
        san.onclick = day;
        ban.append(nut('Robot ơi, dậy đi!', day));
        chi = () => ban.firstChild && { tay: ban.firstChild };
      }
      if (M.kieu == 'theo') {
        c3.set({ ban: { c: 1, r: 1, dau: [0, 0, 2] }, gan: 1, ngu: 0 });
        const da = new Set();
        let ban1 = false;
        [
          ['buoc', 'Bước tại chỗ', 'Nhấc từng chân lên nào!'],
          ['nhun', 'Nhún gối', 'Gập gối xuống, rồi đứng lên!'],
          ['vong', 'Quay một vòng', 'Xoay tròn một vòng nào!'],
        ].forEach(([k, t, l]) => {
          const b = nut(
            t,
            async () => {
              if (ban1) return;
              ban1 = true;
              noi(l);
              keu('buoc');
              await dien({ lam: k }, 4500);
              if (!con()) return;
              ban1 = false;
              da.add(k);
              b.classList.add('roi');
              if (da.size == 3) {
                await cho(500);
                thang();
              }
            },
            'choi-lam',
          );
          ban.append(b);
        });
        chi = () => {
          const b = $('.choi-lam:not(.roi)', ban);
          return b && { tay: b };
        };
      }
      if (B && M.kieu != 'hoi') {
        c3.set({ ban: B, gan: 0, ngu: 0, goi: null });
        datLai();
      }
      if (M.kieu == 'bam') {
        let ban1 = false;
        const bs = [...M.lenh].map(k =>
          nutLenh(k, async () => {
            if (ban1) return;
            ban1 = true;
            const r = await lam(k);
            if (!con()) return;
            ban1 = false;
            if (r == 'pin') thang();
            else if (r == 'vap') truot('Ối, hết đường rồi! Em cho robot quay lại nhé.');
          }),
        );
        const h = el('', 'choi-hang');
        h.append(...bs);
        ban.append(h);
        chi = () => {
          const k = lenhCua({ ...B, dau: [V.x, V.y, V.d] })[0];
          return k && { tay: bs[M.lenh.indexOf(k)] };
        };
      }
      // chạy chương trình khối; con1: còn đang chạy lượt này không. Trả về 'pin', 'vap', 'het' hoặc '' khi bị dừng
      async function chayKhoi(ds, W, con1) {
        let r = 'het';
        for (const b of ds) {
          if (!con1()) return '';
          W?.sang(b);
          if (b.con) {
            for (let k = 1; k <= b.n; k++) {
              W?.lan(b, k);
              if (b.con.length) r = await chayKhoi(b.con, W, con1);
              else await cho(250);
              if (!con1() || r != 'het') return r;
            }
            W?.lan(b, 0);
          } else {
            const x = await lam(b.k);
            if (!con1()) return '';
            if (x) {
              if (x == 'vap') W?.loi(b);
              return x;
            }
          }
        }
        return r;
      }
      if (M.kieu == 'khoi') {
        let lan = 0,
          saiMa = '';
        const ma = ds => ds.map(b => b.k + (b.con ? `${b.n}(${ma(b.con)})` : '')).join(''),
          W = KHOILENH(ban, {
            co: M.lenh,
            ds: KHOILENH.doc(M.san || ''),
            toi: M.toi,
            noi,
            keu,
            dung() {
              lan++;
              datLai();
              W.khoa(false);
              noi('Đã dừng. Em sửa chương trình rồi chạy lại nhé.');
            },
            async chay(ds) {
              const l = ++lan,
                con1 = () => con() && l == lan;
              W.khoa(true);
              datLai();
              await cho(250);
              const x = await chayKhoi(ds, W, con1);
              if (!con1()) return;
              if (x == 'pin') return thang(W);
              saiMa = ma(ds);
              let sai1 = null;
              if (x == 'vap') {
                sai1 = ban.querySelector('.kb.loi')?.kb;
                truot('Ối, robot bị vướng! Lỗi ở khối đỏ, hoặc ở khối ngay trên nó.');
              } else {
                keu('sai');
                truot('Robot chưa tới cục pin. Em thêm hoặc đổi khối nhé.');
              }
              await cho(1100);
              if (!con1()) return;
              datLai();
              W.khoa(false);
              W.loi(sai1);
            },
          });
        K.giu = { huy: W.bo };
        // chưa có khối: kéo mẫu; khối lặp còn rỗng: kéo mẫu vào trong; vừa chạy sai mà chưa sửa: chỉ chỗ cần xem lại; còn lại: nhắc bấm Chạy
        chi = () => {
          const kho = k => $('.kb-kho .k' + k, ban),
            rong = $$('.kb-goc .kb-ds', ban).find(d => !d.children.length),
            goi = `Gợi ý: ${M.goi}`;
          if (!W.ds.length)
            return { keo: [kho(M.lenh.includes('L') && M.toi ? 'L' : lenhCua(B)[0]), $('.kb-goc', ban)] };
          if (rong) return { keo: [kho('T'), rong] };
          if (ma(W.ds) != saiMa) return { tay: $('.kb-chay', ban) };
          const so = $('.kb-goc .kb-so', ban),
            loi = $('.kb.loi', ban);
          return loi
            ? { tay: loi, noi: goi }
            : so && M.toi && KHOILENH.dem(W.ds) >= M.toi
              ? { tay: so, noi: goi }
              : { e: $$('.kb-kho .kb', ban), noi: goi };
        };
      }
      BC.KIEU?.[M.kieu]?.({
        M,
        ban,
        noi,
        thang,
        con,
        cho,
        dien,
        nut,
        el,
        keu,
        nho,
        luu,
        tron: K.tron,
        set: n => c3.set(n),
        chi: f => {
          chi = f;
        },
      });
      if (M.kieu == 'hoi') {
        let j = 0,
          dung = 0;
        const cauHoi = K.tron(HOI.map((_, k) => k)).sort((a, b) => a - b);
        const hoi = () => {
          const q = HOI[cauHoi[j]],
            ds = q.ma && (q.ma == 'L3' ? [{ k: 'L', n: 3, con: [{ k: 'T' }] }] : KHOILENH.doc(q.ma));
          ban.innerHTML = '';
          ban.className = 'choi-ban choi-hoi';
          B = q.ban || { c: 1, r: 1, dau: [0, 0, 2] };
          c3.set({ ban: B, gan: q.ban ? 0 : 1, ngu: 0, goi: null });
          datLai();
          if (q.canh) c3.set({ hien: 1, ...q.canh, ngay: 1 });
          const t = el(`<small>Câu ${j + 1}/${HOI.length}</small><h2>${q.q}</h2>`),
            d = el('', 'choi-dap'),
            kq = el('', 'choi-kq'),
            hinh1 = ds && KHOILENH.tinh(ds);
          kq.setAttribute('role', 'status');
          K.tron(q.a.map((x, k) => [x, k])).forEach(([x, k]) =>
            d.append(
              nut(
                x,
                async e => {
                  const b = e.currentTarget;
                  $$('button', d).forEach(z => {
                    z.disabled = true;
                  });
                  b.classList.add(k ? 'sai' : 'dung');
                  if (k) [...d.children].find(z => z.textContent == q.a[0]).classList.add('dung');
                  else dung++;
                  keu(k ? 'sai' : 'dung');
                  const l = `${k ? 'Chưa đúng.' : 'Đúng rồi!'} ${q.g}`;
                  kq.className = 'choi-kq ' + (k ? 'sai' : 'dung');
                  kq.textContent = l;
                  doc(l);
                  if (ds) await chayKhoi(ds, null, con);
                  if (q.sau) await dien({ hien: 1, ...q.sau });
                  if (!con()) return;
                  if (!k && !ds && !q.sau) c3.set({ vui: 1 });
                  const n = nut(j + 1 < HOI.length ? 'Câu tiếp theo' : 'Xem kết quả', () => {
                    j++;
                    j < HOI.length ? hoi() : ket();
                  });
                  ban.append(n);
                  n.focus({ preventScroll: true });
                  n.scrollIntoView({ block: 'nearest' });
                },
                'phu',
              ),
            ),
          );
          ban.append(t);
          if (hinh1) ban.append(hinh1);
          ban.append(d, kq);
          if (j) noi(q.q);
          else noi(M.loi);
          chi = () => {
            const n = ban.lastChild;
            return n.matches?.('button') ? { tay: n } : d.firstChild.disabled ? null : { e: [...d.children] };
          };
        }; // chưa trả lời: nhấp nháy cả ba đáp án, không lộ đáp án đúng
        const ket = () => {
          const dat = dung >= DAT;
          nho().diem = Math.max(nho().diem || 0, dung);
          if (dat) nho().man = Math.max(nho().man, SO);
          luu();
          diem();
          c3.set({ ban: { c: 1, r: 1, dau: [0, 0, 2] }, gan: 1, ngu: 0, dung: 1 });
          ban.innerHTML = '';
          ban.className = 'choi-ban choi-hoi choi-ket';
          ban.append(
            el(
              `<div class="choi-hh ${dat ? '' : 'chua'}"><b>${dung}/${HOI.length}</b></div><h2>${dat ? 'Huy hiệu ' + BC.huy : 'Gần được rồi!'}</h2><p>${dat ? BC.biet : `Em cần đúng ${DAT} câu. Chơi lại vài màn rồi thử tiếp nhé.`}</p>`,
            ),
          );
          if (dat) {
            keu('het');
            c3.set({ vui: 1 });
            sao();
            noi('Em làm tốt lắm! Em thấy bài này thế nào?');
            const m = el('', 'choi-mat'),
              ve = () => $$('button', m).forEach((b, k) => b.setAttribute('aria-pressed', nho().mat == k + 1));
            MAT.forEach(([t, d], k) =>
              m.append(
                nut(
                  `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M8.500 9v1.200M15.500 9v1.200${d}"/></svg><span>${t}</span>`,
                  () => {
                    nho().mat = k + 1;
                    luu();
                    ve();
                    keu('buoc');
                    noi('Cảm ơn em! ' + BC.hoiTiep);
                  },
                  'phu',
                ),
              ),
            );
            ve();
            ban.append(m);
          } else noi('Không sao đâu, em xem lại rồi thử lần nữa nhé.');
          const a = (t, h, c = '') =>
              Object.assign(document.createElement('a'), { className: 'nut ' + c, href: h, textContent: t }),
            h = el('', 'choi-hang');
          if (dat) h.append(a('Nghỉ thôi', '#/lo-trinh/tieu-hoc', 'phu'), a(...BC.tiep));
          else
            h.append(
              a('Xem lại bài', `#/choi/${ma}/${BC.lai}`, 'phu'),
              nut('Thử lại', () => man(i)),
            );
          ban.append(h);
          chi = () => (dat && !nho().mat ? { e: $$('.choi-mat .nut', ban) } : { tay: h.lastChild });
        };
        hoi();
        $('.choi h1').focus({ preventScroll: true });
        return;
      }
      noi(M.loi);
      $('.choi h1').focus({ preventScroll: true });
    }

    return {
      dong() {
        luot++;
        clearTimeout(henN);
        tay = null;
        chi = null;
        K.giu?.huy();
        K.giu = null;
        if (c3) {
          c3.destroy();
          c3 = null;
          try {
            speechSynthesis.cancel();
          } catch (e) {}
        }
      },
      mo(b, so) {
        b = BAICHOI[b] ? b : 'ra-lenh';
        if (b != ma) {
          this.dong();
          ma = b;
          BC = BAICHOI[b];
          MAN = BC.MAN;
          HOI = BC.HOI;
          SO = BC.so;
        }
        let i = so ? Math.max(0, Math.min(MAN.length - 1, so - 1)) : nho().man >= SO ? 0 : nho().man;
        if (!mo(i)) i = nho().man;
        if (so != i + 1) history.replaceState(null, '', `#/choi/${ma}/${i + 1}`);
        if (!c3) khung();
        man(i);
      },
    };
  };
})();
