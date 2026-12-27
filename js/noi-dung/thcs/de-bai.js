// Bài lập trình THCS: đề bài, tiêu chí chấm, lời giải.
// Mười hai bài THCS bổ sung cho đủ lộ trình: đề bài (thêm vào BAILT), kiến thức (KIENTHUC.KT) và hình tương tác (KIENTHUC.HINH).
// Cách viết giống js/noi-dung/bai-lap-trinh.js và js/noi-dung/kien-thuc-chung.js. kieu 'phieu': bài thực hành không viết code, học sinh làm rồi điền phiếu.
// Số liệu về robot đo từ mô phỏng của web (js/mophong/mo-phong.js) và mo-hinh/mybipedal.xml.
(() => {
  const {
      KT,
      HINH,
      ve: { vn, RAD, dg, tr, cn, ch, duong, truc, chan },
    } = KIENTHUC,
    DAU = 'import math\nimport myrobot_sdk as robot\n\n',
    VUNG = { t: 'Không để robot ngã', f: S => !S.nga, giu: 1 };
  const soIn = n => (n.in.match(/-?\d+(?:\.\d+)?/g) || []).map(Number),
    dongSo = n =>
      n.in
        .trim()
        .split('\n')
        .map(l => (l.match(/-?\d+(?:\.\d+)?/g) || []).map(Number))
        .filter(a => a.length),
    giua = (a, x, b) => x > a && x < b;
  const lan = n => {
    const a = (n.in.toUpperCase().match(/TR[AÁ]I|PH[AẢ]I/g) || []).map(x => x[0]);
    return a.filter((x, i) => i && x != a[i - 1]).length;
  };

  /* ---------- đề bài ---------- */
  BAILT.push(
    {
      id: 'co-the-robot',
      cap: 'thcs',
      kieu: 'phieu',
      nhom: 'Cấu tạo',
      ten: 'Cấu trúc cơ bản của robot',
      tom: 'Lắp robot trên mô hình 3D và xếp bộ phận vào bốn nhóm.',
      de: '<p>Mở trang lắp robot, lắp đủ 21 bộ phận vào thân. Bấm vào từng bộ phận để đọc nhiệm vụ và khối lượng, rồi quay lại điền phiếu.</p>',
      mo: ['#/lap-rap', 'Mở trang lắp robot'],
      phieu: [
        {
          q: 'Mỗi chân có mấy động cơ?',
          so: 5,
          ss: 0,
          dv: 'động cơ',
          g: 'Mỗi chân có 5 khớp quay, mỗi khớp một động cơ.',
        },
        {
          q: 'Loại động cơ nào nặng nhất, và nó ở đâu?',
          ch: ['RS00, ở gối và cổ chân', 'RS02, ở hông', 'RS05, ở đầu đùi'],
          d: 1,
          g: 'RS02 nặng 0,38 kg. Hông phải đưa cả chân nên cần động cơ khỏe nhất.',
        },
        {
          q: 'Bộ phận nào nằm trong thân?',
          ch: ['Pin và hai động cơ hông', 'Hai động cơ gối', 'Bàn chân'],
          d: 0,
          g: 'Đặt vật nặng trong thân giúp hai chân nhẹ, vung dễ hơn.',
        },
        { q: 'Một việc chân người làm được mà chân robot này chưa làm được:', tu: 1 },
      ],
      khen: '',
    },
    {
      id: 'mach-nguon',
      cap: 'thcs',
      kieu: 'py',
      nhom: 'Điện năng',
      ten: 'Pin dùng được bao lâu?',
      tom: 'Đo công suất cơ của mười khớp rồi ước lượng thời gian dùng pin.',
      de: '<p>Công suất cơ của một khớp bằng <b>moment × tốc độ quay</b>. Chương trình đang cho robot đi và cộng công suất của mười khớp ở mỗi lần đo.</p><p>Em viết nốt phần cuối: tính công suất trung bình, cộng <b>20 W</b> cho máy tính và mạch điện (số giả định), rồi in <b>công suất trung bình</b> và <b>số giờ</b> pin dùng được.</p>',
      ma:
        DAU +
        'NANG_LUONG = 36 * 5     # 36 V x 5 Ah = 180 Wh\nMACH = 20               # W, giả định cho máy tính và mạch\n\nrobot.walk(0.4)\nrobot.wait(2)\ntong = 0\nfor lan in range(200):\n    for khop in robot.JOINT_NAMES:\n        p = robot.get_joint_torque(khop) * robot.get_joint_velocity(khop)\n        if p > 0:            # chỉ tính lúc động cơ đang sinh công\n            tong += p\n    robot.wait(0.02)\n\n# Tính công suất trung bình và số giờ, rồi in ra hai dòng\n',
      kiem: [
        { t: 'Đo moment và tốc độ quay lúc đang đi', f: (S, n) => n.goi.momen >= 1500 && n.goi.toc_do >= 1500 },
        { t: 'In công suất trung bình của mười khớp (W)', f: (S, n) => soIn(n).some(x => giua(3, x, 12)) },
        {
          t: 'In số giờ đúng với công suất đã đo',
          f: (S, n) => {
            const a = soIn(n);
            return a.some((p, i) => giua(3, p, 12) && a.slice(i + 1).some(h => Math.abs(h - 180 / (p + 20)) < 0.15));
          },
        },
        VUNG,
      ],
      goi: [
        'Trung bình = tong / 200.',
        'Số giờ = năng lượng / tổng công suất = NANG_LUONG / (trung_binh + MACH).',
        'In mỗi số một dòng bằng print.',
      ],
      khen: 'Em vừa ước lượng thời gian hoạt động như kỹ sư chọn pin.',
      giai:
        DAU +
        'robot.walk(0.4)\nrobot.wait(2)\ntong = 0\nfor lan in range(200):\n    for khop in robot.JOINT_NAMES:\n        p = robot.get_joint_torque(khop) * robot.get_joint_velocity(khop)\n        if p > 0:\n            tong += p\n    robot.wait(0.02)\ntb = tong / 200\nprint(round(tb, 2))\nprint(round(180 / (tb + 20), 2))\n',
    },
    {
      id: 'chan-thanh-tay',
      cap: 'thcs',
      kieu: 'phieu',
      nhom: 'Cấu tạo',
      ten: 'Chân biến thành tay',
      tom: 'Xem robot hai chân đổi thành robot hai tay và tìm bộ phận dùng lại.',
      de: '<p>MyBipedal và MyBimanual dùng chung phần lớn bộ phận. Mở trang cấu tạo robot và làm theo thứ tự:</p><ol><li>Bấm từng khớp của robot hai chân để xem khớp đó quay thế nào.</li><li>Đổi sang robot hai tay. Theo dõi đùi, cẳng chân và bàn chân đi đâu.</li><li>Bấm từng khớp của robot hai tay, rồi quay lại điền phiếu.</li></ol>',
      mo: ['#/san-choi/kham-pha', 'Mở trang cấu tạo robot'],
      phieu: [
        {
          q: 'Khớp gối của chân trở thành khớp nào của tay?',
          ch: ['Vai', 'Khuỷu', 'Cổ tay'],
          d: 1,
          g: 'Hông thành vai, gối thành khuỷu, cổ chân thành cổ tay.',
        },
        {
          q: 'Bộ phận nào bị tháo ra và không dùng lại?',
          ch: ['Hai bàn chân', 'Hai cẳng chân', 'Hai đùi'],
          d: 0,
          g: 'Chỗ của bàn chân được thay bằng cổ tay và tay kẹp.',
        },
        {
          q: 'Bộ phận nào đổi từ bên trái sang bên phải và ngược lại?',
          ch: ['Đùi', 'Cẳng chân', 'Pin'],
          d: 1,
          g: 'Hai cẳng chân đổi chỗ cho nhau. Đùi ở nguyên bên cũ nhưng xoay nửa vòng.',
        },
        {
          q: 'Tính cả tay kẹp, mỗi tay có nhiều hơn mỗi chân mấy động cơ?',
          so: 3,
          ss: 0,
          dv: 'động cơ',
          g: 'Mỗi chân 5 động cơ, mỗi tay 8 động cơ (7 khớp và 1 tay kẹp).',
        },
        { q: 'Kể một việc chỉ robot hai chân làm được và một việc chỉ robot hai tay làm được:', tu: 1 },
      ],
      khen: '',
    },
    {
      id: 'tha-robot',
      nga: 1,
      cap: 'thcs',
      kieu: 'ca',
      nhom: 'Quan sát',
      ten: 'Thả robot khi động cơ tắt',
      tom: 'Ghi góc gối trong lúc robot sụp xuống.',
      de: '<p>Cho robot <b>thả lỏng</b> để tắt lực ở mọi khớp. Ngay sau đó, đọc góc gối liên tục mỗi 0,05 giây và in ra.</p><p>Nhìn dãy số: góc đổi chậm lúc đầu rồi nhanh dần. Ở bài này robot được phép ngã.</p>',
      khoi: [
        ['rb_mode', { M: 'idle' }],
        ['text_print', {}, { TEXT: ['rb_goc', { K: 'left_knee_joint' }] }],
      ],
      ma: DAU + 'robot.set_mode("idle")\nprint(math.degrees(robot.get_joint_position("left_knee_joint")))\n',
      kiem: [
        { t: 'Tắt lực mọi khớp', f: S => S.trangThai == 'idle' },
        { t: 'In góc gối ít nhất 10 lần trong lúc sụp', f: (S, n) => n.goi.goc >= 10 && soIn(n).length >= 10 },
        { t: 'Thân xuống dưới 25 cm', f: S => S.viTri[2] < 0.25 },
      ],
      goi: ['Đặt khối in vào trong "lặp lại 20 lần".', 'Thêm "chờ 0,05 giây" vào trong vòng lặp.'],
      khen: 'Dãy số cho thấy gối gập nhanh dần.',
      giaiKhoi: [
        ['rb_mode', { M: 'idle' }],
        [
          'controls_repeat',
          { TIMES: 20 },
          {
            DO: [
              ['text_print', {}, { TEXT: ['rb_goc', { K: 'left_knee_joint' }] }],
              ['rb_wait', {}, { S: 0.05 }],
            ],
          },
        ],
      ],
      giai:
        DAU +
        'robot.set_mode("idle")\nfor lan in range(20):\n    print(round(math.degrees(robot.get_joint_position("left_knee_joint")), 1))\n    robot.wait(0.05)\n',
    },
    {
      id: 'an-toan-ha',
      nga: 1,
      cap: 'thcs',
      kieu: 'ca',
      nhom: 'An toàn',
      ten: 'Tắt robot cho an toàn',
      tom: 'Hạ thân từng nấc trước khi ngắt động cơ.',
      de: '<p>Ngắt điện khi robot đang đứng thì thân rơi xuống với tốc độ khoảng 1,75 m/s. Trên robot thật, cú rơi đó có thể làm nứt chi tiết in 3D hoặc kẹp tay người đứng gần.</p><p>Viết quy trình tắt an toàn: chùng gối từng nấc cho thân xuống thấp, <b>rồi mới</b> chuyển sang <b>thả lỏng</b>.</p>',
      khoi: [['rb_mode', { M: 'idle' }]],
      ma:
        DAU +
        'def chung_goi(do):\n    a = math.radians(do)\n    for ben in ("left", "right"):\n        robot.set_joint_command(ben + "_hip_pitch_joint", -a / 2)\n        robot.set_joint_command(ben + "_knee_joint", -a)\n        robot.set_joint_command(ben + "_ankle_pitch_joint", -a / 2)\n\nrobot.set_mode("idle")\n',
      kiem: [
        { t: 'Hạ thân xuống dưới 27 cm khi động cơ còn giữ', f: (S, n, X) => X.zTat < 0.27 },
        { t: 'Ngắt động cơ', f: S => S.trangThai == 'idle' },
        { t: 'Tốc độ rơi luôn dưới 1,3 m/s', f: (S, n, X) => !(X.roi > 1.3), giu: 1 },
        {
          t: 'Thân đã nằm xuống',
          f: (S, n, X) =>
            S.trangThai == 'idle' && S.t > X.tTat + 0.5 && S.viTri[2] < 0.16 && Math.abs(S.vanToc[2]) < 0.05,
        },
      ],
      goi: [
        'Các nấc 40, 50, 60, 70, 80, 90, 100, 110 độ, mỗi nấc chờ 0,5 giây.',
        'Đặt "thả lỏng" ở cuối cùng.',
        'Hạ càng thấp trước khi ngắt thì rơi càng nhẹ.',
      ],
      khen: 'Robot nằm xuống nhẹ nhàng, không rơi tự do.',
      giaiKhoi: [40, 50, 60, 70, 80, 90, 100, 110]
        .flatMap(g => [
          ['rb_goi', {}, { G: g }],
          ['rb_wait', {}, { S: 0.5 }],
        ])
        .concat([['rb_mode', { M: 'idle' }]]),
      giai:
        DAU +
        'def chung_goi(do):\n    a = math.radians(do)\n    for ben in ("left", "right"):\n        robot.set_joint_command(ben + "_hip_pitch_joint", -a / 2)\n        robot.set_joint_command(ben + "_knee_joint", -a)\n        robot.set_joint_command(ben + "_ankle_pitch_joint", -a / 2)\n\nfor do in range(40, 111, 10):\n    chung_goi(do)\n    robot.wait(0.5)\nrobot.set_mode("idle")\nrobot.wait(1)\n',
    },
    {
      id: 'trong-tam',
      cap: 'thcs',
      kieu: 'py',
      nhom: 'Cơ học',
      ten: 'Tính trọng tâm của robot',
      tom: 'Dùng trung bình có trọng số, rồi hạ thấp trọng tâm.',
      de: '<p>Bảng trong chương trình ghi khối lượng (kg) và độ cao trọng tâm (m) của năm cụm bộ phận khi robot đứng.</p><p>Em tính độ cao trọng tâm của <b>cả robot</b> và in ra. Sau đó cho robot chùng gối ít nhất 60 độ để hạ trọng tâm.</p>',
      ma:
        DAU +
        '#        khối lượng, độ cao\ncum = [(2.733, 0.411),    # thân, pin, động cơ hông pitch\n       (1.384, 0.371),    # hai khung hông và động cơ hông roll\n       (0.913, 0.268),    # hai đùi và động cơ yaw\n       (1.798, 0.122),    # hai cẳng chân và động cơ RS00\n       (0.302, 0.022)]    # hai bàn chân\n\ntong_m = 0\ntong_mz = 0\nfor m, z in cum:\n    tong_m += m\n    # cộng dồn m nhân z ở đây\n\nprint(tong_m)\n\ndef chung_goi(do):\n    a = math.radians(do)\n    for ben in ("left", "right"):\n        robot.set_joint_command(ben + "_hip_pitch_joint", -a / 2)\n        robot.set_joint_command(ben + "_knee_joint", -a)\n        robot.set_joint_command(ben + "_ankle_pitch_joint", -a / 2)\n',
      kiem: [
        { t: 'In đúng độ cao trọng tâm khi đứng', f: (S, n) => soIn(n).some(x => giua(0.29, x, 0.301)) },
        { t: 'Chùng gối ít nhất 60 độ', f: S => S.goc[3] * 57.3 < -60 && S.goc[8] * 57.3 < -60 },
        VUNG,
      ],
      goi: [
        'tong_mz += m * z',
        'Độ cao trọng tâm = tong_mz / tong_m.',
        'Gọi chung_goi(50), chờ 0,5 giây, rồi chung_goi(70).',
      ],
      khen: 'Cộng từng cụm ra đúng trọng tâm của cả robot.',
      giai:
        DAU +
        'cum = [(2.733, 0.411), (1.384, 0.371), (0.913, 0.268), (1.798, 0.122), (0.302, 0.022)]\ntong_m = 0\ntong_mz = 0\nfor m, z in cum:\n    tong_m += m\n    tong_mz += m * z\nprint(round(tong_mz / tong_m, 3))\n\ndef chung_goi(do):\n    a = math.radians(do)\n    for ben in ("left", "right"):\n        robot.set_joint_command(ben + "_hip_pitch_joint", -a / 2)\n        robot.set_joint_command(ben + "_knee_joint", -a)\n        robot.set_joint_command(ben + "_ankle_pitch_joint", -a / 2)\n\nchung_goi(50)\nrobot.wait(0.6)\nchung_goi(70)\nrobot.wait(1.5)\n',
    },
    {
      id: 'chan-de',
      cap: 'thcs',
      kieu: 'ca',
      nhom: 'Cân bằng',
      ten: 'Ngả tới đâu thì đổ?',
      tom: 'Ngả robot từng nấc nhỏ rồi đưa về, không để đổ.',
      de: '<p>Khi đứng, hai cổ chân đặt khoảng −17 độ. Giảm góc cổ chân (−20, −23, …) thì cả thân ngả ra trước.</p><p>Ngả robot ra trước <b>ít nhất 10 độ</b>, rồi đưa về gần thẳng đứng. Đi từng nấc nhỏ và luôn đặt hai cổ chân bằng nhau.</p>',
      khoi: [
        ['rb_khop', { K: 'left_ankle_pitch_joint' }, { G: -20 }],
        ['rb_khop', { K: 'right_ankle_pitch_joint' }, { G: -20 }],
        ['rb_wait', {}, { S: 0.5 }],
        ['text_print', {}, { TEXT: ['rb_imu', { T: 'pitch' }] }],
      ],
      ma:
        DAU +
        'def co_chan(do):\n    robot.set_joint_command("left_ankle_pitch_joint", math.radians(do))\n    robot.set_joint_command("right_ankle_pitch_joint", math.radians(do))\n\nco_chan(-20)\nrobot.wait(0.5)\nprint(math.degrees(robot.get_imu().pitch))\n',
      kiem: [
        { t: 'Ngả ra trước ít nhất 10 độ', f: (S, n, X) => X.nga > 10 },
        {
          t: 'Đưa thân về dưới 3 độ',
          f: (S, n, X) => X.nga > 10 && Math.abs(S.imu.pitch) * 57.3 < 3 && Math.abs(S.imu.gyro[1]) < 0.15,
        },
        VUNG,
      ],
      goi: [
        'Các nấc −20, −23, −26 rồi quay về −23, −20, −17. Mỗi nấc chờ 0,5 giây.',
        'In góc chúi sau mỗi nấc để biết đã đủ 10 độ chưa.',
        'Nếu robot đổ, nấc cuối của em đã quá xa.',
      ],
      khen: 'Robot ngả gần tới giới hạn mà không đổ.',
      giaiKhoi: [-20, -23, -26, -23, -20, -17].flatMap(g => [
        ['rb_khop', { K: 'left_ankle_pitch_joint' }, { G: g }],
        ['rb_khop', { K: 'right_ankle_pitch_joint' }, { G: g }],
        ['rb_wait', {}, { S: 0.6 }],
      ]),
      giai:
        DAU +
        'def co_chan(do):\n    robot.set_joint_command("left_ankle_pitch_joint", math.radians(do))\n    robot.set_joint_command("right_ankle_pitch_joint", math.radians(do))\n\nfor do in [-20, -23, -26, -23, -20, -17]:\n    co_chan(do)\n    robot.wait(0.6)\n    print(round(math.degrees(robot.get_imu().pitch), 1))\n',
    },
    {
      id: 'vong-kin',
      cap: 'thcs',
      kieu: 'py',
      nhom: 'Phản hồi',
      ten: 'Vòng điều khiển kín',
      tom: 'Đo góc gối, so với đích rồi sửa lệnh cho tới khi khớp đúng.',
      de: '<p>Ra lệnh gập gối 60 độ, nhưng khớp lún thêm khoảng 1,5 độ vì sức nặng. Đó là <b>vòng hở</b>: ra lệnh rồi thôi.</p><p>Em biến nó thành <b>vòng kín</b>: đo góc thật, tính sai lệch, sửa lệnh một phần, rồi lặp lại. Mục tiêu: cả hai gối lệch dưới 0,3 độ.</p>',
      ma:
        DAU +
        'DICH = -60\nlenh = {"left": -60, "right": -60}\n\nfor ben in ("left", "right"):\n    robot.set_joint_command(ben + "_hip_pitch_joint", math.radians(-30))\n    robot.set_joint_command(ben + "_ankle_pitch_joint", math.radians(-30))\n    robot.set_joint_command(ben + "_knee_joint", math.radians(-60))\nrobot.wait(1.5)\n\nfor lan in range(20):\n    for ben in ("left", "right"):\n        goc = math.degrees(robot.get_joint_position(ben + "_knee_joint"))\n        sai_lech = DICH - goc\n        # sửa lenh[ben] theo sai_lech ở đây\n        robot.set_joint_command(ben + "_knee_joint", math.radians(lenh[ben]))\n    print(sai_lech)\n    robot.wait(0.1)\n',
      kiem: [
        { t: 'Đo góc gối nhiều lần', f: (S, n) => n.goi.goc >= 20 },
        {
          t: 'Cả hai gối lệch dưới 0,3 độ so với đích',
          f: (S, n) =>
            n.goi.goc >= 20 &&
            [3, 8].every(k => Math.abs((S.goc[k] * 180) / Math.PI + 60) < 0.3 && Math.abs(S.tocDo[k]) < 0.03),
        },
        VUNG,
      ],
      goi: [
        'lenh[ben] += 0.5 * sai_lech',
        'Hệ số 0.5 nghĩa là mỗi vòng sửa một nửa sai lệch.',
        'Dòng sửa phải thụt vào 8 dấu cách.',
      ],
      khen: 'Chỉ thêm một dòng phản hồi mà sai lệch gần như biến mất.',
      giai:
        DAU +
        'DICH = -60\nlenh = {"left": -60, "right": -60}\n\nfor ben in ("left", "right"):\n    robot.set_joint_command(ben + "_hip_pitch_joint", math.radians(-30))\n    robot.set_joint_command(ben + "_ankle_pitch_joint", math.radians(-30))\n    robot.set_joint_command(ben + "_knee_joint", math.radians(-60))\nrobot.wait(1.5)\n\nfor lan in range(20):\n    for ben in ("left", "right"):\n        goc = math.degrees(robot.get_joint_position(ben + "_knee_joint"))\n        sai_lech = DICH - goc\n        lenh[ben] += 0.5 * sai_lech\n        robot.set_joint_command(ben + "_knee_joint", math.radians(lenh[ben]))\n    print(round(sai_lech, 2))\n    robot.wait(0.1)\n',
    },
    {
      id: 'chu-ki-buoc',
      cap: 'thcs',
      kieu: 'ca',
      nhom: 'Dáng đi',
      ten: 'Chân nào đang vung?',
      tom: 'Đọc góc hai gối lúc robot đi để nhận ra pha của bước.',
      de: '<p>Khi vung, gối gập sâu hơn để bàn chân không chạm sàn. So góc hai gối là biết chân nào đang vung.</p><p>Cho robot đi 0,4 m/s. Mỗi 0,05 giây, nếu gối trái gập sâu hơn (góc trái <b>nhỏ hơn</b> góc phải) thì in <b>TRAI</b>, còn không thì in <b>PHAI</b>.</p>',
      khoi: [
        ['rb_walk', {}, { VX: 0.4, VY: 0, WZ: 0 }],
        [
          'rb_mai',
          {},
          {
            A: [
              ['text_print', {}, { TEXT: ['rb_goc', { K: 'left_knee_joint' }] }],
              ['rb_wait', {}, { S: 0.5 }],
            ],
          },
        ],
      ],
      ma:
        DAU +
        'robot.walk(0.4)\nwhile True:\n    trai = robot.get_joint_position("left_knee_joint")\n    phai = robot.get_joint_position("right_knee_joint")\n    print(math.degrees(trai), math.degrees(phai))\n    robot.wait(0.5)\n',
      kiem: [
        { t: 'Robot đang đi', f: S => S.trangThai == 'walk' && S.viTri[0] > 0.5 },
        { t: 'In TRAI và PHAI luân phiên ít nhất 8 lần đổi', f: (S, n) => lan(n) >= 8 },
        { t: 'Đọc góc gối mỗi 0,1 giây hoặc dày hơn', f: (S, n) => S.t > 3 && n.goi.goc / 2 > S.t * 8 },
        VUNG,
      ],
      goi: ['Dùng khối "nếu … còn không" với phép so sánh nhỏ hơn.', 'Chờ 0,05 giây. Chờ 0,5 giây thì bỏ sót cả bước.'],
      khen: 'Em vừa tách được pha chống và pha vung từ số đo.',
      giaiKhoi: [
        ['rb_walk', {}, { VX: 0.4, VY: 0, WZ: 0 }],
        [
          'rb_mai',
          {},
          {
            A: [
              [
                'controls_ifelse',
                {},
                {
                  IF0: [
                    'logic_compare',
                    { OP: 'LT' },
                    { A: ['rb_goc', { K: 'left_knee_joint' }], B: ['rb_goc', { K: 'right_knee_joint' }] },
                  ],
                  DO0: [['rb_noi', { T: 'TRAI' }]],
                  ELSE: [['rb_noi', { T: 'PHAI' }]],
                },
              ],
              ['rb_wait', {}, { S: 0.05 }],
            ],
          },
        ],
      ],
      giai:
        DAU +
        'robot.walk(0.4)\nwhile True:\n    trai = robot.get_joint_position("left_knee_joint")\n    phai = robot.get_joint_position("right_knee_joint")\n    if trai < phai:\n        print("TRAI")\n    else:\n        print("PHAI")\n    robot.wait(0.05)\n',
    },
    {
      id: 'kiem-tra-dang-di',
      cap: 'thcs',
      kieu: 'py',
      nhom: 'Kiểm thử',
      ten: 'Kiểm tra dáng đi',
      tom: 'Viết chương trình tự chấm robot đứng, đi, xoay.',
      de: '<p>Thay vì nhìn rồi nói "đi ổn", em viết chương trình kiểm tra với tiêu chí bằng số. Mỗi phép thử in tên và <b>DAT</b> hoặc <b>KHONG DAT</b>.</p><ul><li><b>Đứng</b> 2 giây: độ nghiêng dưới 3 độ (đã viết sẵn).</li><li><b>Đi</b> 5 giây với lệnh 0,3 m/s: đi được ít nhất 0,8 m.</li><li><b>Xoay</b> trái 90 độ: hướng đổi từ 80 tới 100 độ.</li></ul>',
      ma:
        DAU +
        'def cham(ten, dung):\n    if dung:\n        print(ten, "DAT")\n    else:\n        print(ten, "KHONG DAT")\n\n# Phép thử 1: đứng\nrobot.wait(2)\nnghieng = abs(math.degrees(robot.get_imu().pitch))\ncham("Dung", nghieng < 3)\n\n# Phép thử 2: đi. Dùng robot.walk_for(5, 0.3) và robot.sim.get_position()\n\n# Phép thử 3: xoay. Dùng robot.turn(90) và robot.get_imu().yaw\n',
      kiem: [
        { t: 'Có ba kết quả, mỗi phép thử một dòng', f: (S, n) => (n.in.match(/D[AẠ]T/gi) || []).length >= 3 },
        { t: 'Robot đi được ít nhất 0,8 m', f: (S, n, X) => X.xMax > 0.8 },
        { t: 'Robot đã xoay khoảng 90 độ', f: (S, n, X) => X.xoayDau > 1.35 },
        {
          t: 'Cả ba phép thử đều đạt',
          f: (S, n) => (n.in.match(/D[AẠ]T/gi) || []).length >= 3 && !/KH[OÔ]NG/i.test(n.in),
        },
        VUNG,
      ],
      goi: [
        'Đo x trước và sau khi đi, quãng đường là hiệu của hai số.',
        'Đo yaw trước và sau khi xoay, đổi hiệu sang độ.',
        'Ghi yaw trước lúc xoay, vì robot có thể đã lệch hướng khi đi.',
      ],
      khen: 'Từ giờ em có thể chấm lại robot bất cứ lúc nào chỉ bằng một nút Chạy.',
      giai:
        DAU +
        'def cham(ten, dung):\n    if dung:\n        print(ten, "DAT")\n    else:\n        print(ten, "KHONG DAT")\n\nrobot.wait(2)\ncham("Dung", abs(math.degrees(robot.get_imu().pitch)) < 3)\n\nx0, y0 = robot.sim.get_position()\nrobot.walk_for(5, 0.3)\nx1, y1 = robot.sim.get_position()\ncham("Di", x1 - x0 > 0.8)\n\ntruoc = robot.get_imu().yaw\nrobot.turn(90)\ndoi = math.degrees(robot.get_imu().yaw - truoc)\ncham("Xoay", 80 < doi < 100)\n',
    },
    {
      id: 'hai-mo-phong',
      cap: 'thcs',
      kieu: 'py',
      nhom: 'So sánh',
      ten: 'Đổi điều kiện, đổi kết quả',
      tom: 'So tốc độ của cùng một robot trên sàn phẳng và trên dốc.',
      canh: 'doc',
      de: '<p>Phía trước robot có con dốc 5 độ, bắt đầu ở x = 0,8 m và lên cao dần. Lệnh tốc độ giữ nguyên 0,4 m/s.</p><p>Chương trình đã đo thời gian qua đoạn phẳng (0,3 tới 0,75 m). Em đo thêm đoạn dốc <b>1,1 tới 2,5 m</b>, rồi in <b>hai tốc độ</b>: phẳng trước, dốc sau.</p>',
      ma:
        DAU +
        'robot.walk(0.4)\n\nwhile robot.sim.get_position()[0] < 0.3:\n    robot.wait(0.02)\nt1 = robot.get_time()\nwhile robot.sim.get_position()[0] < 0.75:\n    robot.wait(0.02)\nt2 = robot.get_time()\nphang = (0.75 - 0.3) / (t2 - t1)\nprint(phang)\n\n# Đo đoạn dốc từ 1.1 tới 2.5 rồi in tốc độ\n',
      kiem: [
        { t: 'Robot leo qua mốc 2,5 m', f: S => S.viTri[0] > 2.48 },
        {
          t: 'In hai tốc độ, phẳng trước dốc sau',
          f: (S, n) => {
            const a = soIn(n);
            return S.viTri[0] > 2.48 && a.length >= 2 && giua(0.2, a.at(-2), 0.45) && giua(0.1, a.at(-1), 0.35);
          },
        },
        {
          t: 'Kết quả cho thấy trên dốc đi chậm hơn',
          f: (S, n) => {
            const a = soIn(n);
            return S.viTri[0] > 2.48 && a.length >= 2 && a.at(-1) < a.at(-2);
          },
        },
        VUNG,
      ],
      goi: [
        'Chép lại đoạn đo phẳng, đổi hai mốc thành 1.1 và 2.5.',
        'Tốc độ = quãng đường / thời gian = 1.4 / (t4 - t3).',
      ],
      khen: 'Cùng robot, cùng lệnh, chỉ khác mặt đường.',
      giai:
        DAU +
        'robot.walk(0.4)\nmoc = []\nfor x in [0.3, 0.75, 1.1, 2.5]:\n    while robot.sim.get_position()[0] < x:\n        robot.wait(0.02)\n    moc.append(robot.get_time())\nprint(round(0.45 / (moc[1] - moc[0]), 3))\nprint(round(1.4 / (moc[3] - moc[2]), 3))\nrobot.stop()\nrobot.wait(0.5)\n',
    },
    {
      id: 'ban-chan',
      cap: 'thcs',
      kieu: 'phieu',
      nhom: 'Dự án',
      ten: 'Dự án: Cải tiến bàn chân',
      tom: 'Thiết kế, làm mẫu, thử và so sánh bằng số liệu.',
      de: '<p>Làm theo nhóm trong 4 tiết. Vật liệu: bìa hoặc xốp, vật nặng, thước, băng dính.</p><ol><li>Làm mô hình thân robot bằng hộp giấy có vật nặng bên trong, đặt trên bàn chân mẫu.</li><li>Kê mô hình lên một tấm bảng, nâng dần một đầu bảng và đọc góc lúc mô hình đổ. Đo 5 lần.</li><li>Làm bàn chân mới, <b>chỉ đổi một yếu tố</b> (dài hơn, rộng hơn hoặc nhám hơn), giữ nguyên khối lượng. Đo lại 5 lần.</li><li>Tính trung bình rồi kết luận.</li></ol>',
      mo: ['#/tai-lieu/P.6-ve-chi-tiet-onshape', 'Xem cách vẽ chi tiết 3D'],
      phieu: [
        { q: 'Nhóm em đổi yếu tố nào? Vì sao em nghĩ nó giúp vững hơn?', tu: 1 },
        { q: 'Góc đổ trung bình của bàn chân mẫu và bàn chân mới (độ):', tu: 1 },
        {
          q: 'Vì sao mỗi lần chỉ đổi một yếu tố?',
          ch: ['Cho nhanh', 'Để biết chắc yếu tố nào tạo ra khác biệt', 'Vì không đủ vật liệu'],
          d: 1,
          g: 'Đổi hai thứ cùng lúc thì không biết thứ nào có tác dụng.',
        },
        { q: 'Kết luận của nhóm, có dẫn số liệu:', tu: 1 },
      ],
      khen: '',
    },
  );
  const THU_TU = [
      'co-the-robot',
      'doc-goc-khop',
      'mach-nguon',
      'chan-thanh-tay',
      'tha-robot',
      'an-toan-ha',
      'trong-tam',
      'ngoi-xuom',
      'chan-de',
      'cam-bien-nghieng',
      'vong-kin',
      'chu-ki-buoc',
      'tranh-vat-can',
      'di-if-else',
      'tay-cam',
      'kiem-tra-dang-di',
      'hai-mo-phong',
      'ban-chan',
    ],
    hang = b => (['tieu-hoc', 'thcs', 'thpt'].indexOf(b.cap) + 1) * 100 + Math.max(0, THU_TU.indexOf(b.id));
  BAILT.sort((a, b) => hang(a) - hang(b));

  const CT = [
    ['hông đưa trước, sau', 'vai đưa trước, sau'],
    ['hông dang ngang', 'vai dang ngang'],
    ['xoay đùi', 'xoay bắp tay'],
    ['gập gối', 'gập khuỷu'],
    ['gập cổ chân', 'gập cổ tay'],
    ['', 'nghiêng cổ tay'],
    ['', 'xoay cổ tay'],
    ['', 'mở, đóng tay kẹp'],
  ]; // cặp khớp chân, tay: khớp với KHOPKP trong js/mophong/kham-pha.js

  window.THCS = { KT, HINH, vn, RAD, dg, tr, cn, ch, duong, chan, soIn, giua, CT };
})();
