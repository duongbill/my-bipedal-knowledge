// Bài Tiểu học "Vì sao robot ngã?" (#/choi/vi-sao-nga/<màn>). Khung chơi chung ở js/bai-hoc/choi.js, cảnh 3D là cảnh 'nga' trong js/mophong/robot3d.js.
// Sửa lời nói ở MAN, câu hỏi ở HOI (đáp án đúng viết đầu tiên). Khớp: hong, goi, co (cổ chân); 1 là động cơ bật, 0 là tắt.
(() => {
  const KHOP = [
      ['hong', 'Hông'],
      ['goi', 'Gối'],
      ['co', 'Cổ chân'],
    ],
    TAT = { hong: 0, goi: 0, co: 0 },
    BAT = { hong: 1, goi: 1, co: 1 };
  const DOAN = ['Đứng yên', 'Nghiêng một chút', 'Sụp xuống'];
  const MAN = [
    {
      ten: 'Em đoán xem',
      kieu: 'doan',
      loi: 'Robot đang treo trên dây, động cơ tắt hết. Em thả dây ra thì robot sẽ thế nào?',
      khen: 'Em đoán xong rồi! Sang màn sau mình thả thử nhé.',
      tu: ['Dự đoán', 'là nói trước điều em nghĩ sẽ xảy ra, rồi thử để kiểm tra.'],
    },
    {
      ten: 'Thả robot',
      kieu: 'tha',
      loi: 'Em bấm "Thả dây" rồi nhìn thật kĩ nhé!',
      tu: ['Sụp', 'là đổ xuống vì không có gì giữ các khớp.'],
    },
    {
      ten: 'Chân của em',
      kieu: 'chan',
      loi: 'Em đứng lên, hai tay vịn chắc vào bàn. Bấm từng nút rồi làm theo robot nhé!',
      khen: 'Em thả lỏng thì gối gập xuống, giống hệt robot!',
      tu: ['Cơ bắp', 'giúp chân em giữ chắc và đứng vững. Robot thì không có cơ bắp.'],
    },
    {
      ten: 'Bật động cơ',
      kieu: 'bat',
      loi: 'Khớp nào đung đưa là khớp đang mềm. Em bật động cơ ở cả ba khớp nhé!',
      khen: 'Cả ba khớp đều cứng lại, chân hết đung đưa rồi!',
      tu: ['Động cơ', 'là cơ bắp của robot. Bật lên thì khớp cứng lại và giữ được robot.'],
    },
    {
      ten: 'Thiếu một khớp',
      kieu: 'thieu',
      loi: 'Nếu chỉ tắt một khớp thì sao? Em thử tắt từng khớp rồi xem robot ngã kiểu gì.',
      khen: 'Đủ cả ba khớp thì robot mới đứng được!',
      tu: ['Thí nghiệm', 'là đổi một thứ rồi xem điều gì khác đi.'],
    },
    {
      ten: 'Bác sĩ robot',
      kieu: 'benh',
      loi: 'Robot bị hỏng một khớp. Em nhìn dáng robot rồi chọn khớp cần sửa nhé!',
      khen: 'Em chữa khỏi cho ba bạn robot rồi!',
      tu: ['Nguyên nhân', 'là điều làm cho việc đó xảy ra. Tìm ra nguyên nhân rồi mới sửa.'],
    },
    { ten: 'Thử tài', kieu: 'hoi', loi: 'Em trả lời 5 câu nhé. Đúng từ 4 câu là nhận huy hiệu!' },
  ];
  // canh: robot lúc hỏi. sau: robot diễn sau khi em trả lời
  const HOI = [
    {
      q: 'Tắt hết động cơ rồi thả dây thì robot thế nào?',
      a: ['Khớp mềm ra, robot sụp xuống', 'Đứng yên như cũ', 'Tự bước đi'],
      g: 'Không có động cơ giữ, các khớp gập lại nên robot sụp.',
      canh: { treo: 1, on: TAT },
      sau: { tha: 1 },
    },
    {
      q: 'Động cơ của robot giống cái gì ở chân em?',
      a: ['Cơ bắp', 'Móng chân', 'Đôi tất'],
      g: 'Cơ bắp giữ chân em, động cơ giữ chân robot.',
      canh: { treo: 1, on: BAT },
      sau: { tha: 1 },
    },
    {
      q: 'Bật động cơ ở gối thì gối robot thế nào?',
      a: ['Cứng lại, giữ được robot', 'Mềm hơn', 'Dài ra'],
      g: 'Động cơ bật thì khớp không tự gập nữa.',
      canh: { treo: 1, on: { hong: 1, goi: 0, co: 1 } },
      sau: { on: BAT, vui: 1, ngay: 1 },
    },
    {
      q: 'Robot bị khuỵu chân như thế này. Khớp nào đang mềm?',
      a: ['Gối', 'Hông', 'Cổ chân'],
      g: 'Gối mềm nên chân gập lại, người thấp hẳn xuống.',
      canh: { nam: { hong: 1, goi: 0, co: 1 }, hien: 0 },
      sau: { dung: 1 },
    },
    {
      q: 'Muốn robot đứng được, em làm gì?',
      a: ['Bật động cơ ở cả hông, gối và cổ chân', 'Chỉ bật động cơ ở hông', 'Tắt hết động cơ'],
      g: 'Thiếu một khớp thôi là robot ngã rồi.',
      canh: { treo: 1, on: BAT },
      sau: { tha: 1 },
    },
  ];
  const VISAO = {
    hong: 'Hông mềm nên thân robot gập ra phía trước.',
    goi: 'Gối mềm nên chân gập lại, robot khuỵu xuống.',
    co: 'Cổ chân mềm nên cả người robot đổ ra phía trước.',
  };

  // mỗi hàm dựng một kiểu màn; x là các việc khung chơi cho mượn (xem chỗ gọi BC.kieu trong js/bai-hoc/choi.js)
  const hang = x => {
    const h = x.el('', 'choi-hang');
    x.ban.append(h);
    return h;
  };
  const KIEU = {
    doan(x) {
      x.set({ treo: 1, on: TAT, hien: 1 });
      const h = hang(x);
      DOAN.forEach((t, k) =>
        h.append(
          x.nut(t, () => {
            x.nho().doan = k;
            x.luu();
            x.thang();
          }),
        ),
      );
      x.chi(() => ({ e: [...h.children] }));
    },

    tha(x) {
      x.set({ treo: 1, on: TAT, hien: 1 });
      const h = hang(x),
        d = x.nho().doan;
      const loi =
        d == 2
          ? 'Em đoán đúng rồi! Robot sụp xuống.'
          : d == null
            ? 'Robot sụp xuống mất rồi!'
            : `Em đoán "${DOAN[d].toLowerCase()}", nhưng robot lại sụp xuống. Em vừa biết thêm một điều mới!`;
      const tha = async () => {
        h.innerHTML = '';
        x.keu('buoc');
        await x.dien({ tha: 1 });
        if (!x.con()) return;
        x.keu('sai');
        x.noi(loi);
        await x.cho(700);
        if (!x.con()) return;
        h.append(
          x.nut(
            'Thả lại',
            () => {
              x.set({ treo: 1, on: TAT });
              dat();
            },
            'phu',
          ),
          x.nut('Xong rồi', () => x.thang(null, loi)),
        );
        x.chi(() => h.lastChild && { tay: h.lastChild });
      };
      const dat = () => {
        h.innerHTML = '';
        h.append(x.nut('Thả dây', tha));
        x.chi(() => h.firstChild && { tay: h.firstChild });
      };
      dat();
    },

    chan(x) {
      x.set({ dung: 1, hien: 1, ngay: 1 });
      const da = new Set();
      let ban = 0;
      [
        ['Gồng chân thật chắc', 'Gồng chân lên nào! Chân em cứng như robot bật động cơ.', { dung: 1 }],
        ['Thả lỏng gối', 'Vịn chắc nhé! Từ từ thả lỏng, gối em gập xuống.', { khuyu: 1 }],
        ['Đứng thẳng lên', 'Gồng chân lại rồi đứng thẳng lên!', { dung: 1 }],
      ].forEach(([t, l, c], k) => {
        const b = x.nut(
          t,
          async () => {
            if (ban) return;
            if (k > da.size) return x.noi('Em làm lần lượt từ nút đầu tiên nhé!');
            ban = 1;
            x.noi(l);
            x.keu('buoc');
            await x.dien(c, 4000);
            await x.cho(1300);
            if (!x.con()) return;
            ban = 0;
            da.add(k);
            b.classList.add('roi');
            if (da.size == 3) x.thang();
          },
          'choi-lam',
        );
        x.ban.append(b);
      });
      x.chi(() => {
        const b = x.ban.querySelector('.choi-lam:not(.roi)');
        return b && !ban && { tay: b };
      });
    },

    bat(x) {
      const on = { ...TAT };
      x.set({ treo: 1, on, hien: 1 });
      const h = hang(x);
      let xong = 0;
      const bs = KHOP.map(([k, t]) => {
        const b = x.nut(
          '',
          async () => {
            if (xong) return;
            on[k] = on[k] ? 0 : 1;
            x.keu(on[k] ? 'dung' : 'buoc');
            x.set({ on: { ...on } });
            ve();
            x.noi(on[k] ? `${t} cứng lại rồi!` : `${t} lại mềm ra rồi.`);
            if (KHOP.every(z => on[z[0]])) {
              xong = 1;
              await x.cho(1500);
              if (x.con()) x.thang();
            }
          },
          'choi-khop',
        );
        b.k = k;
        h.append(b);
        return b;
      });
      const ve = () =>
        bs.forEach((b, i) => {
          b.setAttribute('aria-pressed', !!on[b.k]);
          b.innerHTML = `<span>${KHOP[i][1]}<small>${on[b.k] ? 'đang bật' : 'đang tắt'}</small></span>`;
        });
      ve();
      x.chi(() => {
        const b = bs.find(z => !on[z.k]);
        return b && { tay: b };
      });
    },

    thieu(x) {
      x.set({ treo: 1, on: BAT, hien: 1 });
      const da = new Set(),
        h = hang(x);
      let ban = 0;
      const thu = async (k, b) => {
        if (ban) return;
        ban = 1;
        x.set({ treo: 1, on: { ...BAT, ...(k ? { [k]: 0 } : {}) } });
        await x.cho(900);
        if (!x.con()) return;
        x.keu('buoc');
        await x.dien({ tha: 1 });
        if (!x.con()) return;
        if (!k) {
          x.keu('dung');
          await x.cho(900);
          if (x.con()) x.thang();
          return;
        }
        x.keu('sai');
        da.add(k);
        b.classList.add('roi');
        cuoi.disabled = da.size < 3;
        x.noi(VISAO[k] + (da.size == 3 ? ' Giờ em bật cả ba khớp nhé!' : ''));
        ban = 0;
      };
      KHOP.forEach(([k, t]) => {
        const b = x.nut('Tắt ' + t.toLowerCase(), () => thu(k, b), 'choi-lam phu');
        h.append(b);
      });
      const cuoi = x.nut('Bật cả ba', () => thu('', cuoi));
      cuoi.disabled = true;
      h.append(cuoi);
      x.chi(() => {
        const b = h.querySelector('.choi-lam:not(.roi)') || cuoi;
        return !ban && { tay: b };
      });
    },

    benh(x) {
      const ds = x.tron(KHOP.map(z => z[0])),
        h = hang(x);
      let j = 0,
        sai = 0,
        ban = 0;
      const moi = () => {
        sai = 0;
        ban = 0;
        x.set({ nam: { ...BAT, [ds[j]]: 0 }, hien: 0 });
        x.noi(j ? `Đây là bạn robot thứ ${['', 'hai', 'ba'][j]}. Khớp nào bị mềm?` : x.M.loi);
      };
      KHOP.forEach(([k, t]) => {
        const b = x.nut(t, async () => {
          if (ban) return;
          if (k != ds[j]) {
            sai++;
            x.keu('sai');
            if (sai > 1) x.set({ hien: 1 });
            return x.noi(
              sai > 1
                ? 'Khớp có vòng xanh là khớp còn tốt. Khớp nào không có vòng xanh?'
                : `${t} vẫn còn tốt. Em nhìn xem khớp nào đang gập lại.`,
            );
          }
          ban = 1;
          x.keu('dung');
          x.set({ hien: 1 });
          x.noi(`Đúng rồi! ${VISAO[k]}`);
          await x.dien({ dung: 1 });
          await x.cho(1500);
          if (!x.con()) return;
          if (++j == 3) x.thang();
          else moi();
        });
        h.append(b);
      });
      x.chi(() => (ban ? null : { e: [...h.children] }));
      moi();
    },
  };

  (window.BAICHOI = window.BAICHOI || {})['vi-sao-nga'] = {
    ten: 'Vì sao robot ngã?',
    so: 7,
    khoa: 'c3',
    canh: 'nga',
    MAN,
    HOI,
    KIEU,
    huy: 'Bác sĩ robot',
    biet: 'Em đã biết: động cơ giữ các khớp. Động cơ tắt thì khớp mềm và robot sụp xuống.',
    lai: 4,
    tiep: ['Chơi bài 9', '#/choi/ra-lenh'],
    hoiTiep: 'Em muốn chơi bài ra lệnh cho robot không?',
  };
})();
