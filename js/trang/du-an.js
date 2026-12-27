// Trang "Dự án", "Chương trình học", "Tiểu học" và thẻ ba cấp học.
// Số liệu bản hai chân lấy từ báo cáo dự án A2.LC.H,P; bản hai tay từ URDF của mybimanual_isaac_lab và tài liệu MyBiRobot. Sửa chữ và số ở đây.
(() => {
  const hinh = (f, w, h, alt, t) =>
    `<figure><img src="${f}" alt="${alt}" width="${w}" height="${h}" loading="lazy"><figcaption>${t}</figcaption></figure>`;
  const bang = (h, r) =>
    `<div class="cuon"><table><thead><tr>${h.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${r.map(x => `<tr>${x.map((y, i) => (i ? `<td>${y}</td>` : `<th scope="row">${y}</th>`)).join('')}</tr>`).join('')}</tbody></table></div>`;

  // Hai robot lắp từ một bộ kit, dùng chung cho trang chủ và trang Dự án
  window.haiRobot = () =>
    `<div class="kit">${[
      [
        'mybipedal',
        'MyBipedal',
        'Hai chân, 10 khớp',
        'Tự giữ thăng bằng và đi được trên robot thật.',
        'Robot hai chân MyBipedal',
      ],
      [
        'mybimanual',
        'MyBimanual',
        'Hai tay, 14 khớp và 2 tay kẹp',
        'Đang tập gắp đồ vật trong mô phỏng.',
        'Robot hai tay MyBimanual, mỗi tay có một tay kẹp',
      ],
    ]
      .map(
        ([f, t, k, m, a]) =>
          `<figure><img src="anh/kit/${f}.webp" alt="${a}" width="800" height="640" loading="lazy"><figcaption><b>${t}</b><strong>${k}</strong><span>${m}</span></figcaption></figure>`,
      )
      .join('')}</div>`;

  const MUC = [
    [
      'van-de',
      'Vì sao làm robot này',
      `
 <p>Robot hai chân đi được ở nơi con người đi: bậc thang, lối hẹp, ngưỡng cửa. Nhưng học sinh khó có một con để tìm hiểu tận bên trong.</p>
 <ul><li><b>Bộ kit robot giáo dục</b> dễ dùng nhưng che kín phần điều khiển và thuật toán.</li><li><b>Robot nghiên cứu</b> cho sửa sâu nhưng quá đắt. Unitree G1 có giá khởi điểm khoảng 16.000 USD.</li><li><b>Robot tự làm giá rẻ</b> hay có khớp rơ và phản ứng trễ. Robot đi tốt trong máy tính, ra ngoài lại ngã.</li></ul>
 <p>Nhóm đặt câu hỏi: làm sao để một bộ kit in 3D giá rẻ vừa thành robot biết đi, vừa thành robot biết cầm nắm? Và làm sao để những gì robot học trên máy tính dùng được ngoài đời thật?</p>`,
    ],
    [
      'bo-kit',
      'Một bộ kit, hai robot',
      `
 <p>Hai robot dùng chung thân, pin, máy tính và phần lớn động cơ. Lắp chân thì thành MyBipedal, lắp tay thì thành MyBimanual.</p>
 ${haiRobot()}
 ${bang(
   ['So sánh', 'MyBipedal', 'MyBimanual'],
   [
     ['Kiểu', 'Hai chân, tự giữ thăng bằng', 'Hai tay, có tay kẹp'],
     ['Khớp có động cơ', '10, mỗi chân 5', '14, mỗi tay 7, thêm 2 tay kẹp'],
     ['Động cơ', '4 RobStride 02, 4 RobStride 00, 2 EduLite 05', '4 RobStride 02, 4 RobStride 00, 8 EduLite 05'],
     ['Khối lượng', '8,4 kg khi cân thật', '9,8 kg theo mô hình, chưa cân'],
     ['Học được gì', 'Đi, rẽ, giữ thăng bằng', 'Với tới đích, mở ngăn kéo, gắp khối, đặt vào hộp'],
     ['Đã chạy trên robot thật', 'Rồi', 'Chưa, mới chạy trong mô phỏng'],
   ],
 )}`,
    ],
    [
      'doi-chan-tay',
      'Đổi chân thành tay',
      `
 <p>Hông thành vai, gối thành khuỷu. Các khung in 3D từ hông đến cẳng được dùng lại nguyên vẹn, chỉ đổi cách lắp.</p>
 ${bang(
   ['Trên chân', 'Trên tay', 'Cách lắp'],
   [
     ['Khung hông', 'Khung vai', 'Giữ nguyên'],
     ['Đùi', 'Bắp tay', 'Xoay nửa vòng quanh trục dọc'],
     ['Cẳng chân', 'Cẳng tay', 'Đổi bên: trái sang phải, phải sang trái'],
     ['Bàn chân', 'Cổ tay và tay kẹp', 'Tháo bàn chân, lắp cụm mới có thêm 3 động cơ'],
   ],
 )}
 <p>Nhờ xoay đùi và đổi bên cẳng chân, khuỷu tay gập về phía trước, ngược với đầu gối.</p>
 <p>Vai và khuỷu dùng lại các khớp đã chạy trên robot hai chân. Cổ tay và tay kẹp mới có thiết kế 3D và chạy trong mô phỏng.</p>
 <p>Ở bản đầu, tay chỉ có 5 khớp: tháo bàn chân ra, gắn tay kẹp vào, mất khoảng 15 phút mỗi bên. Bản 7 khớp có nhiều bước hơn nên cần đo lại thời gian.</p>
 <p class="kit-nut"><a class="nut" href="#/san-choi/kham-pha">Xem đổi chân thành tay bằng hình 3D</a></p>`,
    ],
    [
      'robot',
      'Thông số bản hai chân',
      `
 ${hinh('tai-lieu/hinh/dong-co-can-id.webp', 1100, 788, 'Bản vẽ phân rã robot: thân, pin và năm động cơ của một chân, có ghi tên từng khớp', 'Mỗi chân có 5 động cơ: ba ở hông, một ở gối, một ở cổ chân')}
 ${bang(
   ['Hạng mục', 'Thông số'],
   [
     ['Khối lượng', '8,4 kg'],
     ['Kích thước', 'Cao 550 mm, hông rộng 195 mm'],
     ['Khớp có động cơ', '10, mỗi chân 5 khớp'],
     ['Khung', '38 chi tiết in 3D bằng nhựa pha sợi carbon'],
     ['Động cơ', 'Loại hộp số tỉ số thấp, gắn thẳng tại từng khớp'],
     ['Máy tính trên robot', 'Radxa Rock 5B+, ra lệnh 50 lần mỗi giây'],
     ['Nguồn', 'Pin 36 V, 5000 mAh'],
     ['Chi phí vật tư', 'Dưới 30 triệu đồng'],
   ],
 )}`,
    ],
    [
      'cach-lam',
      'Bốn cách kéo mô phỏng lại gần đời thật',
      `
 <ol class="buoc"><li><h3>Bỏ thanh nối, gắn động cơ vào khớp</h3><p>Bản đầu truyền lực xuống gối bằng thanh nhựa, chốt mòn dần nên khớp bị rơ. Bản thứ hai gắn động cơ ngay tại khớp.</p></li><li><h3>Đo động cơ thật</h3><p>Cho từng khớp lắc từ chậm đến nhanh, ghi lại độ lệch và độ trễ, rồi chỉnh mô phỏng cho khớp với số đo.</p></li><li><h3>Tập trong nhiều điều kiện khác nhau</h3><p>4096 robot ảo cùng tập đi. Khối lượng, ma sát sàn và độ trễ thay đổi quanh giá trị đã đo.</p></li><li><h3>Qua đủ 6 cổng mới chạy thật</h3><p>Chương trình điều khiển phải đạt từng bước kiểm tra trước khi nạp vào robot.</p></li></ol>
 <div class="so-sanh"><p>Độ lệch giữa khớp thật và khớp mô phỏng, trước và sau khi bỏ thanh nối</p><dl><div><dt>Khớp gối</dt><dd>41,7 % <span>còn</span> 8,3 %</dd></div><div><dt>Khớp cổ chân</dt><dd>16,7 % <span>còn</span> 3,8 %</dd></div></dl></div>`,
    ],
    [
      'sau-cong',
      'Sáu cổng kiểm tra',
      bang(
        ['Cổng', 'Yêu cầu', 'Kết quả'],
        [
          ['1. Quá trình học', 'Điểm thưởng ổn định, ít ngã', 'Đạt sau 3000 vòng huấn luyện'],
          ['2. Mô phỏng Isaac Sim', 'Đi đúng tốc độ được giao', 'Lệch 0,02 đến 0,06 m/s'],
          ['3. Bị đẩy trong mô phỏng', 'Đứng vững ít nhất 95 % số lần', '96,2 %'],
          ['4. Mô phỏng MuJoCo', 'Vẫn đi tốt trong phần mềm khác', 'Thân nghiêng 1,4°'],
          ['5. Sức của động cơ', 'Dưới 80 % giới hạn', 'Cao nhất 72 %'],
          ['6. Treo robot thật trên giá', 'Khớp chạy mượt, động cơ dưới 50 °C', '41 °C'],
        ],
      ),
    ],
    [
      'ket-qua',
      'Kết quả đi bộ trên robot thật',
      `
 <div class="doi-anh">${hinh('anh/mo-phong-isaac.webp', 770, 447, 'Nhiều robot ảo tập đi trên nền lưới', 'Tập đi trong mô phỏng')}${hinh('tai-lieu/hinh/that-di-thang.webp', 480, 316, 'Robot thật đang đi trong hành lang', 'Robot thật đi trong hành lang')}</div>
 <p>Robot đi ổn định ở tốc độ 0,2–0,3 m/s trên sàn phẳng. Sai số tốc độ ngoài đời cao hơn trong mô phỏng trung bình 16,9 %, đạt mục tiêu dưới 20 %.</p>
 ${bang(
   ['Tình huống', 'Số lần thử', 'Số lần ngã', 'Chênh lệch với mô phỏng'],
   [
     ['Đứng yên', 10, 0, '0 %'],
     ['Đi thẳng 0,1–0,3 m/s', 20, 0, '13,3 %'],
     ['Đi thẳng 0,5 m/s', 10, 2, '16,0 %'],
     ['Rẽ hướng chậm', 15, 1, '15,0 %'],
     ['Đổi lệnh đột ngột', 10, 4, '20,0 %'],
     ['Bị đẩy nhẹ', 10, 3, '20,0 %'],
   ],
 )}`,
    ],
    [
      'thao-tac',
      'Tập cầm nắm trong mô phỏng',
      `
 <p>MyBimanual cũng học bằng cách thử và nhận điểm thưởng, giống như khi robot hai chân tập đi. Bốn việc dưới đây đã huấn luyện xong. Hình phát chậm, bằng một phần ba tốc độ thật.</p>
 <div class="doi-anh">${[
   ['tay-voi', 'Hai tay với tới đích', 'Hai tay robot đưa tay kẹp tới các trục màu đánh dấu đích'],
   ['tay-ngan-keo', 'Mở ngăn kéo', 'Tay robot kéo ngăn kéo của một chiếc tủ'],
   ['tay-gap-khoi', 'Gắp khối', 'Tay robot gắp một khối nhỏ trên bàn rồi nhấc lên'],
   ['tay-dat-hop', 'Đặt khối vào hộp', 'Tay robot nhặt khối rồi thả vào hộp'],
 ]
   .map(([f, t, a]) => hinh(`anh/kit/${f}.webp`, 560, 315, a, t))
   .join('')}</div>
 <p>Việc khó nhất là đặt khối vào hộp: thành công 956 trên 1024 lần thử, khoảng 93 %. Các lần hỏng chủ yếu do tay chạm vào thân hoặc chạm tay kia.</p>
 <p class="nho">Tất cả kết quả ở mục này là trong mô phỏng. Mã huấn luyện phát triển từ <a href="https://github.com/enactic/openarm_isaac_lab" target="_blank" rel="noopener">OpenArm Isaac Lab</a> của Enactic, giấy phép Apache 2.0. Mã của nhóm: <a href="https://github.com/mybirobot/mybimanual_isaac_lab" target="_blank" rel="noopener">mybimanual_isaac_lab</a>. Đọc kỹ hơn ở <a href="#/tai-lieu/M.1-mybimanual-la-gi">tài liệu MyBimanual</a>.</p>`,
    ],
    [
      'tiep-theo',
      'Còn hạn chế gì, làm gì tiếp',
      `
 <ul><li>Robot mới đi trên mặt phẳng, chưa thử cầu thang hay nền gồ ghề.</li><li>Robot dễ ngã khi đổi lệnh đột ngột hoặc đi nhanh tới 0,5 m/s.</li><li>Khung nhựa vẫn cong nhẹ khi va đập mạnh. Nhóm dự định thay giá đỡ ở hông và gối bằng nhôm.</li><li>Bản hai tay chưa chạy thật. Trong mô phỏng, tay còn chuyển động quá nhanh nên phải giới hạn tốc độ và huấn luyện lại trước khi thử trên robot.</li><li>Tiếp theo, nhóm lắp và chạy thử cổ tay, tay kẹp, rồi mới đưa phần cầm nắm ra robot thật.</li></ul>`,
    ],
    [
      'hoc-lieu',
      'Từ dự án đến bài học',
      `
 <p>Mỗi phần việc của dự án trở thành một bài học: lắp chân robot, tìm hiểu lực ở khớp gối, viết luật thưởng cho robot tập đi. Học sinh thử trên mô hình 3D trước, công thức đến sau.</p>
 <div class="hang"><a class="nut" href="#/lo-trinh">Xem chương trình học</a><a class="nut phu" href="#/tai-lieu">Đọc giáo trình kỹ thuật</a></div>`,
    ],
  ];

  let mat = null;
  window.trangDuAn = (app, neo) => {
    app.innerHTML = `<header class="bia-da"><div><h1>Dự án MyBiRobot</h1><p class="de-tai">Kit robot mô-đun chi phí thấp hoán đổi chân – tay, học đi và thao tác bằng học tăng cường từ mô phỏng ra thực tế phục vụ giáo dục STEM</p><p class="nho">Dự án dự thi Nghiên cứu khoa học kĩ thuật dành cho học sinh trung học, năm học 2026–2027. Lĩnh vực: Robot và máy thông minh.</p></div><img src="tai-lieu/hinh/that-di-thang.webp" alt="Robot thật đang đi trong hành lang" width="480" height="316"></header>
 <div class="trang-da"><nav aria-label="Nội dung trang">${MUC.map(m => `<a href="#/du-an/${m[0]}">${m[1]}</a>`).join('')}</nav><article>${MUC.map(m => `<section id="${m[0]}"><h2>${m[1]}</h2>${m[2]}</section>`).join('')}</article></div>`;
    const a = [...app.querySelectorAll('.trang-da nav a')],
      s = [...app.querySelectorAll('.trang-da section')];
    mat?.disconnect();
    mat = new IntersectionObserver(
      e =>
        e.forEach(x => {
          if (x.isIntersecting) a.forEach((l, i) => l.toggleAttribute('data-on', s[i] == x.target));
        }),
      { rootMargin: '-20% 0px -70%' },
    );
    s.forEach(x => mat.observe(x));
    const d = neo && document.getElementById(neo);
    if (d) d.scrollIntoView();
    else scrollTo(0, 0);
  };

  // Ba cấp học, dùng chung cho trang chủ và trang Chương trình học
  window.theBac = dem =>
    `<div class="bac3">${[
      [
        'tieu-hoc',
        'Tiểu học',
        'Làm quen với robot',
        'Xem robot ngã, giúp nó đứng dậy, tập đi rồi ra lệnh bằng khối hình.',
        'Lớp 3 đến lớp 5',
        `${TIEUHOC.flatMap(c => c.bai).length} bài, ${KEHOACH['tieu-hoc'].tong} tiết`,
        '<img src="anh/tac-gia-a.webp" alt="" width="648" height="1000" class="nv">',
      ],
      [
        'thcs',
        'THCS',
        LOTRINH.thcs.ten,
        'Tìm hiểu vì sao robot ngã, cách đứng vững và lập trình bước đi.',
        'Lớp 6 đến lớp 9',
        `${dem.thcs} bài, ${KEHOACH.thcs.tong} tiết`,
        '<img src="anh/chang/thcs-4.webp" alt="" width="960" height="540">',
      ],
      [
        'thpt',
        'THPT',
        LOTRINH.thpt.ten,
        'Dùng toán, vật lí và lập trình để robot tự học đi.',
        'Lớp 10 đến lớp 12',
        `${dem.thpt} bài, ${KEHOACH.thpt.tong} tiết`,
        '<img src="anh/chang/thpt-5.webp" alt="" width="960" height="540">',
      ],
    ]
      .map(
        x =>
          `<a href="#/lo-trinh/${x[0]}"><span class="anh">${x[6]}</span><span class="chu"><b>${x[1]}</b><strong>${x[2]}</strong><span>${x[3]}</span><small>${x[4]}. ${x[5]}.</small></span></a>`,
      )
      .join('')}</div>`;

  // Ba luồng kiến thức chạy xuyên các cấp: [tên, mô tả, dành cho ai, các trang chính]
  const LUONG = [
    [
      'Phần cứng',
      'Vì sao chân robot có hình dạng như vậy, vì sao cần 10 khớp, động cơ QDD hoạt động ra sao và cách ra lệnh cho từng khớp.',
      'Tiểu học lắp robot trên mô hình 3D. Bản vẽ trên Onshape dành cho THPT.',
      [
        ['#/lap-rap', 'Lắp robot trên mô hình 3D'],
        ['#/tai-lieu/P.2-muoi-bac-tu-do', 'Vì sao mười bậc tự do'],
        ['#/tai-lieu/P.3-dong-co-qdd', 'Động cơ QDD'],
        ['#/tai-lieu/P.4-thiet-ke-chan', 'Thiết kế chân'],
        ['#/tai-lieu/P.6-ve-chi-tiet-onshape', 'Vẽ chi tiết trên Onshape'],
        ['#/lap-trinh/doc-goc-khop', 'Bài: Đọc góc của khớp'],
        ['#/lap-trinh/ngoi-xuom', 'Bài: Ngồi xổm rồi đứng lên'],
      ],
    ],
    [
      'Phần mềm',
      'Đọc cảm biến, nhận lệnh từ tay cầm, viết dáng đi bằng if/else, rồi lái robot trong mô phỏng vật lý.',
      'Tiểu học kéo thả khối. THCS kéo thả hoặc Python. THPT viết Python.',
      [
        ['#/lap-trinh', 'Tất cả bài lập trình'],
        ['#/tai-lieu/S.1-tong-quan-myrobot-sdk', 'Thư viện myrobot_sdk'],
        ['#/lap-trinh/di-if-else', 'Bài: Đi bộ bằng if/else'],
        ['#/san-choi', 'Sân chơi mô phỏng'],
      ],
    ],
    [
      'Học tăng cường',
      'Robot tự học đi bằng hàm thưởng: từ dựng môi trường, huấn luyện, đến kiểm chứng ở phần mềm mô phỏng thứ hai.',
      'Dành cho THPT và người tự làm robot. Phần huấn luyện cần GPU.',
      [
        ['#/bai/ham-thuong', 'Bài: Thiết kế hàm thưởng'],
        ['#/tai-lieu/5.1-rl-va-ppo', 'Học tăng cường và PPO'],
        ['#/tai-lieu/9.1-chon-moi-truong', 'Môi trường mẫu'],
        ['#/tai-lieu/6.3-chay-train', 'Chạy huấn luyện'],
      ],
    ],
  ];

  window.trangChuongTrinh = (app, dem) => {
    app.innerHTML = `<div class="ct3"><h1>Chương trình học</h1><p class="phu1">Bậc nào cũng đi từ lúc robot còn ngã đến khi nó đi được trong mô phỏng. Cách học thì khác nhau theo tuổi.</p>${theBac(dem)}
 <section class="cach"><h2>Một hành trình, ba cách học</h2><ol class="ht">${HANHTRINH.map((h, i) => `<li><img src="anh/chang/th-${i + 1}.webp" alt="" width="960" height="540" loading="lazy"><div class="ht-ten"><h3>${i + 1}. ${h.ten}</h3><p>${h.robot}</p></div><dl>${['tieu-hoc', 'thcs', 'thpt'].map((b, k) => `<div><dt><a href="#/lo-trinh/${b}">${['Tiểu học', 'THCS', 'THPT'][k]}</a></dt><dd>${h.cach[k]}</dd></div>`).join('')}</dl></li>`).join('')}</ol></section>
 <section class="cach"><h2>Ba luồng kiến thức</h2><div class="luong">${LUONG.map(([t, m, cap, ds]) => `<article><h3>${t}</h3><p>${m}</p><p class="nho">${cap}</p><ul>${ds.map(([u, x]) => `<li><a href="${u}">${x}</a></li>`).join('')}</ul></article>`).join('')}</div></section>
 <section class="cach"><h2>Học trong bao lâu</h2><div class="kh-bac">${[
   ['tieu-hoc', 'Tiểu học'],
   ['thcs', 'THCS'],
   ['thpt', 'THPT'],
 ]
   .map(
     ([b, t]) =>
       `<a href="#/ke-hoach/${b}"><b>${KEHOACH[b].tong} tiết</b><strong>${t}</strong><span>${KEHOACH[b].nhip}</span><small>Xem kế hoạch từng tiết</small></a>`,
   )
   .join('')}</div></section>
 <section class="cach"><h2>Mỗi bài học diễn ra thế nào</h2><ol class="buoc"><li><h3>Đoán trước</h3><p>Đọc một trang truyện tranh ngắn rồi chọn điều em nghĩ sẽ xảy ra.</p></li><li><h3>Thử trên robot 3D</h3><p>Kéo, đẩy, chỉnh số và ghi lại kết quả.</p></li><li><h3>Hiểu và luyện tập</h3><p>Đọc lời giải thích, làm bài tập có gợi ý.</p></li><li><h3>Kiểm tra</h3><p>Đúng từ 7/10 và xong nhiệm vụ 3D thì mở bài tiếp theo.</p></li></ol><p>Các bước trên dành cho THCS và THPT. Bài Tiểu học là những màn chơi ngắn: mỗi màn học một điều mới, sai thì làm lại, cuối bài có 5 câu Thử tài.</p></section></div>`;
    scrollTo(0, 0);
  };

  // danh sách bài Tiểu học: mỗi chặng một ảnh, kể robot đang ở trạng thái nào
  // số màn đã xong của một bài chơi: [đã xong, tổng]
  const nhanBai = (st, di) =>
    di.startsWith('#/lap-trinh/')
      ? st?.lt?.[di.split('/')[2]]?.qua
        ? 'Đã đạt. Làm lại'
        : 'Làm bài'
      : nhanChoi(daChoi(st, di));
  const daChoi = (st, di) => {
      const b = BAICHOI[di.split('/')[2]];
      return [Math.min(b.so, st?.[b.khoa]?.man || 0), b.so];
    },
    nhanChoi = ([a, n]) => (a >= n ? 'Đã có huy hiệu. Chơi lại' : a ? `Chơi tiếp, đã xong ${a}/${n} màn` : 'Chơi ngay');
  const dsTieuHoc = st =>
    TIEUHOC.map(
      (c, i) =>
        `<section class="th-chang" id="th-${i + 1}"><div class="th-anh"><img src="anh/chang/th-${i + 1}.webp" alt="" width="960" height="540" ${i > 1 ? 'loading="lazy"' : ''}></div><div><h3><i>${i + 1}</i>${c.ten}</h3><p class="ht-tt">${HANHTRINH[i].robot}</p>${c.bai
          .map((b, k) => {
            const t = `<b>Bài ${TIEUHOC.slice(0, i).reduce((a, x) => a + x.bai.length, 0) + k + 1}. ${b.ten}</b><span>${b.lam}</span><small>Sau bài: ${b.hoc}</small>`;
            return b.di
              ? `<a class="th-bai mo" href="${b.di}">${t}<em>${nhanBai(st, b.di)}</em></a>`
              : `<div class="th-bai">${t}<em>Đang soạn</em></div>`;
          })
          .map(
            (h, k) =>
              `${h}<details class="kh-xem"><summary>Xem ${c.bai[k].tiet.length} tiết của bài này</summary>${dsTiet(c.bai[k].tiet)}</details>`,
          )
          .join('')}${(THUCHANH['tieu-hoc'][i] || [])
          .map(id => {
            const b = BAILT.find(x => x.id == id);
            return `<a class="th-bai mo" href="#/lap-trinh/${id}"><b>Bài thêm. ${b.ten}</b><span>${b.tom}</span><small>Kiến thức: ${KIENTHUC.KT[id].ten}</small><em>${nhanBai(st, '#/lap-trinh/' + id)}</em></a>`;
          })
          .join('')}</div></section>`,
    ).join('');
  window.trangTieuHoc = (app, st) => {
    app.innerHTML = `<div class="ct3"><p class="duong"><a href="#/lo-trinh">Chương trình học</a> / Tiểu học</p><h1>Tiểu học: Làm quen với robot</h1><p class="phu1">Dành cho lớp 3 đến lớp 5. Robot của em chưa biết đứng. Em cùng bạn ấy đi qua 5 chặng để biết đi nhé!</p>
 <div class="tacgia"><img src="anh/tac-gia-a.webp" alt="" width="648" height="1000"><div><h2>Hai bài trò chơi</h2><p>Robot vừa được thả ra đã ngã rồi! Em tìm xem vì sao robot ngã. Sau đó em ra lệnh cho robot đi lấy pin nhé.</p><div class="hang"><a class="nut choi-vao" href="#/choi/vi-sao-nga">Bài 3: Vì sao robot ngã?</a><a class="nut choi-vao" href="#/choi/ra-lenh">Bài 9: Ra lệnh cho robot</a></div></div></div>
 <section class="cach"><h2>Hành trình của robot</h2><p>Cả chương trình có ${KEHOACH['tieu-hoc'].tong} tiết, mỗi tuần 1 tiết. <a href="#/ke-hoach/tieu-hoc">Xem kế hoạch từng tiết</a></p>${dsTieuHoc(st)}</section>
 <section class="cach choi-gv"><h2>Dành cho thầy cô và phụ huynh</h2><p>Bài "Vì sao robot ngã?" gồm 7 màn, dạy trong 1 tiết. Em đoán trước, thả robot, so chân mình với chân robot, rồi tắt từng khớp để tìm nguyên nhân. Sau bài này, em nói được: động cơ tắt thì khớp mềm, robot sụp xuống. Bài đã làm đơn giản cho vừa sức các em: ngoài đời, bật động cơ giữ khớp mới là bước đầu, robot còn phải biết giữ thăng bằng (học ở chặng 3).</p><p>Ở màn 3 của bài này, em đứng vịn vào bàn chắc và thả lỏng gối từ từ. Không vịn vào ghế có bánh xe.</p><p>Bài "Ra lệnh cho robot" gồm 11 màn, dạy trong 3 tiết: màn 1 đến 4, màn 5 đến 7, màn 8 đến 11. Em lập trình bằng cách kéo thả khối lệnh như trong Scratch. Bài hợp với nội dung thực hiện công việc theo các bước và làm quen lập trình trực quan của môn Tin học. Sau bài này, em có thể:</p><ul><li>Nói được lệnh là gì, chương trình là gì.</li><li>Ghép được các khối lệnh đúng thứ tự để robot tới đích.</li><li>Tìm và sửa được một khối sai trong chương trình.</li><li>Dùng được khối "lặp lại" để chương trình ngắn hơn.</li></ul><p>Qua mỗi màn, em nhận một thẻ "Từ mới". Thầy cô có thể dừng lại để em nhắc lại bằng lời của mình. Màn cuối là 5 câu Thử tài, đúng từ 4 câu thì đạt và được làm lại nhiều lần.</p><p>Màn 2 của bài "Ra lệnh cho robot" cần em đứng dậy vận động, nên chừa khoảng trống quanh ghế. Lớp có ít máy thì hai em học chung: một em chỉ đường, một em kéo khối.</p></section></div>`;
    scrollTo(0, 0);
  };
})();
