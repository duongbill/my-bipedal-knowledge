// Bài mẫu THCS: Moment lực tại khớp gối
// Quy ước: đáp án ĐÚNG luôn viết đầu tiên trong mảng a, web tự đảo thứ tự khi hiện.
// [[mã|chữ hiện ra]] là thuật ngữ bấm được, mã lấy trong js/noi-dung/so-tay.js.
(() => {
  const R = (a, b, s = 1) => {
    const n = Math.round((b - a) / s);
    return +(a + Math.floor(Math.random() * (n + 1)) * s).toFixed(4);
  };
  const vn = (x, n = 1) => (+x.toFixed(n)).toString().replace('.', ',');

  BAI['moment'] = {
    // trang truyện tranh mở bài; khung cuối là câu dự đoán (dudoan) bên dưới. a, b: nhân vật tác giả
    truyen: {
      ten: 'Vụ án chiếc gối nóng ran',
      mo: ['a', 'Robot chỉ đứng yên thôi mà. Sao động cơ gối lại nóng thế nhỉ?'],
      canh: {
        ke: 'Một lát sau, động cơ đuối sức…',
        am: 'Rầm!',
        anh: 'robot-that.webp',
        alt: 'Robot MyBipedal đổ nghiêng',
        kieu: 'do',
      },
      sau: ['b', 'Khoan! Em thử đứng chùng gối như robot trong một phút xem. Đùi mỏi nhừ!'],
    },
    ten: 'Moment lực tại khớp gối',
    mt: 'Giải thích và tính được lực làm khớp gối của robot phải gắng sức.',
    phut: 45,
    loai: 'Mô phỏng 3D',
    can: 'Khái niệm lực, trọng lượng, trọng tâm',
    mon: 'Khoa học tự nhiên 8: tác dụng làm quay của lực, đòn bẩy',
    // [mức, mục tiêu, tên ngắn, phần cần xem lại khi chưa vững]
    muctieu: [
      [
        'Nhận biết',
        'Nêu được moment lực phụ thuộc vào độ lớn của lực và khoảng cách từ trục quay đến giá của lực.',
        'Hai yếu tố của moment lực',
        1,
      ],
      [
        'Thông hiểu',
        'Giải thích được vì sao robot chùng gối càng sâu thì động cơ gối càng phải gắng sức.',
        'Chùng gối và cánh tay đòn',
        3,
      ],
      ['Vận dụng', 'Tính được M = F · d và so sánh với giới hạn của động cơ.', 'Tính moment lực', 4],
      [
        'Vận dụng cao',
        'Đề xuất được một thay đổi thiết kế để giảm moment và chứng minh bằng số liệu.',
        'Cải tiến thiết kế',
        5,
      ],
    ],
    dudoan: {
      q: 'Theo em, khi nào động cơ gối của robot phải gắng sức nhiều nhất?',
      a: ['Khi robot đứng thẳng', 'Khi robot chùng gối nhẹ', 'Khi robot chùng gối thật sâu'],
      d: 2,
    },
    onlai: [
      {
        q: 'Trọng lực tác dụng lên thân robot có hướng nào?',
        a: ['Thẳng đứng xuống dưới', 'Về phía trước', 'Dọc theo đùi robot'],
        g: 'Trọng lực luôn hướng thẳng đứng xuống, dù robot đứng hay ngồi.',
      },
      {
        q: 'Phần thân robot có khối lượng 5 kg. Lấy P = 10 · m, trọng lượng của nó là bao nhiêu?',
        a: ['50 N', '5 N', '0,5 N'],
        g: 'P = 10 · 5 = 50 N.',
      },
    ],
    phan: [
      {
        ten: 'Mở đầu',
        nd: [
          { mt: 1 },
          { on: 1 },
          {
            h: `<h3>Tình huống</h3><p>Em thử đứng chùng gối thật thấp trong một phút. Đùi sẽ mỏi rất nhanh, dù cân nặng của em không hề tăng.</p><p>Robot của dự án nặng 8,4 kg cũng gặp chuyện như vậy. Khi nó chùng gối, động cơ ở gối phải gồng lên để thân không sụp xuống. Gồng quá lâu thì động cơ nóng và có thể hỏng.</p><p>Bài này trả lời câu hỏi: <b>điều gì khiến khớp gối phải gắng sức, và ta tính được mức gắng sức đó không?</b></p>`,
          },
        ],
      },

      {
        ten: 'Lực làm quay vật',
        nd: [
          {
            canh: 'cua',
            keo: [['d', 'Chỗ đẩy cách bản lề', 0.1, 0.8, 0.1, v => vn(v) + ' m', 0.4]],
            nut: 'Đẩy cửa',
            say: 'Kéo thanh trượt để đổi chỗ đẩy, rồi bấm "Đẩy cửa".',
          },
          {
            h: `<h3>Cùng một lực, hai kết quả</h3><p>Hãy đẩy cửa ba lần: ở sát bản lề (0,1 m), ở giữa (0,4 m) và ở gần tay nắm (0,8 m). Lần nào lực đẩy cũng là 20 N, nhưng cánh cửa quay nhanh chậm khác nhau.</p><p>Cánh cửa quay quanh bản lề, nên bản lề là <b>trục quay</b>. Lực đẩy có <b>tác dụng làm quay</b> cánh cửa. Tác dụng này mạnh hay yếu tùy vào hai yếu tố:</p><ul><li><b>Độ lớn của lực</b>: đẩy mạnh hơn thì cửa quay nhanh hơn.</li><li><b>Khoảng cách từ trục quay đến lực</b>: đẩy càng xa bản lề thì cửa càng dễ quay.</li></ul><p>Đại lượng gộp cả hai yếu tố đó gọi là [[moment|moment lực]], kí hiệu <b>M</b>.</p><p class="nho">Vì vậy tay nắm cửa luôn được gắn ở phía xa bản lề.</p>`,
          },
          {
            hoi: {
              q: 'Em dùng cờ lê vặn một con ốc rất chặt. Tay nên cầm ở đâu để đỡ tốn sức?',
              a: ['Ở cuối cán, xa con ốc nhất', 'Sát con ốc', 'Ở đâu cũng như nhau vì lực tay không đổi'],
              g: 'Cầm càng xa con ốc thì cùng một lực tạo ra moment càng lớn.',
              goi: ['Con ốc ở đây giống bản lề của cánh cửa.', 'Đẩy cửa gần bản lề hay xa bản lề thì dễ hơn?'],
            },
          },
        ],
      },

      {
        ten: 'Cánh tay đòn',
        nd: [
          {
            canh: 'moment',
            keo: [['th', 'Góc chùng của đùi', 0, 75, 1, v => v + '°', 30]],
            say: 'Đường trắng mờ là giá của lực. Đoạn vàng là cánh tay đòn d.',
          },
          {
            h: `<h3>Đo khoảng cách cho đúng</h3><p>Với cánh cửa, ta đẩy vuông góc nên đo khoảng cách rất dễ. Với robot thì khác: đùi nằm nghiêng, còn trọng lực kéo thẳng xuống. Vậy phải đo khoảng cách nào?</p><p>Làm theo ba bước:</p><ol><li>Tìm <b>trục quay</b>: tâm của khớp gối.</li><li>Kẻ đường thẳng chứa lực, gọi là <b>giá của lực</b>. Đó là đường trắng mờ trong mô hình.</li><li>Đo khoảng cách <b>vuông góc</b> từ trục quay đến đường thẳng đó. Đây là [[canh-tay-don|cánh tay đòn]] <b>d</b>, đoạn màu vàng.</li></ol><p>Kéo góc chùng về 0° rồi tăng dần. Chiều dài đùi không hề đổi, nhưng đoạn vàng dài ra.</p>`,
          },
          {
            luu: '<b>Dễ nhầm:</b> cánh tay đòn không phải là chiều dài đùi. Hai số này chỉ bằng nhau khi đùi nằm ngang.',
          },
          {
            hoi: {
              q: 'Robot đứng thẳng, giá của trọng lực đi qua đúng tâm khớp gối. Cánh tay đòn bằng bao nhiêu?',
              a: ['Bằng 0', 'Bằng chiều dài đùi', 'Bằng chiều cao của robot'],
              g: 'Trục quay nằm ngay trên giá của lực nên khoảng cách bằng 0. Lúc này trọng lực không làm gối quay.',
              goi: [
                'Kéo góc chùng về 0° và nhìn đoạn màu vàng.',
                'Khoảng cách từ một điểm đến đường thẳng đi qua chính điểm đó là bao nhiêu?',
              ],
            },
          },
        ],
      },

      {
        ten: 'Vì sao chùng gối lại mỏi',
        nd: [
          {
            canh: 'moment',
            keo: [
              ['th', 'Góc chùng của đùi', 0, 75, 1, v => v + '°', 15],
              ['m', 'Khối lượng robot phải đỡ', 4, 14, 0.2, v => vn(v) + ' kg', 8.4],
            ],
            say: 'Khớp gối chuyển sang màu đỏ khi động cơ gắng sức nhiều.',
          },
          {
            h: `<h3>Công thức</h3><p class="ct">M = F · d</p><ul><li><b>M</b> là moment lực, đơn vị niutơn mét (N·m).</li><li><b>F</b> là độ lớn của lực, đơn vị niutơn (N).</li><li><b>d</b> là cánh tay đòn, đơn vị mét (m).</li></ul><p>Với khớp gối, lực F chính là trọng lượng P của phần thân đè lên. Lấy gần đúng P = 10 · m, robot 8,4 kg có P = 84 N.</p><h3>Khi góc chùng tăng</h3><p>Bảng dưới tính cho robot 8,4 kg, đùi dài 0,20 m, đứng trên một chân:</p><div class="cuon"><table><thead><tr><th>Góc chùng</th><th>Lực F</th><th>Cánh tay đòn d</th><th>Moment M</th></tr></thead><tbody><tr><td>0°</td><td>84 N</td><td>0 m</td><td>0 N·m</td></tr><tr><td>15°</td><td>84 N</td><td>0,05 m</td><td>4,3 N·m</td></tr><tr><td>30°</td><td>84 N</td><td>0,10 m</td><td>8,4 N·m</td></tr><tr><td>45°</td><td>84 N</td><td>0,14 m</td><td>11,9 N·m</td></tr><tr><td>60°</td><td>84 N</td><td>0,17 m</td><td>14,5 N·m</td></tr></tbody></table></div><p>Cột lực không đổi. Cột cánh tay đòn tăng, kéo theo moment tăng. Đó là lí do chùng gối sâu thì mỏi.</p><h3>Giới hạn của động cơ</h3><p>Động cơ gối tạo được tối đa 14 N·m. Để động cơ không quá nóng, trong bài này ta chỉ dùng tới 80 % mức đó, tức <b>11,2 N·m</b>. Nhìn lại bảng: ở 45° robot đã vượt ngưỡng an toàn.</p>`,
          },
          {
            sau: 'Vì sao d thay đổi theo góc?',
            h: `<p>Gọi L là chiều dài đùi, θ là góc giữa đùi và phương thẳng đứng. Trong tam giác vuông có cạnh huyền L, cánh tay đòn là cạnh đối của góc θ, nên d = L · sin θ. Lên lớp 9 em sẽ học tỉ số lượng giác này.</p>`,
          },
          {
            sau: 'Kĩ sư dùng điều này thế nào? Ví dụ tay máy OpenArm',
            h: `<p>OpenArm là một tay máy mã nguồn mở. Khi công bố [[tai-trong|tải trọng]], họ đo ở <b>tư thế xấu nhất</b>: tay duỗi hết ra. Lúc đó cánh tay đòn dài nhất nên moment ở khớp vai lớn nhất.</p><p>Ở tư thế ấy, tay giữ được 4,1 kg trong 1 phút. Nhưng con số này tính cả bàn kẹp. Nếu bàn kẹp nặng 1,5 kg thì vật cầm chỉ còn được 4,1 − 1,5 = 2,6 kg.</p><p class="nho">Nguồn: <a href="https://docs.openarm.dev/hardware/openarm-2.0/general" target="_blank" rel="noopener">tài liệu OpenArm, phần tải trọng</a> (tiếng Anh).</p>`,
          },
          {
            hoi: {
              q: 'Robot giữ nguyên khối lượng nhưng chùng gối từ 15° xuống 45°. Đại lượng nào làm moment tăng?',
              a: ['Cánh tay đòn d', 'Trọng lượng của robot', 'Chiều dài của đùi'],
              g: 'Trọng lượng và chiều dài đùi không đổi. Chỉ cánh tay đòn dài ra, từ 0,05 m lên 0,14 m.',
              goi: ['So sánh từng cột của bảng giữa dòng 15° và dòng 45°.', 'Cột nào giữ nguyên, cột nào thay đổi?'],
            },
          },
        ],
      },

      {
        ten: 'Ví dụ giải mẫu',
        nd: [
          {
            mau: {
              de: 'Robot nặng 8,4 kg đứng trên một chân. Giá của trọng lực cách tâm khớp gối 0,12 m. Động cơ gối có an toàn không, biết ngưỡng an toàn là 11,2 N·m?',
              b: [
                ['Tóm tắt đề', 'm = 8,4 kg; d = 0,12 m; ngưỡng an toàn 11,2 N·m. Cần tìm M rồi so sánh.'],
                ['Tính lực', 'F = P = 10 · m = 10 · 8,4 = 84 N.'],
                ['Tính moment', 'M = F · d = 84 · 0,12 = 10,08 N·m.'],
                [
                  'So sánh và kết luận',
                  '10,08 &lt; 11,2 nên động cơ gối vẫn an toàn. Phần dư chỉ còn khoảng 1,1 N·m, robot không nên mang thêm nhiều đồ.',
                ],
              ],
            },
          },
          {
            hoi: {
              q: 'Đến lượt em: robot mang thêm đồ, tổng khối lượng là 10 kg, cánh tay đòn 0,15 m. Moment tại gối là bao nhiêu N·m?',
              so: 15,
              dv: 'N·m',
              g: 'F = 10 · 10 = 100 N, M = 100 · 0,15 = 15 N·m. Số này vượt cả giới hạn 14 N·m, robot sẽ khuỵu gối.',
              goi: [
                'Bước đầu tiên: đổi khối lượng ra lực, F = 10 · m.',
                'F = 100 N. Giờ nhân với cánh tay đòn.',
                'Tính 100 · 0,15.',
              ],
            },
          },
        ],
      },

      {
        ten: 'Thí nghiệm',
        nd: [
          {
            lab: 'moment',
            thu: [
              {
                t: 'Tìm tư thế để động cơ gối gần như được nghỉ: M không quá 0,5 N·m.',
                ok: r => r.M <= 0.5,
                goi: ['Khi nào cánh tay đòn gần bằng 0?', 'Kéo góc chùng về gần 0°.'],
              },
              {
                t: 'Giữ khối lượng 8,4 kg và đùi 0,20 m. Tìm góc chùng lớn nhất mà M vẫn không quá 11,2 N·m.',
                ok: r => r.m == 8.4 && r.L == 0.2 && r.M <= 11.2 && r.M >= 10.8,
                goi: ['Trong bảng ở phần trước, góc này nằm giữa 30° và 45°.', 'Thử tăng từng độ một, bắt đầu từ 38°.'],
              },
              {
                t: 'Robot phải mang tổng cộng 12 kg và chùng ít nhất 45°. Hãy sửa chiều dài đùi để M vẫn không quá 11,2 N·m.',
                ok: r => r.m >= 12 && r.th >= 45 && r.M <= 11.2,
                goi: [
                  'Không giảm được lực thì phải giảm yếu tố còn lại.',
                  'Đùi ngắn hơn thì cánh tay đòn ngắn hơn. Thử dưới 0,14 m.',
                ],
              },
            ],
          },
          {
            luu: '<b>Mô hình rút gọn:</b> một chân đỡ toàn bộ khối lượng, robot đứng yên, bỏ qua khối lượng của đùi. Chiều dài đùi 0,20 m là số giả định để học, không phải kích thước đo từ robot thật.',
          },
        ],
      },

      {
        ten: 'Tóm tắt',
        nd: [
          { du: 2 },
          {
            h: `<h3>Ba điều cần nhớ</h3><ol><li>Moment lực cho biết tác dụng làm quay của lực: <b>M = F · d</b>, đơn vị N·m.</li><li>d là khoảng cách <b>vuông góc</b> từ trục quay đến giá của lực.</li><li>Chùng gối càng sâu thì d càng dài, M càng lớn, dù robot không nặng thêm.</li></ol><h3>Lỗi hay gặp</h3><ul><li>Lấy chiều dài đùi làm cánh tay đòn khi đùi đang nghiêng.</li><li>Quên đổi kilôgam ra niutơn trước khi tính.</li><li>Quên đổi xentimét ra mét: 15 cm là 0,15 m.</li></ul><h3>Liên hệ với robot thật</h3><p>Trong mô phỏng của dự án, động cơ gối cũng bị giới hạn ở 14 N·m. Rút ngắn đùi giúp gối đỡ mỏi, nhưng bước chân cũng ngắn lại. Thiết kế robot luôn là chọn điểm cân bằng giữa các yêu cầu như vậy.</p>`,
          },
        ],
      },
    ],

    kt: {
      so: [2, 2, 3, 2],
      cau: [
        {
          m: 0,
          q: 'Moment lực phụ thuộc vào những yếu tố nào?',
          a: [
            'Độ lớn của lực và cánh tay đòn',
            'Chỉ độ lớn của lực',
            'Chỉ khối lượng của vật quay',
            'Màu sắc và hình dạng của vật',
          ],
          g: 'M = F · d.',
        },
        {
          m: 0,
          q: 'Đơn vị của moment lực là gì?',
          a: ['N·m', 'N', 'kg', 'm/s'],
          g: 'Lực (N) nhân khoảng cách (m) cho N·m.',
        },
        {
          m: 0,
          q: 'Cánh tay đòn của lực là gì?',
          a: [
            'Khoảng cách từ trục quay đến giá của lực',
            'Chiều dài của vật bị quay',
            'Khoảng cách từ mặt đất đến lực',
            'Quãng đường vật quay được',
          ],
          g: 'Đo vuông góc từ trục quay đến đường thẳng chứa lực.',
        },
        {
          m: 0,
          q: 'Giữ nguyên lực, tăng cánh tay đòn lên gấp đôi. Moment thay đổi thế nào?',
          a: ['Tăng gấp đôi', 'Không đổi', 'Giảm một nửa', 'Tăng gấp bốn'],
          g: 'M tỉ lệ thuận với d khi F không đổi.',
        },
        {
          m: 0,
          q: 'Trường hợp nào lực không làm vật quay quanh trục?',
          a: [
            'Giá của lực đi qua trục quay',
            'Lực đặt rất xa trục quay',
            'Lực vuông góc với cánh cửa ở tay nắm',
            'Lực có độ lớn 20 N',
          ],
          g: 'Khi đó d = 0 nên M = 0.',
        },
        {
          m: 1,
          q: 'Vì sao robot chùng gối sâu thì động cơ gối phải gắng sức hơn?',
          a: [
            'Vì cánh tay đòn của trọng lực đối với gối dài ra',
            'Vì robot nặng hơn',
            'Vì đùi robot dài ra',
            'Vì pin yếu đi',
          ],
          g: 'Trọng lượng không đổi, chỉ cánh tay đòn tăng.',
        },
        {
          m: 1,
          q: 'Ở tư thế nào động cơ gối gần như được nghỉ?',
          a: [
            'Đứng thẳng, trọng lực có giá đi qua khớp gối',
            'Chùng gối 30°',
            'Chùng gối 60°',
            'Tư thế nào cũng như nhau',
          ],
          g: 'Cánh tay đòn bằng 0 nên moment bằng 0.',
        },
        {
          m: 1,
          q: 'Robot A và robot B giống hệt nhau. A chùng gối 20°, B chùng gối 50°. Nhận xét nào đúng?',
          a: [
            'Moment tại gối của B lớn hơn',
            'Moment tại gối của A lớn hơn',
            'Hai moment bằng nhau vì hai robot nặng như nhau',
            'Không thể so sánh',
          ],
          g: 'B chùng sâu hơn nên cánh tay đòn dài hơn.',
        },
        {
          m: 1,
          q: 'Robot đang chùng gối thì được đặt thêm một hộp lên thân, tư thế giữ nguyên. Điều gì xảy ra?',
          a: [
            'Moment tăng vì lực tăng',
            'Moment tăng vì cánh tay đòn tăng',
            'Moment không đổi vì tư thế không đổi',
            'Moment giảm',
          ],
          g: 'Tư thế giữ nguyên nên d không đổi, còn F tăng.',
        },
        {
          m: 2,
          sinh: () => {
            const F = R(40, 120, 10),
              d = R(0.05, 0.2, 0.05);
            return {
              q: `Lực ${F} N có giá cách trục khớp gối ${vn(d, 2)} m. Tính moment lực.`,
              so: F * d,
              dv: 'N·m',
              g: `M = ${F} · ${vn(d, 2)} = ${vn(F * d, 2)} N·m.`,
            };
          },
        },
        {
          m: 2,
          sinh: () => {
            const m = R(5, 12),
              d = R(0.06, 0.14, 0.02);
            return {
              q: `Phần thân nặng ${m} kg đè lên gối, cánh tay đòn ${vn(d, 2)} m. Lấy P = 10 · m, tính moment lực.`,
              so: 10 * m * d,
              dv: 'N·m',
              g: `F = ${10 * m} N, M = ${10 * m} · ${vn(d, 2)} = ${vn(10 * m * d, 2)} N·m.`,
            };
          },
        },
        {
          m: 2,
          sinh: () => {
            const F = R(50, 100, 10),
              c = R(8, 18, 2);
            return {
              q: `Lực ${F} N, cánh tay đòn ${c} cm. Tính moment lực theo đơn vị N·m.`,
              so: (F * c) / 100,
              dv: 'N·m',
              g: `Đổi ${c} cm = ${vn(c / 100, 2)} m. M = ${F} · ${vn(c / 100, 2)} = ${vn((F * c) / 100, 2)} N·m.`,
            };
          },
        },
        {
          m: 2,
          sinh: () => {
            const F = R(50, 100, 10),
              d = R(0.1, 0.2, 0.05),
              M = F * d;
            return {
              q: `Moment tại khớp gối là ${vn(M, 2)} N·m, lực tác dụng là ${F} N. Cánh tay đòn dài bao nhiêu mét?`,
              so: d,
              dv: 'm',
              g: `d = M : F = ${vn(M, 2)} : ${F} = ${vn(d, 2)} m.`,
            };
          },
        },
        {
          m: 2,
          sinh: () => {
            const m = R(8, 12),
              d = R(0.08, 0.16, 0.02),
              M = 10 * m * d,
              an = M <= 11.2 + 1e-9;
            return {
              q: `Robot nặng ${m} kg, cánh tay đòn tại gối ${vn(d, 2)} m, P = 10 · m. So với ngưỡng an toàn 11,2 N·m thì sao?`,
              a: an ? ['An toàn', 'Vượt ngưỡng an toàn'] : ['Vượt ngưỡng an toàn', 'An toàn'],
              g: `M = ${10 * m} · ${vn(d, 2)} = ${vn(M, 2)} N·m, ${an ? 'không quá' : 'lớn hơn'} 11,2 N·m.`,
            };
          },
        },
        {
          m: 3,
          q: 'Robot phải giữ nguyên tải và góc chùng. Cách nào làm giảm moment tại gối?',
          a: ['Rút ngắn khâu đùi', 'Kéo dài khâu đùi', 'Sơn robot màu sáng', 'Tăng tốc độ máy tính'],
          g: 'Đùi ngắn hơn thì cánh tay đòn ngắn hơn.',
        },
        {
          m: 3,
          q: 'Rút ngắn đùi giúp gối đỡ mỏi, nhưng phải đánh đổi điều gì?',
          a: ['Bước chân của robot ngắn lại', 'Robot nặng hơn', 'Trọng lực mạnh hơn', 'Không phải đánh đổi gì'],
          g: 'Chân ngắn thì mỗi bước đi được ít hơn.',
        },
        {
          m: 3,
          q: 'Nhóm em muốn chứng minh thiết kế mới giảm được moment. Cách làm nào thuyết phục nhất?',
          a: [
            'Đo hoặc tính moment của cả hai thiết kế ở cùng góc chùng và cùng tải',
            'Chỉ đo thiết kế mới ở tư thế đứng thẳng',
            'So thiết kế mới khi mang nhẹ với thiết kế cũ khi mang nặng',
            'Hỏi ý kiến các bạn xem thiết kế nào đẹp hơn',
          ],
          g: 'Muốn so công bằng thì chỉ thay đổi một yếu tố, giữ nguyên các yếu tố khác.',
        },
        {
          m: 3,
          q: 'Moment tại gối đang vượt ngưỡng 11,2 N·m. Biện pháp nào KHÔNG làm giảm moment?',
          a: [
            'Thay động cơ có giới hạn cao hơn',
            'Cho robot chùng gối ít hơn',
            'Giảm khối lượng phần thân',
            'Rút ngắn khâu đùi',
          ],
          g: 'Động cơ mạnh hơn chịu được moment lớn hơn, nhưng moment do trọng lực gây ra vẫn thế.',
        },
      ],
      // nhiệm vụ 3D: mỗi lần làm bài lấy ngẫu nhiên một đề
      nv: [
        {
          t: 'Đặt mô hình với khối lượng 10 kg, đùi 0,20 m, rồi tìm góc chùng để M nằm trong khoảng 9,5 đến 10,5 N·m.',
          ok: r => r.m == 10 && r.L == 0.2 && r.M >= 9.5 && r.M <= 10.5,
        },
        {
          t: 'Robot phải mang 11 kg và chùng ít nhất 40°. Chỉnh đùi để M không quá 11,2 N·m, nhưng đùi phải dài ít nhất 0,13 m.',
          ok: r => r.m >= 11 && r.th >= 40 && r.M <= 11.2 && r.L >= 0.13,
        },
        {
          t: 'Với đùi 0,25 m và góc chùng 30°, tìm khối lượng để M nằm trong khoảng 10,2 đến 11,2 N·m.',
          ok: r => r.L == 0.25 && r.th == 30 && r.M >= 10.2 && r.M <= 11.2,
        },
      ],
    },
  };
})();
