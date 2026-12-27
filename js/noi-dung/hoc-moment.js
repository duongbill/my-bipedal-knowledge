// Bản học từng bước của bài Moment lực. Mỗi bước: 1-2 câu và một việc để làm.
// canh: 'goi' (robot đứng một chân), 'cua' (cánh cửa), 'moment' (một chân, đổi được chiều dài đùi)
// dat: trạng thái mô hình lúc vào bước. keo: thanh trượt [khóa, tên, min, max, bước, cách hiện, giá trị đầu]
// viec: việc phải làm [câu lệnh, hàm kiểm tra, lời khen, gợi ý]. hoi: câu chọn, đáp án đúng viết đầu tiên. so: câu điền số, robot làm theo số em nhập
// doan: đoán rồi xem robot thử. du: câu dự đoán đầu bài (1) và cuối bài (2). them: phần đọc thêm
(() => {
  const vn = (x, n = 1) => (+x.toFixed(n)).toString().replace('.', ','),
    do_ = v => v + '°',
    kg = v => vn(v) + ' kg',
    met = v => vn(v, 2) + ' m';
  const d = v => (v.L || 0.2) * Math.sin((v.th * Math.PI) / 180),
    M = v => 10 * v.m * d(v);
  const thay = v => `M = ${vn(10 * v.m, 0)} · ${vn(d(v), 2)} ≈ <b>${vn(M(v))} N·m</b>`;
  const goc = (max, dau) => ['th', 'Độ chùng gối', 0, max, 1, do_, dau];

  BAI.moment.buoc = [
    {
      ten: 'Vụ án chiếc gối nóng ran',
      canh: 'goi',
      dat: { th: 45, m: 8.4, hien: '' },
      noi: 'a',
      h: '<p>Robot chỉ đứng chùng gối thôi mà động cơ gối đã nóng ran. Để thêm một lúc nữa xem sao.</p>',
      nut: [
        'Chờ thêm một lúc',
        { lech: 0.3 },
        'Robot khuỵu mất rồi! Nó không nặng thêm chút nào, vậy vì sao gối lại đuối sức?',
      ],
      them: ['Sau bài này em có thể', `<ul>${BAI.moment.muctieu.map(m => `<li>${m[1]}</li>`).join('')}</ul>`],
    },

    {
      ten: 'Em đoán xem',
      canh: 'goi',
      dat: { th: 25, m: 8.4, hien: '' },
      noi: 'b',
      du: 1,
      tu: [0, 20, 55],
      h: '<p>Thử đứng chùng gối như robot xem, đùi em sẽ mỏi rất nhanh.</p>',
    },

    {
      ten: 'Đẩy cửa ở đâu thì dễ?',
      canh: 'cua',
      dat: { d: 0.4, anM: 1 },
      h: '<p>Tạm rời robot một chút. Lực đẩy luôn là 20 N, em chỉ đổi <b>chỗ đẩy</b>.</p>',
      keo: [['d', 'Chỗ đẩy cách bản lề', 0.1, 0.8, 0.1, v => vn(v) + ' m', 0.4]],
      day: 'Đẩy cửa',
      viec: [
        'Đẩy thử ở sát bản lề, rồi đẩy ở gần tay nắm.',
        (v, n) => n.some(x => x <= 0.2) && n.some(x => x >= 0.7),
        'Cùng một lực, nhưng đẩy xa bản lề thì cửa quay nhanh hơn hẳn.',
        ['Kéo thanh trượt về 0,1 m rồi bấm "Đẩy cửa".', 'Kéo tới 0,8 m rồi đẩy lần nữa.'],
      ],
    },

    {
      ten: 'Đặt tên cho sức quay',
      canh: 'cua',
      dat: { d: 0.2, anM: 0 },
      h: '<p>Lực làm vật quay mạnh hay yếu được đo bằng [[moment|moment lực]] <b>M</b>. Nó phụ thuộc hai thứ: độ lớn của lực và khoảng cách tới <b>trục quay</b>.</p>',
      keo: [['d', 'Chỗ đẩy cách bản lề', 0.1, 0.8, 0.1, v => vn(v) + ' m', 0.2]],
      day: 'Đẩy cửa',
      doc: v => `M = 20 · ${vn(v.d)} = <b>${vn(20 * v.d, 0)} N·m</b>`,
      viec: [
        'Chỉnh chỗ đẩy để M bằng 12 N·m.',
        v => Math.abs(20 * v.d - 12) < 0.01,
        'Đúng rồi: 20 N nhân 0,6 m bằng 12 N·m.',
        ['Đẩy càng xa bản lề thì M càng lớn.', '20 nhân với mấy thì bằng 12?'],
      ],
    },

    {
      ten: 'Vặn con ốc cứng đầu',
      canh: 'cua',
      dat: { d: 0.8, anM: 0 },
      hoi: {
        q: 'Em dùng cờ lê vặn một con ốc rất chặt. Cầm ở đâu thì đỡ tốn sức?',
        a: ['Cuối cán, xa con ốc nhất', 'Sát con ốc', 'Ở đâu cũng như nhau'],
        g: 'Con ốc giống như bản lề. Cầm càng xa thì cùng một lực tạo ra moment càng lớn.',
        goi: ['Con ốc ở đây giống bản lề của cánh cửa.', 'Đẩy cửa gần hay xa bản lề thì dễ hơn?'],
      },
    },

    {
      ten: 'Quay lại với robot',
      canh: 'goi',
      dat: { th: 10, m: 8.4, hien: 'Pg' },
      h: '<p>Ở chân robot, trục quay là <b>khớp gối</b>. Lực là sức nặng của thân, luôn kéo thẳng xuống theo đường trắng.</p>',
      keo: [goc(60, 10)],
      viec: [
        'Kéo cho đường trắng rời xa khớp gối.',
        v => v.th >= 40,
        'Robot chùng càng sâu, đường trắng càng xa khớp gối.',
        ['Kéo thanh trượt sang phải.'],
      ],
    },

    {
      ten: 'Cánh tay đòn',
      canh: 'goi',
      dat: { th: 40, m: 8.4, hien: 'Pgd' },
      h: '<p>Đoạn vàng là [[canh-tay-don|cánh tay đòn]] <b>d</b>: khoảng cách <b>vuông góc</b> từ khớp gối tới đường trắng.</p>',
      keo: [goc(60, 40)],
      doc: v => `d = <b>${met(d(v))}</b>`,
      viec: [
        'Làm cho cánh tay đòn bằng 0.',
        v => v.th <= 1,
        'Khi đứng thẳng, đường trắng đi qua khớp gối nên d bằng 0. Gối gần như được nghỉ.',
        ['Đoạn vàng biến mất khi đường trắng đi qua khớp gối.', 'Cho robot đứng thẳng lên.'],
      ],
      them: [
        'Dễ nhầm: d không phải chiều dài đùi',
        '<p>Đùi robot luôn dài 0,20 m, còn d thay đổi theo tư thế. Hai số này chỉ bằng nhau khi đùi nằm ngang.</p><p>Lên lớp 9 em sẽ học cách tính: d = L · sin θ, với L là chiều dài đùi, θ là góc giữa đùi và phương thẳng đứng.</p>',
      ],
    },

    {
      ten: 'Cái gì đã thay đổi?',
      canh: 'goi',
      dat: { th: 15, m: 8.4, hien: 'Pgd' },
      nhip: [15, 45],
      hoi: {
        q: 'Nhìn robot chùng từ 15° xuống 45°. Cái gì tăng lên?',
        a: ['Cánh tay đòn d', 'Trọng lượng P', 'Chiều dài đùi'],
        g: 'P vẫn là 84 N, đùi vẫn dài như cũ. Chỉ có d tăng từ 0,05 m lên 0,14 m.',
        goi: ['Nhìn hai con số trên mô hình khi robot chùng xuống.', 'Số nào đứng yên, số nào chạy?'],
      },
    },

    {
      ten: 'Công thức',
      canh: 'goi',
      dat: { th: 10, m: 8.4, hien: 'PgdM' },
      h: '<p class="ct">M = F · d</p><p>Với khớp gối, lực F là trọng lượng P của thân. Robot nặng 8,4 kg nên P = 10 · 8,4 = 84 N.</p>',
      keo: [goc(60, 10)],
      doc: thay,
      viec: [
        'Chỉnh độ chùng để M khoảng 8,4 N·m.',
        v => Math.abs(M(v) - 8.4) <= 0.25,
        'Đúng: 84 N nhân 0,10 m bằng 8,4 N·m.',
        ['Cần d khoảng 0,10 m.', 'Thử quanh 30°.'],
      ],
      them: [
        'Các đơn vị',
        '<ul><li><b>M</b>: moment lực, đơn vị N·m.</li><li><b>F</b>: lực, đơn vị N.</li><li><b>d</b>: cánh tay đòn, đơn vị m. Đề cho xentimét thì phải đổi: 15 cm là 0,15 m.</li></ul>',
      ],
    },

    {
      ten: 'Em điều khiển động cơ gối',
      canh: 'goi',
      dat: { th: 36.87, m: 8, hien: 'Pgd' },
      h: '<p>Robot này nặng <b>8 kg</b>, cánh tay đòn <b>0,12 m</b>. Muốn đứng yên, động cơ phải tạo moment đúng bằng M.</p>',
      so: {
        q: 'Em cho động cơ tạo bao nhiêu N·m?',
        so: 9.6,
        dv: 'N·m',
        nho: 'Động cơ yếu hơn mức cần nên gối khuỵu xuống.',
        lon: 'Động cơ đẩy mạnh quá nên gối bật thẳng lên.',
        g: 'Robot đứng vững! F = 10 · 8 = 80 N, M = 80 · 0,12 = 9,6 N·m.',
        goi: ['Đổi khối lượng ra lực trước: F = 10 · m.', 'F = 80 N. Giờ nhân với cánh tay đòn.', 'Tính 80 · 0,12.'],
      },
    },

    {
      ten: 'Giới hạn của động cơ',
      canh: 'goi',
      dat: { th: 15, m: 8.4, hien: 'gdM' },
      h: '<p>Động cơ gối tạo được tối đa 14 N·m. Để nó không quá nóng, ta chỉ dùng tới <b>11,2 N·m</b>. Vượt mức này, gối chuyển đỏ.</p>',
      keo: [goc(60, 15)],
      doc: thay,
      viec: [
        'Cho robot chùng sâu nhất có thể mà vẫn an toàn.',
        v => M(v) <= 11.2 && M(v) >= 10.8,
        'Khoảng 41° là giới hạn an toàn của robot 8,4 kg.',
        ['M cần nằm sát 11,2 nhưng không vượt.', 'Góc này nằm giữa 38° và 45°.'],
      ],
      them: [
        'Kĩ sư dùng điều này thế nào?',
        '<p>OpenArm là một tay máy mã nguồn mở. Khi công bố [[tai-trong|tải trọng]], họ đo lúc tay duỗi hết ra, vì khi đó cánh tay đòn dài nhất và khớp vai phải gắng nhất.</p><p class="nho">Nguồn: <a href="https://docs.openarm.dev/hardware/openarm-2.0/general" target="_blank" rel="noopener">tài liệu OpenArm</a> (tiếng Anh).</p>',
      ],
    },

    {
      ten: 'Robot chở thêm hàng',
      canh: 'goi',
      dat: { th: 48.6, m: 10, hien: 'Pgd' },
      doan: {
        q: 'Thêm hộp hàng, robot nặng 10 kg, cánh tay đòn 0,15 m. Động cơ tạo tối đa 14 N·m. Chuyện gì sẽ xảy ra?',
        a: ['Gối khuỵu xuống', 'Robot vẫn đứng vững'],
        lech: 0.07,
        g: 'M = 100 · 0,15 = 15 N·m, lớn hơn 14 N·m nên động cơ không giữ nổi.',
      },
    },

    {
      ten: 'Em là kĩ sư thiết kế',
      canh: 'moment',
      dat: { th: 45, m: 12, L: 0.2 },
      h: '<p>Robot phải mang tổng cộng 12 kg và chùng 45°. Không giảm được lực, vậy em giảm thứ còn lại nhé.</p>',
      keo: [['L', 'Chiều dài đùi', 0.1, 0.3, 0.01, met, 0.2]],
      doc: thay,
      viec: [
        'Sửa chiều dài đùi để M không quá 11,2 N·m.',
        v => M(v) <= 11.2,
        'Đùi ngắn hơn thì d ngắn hơn, gối đỡ mỏi. Đổi lại, bước chân cũng ngắn đi.',
        ['Đùi ngắn hơn thì cánh tay đòn ngắn hơn.', 'Thử dưới 0,14 m.'],
      ],
      them: [
        'Mô hình này đã đơn giản hóa những gì?',
        '<p>Một chân đỡ toàn bộ khối lượng, robot đứng yên, bỏ qua khối lượng của đùi. Chiều dài đùi 0,20 m là số giả định để học, không phải kích thước đo từ robot thật.</p>',
      ],
    },

    {
      ten: 'Phá án',
      canh: 'goi',
      dat: { th: 25, m: 8.4, hien: 'gdM' },
      noi: 'b',
      du: 2,
      tu: [0, 20, 55],
      h: '<p>Giờ em trả lời lại câu hỏi đầu bài nhé.</p>',
    },

    {
      ten: 'Em đã nắm được',
      canh: 'goi',
      dat: { th: 0, m: 8.4, hien: '', vui: 1 },
      noi: 'a',
      cuoi: 1,
      h: '<ul><li>Moment lực đo tác dụng làm quay: <b>M = F · d</b>.</li><li>d là khoảng cách <b>vuông góc</b> từ trục quay tới đường chứa lực.</li><li>Chùng gối càng sâu thì d càng dài, M càng lớn, dù robot không nặng thêm.</li></ul><p>Bài kiểm tra có 10 câu. Đạt từ 7 câu và xong nhiệm vụ 3D thì robot của em có thêm cẳng chân và khớp gối.</p>',
    },
  ];
})();
