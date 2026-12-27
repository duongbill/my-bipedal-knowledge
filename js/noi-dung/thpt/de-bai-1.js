// Bài lập trình THPT, nhóm bài đầu: đề bài, tiêu chí chấm, lời giải.
// Bài THPT theo lộ trình: đề bài (thêm vào BAILT), kiến thức (KIENTHUC.KT) và hình tương tác (KIENTHUC.HINH). Cách viết giống js/noi-dung/thcs/.
// Các bài về khớp dùng cảnh "treo": thân đứng yên trên giá nên mỗi khớp là một bài toán cơ học riêng, so được công thức với mô phỏng.
// Khối lượng, kích thước lấy từ mo-hinh/mybipedal.xml. Quán tính cẳng chân quanh gối: 0,0158 kg·m², cộng 0,01 của rotor (armature).
(() => {
  const {
      KT,
      HINH,
      ve: { vn, RAD, dg, tr, cn, ch, duong },
    } = KIENTHUC,
    DAU = 'import math\nimport myrobot_sdk as robot\n\n';
  const dongSo = n =>
      n.in
        .trim()
        .split('\n')
        .map(l => (l.match(/-?\d+(?:\.\d+)?/g) || []).map(Number))
        .filter(a => a.length),
    giua = (a, x, b) => x > a && x < b;
  // Vị trí thật (mm) của một bộ phận chân trái: tính từ trục hông, hoặc từ gốc trên sàn khi san = 1. Trả về [x tới trước, z lên trên]
  const vt = (S, ten, san) =>
    [0, 2].map(k => (S.d.xpos[S.than[ten] * 3 + k] - (san ? 0 : S.d.xpos[S.than.left_hip_pitch_link * 3 + k])) * 1000);
  const GOI = 'left_knee_link',
    CO = 'left_ankle_pitch_link',
    gan = (n, [x, z], ss = 4) =>
      dongSo(n).some(a => a.length >= 2 && Math.abs(a.at(-2) - x) < ss && Math.abs(a.at(-1) - z) < ss);

  /* ---------- đề bài ---------- */
  const HK = 'def co_chan(h, k):\n    x_goi = -DUI * math.sin(h)\n    z_goi = -DUI * math.cos(h)\n',
    THU =
      'def thu(hong, goi):\n    robot.set_joint_command("left_hip_pitch_joint", math.radians(hong))\n    robot.set_joint_command("left_knee_joint", math.radians(goi))\n    robot.wait(1.5)\n    h = robot.get_joint_position("left_hip_pitch_joint")\n    k = robot.get_joint_position("left_knee_joint")\n    x, z = co_chan(h, k)\n    print(round(x), round(z))\n\n';
  const BANG =
    'chan = [(0.094, 0.000), (0.384, -0.001), (0.214, 0.030),\n        (0.234, 0.138), (0.222, 0.089), (0.248, 0.263),\n        (0.325, 0.188), (0.325, 0.342), (0.151, 0.368)]\n\n';
  const THA =
    'GOI = "left_knee_joint"\nGOC = math.radians(-60)\nrobot.set_joint_command("left_hip_pitch_joint", 0)\n\ndef thu(kp, kd):\n    robot.set_joint_command(GOI, GOC)      # giữ gối ở -60 độ\n    robot.wait(1.5)\n    dau = robot.get_joint_position(GOI)\n    robot.set_joint_command(GOI, GOC, kp=kp, kd=kd)\n    lon_nhat = 0\n    for lan in range(100):                 # theo dõi 2 giây\n        robot.wait(0.02)\n        lech = abs(robot.get_joint_position(GOI) - dau)\n        lon_nhat = max(lon_nhat, lech)\n    return math.degrees(lon_nhat)\n\n';
  const LAC =
    'GOI = "left_knee_joint"\nM = 1.05        # kg, cẳng chân và bàn chân\nD = 0.0913      # m, từ trục gối tới trọng tâm\nI = 0.0258      # kg.m2, quán tính quanh trục gối\n\nrobot.set_joint_command("left_hip_pitch_joint", math.radians(-40))\nrobot.set_joint_command(GOI, math.radians(-60))\nrobot.wait(2)\nrobot.set_joint_command(GOI, 0, kp=0, kd=0)   # thả gối\n\nmoc = []        # những lúc cẳng chân đổi chiều ở cùng một phía\ncu = 0\nwhile len(moc) < 6:\n    v = robot.get_joint_velocity(GOI)\n    if cu > 0 and v <= 0:\n        moc.append(robot.get_time())\n    cu = v\n    robot.wait(0.005)\n\n';
  BAILT.push(
    {
      id: 'vector-chan',
      cap: 'thpt',
      kieu: 'py',
      nhom: 'Tọa độ',
      ten: 'Hệ tọa độ và vector trong robot',
      tom: 'Tính vị trí gối và cổ chân bằng vector, rồi đổi gốc tọa độ xuống sàn.',
      canh: 'treo',
      de: '<p>Robot treo trên giá. Chân trái đưa ra trước với góc hông −30 độ, gối duỗi thẳng. Trục <b>x</b> hướng ra trước, trục <b>z</b> hướng lên.</p><p>Tính rồi in ba dòng, mỗi dòng gồm x và z (mm):</p><ol><li>Vị trí <b>gối</b>, gốc tọa độ ở trục hông.</li><li>Vị trí <b>cổ chân</b>, gốc ở trục hông.</li><li>Vị trí <b>cổ chân</b>, gốc ở trên sàn.</li></ol>',
      ma:
        DAU +
        'DUI = 188            # mm, từ hông tới gối\nCANG = 154           # mm, từ gối tới cổ chân\nHONG = (-37, 462)    # trục hông khi gốc tọa độ ở trên sàn (mm)\n\nrobot.set_joint_command("left_hip_pitch_joint", math.radians(-30))\nrobot.set_joint_command("left_knee_joint", 0)\nrobot.wait(1.5)\nq = robot.get_joint_position("left_hip_pitch_joint")\n\n# 1. Vector đùi. Hai số dưới đây chỉ đúng khi chân buông thẳng (q = 0)\ndui = (0, -DUI)\nprint(round(dui[0]), round(dui[1]))\n\n# 2. Cổ chân, gốc ở hông\n\n# 3. Cổ chân, gốc ở sàn\n',
      kiem: [
        { t: 'Đưa đùi ra trước ít nhất 20 độ', f: S => S.goc[0] < -0.35 && Math.abs(S.goc[3]) < 0.1 },
        { t: 'In đúng vị trí gối, gốc ở hông', f: (S, n) => S.goc[0] < -0.35 && gan(n, vt(S, GOI)) },
        { t: 'In đúng vị trí cổ chân, gốc ở hông', f: (S, n) => S.goc[0] < -0.35 && gan(n, vt(S, CO)) },
        { t: 'In đúng vị trí cổ chân, gốc ở sàn', f: (S, n) => S.goc[0] < -0.35 && gan(n, vt(S, CO, 1)) },
      ],
      goi: [
        'dui = (-DUI * math.sin(q), -DUI * math.cos(q))',
        'Gối duỗi thẳng nên vector cẳng chân cùng hướng với vector đùi, dài gấp CANG / DUI lần. Cộng hai vector thì cộng từng thành phần.',
        'Đổi gốc xuống sàn: cộng thêm HONG vào từng thành phần.',
      ],
      khen: 'Ba phép tính vector khớp với vị trí thật trong mô phỏng.',
      giai:
        DAU +
        'DUI = 188\nCANG = 154\nHONG = (-37, 462)\nrobot.set_joint_command("left_hip_pitch_joint", math.radians(-30))\nrobot.set_joint_command("left_knee_joint", 0)\nrobot.wait(1.5)\nq = robot.get_joint_position("left_hip_pitch_joint")\n\ndui = (-DUI * math.sin(q), -DUI * math.cos(q))\nprint(round(dui[0]), round(dui[1]))\ncang = (dui[0] * CANG / DUI, dui[1] * CANG / DUI)\nco = (dui[0] + cang[0], dui[1] + cang[1])\nprint(round(co[0]), round(co[1]))\nprint(round(co[0] + HONG[0]), round(co[1] + HONG[1]))\n',
    },
    {
      id: 'dong-hoc-thuan',
      cap: 'thpt',
      kieu: 'py',
      nhom: 'Động học',
      ten: 'Động học thuận của chân hai khâu',
      tom: 'Viết hàm tính vị trí cổ chân từ góc hông và góc gối.',
      canh: 'treo',
      de: '<p>Hàm <code>co_chan(h, k)</code> mới tính được vị trí gối. Em cộng thêm vector cẳng chân để hàm trả về vị trí <b>cổ chân</b> so với trục hông (mm).</p><p>Kiểm tra hàm ở ít nhất <b>ba tư thế</b> bằng <code>thu(hông, gối)</code>.</p><p>Sau đó dùng hàm để tìm góc hông sao cho khi gối ở −60 độ, cổ chân nằm <b>thẳng dưới trục hông</b> (x gần 0, sai không quá 8 mm). Tư thế này để cuối cùng.</p>',
      ma:
        DAU +
        'DUI = 188\nCANG = 154\n\n' +
        HK +
        '    # Cộng thêm vector cẳng chân.\n    # Cẳng chân hợp với phương thẳng đứng một góc h - k\n    return x_goi, z_goi\n\n' +
        THU +
        'thu(-30, -60)\nthu(-60, -20)\n',
      kiem: [
        { t: 'Công thức đúng ở ít nhất ba tư thế', f: (S, n, X) => (X.tu || []).filter(p => gan(n, p, 5)).length >= 3 },
        {
          t: 'Gối gập khoảng 60 độ, cổ chân thẳng dưới trục hông',
          f: (S, n, X) =>
            (X.tu || []).filter(p => gan(n, p, 5)).length >= 3 &&
            giua(-1.13, S.goc[3], -0.96) &&
            Math.abs(vt(S, CO)[0]) < 8 &&
            Math.abs(S.tocDo[0]) < 0.05,
        },
      ],
      goi: [
        'x = x_goi - CANG * math.sin(h - k), z viết tương tự với cos.',
        'Cho máy tìm hộ: for do in range(-60, 1): in do và co_chan(math.radians(do), math.radians(-60))[0].',
        'Tam giác hông, gối, cổ chân có hai cạnh 188 và 154 nên góc hông không đúng bằng nửa góc gối.',
      ],
      khen: 'Em tìm được góc bằng công thức trước khi robot cử động.',
      giai:
        DAU +
        'DUI = 188\nCANG = 154\n\n' +
        HK +
        '    return x_goi - CANG * math.sin(h - k), z_goi - CANG * math.cos(h - k)\n\n' +
        THU +
        'thu(-30, -60)\nthu(-60, -20)\ntot = 0\nfor do in range(-60, 1):\n    x = co_chan(math.radians(do), math.radians(-60))[0]\n    if abs(x) < abs(co_chan(math.radians(tot), math.radians(-60))[0]):\n        tot = do\nthu(tot, -60)\n',
    },
    {
      id: 'mo-hinh-robot',
      cap: 'thpt',
      kieu: 'py',
      nhom: 'Mô hình',
      ten: 'Mô hình robot trong máy tính',
      tom: 'Từ bảng khối lượng, dự đoán moment hông cần để giữ chân nằm ngang.',
      canh: 'treo',
      de: '<p>Bảng <code>chan</code> lấy từ tệp mô tả robot: khối lượng (kg) của chín bộ phận ở chân trái và khoảng cách (m) từ trục hông tới trọng tâm từng bộ phận khi chân duỗi thẳng.</p><p>Tính rồi in mỗi số một dòng:</p><ol><li>Khối lượng cả chân (kg).</li><li>Moment trọng lực quanh trục hông khi chân <b>nằm ngang</b> (N·m).</li></ol><p>Sau đó cho robot giơ chân ngang ra trước (hông −90 độ, gối 0) và in <b>moment đo được</b> ở hông để so sánh.</p>',
      ma:
        DAU +
        '# (khối lượng, khoảng cách tới trục hông)\n' +
        BANG +
        'G = 9.81\ntong_m = 0\nfor m, d in chan:\n    tong_m += m\nprint(round(tong_m, 2))\n\n# Tính moment trọng lực khi chân nằm ngang\n\n# Giơ chân, chờ 2 giây rồi in moment đo được\n',
      kiem: [
        { t: 'In đúng khối lượng cả chân', f: (S, n) => dongSo(n).some(a => giua(2.15, a.at(-1), 2.25)) },
        { t: 'In đúng moment dự đoán', f: (S, n) => dongSo(n).some(a => giua(3.38, a.at(-1), 3.52)) },
        { t: 'Giơ chân gần nằm ngang', f: S => S.goc[0] < -1.48 && Math.abs(S.goc[3]) < 0.1 },
        {
          t: 'Đọc và in moment đo được ở hông',
          f: (S, n) =>
            n.goi.momen >= 1 &&
            S.goc[0] < -1.48 &&
            dongSo(n).length >= 3 &&
            Math.abs(Math.abs(dongSo(n).at(-1).at(-1)) - Math.abs(S.momen[0])) < 0.1,
        },
      ],
      goi: [
        'Mỗi bộ phận góp m × G × d. Cộng dồn trong vòng lặp for.',
        'Hai số trong bảng gần 0 hoặc âm là bộ phận nằm sát trục hông, cứ cộng bình thường.',
        'robot.get_joint_torque("left_hip_pitch_joint") có dấu âm vì động cơ kéo chân ra trước.',
      ],
      khen: 'Dự đoán từ bảng số khớp với moment đo được.',
      giai:
        DAU +
        BANG +
        'G = 9.81\ntong_m = 0\ntong_mo = 0\nfor m, d in chan:\n    tong_m += m\n    tong_mo += m * G * d\nprint(round(tong_m, 2))\nprint(round(tong_mo, 2))\nrobot.set_joint_command("left_hip_pitch_joint", math.radians(-90))\nrobot.set_joint_command("left_knee_joint", 0)\nrobot.wait(2)\nprint(round(robot.get_joint_torque("left_hip_pitch_joint"), 2))\n',
    },
    {
      id: 'tha-khop',
      cap: 'thpt',
      kieu: 'py',
      nhom: 'Thí nghiệm',
      ten: 'Thả khớp khi không điều khiển',
      tom: 'So ba bộ hệ số Kp, Kd để thấy số nào giữ được góc gối.',
      canh: 'treo',
      de: '<p>Động cơ tạo moment theo công thức <code>τ = Kp·(góc đặt − góc) − Kd·tốc độ</code>.</p><p>Hàm <code>thu(kp, kd)</code> giữ gối ở −60 độ, đổi hệ số rồi theo dõi 2 giây. Hàm trả về góc lệch lớn nhất (độ).</p><p>Chương trình đã thử Kp = Kd = 0. Em thử thêm hai trường hợp và in mỗi kết quả một dòng, đúng thứ tự này:</p><ol><li>Kp = 0, Kd = 0</li><li>Kp = 0, Kd = 2,3</li><li>Kp = 80, Kd = 2,3</li></ol>',
      ma: DAU + THA + 'print(round(thu(0, 0), 1))\n',
      kiem: [
        { t: 'Thử với Kp = Kd = 0', f: (S, n, X) => X.khong > 0.5 },
        { t: 'Thử với Kp = 0, Kd = 2,3', f: (S, n, X) => X.chiKd > 0.3 },
        {
          t: 'Thử với Kp = 80, Kd = 2,3',
          f: (S, n, X) => X.chiKd > 0.3 && S.dich.kp[3] == 80 && dongSo(n).length >= 3,
        },
        {
          t: 'In ba góc lệch theo đúng thứ tự',
          f: (S, n) => {
            const a = dongSo(n)
              .slice(-3)
              .map(x => x.at(-1));
            return a.length == 3 && a[0] > 50 && giua(15, a[1], 45) && a[2] >= 0 && a[2] < 3;
          },
        },
      ],
      goi: ['Chép dòng print, đổi hai số trong ngoặc của thu.', 'Trong Python, số thập phân viết bằng dấu chấm: 2.3.'],
      khen: 'Chỉ trường hợp có Kp mới giữ được góc.',
      giai: DAU + THA + 'print(round(thu(0, 0), 1))\nprint(round(thu(0, 2.3), 1))\nprint(round(thu(80, 2.3), 1))\n',
    },
    {
      id: 'con-lac-khop',
      cap: 'thpt',
      kieu: 'py',
      nhom: 'Động lực học',
      ten: 'Động lực học của một khớp',
      tom: 'Tính chu kì dao động của cẳng chân rồi so với robot.',
      canh: 'treo',
      de: '<p>Tắt lực ở gối thì cẳng chân đung đưa như một <b>con lắc vật lí</b>. Chương trình đã thả gối và ghi vào <code>moc</code> thời điểm của sáu lần đổi chiều ở cùng một phía.</p><p>Em tính rồi in hai dòng:</p><ol><li>Chu kì <b>đo được</b>, tính từ <code>moc</code>.</li><li>Chu kì <b>theo công thức</b>, tính từ M, D, I.</li></ol>',
      ma: DAU + LAC + '# In chu kì đo được, rồi chu kì theo công thức\n',
      kiem: [
        { t: 'Thả lỏng gối cho cẳng chân đung đưa', f: (S, n, X) => X.doi >= 6 },
        {
          t: 'In chu kì đo được (giây)',
          f: (S, n, X) => {
            const a = dongSo(n);
            return X.doi >= 6 && a.length >= 2 && giua(1.0, a.at(-2).at(-1), 1.09);
          },
        },
        {
          t: 'In chu kì theo công thức (giây)',
          f: (S, n) => {
            const a = dongSo(n);
            return a.length >= 2 && giua(1.03, a.at(-1).at(-1), 1.055);
          },
        },
      ],
      goi: [
        'Sáu mốc tạo ra năm khoảng, mỗi khoảng là một chu kì: (moc[-1] - moc[0]) / 5.',
        'T = 2π√(I / (M·g·D)), với g = 9.81.',
        'Python có math.pi và math.sqrt.',
      ],
      khen: 'Một phương trình mô tả được chuyển động của khớp robot.',
      giai:
        DAU +
        LAC +
        'print(round((moc[-1] - moc[0]) / 5, 3))\nprint(round(2 * math.pi * math.sqrt(I / (M * 9.81 * D)), 3))\n',
    },
  );

  window.THPT = { KT, HINH, vn, RAD, dg, tr, cn, ch, duong, DAU, dongSo, giua, vt, CO };
})();
