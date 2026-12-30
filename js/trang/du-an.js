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
      'ket-qua',
      'Robot thật đi được đến đâu',
      `
 <div class="ba-canh">${[
   ['that-di-thang', 'Robot đi thẳng trên hành lang lát gạch', 'Đi thẳng, hành lang'],
   ['that-di-ngang', 'Robot đi ngang trên sàn gỗ trong phòng học', 'Đi ngang, phòng học'],
   ['that-xoay', 'Robot xoay người trên mặt đường nhựa', 'Xoay, đường nhựa'],
 ]
   .map(([f, a, t]) => hinh(`tai-lieu/hinh/${f}.webp`, 480, 316, a, t))
   .join('')}</div>
 <p>Robot đi ổn định ở tốc độ 0,2–0,3 m/s trên sàn phẳng. Nó hay ngã nhất khi bị đổi lệnh đột ngột: 4 trên 10 lần.</p>
 ${bang(
   ['Tình huống', 'Số lần thử', 'Số lần ngã'],
   [
     ['Đứng yên', 10, 0],
     ['Đi thẳng 0,1–0,3 m/s', 20, 0],
     ['Đi thẳng 0,5 m/s', 10, 2],
     ['Rẽ hướng chậm', 15, 1],
     ['Đổi lệnh đột ngột', 10, 4],
     ['Bị đẩy nhẹ', 10, 3],
   ],
 )}
 <p>Sai số tốc độ ngoài đời cao hơn trong mô phỏng trung bình 16,9 %. Nhóm đặt mục tiêu dưới 20 %.</p>`,
    ],
    [
      'bo-kit',
      'Một bộ kit, hai robot',
      `
 <p>Hai robot dùng chung thân, pin, máy tính và phần lớn động cơ. Hông thành vai, gối thành khuỷu. Khung in 3D từ hông đến cẳng được dùng lại nguyên vẹn, chỉ đổi cách lắp.</p>
 ${haiRobot()}
 ${bang(
   ['', 'MyBipedal', 'MyBimanual'],
   [
     ['Khối lượng', '8,4 kg khi cân thật', '9,8 kg theo mô hình, chưa cân'],
     ['Khớp có động cơ', '10', '14, thêm 2 tay kẹp'],
     ['Đã chạy thật', 'Rồi', 'Chưa, mới chạy trong mô phỏng'],
   ],
 )}
 <p>Vật tư của bản hai chân hết dưới 30 triệu đồng, khung gồm 38 chi tiết in 3D.</p>
 <p><a href="#/san-choi/kham-pha">Xem đổi chân thành tay bằng hình 3D</a>, hoặc đọc <a href="#/tai-lieu/P.1-thong-so-ky-thuat">bảng thông số đầy đủ</a>.</p>`,
    ],
    [
      'cach-lam',
      'Bỏ thanh nối để robot thật giống mô phỏng',
      `
 ${hinh('tai-lieu/hinh/phien-ban-1.webp', 1095, 560, 'Bản vẽ phiên bản đầu, có thanh nối truyền lực xuống gối', 'Bản vẽ phiên bản đầu, tháng 10/2025, còn dùng thanh nối')}
 <p>Bản đầu truyền lực xuống gối bằng thanh nhựa. Chốt mòn dần nên khớp bị rơ: khớp gối thật lệch tới 41,7 % so với mô phỏng.</p>
 <p>Bản thứ hai bỏ thanh nối và gắn động cơ ngay tại khớp. Độ lệch ở gối còn 8,3 %, ở cổ chân còn 3,8 %.</p>
 <p>Sau đó nhóm đo động cơ thật để chỉnh mô phỏng, rồi cho 4096 robot ảo cùng tập đi với khối lượng, ma sát và độ trễ thay đổi. Chương trình phải qua <a href="#/tai-lieu/0.6-ket-qua-kiem-tra">sáu cổng kiểm tra</a> mới được nạp vào robot.</p>`,
    ],
    [
      'thao-tac',
      'Bản hai tay tập cầm nắm',
      `
 <p>MyBimanual cũng học bằng cách thử và nhận điểm thưởng, giống như khi robot hai chân tập đi. Bốn việc dưới đây đã huấn luyện xong. Hình phát chậm, bằng một phần ba tốc độ thật.</p>
 <div class="doi-anh">${[
   ['tay-voi', 'Hai tay với tới đích', 'Hai tay robot đưa tay kẹp tới các trục màu đánh dấu đích', 'voi'],
   ['tay-ngan-keo', 'Mở ngăn kéo', 'Tay robot kéo ngăn kéo của một chiếc tủ', 'keo'],
   ['tay-gap-khoi', 'Gắp khối', 'Tay robot gắp một khối nhỏ trên bàn rồi nhấc lên', 'gap'],
   ['tay-dat-hop', 'Đặt khối vào hộp', 'Tay robot nhặt khối rồi thả vào hộp', 'hop'],
 ]
   .map(([f, t, a, v]) =>
     hinh(`anh/kit/${f}.webp`, 560, 315, a, `${t}. <a href="#/san-choi/hai-tay/${v}">Tự lái thử</a>`),
   )
   .join('')}</div>
 <p>Bấm "Tự lái thử" để làm bốn việc này ở sân chơi. Ở đó robot làm theo các bước lập trình sẵn, chưa dùng phần đã tự học.</p>
 <p>Việc khó nhất là đặt khối vào hộp: thành công 956 trên 1024 lần thử.</p>
 <p class="nho">Tất cả kết quả ở mục này là trong mô phỏng. Mã huấn luyện phát triển từ <a href="https://github.com/enactic/openarm_isaac_lab" target="_blank" rel="noopener">OpenArm Isaac Lab</a> của Enactic, giấy phép Apache 2.0. Mã của nhóm: <a href="https://github.com/mybirobot/mybimanual_isaac_lab" target="_blank" rel="noopener">mybimanual_isaac_lab</a>. Đọc kỹ hơn ở <a href="#/tai-lieu/M.1-mybimanual-la-gi">tài liệu MyBimanual</a>.</p>`,
    ],
    [
      'tiep-theo',
      'Chưa làm được gì',
      `
 <ul><li>Robot mới đi trên mặt phẳng, chưa thử cầu thang hay nền gồ ghề.</li><li>Robot dễ ngã khi đổi lệnh đột ngột hoặc đi nhanh tới 0,5 m/s.</li><li>Khung nhựa vẫn cong nhẹ khi va đập mạnh. Nhóm dự định thay giá đỡ ở hông và gối bằng nhôm.</li><li>Bản hai tay chưa chạy thật. Trong mô phỏng, tay còn chuyển động quá nhanh nên phải giới hạn tốc độ và huấn luyện lại trước khi thử trên robot.</li><li>Tiếp theo, nhóm lắp và chạy thử cổ tay, tay kẹp, rồi mới đưa phần cầm nắm ra robot thật.</li></ul>`,
    ],
  ];
  // Địa chỉ cũ của các mục đã gộp lại, để liên kết đã chia sẻ vẫn tới đúng chỗ
  const GOP = {
    'van-de': 'ket-qua',
    'doi-chan-tay': 'bo-kit',
    robot: 'bo-kit',
    'sau-cong': 'cach-lam',
    'hoc-lieu': 'tiep-theo',
  };

  let mat = null;
  window.trangDuAn = (app, neo) => {
    app.innerHTML = `<header class="bia-da"><div><h1>Dự án MyBiRobot</h1><p class="de-tai">Kit robot mô-đun chi phí thấp hoán đổi chân – tay, học đi và thao tác bằng học tăng cường từ mô phỏng ra thực tế phục vụ giáo dục STEM</p><p class="nho">Dự án dự thi Nghiên cứu khoa học kĩ thuật dành cho học sinh trung học, năm học 2026–2027. Lĩnh vực: Robot và máy thông minh.</p></div><img src="tai-lieu/hinh/robot-that.webp" alt="Robot hai chân thật nhìn từ trên xuống, thấy máy tính đặt trên thân" width="338" height="512"></header>
 <div class="trang-da"><nav aria-label="Nội dung trang">${MUC.map(m => `<a href="#/du-an/${m[0]}">${m[1]}</a>`).join('')}</nav><article><p class="de-bai">Học sinh khó có một con robot hai chân để tìm hiểu tận bên trong: bộ kit giáo dục thì che kín phần điều khiển, robot nghiên cứu như Unitree G1 có giá từ khoảng 16.000 USD. Nhóm thử làm một bộ kit in 3D rẻ hơn, vừa biết đi, vừa đổi được thành robot biết cầm nắm.</p>${MUC.map(m => `<section id="${m[0]}"><h2>${m[1]}</h2>${m[2]}</section>`).join('')}</article></div>`;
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
    const d = neo && document.getElementById(GOP[neo] || neo);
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
          `<a href="#/lo-trinh/${x[0]}"><span class="anh">${x[6]}</span><span class="chu"><b>${x[1]}: ${x[2]}</b><span>${x[3]}</span></span><small>${x[4]}<br>${x[5]}</small></a>`,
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
    app.innerHTML = `<div class="ct3"><h1>Học</h1><p class="phu1">Bậc nào cũng đi từ lúc robot còn ngã đến khi nó đi được trong mô phỏng. Cách học thì khác nhau theo tuổi.</p><div class="em-giao"></div>${theBac(dem)}<p class="tim-bai">Tìm một bài lập trình cụ thể, hoặc bài của thầy cô? <a href="#/lap-trinh">Xem tất cả bài lập trình</a></p><details class="them-ct"><summary>Tìm hiểu thêm về chương trình</summary><section class="cach"><h2>Một hành trình, ba cách học</h2><ol class="ht">${HANHTRINH.map((h, i) => `<li><img src="anh/chang/th-${i + 1}.webp" alt="" width="960" height="540" loading="lazy"><div class="ht-ten"><h3>${i + 1}. ${h.ten}</h3><p>${h.robot}</p></div><dl>${['tieu-hoc', 'thcs', 'thpt'].map((b, k) => `<div><dt><a href="#/lo-trinh/${b}">${['Tiểu học', 'THCS', 'THPT'][k]}</a></dt><dd>${h.cach[k]}</dd></div>`).join('')}</dl></li>`).join('')}</ol></section>
 <section class="cach"><h2>Ba luồng kiến thức</h2><div class="luong">${LUONG.map(([t, m, cap, ds]) => `<article><h3>${t}</h3><p>${m}</p><p class="nho">${cap}</p><ul>${ds.map(([u, x]) => `<li><a href="${u}">${x}</a></li>`).join('')}</ul></article>`).join('')}</div></section>
 <section class="cach"><h2>Mỗi bài học diễn ra thế nào</h2><ol class="buoc"><li><h3>Đoán trước</h3><p>Đọc một trang truyện tranh ngắn rồi chọn điều em nghĩ sẽ xảy ra.</p></li><li><h3>Thử trên robot 3D</h3><p>Kéo, đẩy, chỉnh số và ghi lại kết quả.</p></li><li><h3>Hiểu và luyện tập</h3><p>Đọc lời giải thích, làm bài tập có gợi ý.</p></li><li><h3>Kiểm tra</h3><p>Đúng từ 7/10 và xong nhiệm vụ 3D thì mở bài tiếp theo.</p></li></ol><p>Các bước trên dành cho THCS và THPT. Bài Tiểu học là những màn chơi ngắn: mỗi màn học một điều mới, sai thì làm lại, cuối bài có 5 câu Thử tài.</p></section></details></div>`;
    scrollTo(0, 0);
  };

  // Nội dung trang giới thiệu cấp Tiểu học, phần lớn dành cho thầy cô và phụ huynh
  window.gioiThieuTieuHoc = () =>
    `<h1>Tiểu học: Làm quen với robot</h1><p class="phu1">Dành cho lớp 3 đến lớp 5. Robot của em chưa biết đứng. Em cùng bạn ấy đi qua 5 chặng để biết đi nhé! Cả chương trình có ${KEHOACH['tieu-hoc'].tong} tiết, mỗi tuần 1 tiết.</p><section class="cach choi-gv"><h2>Dành cho thầy cô và phụ huynh</h2><p>Bài "Vì sao robot ngã?" gồm 7 màn, dạy trong 1 tiết. Em đoán trước, thả robot, so chân mình với chân robot, rồi tắt từng khớp để tìm nguyên nhân. Sau bài này, em nói được: động cơ tắt thì khớp mềm, robot sụp xuống. Bài đã làm đơn giản cho vừa sức các em: ngoài đời, bật động cơ giữ khớp mới là bước đầu, robot còn phải biết giữ thăng bằng (học ở chặng 3).</p><p>Ở màn 3 của bài này, em đứng vịn vào bàn chắc và thả lỏng gối từ từ. Không vịn vào ghế có bánh xe.</p><p>Bài "Ra lệnh cho robot" gồm 11 màn, dạy trong 3 tiết: màn 1 đến 4, màn 5 đến 7, màn 8 đến 11. Em lập trình bằng cách kéo thả khối lệnh như trong Scratch. Bài hợp với nội dung thực hiện công việc theo các bước và làm quen lập trình trực quan của môn Tin học. Sau bài này, em có thể:</p><ul><li>Nói được lệnh là gì, chương trình là gì.</li><li>Ghép được các khối lệnh đúng thứ tự để robot tới đích.</li><li>Tìm và sửa được một khối sai trong chương trình.</li><li>Dùng được khối "lặp lại" để chương trình ngắn hơn.</li></ul><p>Qua mỗi màn, em nhận một thẻ "Từ mới". Thầy cô có thể dừng lại để em nhắc lại bằng lời của mình. Màn cuối là 5 câu Thử tài, đúng từ 4 câu thì đạt và được làm lại nhiều lần.</p><p>Màn 2 của bài "Ra lệnh cho robot" cần em đứng dậy vận động, nên chừa khoảng trống quanh ghế. Lớp có ít máy thì hai em học chung: một em chỉ đường, một em kéo khối.</p></section>`;
})();
