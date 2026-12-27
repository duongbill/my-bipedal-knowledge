// Các bài lập trình robot (luồng Phần mềm). Khung trang ở js/lap-trinh/lap-trinh.js.
// kieu: 'khoi' chỉ kéo thả | 'ca' kéo thả hoặc Python | 'py' chỉ Python.   khoi: chương trình khối ban đầu, viết theo KHOIROBOT.dungSan
// kiem: [{t: điều cần đạt, f(S, n, X), giu}]. S: robot trong mô phỏng; n.goi: số lần gọi từng lệnh; n.in: chữ đã in; X: số đo tích lũy, X.ma là code. giu: phải đúng suốt buổi chạy
// giaiKhoi / giai: lời giải, chỉ dùng để tự kiểm bài bằng tools (node tools/... chạy trong trình duyệt)
(() => {
  const VUNG = { t: 'Không để robot ngã', f: S => !S.nga, giu: 1 },
    DICH = { t: 'Tới vùng xanh', f: S => S.toiDich() },
    DAU = 'import math\nimport myrobot_sdk as robot\n\n',
    soIn = n => (n.in.match(/-?\d+(?:\.\d+)?/g) || []).map(Number),
    do_ = x => (x * 180) / Math.PI;
  const HAM = (doc, ngang) =>
    DAU +
    `NHAC = 0.45   # nhấc chân cao bao nhiêu (rad)
SAI = 0.30    # bước dài bao nhiêu (rad)
NGA = 0.05    # ngả thân ra trước một chút (rad)
GIU_DOC = ${doc}     # sửa khi chúi trước hoặc ngả sau
GIU_NGANG = ${ngang}   # sửa khi nghiêng sang bên

def dat_chan(ben, hong, sang_ben, goi, co_chan):
    robot.set_joint_command(ben + "_hip_pitch_joint", hong)
    robot.set_joint_command(ben + "_hip_roll_joint", sang_ben)
    robot.set_joint_command(ben + "_knee_joint", goi)
    robot.set_joint_command(ben + "_ankle_pitch_joint", co_chan)

def buoc(chan_nhac, chan_tru, pha, manh):
    """Đặt tư thế hai chân ở thời điểm pha (0 tới 1) của một bước."""
    imu = robot.get_imu()
    doc = GIU_DOC * imu.pitch
    ngang = GIU_NGANG * imu.roll
    nhac = NHAC * math.sin(math.pi * pha) * manh
    dua = SAI * (pha - 0.5) * manh
    dat_chan(chan_nhac, -0.2 - nhac - dua - doc + NGA, ngang, -0.5 - 2 * nhac, -0.3 - nhac + dua + doc - NGA)
    dat_chan(chan_tru, -0.2 + dua + doc + NGA, -ngang, -0.5, -0.3 - dua - NGA)

`;
  const VONG = doi => `robot.wait(0.5)
chan = "trai"   # chân đang nhấc
dem = 0         # đã qua mấy nhịp của bước này
nhip = 0        # tổng số nhịp từ lúc bắt đầu
while True:
    if dem == 9:            # đủ 9 nhịp là xong một bước
        dem = 0
${doi}
    pha = dem / 9
    manh = min(1, nhip / 50)    # mạnh dần trong 1 giây đầu
    if chan == "trai":
        buoc("left", "right", pha, manh)
    else:
        buoc("right", "left", pha, manh)
    dem += 1
    nhip += 1
    robot.wait(0.02)
`;
  const DOICHAN = `        if chan == "trai":
            chan = "phai"
        else:
            chan = "trai"`,
    XA = m => ({
      t: `Đi được ${String(m).replace('.', ',')} m bằng chương trình của mình`,
      f: (S, n) => S.viTri[0] > m && S.trangThai == 'manual' && !n.goi.di,
    });
  window.BAILT = [
    /* ---------- Tiểu học: kéo thả ---------- */
    {
      id: 'buoc-dau-tien',
      cap: 'tieu-hoc',
      kieu: 'khoi',
      nhom: 'Lệnh',
      ten: 'Bước đi đầu tiên',
      tom: 'Ghép khối để robot đi tới vùng xanh.',
      canh: 'dich-gan',
      de: '<p>Robot đứng yên chờ lệnh. Em kéo khối <b>đi tới</b> vào chương trình, chọn số giây rồi bấm <b>Chạy</b>.</p>',
      khoi: [['rb_tien', { N: 2 }]],
      kiem: [DICH, VUNG],
      goi: ['Bấm vào số giây để đổi thành số lớn hơn.', 'Mỗi giây robot đi được khoảng một gang tay rưỡi.'],
      khen: 'Em vừa điều khiển robot bằng chương trình của mình.',
      giaiKhoi: [['rb_tien', { N: 7 }]],
    },
    {
      id: 'di-hinh-vuong',
      cap: 'tieu-hoc',
      kieu: 'khoi',
      nhom: 'Lặp lại',
      ten: 'Đi theo hình vuông',
      tom: 'Dùng khối lặp lại để đi đủ bốn cạnh.',
      de: '<p>Hình vuông có bốn cạnh bằng nhau. Mỗi cạnh, robot làm hai việc: <b>đi tới</b> rồi <b>xoay 90 độ</b>.</p>',
      khoi: [
        ['rb_tien', { N: 3 }],
        ['rb_xoay', { H: '1', G: 90 }],
      ],
      kiem: [
        { t: 'Dùng khối "lặp lại"', f: (S, n, X) => /\bfor\b/.test(X.ma) },
        { t: 'Xoay đủ một vòng', f: (S, n, X) => Math.abs(X.xoayDau) > 5.6 },
        { t: 'Đi được ít nhất 2 m', f: S => S.quangDuong > 2 },
        VUNG,
      ],
      goi: ['Đặt cả hai khối vào bên trong khối "lặp lại".', 'Số lần lặp bằng số cạnh của hình vuông.'],
      khen: 'Bốn cạnh mà chỉ cần ba khối lệnh.',
      giaiKhoi: [
        [
          'controls_repeat',
          { TIMES: 4 },
          {
            DO: [
              ['rb_tien', { N: 3 }],
              ['rb_xoay', { H: '1', G: 90 }],
            ],
          },
        ],
      ],
    },
    {
      id: 'gap-tuong',
      cap: 'tieu-hoc',
      kieu: 'khoi',
      nhom: 'Điều kiện',
      ten: 'Gặp tường thì rẽ',
      tom: 'Robot tự nhìn phía trước rồi quyết định.',
      canh: 'tuong',
      de: '<p>Phía trước có bức tường. Em dạy robot: <b>nếu</b> gần tường thì xoay sang trái, <b>còn không</b> thì đi tiếp. Lặp lại nhiều lần để robot tự tìm tới vùng xanh.</p>',
      khoi: [
        [
          'controls_repeat',
          { TIMES: 3 },
          { DO: [['rb_neucan', { D: 0.8 }, { A: [['rb_dung', { N: 1 }]], B: [['rb_tien', { N: 1 }]] }]] },
        ],
      ],
      kiem: [{ t: 'Dùng khối "nếu phía trước có vật cản"', f: (S, n) => n.goi.khoang_cach > 2 }, DICH, VUNG],
      goi: ['Thay khối "dừng lại" bằng khối "xoay sang trái 90 độ".', 'Tăng số lần lặp lên 14 hoặc hơn.'],
      khen: 'Robot tự quyết định đi hay rẽ nhờ chương trình của em.',
      giaiKhoi: [
        [
          'controls_repeat',
          { TIMES: 14 },
          { DO: [['rb_neucan', { D: 0.8 }, { A: [['rb_xoay', { H: '1', G: 90 }]], B: [['rb_tien', { N: 1 }]] }]] },
        ],
      ],
    },
    /* ---------- THCS: kéo thả hoặc Python ---------- */
    {
      id: 'doc-goc-khop',
      cap: 'thcs',
      kieu: 'ca',
      nhom: 'Cảm biến',
      ten: 'Đọc góc của khớp',
      tom: 'Hỏi động cơ gối xem nó đang ở góc nào.',
      de: '<p>Mỗi động cơ có bộ mã hóa (encoder) đo góc quay. Lệnh <code>get_joint_position</code> trả về góc theo radian; <code>math.degrees</code> đổi sang độ.</p><p>Em in góc gối trái, cho robot chùng gối 60 độ, chờ 1 giây rồi in lại.</p>',
      khoi: [['text_print', {}, { TEXT: ['rb_goc', { K: 'left_knee_joint' }] }]],
      ma: DAU + 'goc = robot.get_joint_position("left_knee_joint")\nprint(math.degrees(goc))\n',
      kiem: [
        { t: 'In góc gối khi đứng (khoảng −29 độ)', f: (S, n) => soIn(n).some(x => x > -34 && x < -24) },
        { t: 'In góc gối sau khi chùng (khoảng −60 độ)', f: (S, n) => soIn(n).some(x => x > -68 && x < -52) },
        VUNG,
      ],
      goi: [
        'Khối "chùng gối cả hai chân" ở nhóm Khớp. Đặt 60 độ.',
        'Phải chờ 1 giây để khớp quay tới nơi, rồi mới đọc lại.',
        'Góc gối âm vì trục quay của gối hướng sang phải.',
      ],
      khen: 'Em vừa đọc encoder giống chương trình của robot thật.',
      giaiKhoi: [
        ['text_print', {}, { TEXT: ['rb_goc', { K: 'left_knee_joint' }] }],
        ['rb_goi', {}, { G: 60 }],
        ['rb_wait', {}, { S: 1 }],
        ['text_print', {}, { TEXT: ['rb_goc', { K: 'left_knee_joint' }] }],
      ],
      giai:
        DAU +
        'print(math.degrees(robot.get_joint_position("left_knee_joint")))\nfor ben in ("left", "right"):\n    robot.set_joint_command(ben + "_hip_pitch_joint", math.radians(-30))\n    robot.set_joint_command(ben + "_knee_joint", math.radians(-60))\n    robot.set_joint_command(ben + "_ankle_pitch_joint", math.radians(-30))\nrobot.wait(1)\nprint(math.degrees(robot.get_joint_position("left_knee_joint")))\n',
    },
    {
      id: 'ngoi-xuom',
      cap: 'thcs',
      kieu: 'ca',
      nhom: 'Khớp',
      ten: 'Ngồi xổm rồi đứng lên',
      tom: 'Phối hợp hông, gối, cổ chân để bàn chân luôn phẳng.',
      de: '<p>Khi gối gập <i>a</i> độ, hông và cổ chân mỗi khớp gập nửa góc đó thì bàn chân vẫn nằm phẳng trên sàn. Khối <b>chùng gối</b> đã tính sẵn như vậy.</p><p>Cho robot hạ thấp người, rồi đứng lên. Đi từng nấc nhỏ để không bị giật.</p>',
      khoi: [
        ['rb_goi', {}, { G: 40 }],
        ['rb_wait', {}, { S: 1 }],
      ],
      ma:
        DAU +
        'def chung_goi(do):\n    a = math.radians(do)\n    for ben in ("left", "right"):\n        robot.set_joint_command(ben + "_hip_pitch_joint", -a / 2)\n        robot.set_joint_command(ben + "_knee_joint", -a)\n        robot.set_joint_command(ben + "_ankle_pitch_joint", -a / 2)\n\nchung_goi(40)\nrobot.wait(1)\n',
      kiem: [
        { t: 'Hạ thân xuống dưới 0,32 m', f: S => S.viTri[2] < 0.32 && !S.nga },
        { t: 'Đứng lên cao thêm ít nhất 3 cm', f: (S, n, X) => X.zMin < 0.32 && X.zSau > 0.03 },
        VUNG,
      ],
      goi: [
        'Thử 80 độ để hạ đủ thấp.',
        'Muốn đứng lên thì đặt lại góc nhỏ, ví dụ 30 độ.',
        'Nếu robot ngã, thêm nấc 50, 65 độ ở giữa, mỗi nấc chờ 0,5 giây.',
      ],
      khen: 'Ba khớp phối hợp thì thân lên xuống mà bàn chân không nhấc.',
      giaiKhoi: [50, 65, 80, 65, 50, 30].flatMap(g => [
        ['rb_goi', {}, { G: g }],
        ['rb_wait', {}, { S: 0.6 }],
      ]),
      giai:
        DAU +
        'def chung_goi(do):\n    a = math.radians(do)\n    for ben in ("left", "right"):\n        robot.set_joint_command(ben + "_hip_pitch_joint", -a / 2)\n        robot.set_joint_command(ben + "_knee_joint", -a)\n        robot.set_joint_command(ben + "_ankle_pitch_joint", -a / 2)\n\nfor do in [40, 50, 60, 70, 80, 70, 60, 50, 40, 30]:\n    chung_goi(do)\n    robot.wait(0.4)\n',
    },
    {
      id: 'cam-bien-nghieng',
      cap: 'thcs',
      kieu: 'ca',
      nhom: 'Cảm biến',
      ten: 'Báo động khi nghiêng',
      tom: 'Đọc cảm biến IMU liên tục và so với một ngưỡng.',
      luc: 2,
      suKien: S => S.dayRobot(12, 0, 0.2),
      de: '<p>IMU cho biết thân robot đang nghiêng bao nhiêu. Sau 2 giây, robot sẽ bị đẩy từ phía sau.</p><p>Viết vòng lặp đọc <b>độ chúi trước</b> mỗi 0,05 giây. Khi độ chúi vượt 3 độ thì in <b>NGHIENG</b>. Lúc đứng yên không được báo nhầm.</p>',
      khoi: [
        [
          'rb_mai',
          {},
          {
            A: [
              ['text_print', {}, { TEXT: ['rb_imu', { T: 'pitch' }] }],
              ['rb_wait', {}, { S: 0.5 }],
            ],
          },
        ],
      ],
      ma: DAU + 'while True:\n    chui = math.degrees(robot.get_imu().pitch)\n    print(chui)\n    robot.wait(0.5)\n',
      kiem: [
        { t: 'Đọc IMU ít nhất 40 lần', f: (S, n) => n.goi.imu >= 40 },
        { t: 'In "NGHIENG" sau khi bị đẩy', f: (S, n, X) => X.sk && /NGHI[EÊ]NG/i.test(n.in) },
        { t: 'Không báo nhầm trước khi bị đẩy', f: (S, n, X) => X.sk || !/NGHI[EÊ]NG/i.test(n.in), giu: 1 },
      ],
      goi: [
        'Dùng khối "nếu … thì" với phép so sánh lớn hơn.',
        'Chờ 0,05 giây thôi. Chờ 0,5 giây thì có thể bỏ lỡ cú đẩy.',
      ],
      khen: 'Robot thật cũng dùng cách này để tự tắt khi sắp ngã.',
      giaiKhoi: [
        [
          'rb_mai',
          {},
          {
            A: [
              [
                'controls_if',
                {},
                {
                  IF0: ['logic_compare', { OP: 'GT' }, { A: ['rb_imu', { T: 'pitch' }], B: 3 }],
                  DO0: [['rb_noi', { T: 'NGHIENG' }]],
                },
              ],
              ['rb_wait', {}, { S: 0.05 }],
            ],
          },
        ],
      ],
      giai:
        DAU +
        'while True:\n    if math.degrees(robot.get_imu().pitch) > 3:\n        print("NGHIENG")\n    robot.wait(0.05)\n',
    },
    {
      id: 'tay-cam',
      cap: 'thcs',
      kieu: 'ca',
      nhom: 'Tay cầm',
      ten: 'Nối tay cầm với robot',
      tom: 'Viết chương trình nhận lệnh lái rồi tự lái robot.',
      canh: 'vat-can',
      lai: 1,
      de: '<p>Trên robot thật, một chương trình nhỏ đọc tay cầm 20 lần mỗi giây rồi chuyển lệnh cho bộ điều khiển. Em viết lại chương trình đó.</p><p>Chạy xong, lái bằng phím <kbd>W</kbd> <kbd>S</kbd> <kbd>A</kbd> <kbd>D</kbd> <kbd>Q</kbd> <kbd>E</kbd>, tay cầm hoặc cần ảo để tới vùng xanh.</p>',
      khoi: [
        [
          'rb_mai',
          {},
          {
            A: [
              ['text_print', {}, { TEXT: ['rb_joy', { T: 'vx' }] }],
              ['rb_wait', {}, { S: 0.5 }],
            ],
          },
        ],
      ],
      ma:
        DAU +
        'while True:\n    lenh = robot.get_joystick_command()\n    print(lenh.vx, lenh.vy, lenh.wz)\n    robot.wait(0.5)\n',
      kiem: [
        { t: 'Đọc tay cầm liên tục', f: (S, n) => n.goi.tay_cam >= 40 },
        { t: 'Chuyển lệnh thành tốc độ đi', f: (S, n) => n.goi.di >= 40 },
        DICH,
        VUNG,
      ],
      goi: [
        'Đưa ba tốc độ của tay cầm vào khối "đi với tốc độ".',
        'Chờ 0,05 giây ở cuối vòng lặp để robot phản ứng kịp.',
        'Đi thẳng một đoạn, bước ngang tránh khối, rồi đi tiếp.',
      ],
      khen: 'Đây chính là việc của JoyStickModule trên robot thật.',
      giaiKhoi: [
        [
          'rb_mai',
          {},
          {
            A: [
              [
                'rb_walk',
                {},
                { VX: ['rb_joy', { T: 'vx' }], VY: ['rb_joy', { T: 'vy' }], WZ: ['rb_joy', { T: 'wz' }] },
              ],
              ['rb_wait', {}, { S: 0.05 }],
            ],
          },
        ],
      ],
      giai:
        DAU +
        'while True:\n    lenh = robot.get_joystick_command()\n    robot.walk(lenh.vx, lenh.vy, lenh.wz)\n    robot.wait(0.05)\n',
    },
    {
      id: 'tranh-vat-can',
      cap: 'thcs',
      kieu: 'ca',
      nhom: 'Rẽ nhánh',
      ten: 'Tự tránh vật cản',
      tom: 'Kết hợp vòng lặp, điều kiện và cảm biến khoảng cách.',
      canh: 'tuong',
      de: '<p>Lần này robot phải tự chạy, không ai lái. Trong vòng lặp, đọc khoảng cách phía trước: còn xa thì đi thẳng, gần quá thì xoay trái tại chỗ.</p><p class="nho">Cảm biến khoảng cách là cảm biến ảo của mô phỏng. Robot thật của nhóm chưa có.</p>',
      khoi: [
        [
          'rb_mai',
          {},
          {
            A: [
              ['rb_walk', {}, { VX: 0.3, VY: 0, WZ: 0 }],
              ['rb_wait', {}, { S: 0.1 }],
            ],
          },
        ],
      ],
      ma: DAU + 'while True:\n    xa = robot.sim.get_distance()\n    robot.walk(0.3, 0, 0)\n    robot.wait(0.1)\n',
      kiem: [{ t: 'Đọc khoảng cách trong vòng lặp', f: (S, n) => n.goi.khoang_cach > 20 }, DICH, VUNG],
      goi: [
        'Dùng khối "nếu … còn không". Điều kiện: khoảng cách nhỏ hơn 0,8.',
        'Khi gần tường: tốc độ tiến 0, tốc độ xoay 0,6.',
      ],
      khen: 'Robot tự hành đầu tiên của em đã chạy.',
      giaiKhoi: [
        [
          'rb_mai',
          {},
          {
            A: [
              [
                'controls_ifelse',
                {},
                {
                  IF0: ['logic_compare', { OP: 'LT' }, { A: ['rb_dist', { G: '0' }], B: 0.9 }],
                  DO0: [['rb_walk', {}, { VX: 0, VY: 0, WZ: 0.6 }]],
                  ELSE: [['rb_walk', {}, { VX: 0.3, VY: 0, WZ: 0 }]],
                },
              ],
              ['rb_wait', {}, { S: 0.1 }],
            ],
          },
        ],
      ],
      giai:
        DAU +
        'while True:\n    if robot.sim.get_distance() < 0.9:\n        robot.walk(0, 0, 0.6)\n    else:\n        robot.walk(0.3, 0, 0)\n    robot.wait(0.1)\n',
    },
    {
      id: 'di-if-else',
      cap: 'thcs',
      kieu: 'py',
      nhom: 'Dáng đi',
      ten: 'Đi bộ bằng if/else',
      tom: 'Không dùng AI: tự viết luật đổi chân để robot bước đi.',
      de: '<p>Đi bộ là lặp lại một việc: một chân nhấc và đưa lên, chân kia đứng làm trụ, rồi <b>đổi vai</b>. Hàm <code>buoc</code> đã đặt sẵn tư thế hai chân theo thời gian.</p><p>Chương trình đang thiếu phần đổi chân nên robot chỉ nhấc mãi một chân và ngã. Em viết tiếp ở dòng có dấu <b>?</b>, dùng <code>if</code> và <code>else</code>.</p>',
      ma:
        HAM('0.55', '0.60') + VONG('        # ? Đổi chân: nếu chan là "trai" thì thành "phai", ngược lại thành "trai"'),
      kiem: [{ t: 'Đổi chân bằng if/else', f: (S, n, X) => /chan\s*=\s*["']phai["']/.test(X.ma) }, XA(1.5), VUNG],
      goi: [
        'Bốn dòng: if chan == "trai": / chan = "phai" / else: / chan = "trai".',
        'Các dòng này phải thụt vào 8 dấu cách, thẳng hàng với dem = 0.',
        'Đi được rồi thì thử đổi SAI thành 0.2 xem robot đi nhanh hay chậm hơn.',
      ],
      khen: 'Robot đi được mà không cần AI. Đó là một máy trạng thái hai pha.',
      giai: HAM('0.55', '0.60') + VONG(DOICHAN),
    },
    /* ---------- THPT: Python ---------- */
    {
      id: 'kp-kd',
      cap: 'thpt',
      kieu: 'py',
      nhom: 'Điều khiển khớp',
      ten: 'Kp quyết định độ lún',
      tom: 'Đo sai lệch góc gối với ba giá trị Kp.',
      de: '<p>Động cơ tính mô-men theo công thức <code>τ = Kp·(góc đặt − góc) + Kd·(0 − tốc độ)</code>. Khi robot đứng yên, trọng lực luôn kéo khớp lệch khỏi góc đặt một chút.</p><p>Viết hàm đo độ lệch của gối trái (độ) với Kp lần lượt là 150, 80 và 40, in ra ba số theo thứ tự đó. Khi gối chùng 50 độ, Kp càng nhỏ thì lệch càng lớn.</p>',
      ma:
        DAU +
        'GOC = math.radians(50)\n\ndef dat_tu_the(kp_goi):\n    for ben in ("left", "right"):\n        robot.set_joint_command(ben + "_hip_pitch_joint", -GOC / 2)\n        robot.set_joint_command(ben + "_knee_joint", -GOC, kp=kp_goi)\n        robot.set_joint_command(ben + "_ankle_pitch_joint", -GOC / 2)\n\ndat_tu_the(80)\nrobot.wait(1.5)\n# Đo độ lệch của gối trái rồi in ra, lặp lại với các Kp khác\n',
      kiem: [
        {
          t: 'In ba độ lệch theo thứ tự Kp 150, 80, 40',
          f: (S, n) => {
            const a = soIn(n).slice(-3).map(Math.abs);
            return n.in.trim().split('\n').length >= 3 && a.length == 3 && a[0] > 0.2 && a[0] < a[1] && a[1] < a[2];
          },
        },
        { t: 'Đọc góc thật bằng get_joint_position', f: (S, n) => n.goi.goc >= 3 },
        VUNG,
      ],
      goi: [
        'Độ lệch = góc đo được trừ góc đặt, đổi sang độ.',
        'Chờ khoảng 1,5 giây sau mỗi lần đổi Kp để robot hết rung.',
        'Dùng for kp in [150, 80, 40].',
      ],
      khen: 'Độ lệch tỉ lệ nghịch với Kp: Kp giảm một nửa thì lệch gần gấp đôi.',
      giai:
        DAU +
        'GOC = math.radians(50)\n\ndef dat_tu_the(kp_goi):\n    for ben in ("left", "right"):\n        robot.set_joint_command(ben + "_hip_pitch_joint", -GOC / 2)\n        robot.set_joint_command(ben + "_knee_joint", -GOC, kp=kp_goi)\n        robot.set_joint_command(ben + "_ankle_pitch_joint", -GOC / 2)\n\nfor kp in [150, 80, 40]:\n    dat_tu_the(kp)\n    robot.wait(1.5)\n    lech = robot.get_joint_position("left_knee_joint") + GOC\n    print(round(math.degrees(lech), 2))\n',
    },
    {
      id: 'may-trang-thai',
      cap: 'thpt',
      kieu: 'py',
      nhom: 'Kiến trúc',
      ten: 'Máy trạng thái an toàn',
      tom: 'Cho robot đi, tự tắt động cơ khi nghiêng quá ngưỡng.',
      luc: 5,
      suKien: S => S.dayRobot(0, 90, 0.2),
      de: '<p>Robot thật chỉ được chuyển trạng thái theo các đường cho trước: <code>idle ↔ zero ↔ stand ↔ walk</code> và <code>stand → idle</code>. Hàm <code>set_mode</code> trả về <code>False</code> khi đường đi không hợp lệ.</p><p>Cho robot đi 0,3 m/s. Ở giây thứ 5 sẽ có cú đẩy mạnh. Khi góc nghiêng vượt 25 độ, chương trình phải đưa robot về <code>idle</code> và in <b>DUNG KHAN CAP</b>.</p>',
      ma:
        DAU +
        'robot.walk(0.3)\nwhile True:\n    imu = robot.get_imu()\n    # Kiểm tra độ nghiêng ở đây\n    robot.wait(0.02)\n',
      kiem: [
        { t: 'Robot đi được trước khi bị đẩy', f: S => S.trangThai == 'walk' && S.viTri[0] > 0.5 },
        { t: 'Về idle sau cú đẩy', f: (S, n, X) => X.sk && S.trangThai == 'idle' },
        { t: 'In "DUNG KHAN CAP"', f: (S, n) => /D[UỪ]NG KH[AẨ]N C[AẤ]P/i.test(n.in) },
      ],
      goi: [
        'Độ nghiêng gồm cả roll và pitch. Dùng max(abs(...), abs(...)).',
        'Từ walk không sang thẳng idle được: qua stand trước.',
        'Sau khi tắt, dùng break để thoát vòng lặp.',
      ],
      khen: 'Tắt động cơ sớm giúp robot thật không tự làm hỏng mình khi ngã.',
      giai:
        DAU +
        'robot.walk(0.3)\nwhile True:\n    imu = robot.get_imu()\n    nghieng = max(abs(imu.roll), abs(imu.pitch))\n    if nghieng > math.radians(25):\n        robot.set_mode("stand")\n        robot.set_mode("idle")\n        print("DUNG KHAN CAP")\n        break\n    robot.wait(0.02)\nrobot.wait(1)\n',
    },
    {
      id: 'giu-thang-bang',
      cap: 'thpt',
      kieu: 'py',
      nhom: 'Dáng đi',
      ten: 'Dáng đi cần phản hồi',
      tom: 'Dáng đi viết tay ngã sau 3 giây. Thêm phản hồi từ IMU để giữ thăng bằng.',
      de: '<p>Chương trình dưới đây đổi chân đúng, nhưng hai hệ số phản hồi đang bằng 0: robot bước theo kịch bản cố định và ngã sau khoảng 3 giây.</p><p>Hàm <code>buoc</code> cộng <code>GIU_DOC·pitch</code> vào hông và <code>GIU_NGANG·roll</code> vào khớp sang bên. Tìm bộ hệ số để robot đi được 3 m.</p>',
      ma: HAM('0.0', '0.0') + VONG(DOICHAN),
      kiem: [XA(3), { t: 'Đi liên tục ít nhất 9 giây', f: S => S.t > 9 }, VUNG],
      goi: [
        'Thử từng hệ số một, bắt đầu với GIU_NGANG.',
        'Khoảng tìm hợp lí: 0,3 tới 0,8 cho cả hai.',
        'GIU_NGANG quyết định robot có ngã không; GIU_DOC giúp đi thẳng và chịu đẩy tốt hơn.',
      ],
      khen: 'Cùng một kịch bản bước, chỉ thêm phản hồi là đi được. RL sẽ tự tìm những luật như vậy.',
      giai: HAM('0.55', '0.60') + VONG(DOICHAN),
    },
    {
      id: 'bam-huong',
      cap: 'thpt',
      kieu: 'py',
      nhom: 'Điều khiển phản hồi',
      ten: 'Đi thẳng nhờ phản hồi',
      tom: 'Robot đi lệch dần; dùng góc yaw để sửa hướng.',
      de: '<p>Ra lệnh đi thẳng nhưng robot vẫn lệch hướng dần, vì hai chân không bao giờ bước giống hệt nhau. Sửa bằng bộ điều khiển tỉ lệ: <code>wz = K·(0 − yaw) − K₂·y</code>, với <code>y</code> là độ lệch ngang.</p><p>Cho robot đi 3 m mà lệch ngang không quá 15 cm.</p>',
      ma:
        DAU +
        'while robot.sim.get_position()[0] < 3.2:\n    robot.walk(0.4, 0, 0)\n    robot.wait(0.05)\nrobot.stop()\n',
      kiem: [
        { t: 'Đi được 3 m', f: S => S.viTri[0] > 3 },
        { t: 'Luôn cách đường thẳng dưới 15 cm', f: S => Math.abs(S.viTri[1]) < 0.15, giu: 1 },
        VUNG,
      ],
      goi: [
        'Lấy yaw từ robot.get_imu().yaw.',
        'Bắt đầu với K = 2 và K₂ = 3, sau đó chỉnh.',
        'Giới hạn wz trong khoảng −1 đến 1.',
      ],
      khen: 'Vòng kín sửa được cả những sai lệch mà em không biết trước.',
      giai:
        DAU +
        'while robot.sim.get_position()[0] < 3.2:\n    x, y = robot.sim.get_position()\n    yaw = robot.get_imu().yaw\n    wz = max(-1, min(1, -2 * yaw - 3 * y))\n    robot.walk(0.4, 0, wz)\n    robot.wait(0.05)\nrobot.stop()\n',
    },
    {
      id: 'sai-so-toc-do',
      cap: 'thpt',
      kieu: 'py',
      nhom: 'Đo lường',
      ten: 'Policy đi đúng tốc độ tới đâu?',
      tom: 'Đo tốc độ thật ở ba mức lệnh rồi tính sai số.',
      de: '<p>Ra lệnh 0,2; 0,4 và 0,6 m/s. Ở mỗi mức, chờ 3 giây cho ổn định, rồi đo quãng đường trong 4 giây tiếp theo để suy ra tốc độ trung bình.</p><p>In mỗi mức một dòng gồm lệnh, tốc độ đo được và sai số phần trăm.</p>',
      ma:
        DAU +
        'for lenh in [0.2, 0.4, 0.6]:\n    robot.walk(lenh)\n    robot.wait(3)\n    x0, y0 = robot.sim.get_position()\n    # Đi thêm 4 giây, đo lại vị trí, tính tốc độ và sai số\n',
      kiem: [
        {
          t: 'Đo ở ba mức lệnh',
          f: (S, n) =>
            n.in
              .trim()
              .split('\n')
              .filter(l => (l.match(/\d+(\.\d+)?/g) || []).length >= 3).length >= 3,
        },
        { t: 'Chạy đủ ba lần 7 giây', f: S => S.t > 20 },
        VUNG,
      ],
      goi: ['Quãng đường: math.hypot(x1 - x0, y1 - y0).', 'Sai số phần trăm = (đo − lệnh) / lệnh × 100.'],
      khen: 'Đo rồi mới kết luận: robot thường đi chậm hơn lệnh.',
      giai:
        DAU +
        'for lenh in [0.2, 0.4, 0.6]:\n    robot.walk(lenh)\n    robot.wait(3)\n    x0, y0 = robot.sim.get_position()\n    robot.wait(4)\n    x1, y1 = robot.sim.get_position()\n    v = math.hypot(x1 - x0, y1 - y0) / 4\n    print(lenh, round(v, 3), round((v - lenh) / lenh * 100, 1), "%")\nrobot.stop()\n',
    },
  ];
})();
