// Bài mẫu THPT: Thiết kế hàm thưởng trong học tăng cường
// Quy ước: đáp án ĐÚNG luôn viết đầu tiên trong mảng a, web tự đảo thứ tự khi hiện.
(() => {
  const R = (a, b, s = 1) => {
    const n = Math.round((b - a) / s);
    return +(a + Math.floor(Math.random() * (n + 1)) * s).toFixed(4);
  };
  const vn = (x, n = 1) => (+x.toFixed(n)).toString().replace('.', ',').replace('-', '−');

  BAI['ham-thuong'] = {
    // trang truyện tranh mở bài; khung cuối là câu dự đoán (dudoan) bên dưới. a, b: nhân vật tác giả
    truyen: {
      ten: 'Cả đàn robot tự tập đi',
      mo: ['b', 'Mỗi giây robot phải quyết định 50 lần. Ai mà viết lệnh cho hết!'],
      canh: {
        ke: 'Thế là cả đàn robot ảo tự thử…',
        am: 'Bịch!',
        anh: 'chang/thpt-3.webp',
        alt: 'Hàng chục robot cùng tập đi',
        kieu: 'phu',
      },
      sau: ['a', 'Mình không chỉ cách đi. Mình chỉ viết luật chấm điểm thôi!'],
    },
    ten: 'Thiết kế hàm thưởng trong học tăng cường',
    mt: 'Thiết kế và đánh giá được hàm thưởng để robot đi nhanh mà ít ngã.',
    phut: 45,
    loai: 'Mô phỏng 3D',
    can: 'Trạng thái, hành động; trung bình cộng, xác suất',
    mon: 'Tin học: trí tuệ nhân tạo; Toán: xác suất, giá trị trung bình',
    muctieu: [
      [
        'Thông hiểu',
        'Trình bày được vai trò của trạng thái, hành động, phần thưởng và chính sách.',
        'Vòng lặp học tăng cường',
        1,
      ],
      ['Phân tích', 'Phân tích được ảnh hưởng của từng trọng số đến hành vi của robot.', 'Vai trò của trọng số', 2],
      ['Vận dụng', 'Tính được phần thưởng, giá trị Q và tỉ lệ ngã từ số liệu.', 'Tính toán với số liệu', 4],
      ['Đánh giá', 'Chọn được chính sách phù hợp với yêu cầu và giải thích sự đánh đổi.', 'Đánh giá chính sách', 5],
    ],
    dudoan: {
      q: 'Nếu chỉ thưởng cho việc không ngã, robot nhiều khả năng sẽ học được gì?',
      a: ['Đi thật đều', 'Chạy thật nhanh', 'Đứng yên'],
      d: 2,
    },
    onlai: [
      {
        q: 'Trong vòng điều khiển kín, tín hiệu phản hồi dùng để làm gì?',
        a: ['So sánh kết quả thật với mong muốn rồi sửa lệnh', 'Cấp điện cho động cơ', 'Lưu lại hình ảnh của robot'],
        g: 'Có phản hồi thì robot mới biết lệnh vừa rồi đã đúng hay chưa.',
      },
      {
        q: 'Với robot đang đi, đâu là "trạng thái"?',
        a: ['Tốc độ và độ nghiêng hiện tại', 'Quyết định bước nhanh hơn', 'Điểm số nhận được'],
        g: 'Quyết định là hành động, điểm số là phần thưởng.',
      },
    ],
    phan: [
      {
        ten: 'Mở đầu',
        nd: [
          { mt: 1 },
          { on: 1 },
          {
            h: `<h3>Đặt vấn đề</h3><p>Robot của dự án có 10 khớp. Mỗi giây, 50 lần, nó phải quyết định góc cho cả 10 khớp đó. Viết tay từng quyết định là việc gần như không thể.</p><p>Cách khác là để robot tự thử, rồi chấm điểm. Ta không chỉ cho robot cách đi, ta chỉ viết <b>luật chấm điểm</b>. Vấn đề nằm ở chỗ robot làm đúng những gì ta viết, chứ không phải những gì ta mong.</p><p>Bài này trả lời câu hỏi: <b>viết luật chấm điểm thế nào để robot đi nhanh mà vẫn ít ngã?</b></p>`,
          },
        ],
      },

      {
        ten: 'Vòng lặp học tăng cường',
        nd: [
          { canh: 'thuong', lai: 1, say: 'Em là bộ não của robot. Hãy chọn hành động ở từng bước.' },
          {
            h: `<h3>Thử làm bộ não của robot</h3><p>Bấm ba nút ở trên để điều khiển trong 20 bước và cố lấy điểm cao nhất. Em sẽ thấy: chạy nhanh thì được nhiều điểm hơn, nhưng độ chao đảo dễ tăng, tới 6 là ngã.</p><p>Em vừa thực hiện đúng chu trình của [[rl|học tăng cường]]:</p><ol><li><b>Trạng thái</b> s: tình huống hiện tại. Ở đây gồm tốc độ (0 đến 4) và độ chao đảo (0 đến 5), tổng cộng 5 × 6 = 30 trạng thái.</li><li><b>Hành động</b> a: điều robot chọn làm. Ở đây có ba lựa chọn: chậm lại, giữ nguyên, nhanh lên.</li><li><b>Phần thưởng</b> r: điểm nhận được sau hành động đó.</li><li>Robot chuyển sang trạng thái mới và lặp lại.</li></ol><p>Quy tắc "ở trạng thái này thì chọn hành động kia" gọi là [[chinh-sach|chính sách]]. Học tăng cường là quá trình sửa dần chính sách để <b>tổng phần thưởng về lâu dài</b> lớn nhất.</p>`,
          },
          {
            luu: '<b>Dễ nhầm:</b> robot không tối đa hóa điểm của riêng bước kế tiếp. Một bước nhanh lên có thể được thêm điểm ngay, nhưng làm robot ngã ở ba bước sau.',
          },
          {
            hoi: {
              q: 'Robot đang ở tốc độ 3, độ chao đảo 5, và nó chọn "chậm lại". Trong câu này, "chậm lại" là gì?',
              a: ['Hành động', 'Trạng thái', 'Phần thưởng', 'Chính sách'],
              g: 'Tốc độ 3 và chao đảo 5 là trạng thái. "Chậm lại" là hành động được chọn ở trạng thái đó.',
              goi: [
                'Phần nào mô tả tình huống, phần nào là điều robot quyết định?',
                'Chính sách là cả bộ quy tắc, không phải một lựa chọn đơn lẻ.',
              ],
            },
          },
        ],
      },

      {
        ten: 'Cấu tạo của hàm thưởng',
        nd: [
          {
            h: `<h3>Ba thành phần, ba trọng số</h3><p>[[ham-thuong|Hàm thưởng]] trong bài này cộng ba thành phần:</p><p class="ct">r = w₁ · v − w₂ · (c + 14 · n) − w₃ · e</p><ul><li><b>v</b> = tốc độ / 4: đi nhanh thì được cộng.</li><li><b>c</b> = độ chao đảo / 12: lắc lư thì bị trừ. <b>n</b> bằng 1 nếu ngã, bằng 0 nếu không, nên một lần ngã bị trừ rất nặng.</li><li><b>e</b> = (tốc độ)² / 16: tốn năng lượng thì bị trừ, càng nhanh càng tốn.</li></ul><p>Ba số w₁, w₂, w₃ là <b>trọng số</b>, cho biết ta coi trọng điều gì. Hãy đổi trọng số và xem cách làm nào được điểm cao nhất:</p>`,
          },
          { cham: 1 },
          {
            h: `<h3>Điều rút ra</h3><p>Robot sẽ nghiêng về cách làm có điểm cao nhất. Đặt w₁ = 0 thì đứng yên thắng. Đặt w₂ = 0 thì chạy hết sức thắng, dù ngã liên tục, vì luật không hề cấm ngã.</p><p>Quan trọng là <b>tỉ lệ</b> giữa các trọng số. Nhân cả ba với cùng một số dương thì thứ hạng không đổi, nên cách làm tốt nhất cũng không đổi.</p>`,
          },
          {
            hoi: {
              q: 'Bạn A dùng bộ trọng số (1; 0,7; 0,2). Bạn B dùng (2; 1,4; 0,4). Chính sách tốt nhất theo hai bộ này thế nào?',
              a: ['Giống nhau, vì tỉ lệ không đổi', 'Của B nhanh gấp đôi', 'Của B ngã ít hơn một nửa'],
              g: 'Mọi điểm số của B đều gấp đôi của A, nên thứ hạng giữa các cách làm giữ nguyên.',
              goi: [
                'Chia các trọng số của B cho 2 thì được gì?',
                'Nếu điểm của cả lớp cùng nhân đôi thì thứ hạng có đổi không?',
              ],
            },
          },
        ],
      },

      {
        ten: 'Robot học từ phần thưởng',
        nd: [
          { canh: 'thuong', hoc: 1, say: 'Chọn số lần tập rồi xem robot đi.' },
          {
            h: `<h3>Cuốn sổ điểm của robot</h3><p>Robot giữ một bảng Q. Ô Q(s, a) là ước lượng: ở trạng thái s mà chọn hành động a thì về lâu dài được khoảng bao nhiêu điểm. Lúc đầu mọi ô bằng 0. Sau mỗi bước, robot sửa lại một ô theo công thức [[q-learning|Q-learning]]:</p><p class="ct">Q mới = Q cũ + α · (r + γ · Q tốt nhất ở bước sau − Q cũ)</p><ul><li><b>α</b> là tốc độ học: mỗi lần sửa nhiều hay ít.</li><li><b>γ</b> là [[chiet-khau|hệ số chiết khấu]]: coi trọng tương lai đến mức nào. Bài này dùng γ = 0,8.</li><li>Phần trong ngoặc là <b>độ bất ngờ</b>: điều vừa xảy ra tốt hơn hay tệ hơn dự đoán.</li></ul><h3>Vì sao phải thử ngẫu nhiên?</h3><p>Nếu lúc nào cũng chọn ô điểm cao nhất, robot có thể kẹt với cách làm đầu tiên tạm ổn. Vì vậy lúc đầu nó thử ngẫu nhiên nhiều, sau đó giảm dần. Đây là sự cân bằng giữa [[kham-pha|khám phá và khai thác]].</p><p>Hãy so sánh 50, 500 và 20 000 lần tập. Tập ít thì kết quả rất thất thường: bấm lại vài lần, em sẽ thấy lúc tốt lúc tệ.</p>`,
          },
          {
            sau: 'Robot thật có dùng bảng Q không?',
            h: `<p>Không. Robot thật có 42 giá trị quan sát, mỗi giá trị thay đổi liên tục, nên số trạng thái nhiều vô kể và không thể lập bảng. Dự án dùng [[mang-no-ron|mạng nơ-ron]] thay cho bảng, huấn luyện bằng [[ppo|PPO]] với 4096 robot ảo chạy song song. Ý tưởng vẫn như vậy: thử, nhận thưởng, sửa.</p>`,
          },
          {
            sau: 'Có cách nào dạy robot mà không cần hàm thưởng?',
            h: `<p>Có. Trong [[bat-chuoc|học bắt chước]], người điều khiển robot làm mẫu nhiều lượt, rồi mô hình học cách chọn hành động giống người. Dự án tay máy mã nguồn mở OpenArm dạy robot gắp đồ theo cách này.</p><div class="cuon"><table><thead><tr><th></th><th>Học tăng cường</th><th>Học bắt chước</th></tr></thead><tbody><tr><td>Cần chuẩn bị</td><td>Hàm thưởng, mô phỏng</td><td>Nhiều lượt làm mẫu</td></tr><tr><td>Hợp với</td><td>Đi, chạy, giữ thăng bằng</td><td>Gắp, xếp, thao tác bằng tay</td></tr><tr><td>Rủi ro</td><td>Viết sai luật chấm điểm</td><td>Gặp tình huống chưa từng được làm mẫu</td></tr></tbody></table></div><p class="nho">Nguồn tham khảo về quy trình làm mẫu: <a href="https://docs.openarm.dev/tutorial/training" target="_blank" rel="noopener">tài liệu OpenArm</a> (tiếng Anh). Bảng so sánh do nhóm tổng hợp.</p>`,
          },
          {
            hoi: {
              q: 'Phần trong ngoặc của công thức có giá trị dương. Robot rút ra điều gì?',
              a: [
                'Kết quả tốt hơn dự đoán, nên tăng Q của hành động đó',
                'Kết quả tệ hơn dự đoán, nên giảm Q',
                'Robot đã học xong',
              ],
              g: 'Số dương nghĩa là điều xảy ra tốt hơn ước lượng cũ, nên ước lượng được nâng lên.',
              goi: [
                'Q cũ là điều robot dự đoán. Phần đứng trước dấu trừ là điều nó vừa thấy.',
                'Cộng thêm một số dương thì Q tăng hay giảm?',
              ],
            },
          },
        ],
      },

      {
        ten: 'Ví dụ giải mẫu',
        nd: [
          {
            mau: {
              de: 'Trọng số w₁ = 1; w₂ = 0,7; w₃ = 0,2. Sau một bước, robot có tốc độ 3, độ chao đảo 3 và không ngã. Tính phần thưởng, rồi cập nhật Q biết Q cũ = 2,0; α = 0,1; γ = 0,8 và Q tốt nhất ở bước sau là 2,5.',
              b: [
                ['Tính từng thành phần', 'v = 3/4 = 0,75. c = 3/12 = 0,25. n = 0. e = 3²/16 = 0,5625.'],
                [
                  'Ghép lại thành phần thưởng',
                  'r = 1 · 0,75 − 0,7 · 0,25 − 0,2 · 0,5625 = 0,75 − 0,175 − 0,1125 = 0,4625.',
                ],
                ['Tính điều robot vừa thấy', 'r + γ · Q tốt nhất = 0,4625 + 0,8 · 2,5 = 2,4625.'],
                [
                  'Cập nhật Q',
                  'Q mới = 2,0 + 0,1 · (2,4625 − 2,0) ≈ 2,046. Hành động này tốt hơn dự đoán nên Q tăng nhẹ.',
                ],
                [
                  'Thử lại nếu robot ngã',
                  'Nếu bước đó robot ngã, phần thưởng bị trừ thêm 0,7 · 14 = 9,8 điểm. Một lần ngã xóa sạch điểm của khoảng 20 bước đi tốt.',
                ],
              ],
            },
          },
          {
            hoi: {
              q: 'Đến lượt em: cùng bộ trọng số trên, robot có tốc độ 2, độ chao đảo 0, không ngã. Phần thưởng r bằng bao nhiêu?',
              so: 0.45,
              dv: 'điểm',
              g: 'v = 0,5; c = 0; e = 4/16 = 0,25. r = 0,5 − 0 − 0,2 · 0,25 = 0,45.',
              goi: [
                'Tính v = tốc độ / 4 và e = (tốc độ)² / 16 trước.',
                'v = 0,5 và e = 0,25. Độ chao đảo bằng 0 nên phần trừ thứ nhất mất đi.',
                'r = 1 · 0,5 − 0,2 · 0,25.',
              ],
            },
          },
        ],
      },

      {
        ten: 'Thí nghiệm',
        nd: [
          {
            h: '<h3>Cách làm như một nhà nghiên cứu</h3><p>Trước mỗi lần huấn luyện, hãy nói ra giả thuyết: "Nếu tăng … thì robot sẽ …". Mỗi lần chỉ đổi <b>một</b> trọng số để biết chắc điều gì gây ra thay đổi.</p>',
          },
          {
            lab: 'thuong',
            thu: [
              {
                t: 'Tạo một hàm thưởng khiến robot chọn đứng yên: tốc độ dưới 8 %, với ít nhất một trọng số khác 0.',
                ok: r => r.v < 8 && r.w.some(x => x > 0),
                goi: ['Đứng yên thắng khi đi nhanh không được thưởng.', 'Cho w₁ = 0.'],
              },
              {
                t: 'Tạo một hàm thưởng khiến robot chạy liều: tỉ lệ ngã trên 80 %.',
                ok: r => r.f > 80,
                goi: ['Luật nào đang ngăn robot chạy liều?', 'Cho w₂ = 0 và w₁ lớn.'],
              },
              {
                t: 'Thiết kế hàm thưởng để tốc độ từ 65 % trở lên và tỉ lệ ngã không quá 10 %.',
                ok: r => r.v >= 65 && r.f <= 10,
                goi: [
                  'Phạt ngã quá nhẹ thì ngã nhiều, quá nặng thì chậm. Tìm mức ở giữa.',
                  'Giữ w₁ = 1, w₃ = 0,2 rồi thử w₂ từ 0,5 đến 1.',
                ],
              },
            ],
          },
          {
            luu: '<b>Mô hình rút gọn:</b> robot học thật ngay trong trình duyệt, nhưng chỉ có 30 trạng thái. Kết quả dùng để hiểu nguyên lí, không phải số liệu của robot thật. Mỗi lần huấn luyện cho kết quả hơi khác nhau vì có yếu tố ngẫu nhiên.',
          },
        ],
      },

      {
        ten: 'Tóm tắt',
        nd: [
          { du: 2 },
          {
            h: `<h3>Bốn điều cần nhớ</h3><ol><li>Học tăng cường lặp lại: quan sát trạng thái, chọn hành động, nhận thưởng, sửa chính sách.</li><li>Hàm thưởng là tổng có trọng số. Tỉ lệ giữa các trọng số quyết định hành vi.</li><li>Robot tối ưu đúng điều ta viết, kể cả khi điều đó khác điều ta mong.</li><li>Đánh giá chính sách phải nhìn cả tốc độ lẫn tỉ lệ ngã, đo qua nhiều lần thử.</li></ol><h3>Lỗi hay gặp</h3><ul><li>Kết luận từ một lần chạy. Kết quả có ngẫu nhiên nên cần lặp lại.</li><li>Đổi nhiều trọng số cùng lúc rồi không biết yếu tố nào gây ra thay đổi.</li><li>Nhầm phần thưởng của một bước (r) với tổng thưởng lâu dài (Q).</li></ul><h3>Liên hệ với robot thật</h3><p>Dự án cũng thưởng cho việc bám đúng vận tốc và phạt khi thân nghiêng, khi rung hoặc tốn năng lượng. Trước khi cho robot thật chạy, chính sách còn phải được kiểm định để tránh hỏng máy.</p>`,
          },
        ],
      },
    ],

    kt: {
      so: [2, 2, 3, 2],
      cau: [
        {
          m: 0,
          q: 'Trong học tăng cường, chính sách là gì?',
          a: [
            'Quy tắc chọn hành động theo trạng thái',
            'Bảng ghi điểm thưởng của từng bước',
            'Tốc độ tối đa của robot',
            'Danh sách lỗi của chương trình',
          ],
          g: 'Chính sách cho biết ở mỗi trạng thái nên chọn hành động nào.',
        },
        {
          m: 0,
          q: 'Thứ tự đúng của một vòng lặp học tăng cường là gì?',
          a: [
            'Trạng thái, hành động, phần thưởng, trạng thái mới',
            'Phần thưởng, trạng thái, hành động, kết thúc',
            'Hành động, chính sách, trạng thái, phần thưởng',
            'Trạng thái, phần thưởng, chính sách, hành động',
          ],
          g: 'Robot quan sát, chọn, nhận thưởng rồi sang tình huống mới.',
        },
        {
          m: 0,
          q: 'Mục tiêu của robot trong học tăng cường là gì?',
          a: [
            'Tổng phần thưởng về lâu dài lớn nhất',
            'Phần thưởng của bước kế tiếp lớn nhất',
            'Số hành động khác nhau nhiều nhất',
            'Bắt chước đúng động tác mẫu',
          ],
          g: 'Chỉ nhìn bước kế tiếp có thể dẫn tới ngã ở các bước sau.',
        },
        {
          m: 0,
          q: 'Vì sao lúc đầu robot cần thử ngẫu nhiên?',
          a: [
            'Để tìm ra cách làm tốt mà nó chưa biết',
            'Để chạy nhanh hơn',
            'Để tiết kiệm bộ nhớ',
            'Vì hàm thưởng bị lỗi',
          ],
          g: 'Không khám phá thì dễ kẹt với cách làm đầu tiên tạm ổn.',
        },
        {
          m: 0,
          q: 'Câu nào mô tả một trạng thái?',
          a: [
            'Thân đang nghiêng 5° và tiến với tốc độ 0,2 m/s',
            'Bước chân trái lên',
            'Được cộng 1 điểm',
            'Giảm tốc độ khi nghiêng nhiều',
          ],
          g: 'Trạng thái mô tả tình huống hiện tại.',
        },
        {
          m: 1,
          q: 'Giữ w₁ và w₃, tăng w₂ từ 0 lên mức vừa phải. Kết quả thường thấy là gì?',
          a: [
            'Robot ngã ít hơn, có thể chậm hơn',
            'Robot ngã nhiều hơn và nhanh hơn',
            'Robot nặng hơn',
            'Không có gì thay đổi',
          ],
          g: 'Ngã bị phạt nên robot chọn tốc độ an toàn hơn.',
        },
        {
          m: 1,
          q: 'Robot học xong thì chỉ đứng yên. Nguyên nhân hợp lí nhất là gì?',
          a: [
            'Phần thưởng tốc độ quá nhỏ so với các khoản phạt',
            'Phần thưởng tốc độ quá lớn',
            'Không phạt khi ngã',
            'Cả ba trọng số cùng được nhân đôi',
          ],
          g: 'Khi đi nhanh không đáng công, đứng yên là lựa chọn điểm cao nhất.',
        },
        {
          m: 1,
          q: 'Robot chạy rất nhanh nhưng ngã liên tục. Nên điều chỉnh thế nào trước tiên?',
          a: [
            'Tăng w₂, trọng số phạt chao đảo và ngã',
            'Tăng w₁, trọng số tốc độ',
            'Nhân cả ba trọng số với 10',
            'Cho cả ba trọng số bằng 0',
          ],
          g: 'Nhân cả ba với cùng một số không đổi hành vi.',
        },
        {
          m: 1,
          q: 'Tăng w₃ (phạt năng lượng) lên nhiều, giữ nguyên w₁ và w₂. Robot có xu hướng nào?',
          a: ['Đi chậm lại', 'Đi nhanh hơn', 'Ngã nhiều hơn', 'Không đổi'],
          g: 'Năng lượng tăng theo bình phương tốc độ, nên đi nhanh bị phạt nặng.',
        },
        {
          m: 2,
          sinh: () => {
            const N = R(100, 500, 100),
              n = (N / 100) * R(2, 30);
            return {
              q: `Thử một chính sách ${N} lần, robot ngã ${n} lần. Tỉ lệ ngã là bao nhiêu phần trăm?`,
              so: (n / N) * 100,
              dv: '%',
              g: `${n} / ${N} = ${vn(n / N, 2)} = ${vn((n / N) * 100)} %.`,
            };
          },
        },
        {
          m: 2,
          sinh: () => {
            const s = R(1, 4),
              w1 = R(1, 2, 0.5),
              w3 = R(0.2, 0.8, 0.2),
              r = (w1 * s) / 4 - (w3 * s * s) / 16;
            return {
              q: `Với w₁ = ${vn(w1)}; w₃ = ${vn(w3)}, robot có tốc độ ${s}, không chao đảo, không ngã. Tính r = w₁ · v − w₃ · e, biết v = tốc độ / 4 và e = (tốc độ)² / 16.`,
              so: r,
              dv: 'điểm',
              g: `v = ${vn(s / 4, 2)}; e = ${vn((s * s) / 16, 4)}. r = ${vn(w1)} · ${vn(s / 4, 2)} − ${vn(w3)} · ${vn((s * s) / 16, 4)} = ${vn(r, 4)}.`,
            };
          },
        },
        {
          m: 2,
          sinh: () => {
            const q = R(1, 4),
              r = R(-1, 1, 0.5),
              n = R(2, 5),
              t = r + 0.8 * n,
              k = q + 0.5 * (t - q);
            return {
              q: `Q cũ = ${q}; r = ${vn(r)}; γ = 0,8; α = 0,5; Q tốt nhất ở bước sau = ${n}. Tính Q mới = Q cũ + α · (r + γ · Q tốt nhất − Q cũ).`,
              so: k,
              dv: 'điểm',
              g: `r + γ · Q tốt nhất = ${vn(t, 2)}. Q mới = ${q} + 0,5 · (${vn(t, 2)} − ${q}) = ${vn(k, 3)}.`,
            };
          },
        },
        {
          m: 2,
          sinh: () => {
            const a = R(1, 5),
              b = R(1, 5),
              c = R(1, 5),
              G = a + 0.5 * b + 0.25 * c;
            return {
              q: `Robot nhận lần lượt ba phần thưởng ${a}; ${b}; ${c}. Với γ = 0,5, tính tổng thưởng có chiết khấu G = r₁ + γr₂ + γ²r₃.`,
              so: G,
              dv: 'điểm',
              g: `G = ${a} + 0,5 · ${b} + 0,25 · ${c} = ${vn(G, 2)}.`,
            };
          },
        },
        {
          m: 2,
          sinh: () => {
            const a = R(50, 80),
              b = R(50, 80),
              c = a + b + R(0, 2) > 0 ? R(50, 80) : 60,
              s = a + b + c,
              d = s - (s % 3);
            return {
              q: `Ba lần huấn luyện cho tốc độ ${a} %, ${b} % và ${c - (s % 3)} %. Tốc độ trung bình là bao nhiêu phần trăm?`,
              so: d / 3,
              dv: '%',
              g: `(${a} + ${b} + ${c - (s % 3)}) / 3 = ${d / 3} %.`,
            };
          },
        },
        {
          m: 3,
          q: 'Yêu cầu: tỉ lệ ngã không quá 10 %. Chính sách A có tốc độ 82 %, ngã 97 %. Chính sách B có tốc độ 69 %, ngã 5 %. Em chọn phương án nào?',
          a: [
            'B, vì đạt yêu cầu an toàn và vẫn khá nhanh',
            'A, vì nhanh hơn',
            'Cả hai như nhau',
            'A, vì ngã nhiều thì học được nhiều',
          ],
          g: 'An toàn là điều kiện bắt buộc, sau đó mới so tốc độ giữa các phương án đạt yêu cầu.',
        },
        {
          m: 3,
          q: 'Một bạn huấn luyện một lần, thấy ngã 4 % và kết luận hàm thưởng của mình tốt. Cần bổ sung gì để kết luận đáng tin hơn?',
          a: [
            'Huấn luyện lại nhiều lần và báo cáo mức dao động',
            'Chọn lần có kết quả đẹp nhất để báo cáo',
            'Tăng tốc độ của video minh họa',
            'Không cần gì thêm',
          ],
          g: 'Kết quả có yếu tố ngẫu nhiên, một lần chạy chưa đủ.',
        },
        {
          m: 3,
          q: 'Tăng w₂ từ 0,7 lên 2, tốc độ giảm từ 69 % còn 64 %, tỉ lệ ngã giảm từ 5 % còn dưới 1 %. Khi nào nên chọn w₂ = 2?',
          a: [
            'Khi robot đắt tiền, ngã một lần là hỏng',
            'Khi chỉ quan tâm đến tốc độ',
            'Không bao giờ nên chọn',
            'Khi muốn robot ngã nhiều để thử độ bền',
          ],
          g: 'Chấp nhận chậm hơn một chút để đổi lấy an toàn là hợp lí khi giá của mỗi lần ngã cao.',
        },
        {
          m: 3,
          q: 'Robot được thưởng theo "số lần nhấc chân". Rủi ro lớn nhất là gì?',
          a: [
            'Robot giậm chân tại chỗ để lấy điểm mà không tiến lên',
            'Robot sẽ không bao giờ nhấc chân',
            'Robot tự viết lại hàm thưởng',
            'Robot đi quá thẳng',
          ],
          g: 'Robot tối ưu đúng điều được viết. Muốn robot tiến lên thì phải thưởng cho việc tiến lên.',
        },
      ],
      nv: [
        {
          t: 'Thiết kế hàm thưởng để tốc độ từ 60 % trở lên và tỉ lệ ngã không quá 8 %.',
          ok: r => r.v >= 60 && r.f <= 8,
        },
        {
          t: 'Thiết kế hàm thưởng "tiết kiệm": tốc độ từ 30 % đến 60 % và tỉ lệ ngã không quá 5 %.',
          ok: r => r.v >= 30 && r.v <= 60 && r.f <= 5,
        },
        {
          t: 'Tạo hàm thưởng khiến robot vẫn đi nhanh (tốc độ trên 60 %) nhưng ngã nhiều (trên 25 %), để minh họa một luật chấm điểm sai.',
          ok: r => r.v > 60 && r.f > 25,
        },
      ],
    },
  };
})();
