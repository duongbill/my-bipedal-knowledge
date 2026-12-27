// Sáu bài Tiểu học còn lại của lộ trình: đề bài (đưa lên đầu BAILT), kiến thức (KIENTHUC.KT) và hình tương tác (KIENTHUC.HINH).
// Các bài dùng cảnh "treo": robot treo trên giá, em ra lệnh rồi mới hạ xuống sàn. bo: những khối lệnh hiện trong bài.
// Lực làm đổ robot ở từng dáng đứng đo từ mô phỏng của web: thẳng chân 11 N (từ trước) và 31 N (từ bên); ngồi thấp 15 và 33; chân trước chân sau 17 và 15.
(() => {
  const {
      KT,
      HINH,
      ve: { vn, RAD, dg, tr, cn, ch, chan },
    } = KIENTHUC,
    VUNG = { t: 'Không để robot ngã', f: S => !S.nga, giu: 1 },
    DUNG = [-0.2, 0, 0, -0.5, -0.3],
    DO = 180 / Math.PI;
  const theoThuTu = (X, o) => {
    const g = X.gap || {},
      a = g[o],
      b = g[o + 3],
      c = g[o + 4];
    return a != null && b != null && c != null && a < b && b < c;
  };
  const BUOCDI = [
      'nhấc chân trái',
      'đưa chân trái',
      'đặt chân trái',
      'nhấc chân phải',
      'đưa chân phải',
      'đặt chân phải',
    ],
    dong = n =>
      n.in
        .trim()
        .toLowerCase()
        .split('\n')
        .map(x => x.trim());
  // nghe robot nói gì đúng lúc thân đang nghiêng hay đang thẳng
  const nghe = (S, n, X) => {
    const d = n.in.split('\n').length;
    if (d <= (X.dong || 1)) return;
    X.dong = d;
    const c = n.in.trim().split('\n').at(-1),
      g = Math.abs(S.imu.pitch) * DO,
      bao = /nghi/i.test(c);
    if (g > 14 && bao) X[S.imu.pitch > 0 ? 'bt1' : 'bs1'] = 1;
    if (g < 3 && !bao) X.bt = (X.bt || 0) + 1;
    if ((g > 20 && !bao) || (g < 3 && bao)) X.nham = 1;
  };

  BAILT.unshift(
    {
      id: 'ba-cho-gap',
      cap: 'tieu-hoc',
      kieu: 'khoi',
      nhom: 'Cơ thể',
      ten: 'Ba chỗ gập ở chân robot',
      tom: 'Gập hông, gối, cổ chân của robot treo trên giá.',
      canh: 'treo',
      bo: ['rb_gap', 'rb_cho', 'rb_noi'],
      de: '<p>Robot đang treo trên giá nên em cứ gập thoải mái, robot không ngã.</p><p>Em ghép khối để robot gập chân trái <b>từ trên xuống dưới</b>: hông, rồi gối, rồi cổ chân. Sau đó làm y như vậy với chân phải.</p>',
      khoi: [['rb_gap', { K: 'knee', B: 'left' }]],
      kiem: [
        { t: 'Chân trái: gập hông, gối, cổ chân đúng thứ tự', f: (S, n, X) => theoThuTu(X, 0) },
        { t: 'Chân phải: gập hông, gối, cổ chân đúng thứ tự', f: (S, n, X) => theoThuTu(X, 5) },
      ],
      goi: [
        'Chỗ gập cao nhất là hông. Đặt khối hông lên trên cùng.',
        'Bấm vào chữ "gối" hoặc chữ "trái" trong khối để đổi.',
        'Em cần tất cả sáu khối: ba khối cho mỗi chân.',
      ],
      khen: 'Em đã gọi đúng tên ba chỗ gập của cả hai chân.',
      giaiKhoi: ['left', 'right'].flatMap(B => ['hip', 'knee', 'ankle'].map(K => ['rb_gap', { K, B }])),
    },
    {
      id: 'lap-chan',
      cap: 'tieu-hoc',
      kieu: 'phieu',
      nhom: 'Cơ thể',
      ten: 'Lắp robot',
      tom: 'Lắp robot trên mô hình 3D rồi xếp lại thứ tự.',
      de: '<p>Em mở trang lắp robot và kéo từng bộ phận vào chỗ sáng màu cam. Hai bạn có thể lắp chung.</p><p>Bộ phận nào chưa lắp được thì robot sẽ nhắc em lắp gì trước. Bí quá thì bấm <b>Lắp giúp</b>. Lắp xong, em quay lại đây điền phiếu.</p>',
      mo: ['#/lap-rap', 'Mở trang lắp robot'],
      phieu: [
        {
          q: 'Em bấm các bộ phận theo thứ tự lắp, từ thân xuống dưới.',
          xep: ['Thân', 'Hông', 'Đùi', 'Cẳng chân', 'Bàn chân'],
          tron: [2, 4, 0, 3, 1],
          g: 'Mỗi bộ phận gắn vào bộ phận phía trên nó.',
        },
        {
          q: 'Mỗi chân có 5 động cơ. Cả hai chân có bao nhiêu động cơ?',
          so: 10,
          ss: 0,
          dv: 'động cơ',
          g: '5 × 2 = 10.',
        },
        {
          q: 'Vì sao chưa có cẳng chân thì chưa lắp được bàn chân?',
          ch: ['Vì bàn chân nặng quá', 'Vì bàn chân gắn vào cẳng chân', 'Vì bàn chân màu khác'],
          d: 1,
          g: 'Chưa có cẳng chân thì bàn chân không có chỗ để gắn.',
        },
      ],
      khen: '',
    },
    {
      id: 'dong-co',
      cap: 'tieu-hoc',
      kieu: 'khoi',
      nhom: 'Động cơ',
      ten: 'Động cơ là cơ bắp của robot',
      tom: 'Bật động cơ ở từng chỗ gập rồi hạ robot xuống sàn.',
      canh: 'treo',
      bo: ['rb_dongco', 'rb_ha', 'rb_cho', 'rb_noi'],
      de: '<p>Lúc đầu, mọi động cơ đều <b>tắt</b>. Em bật động cơ ở vài chỗ, rồi hạ robot xuống sàn xem nó có đứng được không.</p><p>Robot ngã cũng không sao. Em sửa chương trình và thử lại.</p>',
      khoi: [['rb_dongco', { T: 'False', K: 'all' }], ['rb_dongco', { T: 'True', K: 'knee' }], ['rb_ha']],
      kiem: [
        { t: 'Bắt đầu với mọi động cơ tắt', f: (S, n, X) => !!X.tat },
        { t: 'Hạ robot xuống sàn', f: (S, n, X) => !!X.tat && !S.treo },
        { t: 'Robot tự đứng được 2 giây', f: (S, n, X) => X.dung != null && S.t - X.dung > 2 },
      ],
      goi: [
        'Chân robot có ba chỗ gập. Em mới bật một chỗ.',
        'Đặt các khối "bật" ở phía trên khối "hạ robot xuống sàn".',
        'Bật thêm hông và cổ chân.',
      ],
      khen: 'Đủ ba chỗ có động cơ giữ, robot đứng được.',
      giaiKhoi: [
        ['rb_dongco', { T: 'False', K: 'all' }],
        ['rb_dongco', { T: 'True', K: 'hip' }],
        ['rb_dongco', { T: 'True', K: 'knee' }],
        ['rb_dongco', { T: 'True', K: 'ankle' }],
        ['rb_ha'],
      ],
    },
    {
      id: 'dung-vung',
      cap: 'tieu-hoc',
      kieu: 'khoi',
      nhom: 'Đứng vững',
      ten: 'Đứng thế nào cho khỏi ngã',
      tom: 'Thử ba dáng đứng rồi đẩy robot từ hai phía.',
      canh: 'treo',
      bo: ['rb_dang', 'rb_ha', 'rb_day', 'rb_cho', 'rb_noi'],
      de: '<p>Em chọn một dáng đứng, hạ robot xuống sàn, rồi đẩy hai lần: một lần từ <b>phía trước</b>, một lần từ <b>bên cạnh</b>. Lần đẩy từ bên cạnh mạnh hơn.</p><p>Có ba dáng: thẳng chân, ngồi thấp, chân trước chân sau. Em tìm dáng chịu được <b>cả hai</b> lần đẩy.</p>',
      khoi: [['rb_dang', { D: 'straight' }], ['rb_ha'], ['rb_day', { H: 'front' }], ['rb_day', { H: 'left' }]],
      kiem: [
        { t: 'Đẩy từ phía trước, robot vẫn đứng', f: (S, n, X) => !S.nga && X.truoc != null && S.t - X.truoc > 1.7 },
        { t: 'Đẩy từ bên cạnh, robot vẫn đứng', f: (S, n, X) => !S.nga && X.ben != null && S.t - X.ben > 1.7 },
        VUNG,
      ],
      goi: [
        'Bấm vào chữ "thẳng chân" để đổi dáng.',
        'Dáng chân trước chân sau chịu đẩy từ phía trước. Còn đẩy từ bên cạnh thì sao?',
        'Khi đi xe buýt, em chùng gối hay đứng thẳng thì vững hơn?',
      ],
      khen: 'Dáng này chịu được cả hai lần đẩy.',
      giaiKhoi: [['rb_dang', { D: 'low' }], ['rb_ha'], ['rb_day', { H: 'front' }], ['rb_day', { H: 'left' }]],
    },
    {
      id: 'biet-nghieng',
      cap: 'tieu-hoc',
      kieu: 'khoi',
      nhom: 'Cảm biến',
      ten: 'Robot biết mình đang nghiêng',
      tom: 'Dạy robot nói đúng lúc nó bị nghiêng.',
      canh: 'treo-lac',
      bo: ['rb_neunghieng', 'rb_noi', 'rb_cho', 'controls_repeat'],
      de: '<p>Cái giá nghiêng robot ra trước rồi ra sau. Em dạy robot: <b>nếu</b> nghiêng thì nói "Nghiêng rồi!", <b>còn không</b> thì nói "Đứng thẳng".</p><p>Chương trình mẫu bị lỗi: robot nghiêng nhiều mà vẫn nói "Đứng thẳng". Em tìm số cần sửa, rồi cho robot nói lâu hơn.</p>',
      khoi: [
        [
          'controls_repeat',
          { TIMES: 10 },
          {
            DO: [
              [
                'rb_neunghieng',
                { D: 40 },
                { A: [['rb_noi', { T: 'Nghiêng rồi!' }]], B: [['rb_noi', { T: 'Đứng thẳng' }]] },
              ],
              ['rb_cho', { N: 0.5 }],
            ],
          },
        ],
      ],
      kiem: [
        {
          t: 'Nói "Nghiêng rồi!" khi nghiêng ra trước và cả khi ngả ra sau',
          f: (S, n, X) => {
            nghe(S, n, X);
            return !!(X.bt1 && X.bs1);
          },
        },
        { t: 'Nói "Đứng thẳng" lúc robot thẳng, ít nhất 3 lần', f: (S, n, X) => X.bt >= 3 },
        { t: 'Không nói nhầm lần nào', f: (S, n, X) => !X.nham, giu: 1 },
      ],
      goi: [
        'Giá chỉ nghiêng khoảng 25 độ. Số 40 có bao giờ tới không?',
        'Đổi số 40 thành 10.',
        'Tăng số lần lặp lên 20.',
      ],
      khen: 'Robot đã biết báo đúng lúc nó nghiêng.',
      giaiKhoi: [
        [
          'controls_repeat',
          { TIMES: 20 },
          {
            DO: [
              [
                'rb_neunghieng',
                { D: 10 },
                { A: [['rb_noi', { T: 'Nghiêng rồi!' }]], B: [['rb_noi', { T: 'Đứng thẳng' }]] },
              ],
              ['rb_cho', { N: 0.5 }],
            ],
          },
        ],
      ],
    },
    {
      id: 'mot-buoc-di',
      cap: 'tieu-hoc',
      kieu: 'khoi',
      nhom: 'Bước đi',
      ten: 'Một bước đi có mấy phần',
      tom: 'Xếp nhấc, đưa, đặt cho đúng thứ tự.',
      canh: 'treo',
      bo: ['rb_buoc', 'rb_cho', 'rb_noi'],
      de: '<p>Các khối đang bị xáo trộn nên chân robot cử động lộn xộn. Em kéo chúng về đúng thứ tự của một bước.</p><p>Xong chân trái, em ghép thêm ba khối cho chân phải. Robot sẽ bước hai bước trên không.</p>',
      khoi: [
        ['rb_buoc', { P: 'place', B: 'left' }],
        ['rb_buoc', { P: 'lift', B: 'left' }],
        ['rb_buoc', { P: 'swing', B: 'left' }],
      ],
      kiem: [
        { t: 'Chân trái bước đúng thứ tự', f: (S, n) => dong(n).slice(0, 3).join() == BUOCDI.slice(0, 3).join() },
        {
          t: 'Chân phải bước tiếp theo, đúng thứ tự',
          f: (S, n) => dong(n).slice(0, 6).join() == BUOCDI.join() && S.t > 5.95,
        },
      ],
      goi: [
        'Em đứng lên, bước thật chậm. Chân em làm gì đầu tiên?',
        'Đang đứng trên sàn thì phải nhấc chân lên trước đã.',
        'Bấm vào chữ "trái" để đổi thành "phải".',
      ],
      khen: 'Nhấc, đưa, đặt, rồi đổi chân. Đó là cách robot bước.',
      giaiKhoi: ['left', 'right'].flatMap(B => ['lift', 'swing', 'place'].map(P => ['rb_buoc', { P, B }])),
    },
  );

  Object.assign(KT, {
    'ba-cho-gap': {
      mon: ['Khoa học', 'Toán'],
      ten: 'Hông, gối và cổ chân',
      doan: '<p>Em đứng lên rồi ngồi xuống thật chậm. Chân em gập ở ba chỗ:</p><ul><li><b>Hông</b>: nối thân với đùi.</li><li><b>Gối</b>: nối đùi với cẳng chân.</li><li><b>Cổ chân</b>: nối cẳng chân với bàn chân.</li></ul><p>Chỗ gập được gọi là <b>khớp</b>. Robot cũng có ba chỗ gập như em.</p><p>Người ta đo độ gập bằng <b>độ</b>. Góc vuông ở góc quyển vở là 90 độ.</p>',
      hinh: 'bacho',
      thu: 'Kéo để xem từng chỗ gập nằm ở đâu.',
      hoi: [
        {
          q: 'Chỗ gập nào nằm giữa đùi và cẳng chân?',
          ch: ['Hông', 'Gối', 'Cổ chân'],
          d: 1,
          g: 'Em sờ vào đầu gối của mình xem.',
        },
        { q: 'Mỗi chân có 3 chỗ gập. Hai chân có mấy chỗ gập?', ch: ['3', '5', '6'], d: 2, g: '3 × 2 = 6.' },
      ],
      nho: 'từ trên xuống dưới là hông, gối, cổ chân.',
      dudoan: { q: 'Góc vuông là 90 độ. Em đoán gối robot sẽ gập bao nhiêu độ?', dv: 'độ' },
      theo: (S, X) => {
        X.gap ??= {};
        for (const o of [0, 5])
          for (const i of [0, 3, 4]) if (Math.abs(S.goc[o + i] - DUNG[i]) > 0.35) X.gap[o + i] ??= S.t;
        X.goi = Math.max(X.goi || 0, Math.abs(S.goc[3]) * DO);
      },
      do: (S, n, X) => X.goi,
      ket: '<p>Gối robot gập khoảng 80 độ, gần bằng một góc vuông.</p><p>Hông của robot thật ra gập được ba kiểu: ra trước, sang bên và xoay. Vì vậy mỗi chân có 5 động cơ chứ không phải 3.</p>',
      tiep: ['Em thử gập hông theo ba kiểu như robot.', 'Tìm ba đồ vật trong nhà có khớp, ví dụ cái kéo.'],
    },
    'lap-chan': {
      mon: ['Công nghệ', 'Toán'],
      ten: 'Lắp ráp theo thứ tự',
      doan: '<p>Khi mặc đồ, em đi tất trước rồi mới đi giày. Làm ngược lại thì không được.</p><p>Lắp robot cũng cần đúng <b>thứ tự</b>. Bộ phận sau phải có chỗ để gắn vào bộ phận trước.</p><p>Chân robot nối với nhau từ trên xuống: <b>thân, hông, đùi, cẳng chân, bàn chân</b>.</p>',
      hinh: 'xepchan',
      thu: 'Kéo để lắp thêm từng bộ phận.',
      hoi: [
        { q: 'Việc nào phải làm trước?', ch: ['Đi giày', 'Đi tất'], d: 1, g: 'Đi tất rồi mới đi giày.' },
        {
          q: 'Bộ phận nào gắn ngay dưới đùi?',
          ch: ['Bàn chân', 'Cẳng chân', 'Thân'],
          d: 1,
          g: 'Đùi nối với cẳng chân ở gối.',
        },
      ],
      nho: 'thân, hông, đùi, cẳng chân, bàn chân.',
      ket: '<p>Robot có thân và 21 bộ phận lắp vào thân. Hai chân giống nhau như soi gương, nên lắp được một chân là em biết cách lắp chân kia.</p><p>Người thợ lắp robot thật cũng làm theo một bảng thứ tự để không bị sót.</p>',
      tiep: [
        'Làm một cái chân robot bằng bìa, ghim ở ba khớp.',
        'Viết bốn bước để làm một việc em hay làm, rồi nhờ bạn làm theo.',
      ],
    },
    'dong-co': {
      mon: ['Khoa học', 'Công nghệ'],
      ten: 'Động cơ giữ cho khớp cứng',
      doan: '<p>Em đứng được là nhờ <b>cơ bắp</b> giữ các khớp. Khi em thả lỏng chân, gối sẽ gập xuống.</p><p>Robot không có cơ bắp. Nó có <b>động cơ</b> ở từng chỗ gập:</p><ul><li>Động cơ <b>bật</b>: khớp cứng, giữ được sức nặng.</li><li>Động cơ <b>tắt</b>: khớp mềm, robot sụp xuống.</li></ul><p>Khi treo trên giá, robot chưa phải đỡ sức nặng của thân. Hạ xuống sàn mới biết khớp có đủ cứng không.</p>',
      hinh: 'batdongco',
      thu: 'Bật (1) hoặc tắt (0) động cơ ở từng chỗ. Khi nào robot đứng được?',
      hoi: [
        {
          q: 'Bộ phận nào của robot giống cơ bắp của em?',
          ch: ['Pin', 'Động cơ', 'Vỏ nhựa'],
          d: 1,
          g: 'Động cơ làm khớp cử động và giữ cho khớp cứng.',
        },
        {
          q: 'Tắt hết động cơ khi robot đang đứng thì sao?',
          ch: ['Robot vẫn đứng', 'Robot sụp xuống', 'Robot đi nhanh hơn'],
          d: 1,
          g: 'Khớp mềm ra nên không đỡ được thân.',
        },
      ],
      nho: 'động cơ bật thì khớp cứng, tắt thì khớp mềm.',
      dudoan: { q: 'Có ba chỗ: hông, gối, cổ chân. Em đoán phải bật mấy chỗ thì robot đứng được?', dv: 'chỗ' },
      theo: (S, X) => {
        const kp = S.dich.kp;
        if (S.treo && kp.every(k => k == 0)) X.tat = 1;
        if (X.tat && !S.treo && !S.nga && S.viTri[2] > 0.3) X.dung ??= S.t;
        else X.dung = null;
      },
      do: S => [0, 3, 4].filter(i => S.dich.kp[i] > 0).length,
      ket: '<p>Phải bật cả <b>ba</b> chỗ. Thiếu một chỗ thì chỗ đó gập xuống và cả robot đổ theo.</p><p>Khi đứng yên, động cơ của robot vẫn phải làm việc, giống như chân em mỏi khi đứng lâu.</p>',
      tiep: [
        'Bật hông và cổ chân nhưng để gối tắt. Robot đổ về phía nào?',
        'Đứng yên một phút rồi kể xem chỗ nào ở chân em mỏi nhất.',
      ],
    },
    'dung-vung': {
      mon: ['Khoa học', 'Giáo dục thể chất'],
      ten: 'Đứng rộng và đứng thấp',
      doan: '<p>Cái chai cao dễ đổ, cái bát thấp khó đổ. Có hai điều giúp một vật đứng vững:</p><ul><li><b>Đáy rộng</b>: phần chạm sàn trải ra rộng.</li><li><b>Thấp</b>: phần nặng ở gần sàn.</li></ul><p>Đáy cần rộng <b>về phía bị đẩy</b>. Em đứng chân trước chân sau thì khó ngã ra trước, nhưng lại dễ ngã sang bên.</p>',
      hinh: 'caihop',
      thu: 'Đổi bề rộng và chiều cao của cái hộp. Hộp nào khó đổ nhất?',
      hoi: [
        {
          q: 'Hộp nào khó đổ nhất?',
          ch: ['Cao và hẹp', 'Thấp và rộng', 'Cao và rộng'],
          d: 1,
          g: 'Đáy rộng và thấp là vững nhất.',
        },
        {
          q: 'Em đứng chân trước chân sau. Bạn đẩy từ hướng nào thì em dễ ngã hơn?',
          ch: ['Từ phía trước', 'Từ bên cạnh'],
          d: 1,
          g: 'Hai chân thẳng hàng thì bề ngang rất hẹp.',
        },
      ],
      nho: 'đáy rộng về phía bị đẩy và thân thấp thì khó đổ.',
      dudoan: { q: 'Em đoán khi bị đẩy, robot nghiêng nhiều nhất bao nhiêu độ mà vẫn đứng lại được?', dv: 'độ' },
      theo: (S, X) => {
        if (S.day && !S.treo) {
          if (S.day.fx < 0) X.truoc ??= S.t;
          if (S.day.fy) X.ben ??= S.t;
        }
        if (!S.treo) X.ng = Math.max(X.ng || 0, Math.abs(S.imu.pitch) * DO, Math.abs(S.imu.roll) * DO);
      },
      do: (S, n, X) => X.ng,
      ket: '<p>Dáng <b>ngồi thấp</b> chịu được cả hai lần đẩy. Dáng thẳng chân đổ khi bị đẩy từ phía trước. Dáng chân trước chân sau đổ khi bị đẩy từ bên cạnh.</p><p>Trong bài này robot giữ nguyên dáng, không biết bước để đỡ. Còn em, khi bị đẩy mạnh, em sẽ bước thêm một bước.</p>',
      tiep: [
        'Đổi thứ tự hai lần đẩy. Kết quả có khác không?',
        'Chơi với bạn: ai đứng vững nhất khi chụm chân, dang chân, chùng gối? Chỉ đẩy thật nhẹ.',
      ],
    },
    'biet-nghieng': {
      mon: ['Khoa học', 'Tin học', 'Toán'],
      ten: 'Cảm biến giúp robot cảm nhận',
      doan: '<p>Nhắm mắt lại, em vẫn biết mình đang nghiêng. Tai trong của em cảm nhận điều đó.</p><p>Robot có <b>cảm biến nghiêng</b> trong thân. Cảm biến cho robot một con số: thẳng là 0 độ, càng nghiêng thì số càng lớn.</p><p>Robot so con số đó với một <b>mốc</b> em chọn. Ví dụ mốc là 10:</p><ul><li>Lớn hơn 10: robot đang nghiêng.</li><li>Bé hơn 10: robot coi như đang thẳng.</li></ul>',
      hinh: 'dayroi',
      thu: 'Nghiêng tấm bìa có sợi dây treo vật nặng. Sợi dây chỉ mấy độ?',
      hoi: [
        {
          q: 'Cảm biến báo 18 độ, mốc là 10. Robot nói gì?',
          ch: ['Nghiêng rồi!', 'Đứng thẳng'],
          d: 0,
          g: '18 lớn hơn 10.',
        },
        {
          q: 'Robot nghiêng nhiều nhất 25 độ. Chọn mốc nào thì robot không bao giờ báo nghiêng?',
          ch: ['10', '20', '40'],
          d: 2,
          g: '25 không bao giờ lớn hơn 40.',
        },
      ],
      nho: 'số đo lớn hơn mốc thì robot biết mình đang nghiêng.',
      dudoan: { q: 'Em nhìn robot trên giá. Em đoán nó nghiêng nhiều nhất bao nhiêu độ?', dv: 'độ' },
      theo: (S, X) => {
        X.ng = Math.max(X.ng || 0, Math.abs(S.imu.pitch) * DO);
      },
      do: (S, n, X) => X.ng,
      ket: '<p>Giá nghiêng robot khoảng 25 độ mỗi bên. Mốc 40 quá lớn nên robot không bao giờ báo. Mốc quá nhỏ thì robot lại báo nhầm khi chỉ rung nhẹ.</p><p>Cảm biến của robot thật được cài để báo 1000 lần mỗi giây, giúp robot giữ thăng bằng.</p>',
      tiep: [
        'Thử mốc 20. Robot nói "Nghiêng rồi!" ít hơn hay nhiều hơn?',
        'Làm cảm biến bằng bìa, dây và một vật nặng nhỏ.',
      ],
    },
    'mot-buoc-di': {
      mon: ['Khoa học', 'Tin học', 'Toán'],
      ten: 'Nhấc, đưa, đặt, rồi đổi chân',
      doan: '<p>Em bước một bước thật chậm như phim quay chậm. Một bước có ba phần:</p><ol><li><b>Nhấc</b> chân lên khỏi sàn.</li><li><b>Đưa</b> chân ra phía trước.</li><li><b>Đặt</b> chân xuống sàn.</li></ol><p>Lúc đó chân kia đứng yên để đỡ người, gọi là <b>chân trụ</b>. Xong một bước thì <b>đổi chân</b>.</p><p>Máy làm đúng theo thứ tự em viết, từ trên xuống dưới. Sai thứ tự là bước sai.</p>',
      hinh: 'baphan',
      thu: 'Kéo để xem từng phần của một bước.',
      hoi: [
        {
          q: 'Sau khi nhấc chân lên thì làm gì?',
          ch: ['Đặt chân xuống ngay', 'Đưa chân ra trước', 'Đổi chân'],
          d: 1,
          g: 'Đưa chân ra trước rồi mới đặt xuống.',
        },
        {
          q: 'Chân trái đang ở trên không. Chân nào là chân trụ?',
          ch: ['Chân trái', 'Chân phải'],
          d: 1,
          g: 'Chân phải đứng trên sàn và đỡ cả người.',
        },
      ],
      nho: 'nhấc, đưa, đặt, rồi đổi chân.',
      dudoan: { q: 'Mỗi phần làm trong 1 giây. Em đoán robot bước hai bước mất mấy giây?', dv: 'giây' },
      do: S => S.t,
      ket: '<p>Mỗi bước có 3 phần, hai bước có 3 × 2 = 6 phần, nên mất khoảng 6 giây.</p><p>Khi đi thật, robot bước nhanh hơn rất nhiều: hơn sáu bước mỗi giây.</p>',
      tiep: [
        'Đếm xem trong 10 giây em đi được mấy bước.',
        'Hô "nhấc, đưa, đặt" cho bạn bước theo. Thử hô sai thứ tự xem sao.',
      ],
    },
  });

  const G3 = ['Hông', 'Gối', 'Cổ chân'],
    G3m = ['nối thân với đùi', 'nối đùi với cẳng chân', 'nối cẳng chân với bàn chân'],
    BP = ['thân', 'hông', 'đùi', 'cẳng chân', 'bàn chân'];
  const PHAN = [
    ['Đứng', 'Hai chân cùng ở trên sàn.'],
    ['Nhấc', 'Chân màu cam rời khỏi sàn.'],
    ['Đưa', 'Chân màu cam đi ra phía trước.'],
    ['Đặt', 'Chân màu cam chạm sàn. Tiếp theo là đổi chân.'],
  ];
  Object.assign(HINH, {
    bacho: {
      cao: 290,
      keo: [['Chỗ gập', 1, 3, 1, 1, '', 0]],
      ve(n, w, h) {
        const c = chan(w / 2 - 30, h - 30, 70, 0.52),
          P = [
            [c.hx, c.hy],
            [c.gx, c.gy],
            [w / 2 - 30, h - 30],
          ];
        return (
          dg(20, h - 21, w - 20, h - 21, 't') +
          c.svg +
          P.map((p, i) => (i == n - 1 ? tr(...p, 13, 'cam') : '')).join('') +
          P.map((p, i) =>
            ch(Math.max(P[0][0], P[1][0]) + 46, p[1] + (i == 2 ? -12 : 5), G3[i], 'start', i == n - 1 ? 'dam' : 'mo'),
          ).join('')
        );
      },
      doc: n => `<b>${G3[n - 1]}</b> ${G3m[n - 1]}.`,
    },
    xepchan: {
      cao: 290,
      keo: [['Đã lắp', 1, 5, 1, 2, 'bộ phận', 0]],
      ve(n, w) {
        const x = w / 2 - 20,
          D = [
            [x - 36, 14, 72, 66],
            [x - 22, 86, 44, 26],
            [x - 13, 118, 26, 60],
            [x - 11, 184, 22, 62],
            [x - 26, 252, 56, 16],
          ];
        return D.map(
          (d, i) =>
            cn(...d, i < n ? (i == n - 1 ? 'cam' : 'than') : 'vien') +
            ch(x + 50, d[1] + d[3] / 2 + 5, BP[i], 'start', i == n - 1 ? 'dam' : 'mo'),
        ).join('');
      },
      doc: n =>
        n < 5 ? `Vừa lắp <b>${BP[n - 1]}</b>. Tiếp theo là ${BP[n]}.` : 'Xong một cái chân! Chân kia lắp y như vậy.',
    },
    batdongco: {
      cao: 260,
      keo: [
        ['Hông', 0, 1, 1, 0, '', 0],
        ['Gối', 0, 1, 1, 1, '', 0],
        ['Cổ chân', 0, 1, 1, 0, '', 0],
      ],
      ve(a, b, c, w, h) {
        const y = h - 24,
          x = w / 2,
          du = a && b && c,
          o = [a, b, c];
        if (du) {
          const k = chan(x - 10, y - 9, 29, 0.43);
          return (
            dg(20, y, w - 20, y, 't') +
            k.svg +
            [
              [k.hx, k.hy],
              [k.gx, k.gy],
              [x - 10, y - 9],
            ]
              .map(p => tr(...p, 8, 'cam'))
              .join('')
          );
        }
        const P = [
          [x - 60, y - 32],
          [x + 10, y - 40],
          [x + 60, y - 9],
        ];
        return (
          dg(20, y, w - 20, y, 't') +
          `<g transform="rotate(-72 ${P[0]})">${cn(P[0][0] - 30, P[0][1] - 85, 60, 85, 'than')}</g>` +
          dg(...P[0], ...P[1], 'xg') +
          dg(...P[1], ...P[2], 'xg') +
          dg(P[2][0] - 10, y - 5, P[2][0] + 48, y - 5, 'xg') +
          P.map((p, i) => tr(...p, 8, o[i] ? 'cam' : 'k')).join('')
        );
      },
      doc: (a, b, c) => {
        const t = [!a && 'hông', !b && 'gối', !c && 'cổ chân'].filter(Boolean);
        return t.length
          ? `Động cơ tắt ở ${t.join(', ')}: robot <b>sụp</b>.`
          : 'Cả ba chỗ đều cứng: robot <b>đứng được</b>.';
      },
    },
    caihop: {
      cao: 260,
      keo: [
        ['Bề rộng', 4, 20, 1, 8, 'cm', 0],
        ['Chiều cao', 6, 30, 1, 24, 'cm', 0],
      ],
      ve(r, c, w, h) {
        const s = Math.min(5, (w - 60) / 40),
          y = h - 24,
          x = w / 2 + 20,
          a = Math.atan(r / c) / RAD;
        return (
          dg(20, y, w - 20, y, 't') +
          `<g transform="rotate(${a} ${x} ${y})">${cn(x - r * s, y - c * s, r * s, c * s, 'than')}${tr(x - (r * s) / 2, y - (c * s) / 2, 6, 'cam')}</g>` +
          dg(x, y - (Math.hypot(r, c) * s) / 2 + 8, x, y, 'dutdo') +
          tr(x, y, 4, 'k')
        );
      },
      doc: (r, c) => {
        const a = Math.atan(r / c) / RAD;
        return `Hộp nghiêng quá <b>${vn(a, 0)} độ</b> mới đổ. ${a < 20 ? 'Hộp này dễ đổ.' : a < 40 ? 'Hộp này khá vững.' : 'Hộp này rất vững.'}`;
      },
    },
    dayroi: {
      cao: 262,
      keo: [
        ['Nghiêng tấm bìa', -40, 40, 1, 18, 'độ', 0],
        ['Mốc', 5, 40, 5, 10, 'độ', 0],
      ],
      ve(a, m, w) {
        const x = w / 2,
          y = 62,
          L = 130;
        return (
          `<g transform="rotate(${a} ${x} ${y})">${cn(x - 75, y - 24, 150, 185, 'vien')}${dg(x, y, x, y + L + 14, 'dut')}</g>` +
          dg(x, y, x, y + L, 'n') +
          tr(x, y, 4, 'k') +
          tr(x, y + L, 11, 'cam') +
          (Math.abs(a) > m ? ch(x, 254, 'Nghiêng rồi!', 'middle', 'dam') : ch(x, 254, 'Đứng thẳng', 'middle', 'mo'))
        );
      },
      doc: (a, m) =>
        `Nghiêng ${Math.abs(a)} độ, ${Math.abs(a) > m ? 'lớn hơn' : Math.abs(a) == m ? 'bằng' : 'bé hơn'} mốc ${m}. Robot nói: <b>${Math.abs(a) > m ? 'Nghiêng rồi!' : 'Đứng thẳng'}</b>`,
    },
    baphan: {
      cao: 250,
      keo: [['Phần', 0, 3, 1, 1, '', 0]],
      ve(n, w, h) {
        const x = w / 2 - 15,
          y = h - 26,
          t = 62,
          D = [
            [4, 0, 8],
            [26, 30, 0],
            [58, 30, 62],
            [30, 0, 58],
          ][n],
          C = (gx, gy, fx, fy, c) =>
            `<polyline points="${x},${t} ${gx},${gy} ${fx},${fy}" class="${c}"/>` + dg(fx - 9, fy, fx + 20, fy, c),
          tru = n == 3 ? -26 : 0;
        return (
          dg(20, y + 5, w - 20, y + 5, 't') +
          cn(x - 24, 10, 48, 54, 'than') +
          C(x + tru / 2 + 8, (t + y) / 2, x + tru, y, 'xg2') +
          C(x + D[0], (t + y) / 2 - D[1] / 2, x + D[2], y - D[1], 'xgc') +
          ch(w - 20, 34, `${n}. ${PHAN[n][0]}`.replace('0. ', ''), 'end', 'dam')
        );
      },
      doc: n => `<b>${PHAN[n][0]}.</b> ${PHAN[n][1]}`,
    },
  });
})();
