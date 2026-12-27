// Bài lập trình THPT, mười lăm bài tiếp theo: đề bài, tiêu chí chấm, lời giải. Cuối file sắp lại thứ tự các bài.
(() => {
  const { RAD, DAU, dongSo, giua } = THPT;

  let duoi; // phần cuối chương trình dùng chung cho mẫu và lời giải
  const MOC = 36,
    RD = DAU.replace('import math\n', 'import math\nimport random\n'),
    TREO = 'GOI = "left_knee_joint"\nrobot.set_joint_command("left_hip_pitch_joint", 0)\n',
    VUNG = { t: 'Không để robot ngã', f: S => !S.nga, giu: 1 },
    cot = (n, k = -1) => dongSo(n).map(a => a.at(k)),
    cuoi = (n, so, k) => cot(n, k).slice(-so);
  // py(tham số bài, phần đầu có sẵn, phần học sinh nhận được, phần lời giải)
  const py = (b, dau, mau, giai) => ({ cap: 'thpt', kieu: 'py', ...b, ma: dau + mau, giai: dau + giai });
  BAILT.push(
    py(
      {
        id: 'thoi-gian-roi-rac',
        nhom: 'Mô phỏng',
        ten: 'Thời gian rời rạc trong mô phỏng',
        tom: 'Tự viết bộ PD rồi kéo dài chu kì tính cho tới khi khớp rung.',
        canh: 'treo',
        de: '<p>Hàm <code>thu(chu_ki)</code> giữ gối ở −45 độ bằng moment do chương trình của em tính. Moment đó được <b>giữ nguyên</b> cho tới lần tính sau. Hàm trả về góc lệch lớn nhất (độ) trong giây thứ hai.</p><p>Em viết công thức PD vào dòng <code>tau</code>, rồi thử ba chu kì <b>0.002</b>, <b>0.01</b> và <b>0.02</b> giây. In mỗi kết quả một dòng, đúng thứ tự đó.</p>',
        kiem: [
          {
            t: 'Tự tính moment (Kp, Kd của động cơ bằng 0)',
            f: (S, n) => S.dich.kp[3] == 0 && S.dich.kd[3] == 0 && n.goi.goc > 300,
          },
          {
            t: 'Chu kì 2 ms và 10 ms: lệch dưới 1 độ',
            f: (S, n) => {
              const a = cuoi(n, 3);
              return a.length == 3 && a[0] < 1 && a[1] < 1 && a[0] > 0;
            },
          },
          {
            t: 'Chu kì 20 ms: khớp rung, lệch hơn 3 độ',
            f: (S, n) => {
              const a = cuoi(n, 3);
              return a.length == 3 && a[1] < 1 && a[2] > 3;
            },
          },
        ],
        goi: ['tau = KP * (DICH - q) - KD * v', 'Dùng for ck in [0.002, 0.01, 0.02].'],
        khen: 'Cùng một công thức, chỉ tính chậm hơn là hệ mất ổn định.',
      },
      DAU +
        TREO +
        'KP = 80\nKD = 2.3\nDICH = math.radians(-45)\n\ndef thu(chu_ki):\n    robot.set_joint_command(GOI, math.radians(-30))\n    robot.wait(1.2)\n    lon_nhat = 0\n    for lan in range(int(2 / chu_ki)):\n        q = robot.get_joint_position(GOI)\n        v = robot.get_joint_velocity(GOI)\n',
      '        tau = 0                            # viết công thức PD ở đây\n' +
        (duoi =
          '        robot.set_joint_command(GOI, 0, kp=0, kd=0, torque=tau)\n        robot.wait(chu_ki)\n        if lan * chu_ki > 1:               # chỉ xét giây thứ hai\n            lon_nhat = max(lon_nhat, abs(q - DICH))\n    return math.degrees(lon_nhat)\n\n') +
        'print(round(thu(0.002), 1))\n',
      '        tau = KP * (DICH - q) - KD * v\n' +
        duoi +
        'for ck in [0.002, 0.01, 0.02]:\n    print(ck, round(thu(ck), 1))\n',
    ),
    py(
      {
        id: 'dao-dong-tat-dan',
        nhom: 'Dao động',
        ten: 'Dao động tắt dần tại khớp robot',
        tom: 'Tính hệ số tắt dần ζ và đo độ vọt lố với ba giá trị Kd.',
        canh: 'treo',
        de: '<p>Hàm <code>vot_lo(kd)</code> cho góc đặt của gối nhảy 8 độ, rồi trả về phần khớp đi quá đích, tính bằng phần trăm của bước nhảy.</p><p>Với Kd lần lượt là <b>0.5</b>, <b>2.3</b> và <b>5</b>, em in mỗi trường hợp một dòng gồm <b>ζ</b> và <b>độ vọt lố</b>.</p>',
        kiem: [
          {
            t: 'In đúng ζ ở ba trường hợp',
            f: (S, n) => {
              const a = cuoi(n, 3, -2);
              return a.length == 3 && [0.174, 0.801, 1.74].every((z, i) => Math.abs(a[i] - z) < 0.02);
            },
          },
          {
            t: 'Đo độ vọt lố ở ba trường hợp',
            f: (S, n) => {
              const a = cuoi(n, 3);
              return S.t > 5 && a.length == 3 && a[0] > 25 && giua(0.5, a[1], 8) && a[2] < 1;
            },
          },
        ],
        goi: ['zeta = kd / (2 * math.sqrt(KP * I))', 'print(round(zeta, 2), round(vot_lo(kd), 1))'],
        khen: 'ζ báo trước khớp sẽ rung hay êm.',
      },
      DAU +
        TREO +
        'I = 0.0258      # kg.m2, quán tính quanh trục gối\nKP = 80\nDAU = math.radians(-40)\nBUOC = math.radians(8)\n\ndef vot_lo(kd):\n    robot.set_joint_command(GOI, DAU)\n    robot.wait(1)\n    robot.set_joint_command(GOI, DAU - BUOC, kp=KP, kd=kd)\n    thap = 0\n    for lan in range(160):\n        robot.wait(0.005)\n        thap = min(thap, robot.get_joint_position(GOI))\n    cuoi = robot.get_joint_position(GOI)\n    return (cuoi - thap) / BUOC * 100      # % của bước nhảy\n\n',
      'print(round(vot_lo(0.5), 1))\n',
      'for kd in [0.5, 2.3, 5]:\n    zeta = kd / (2 * math.sqrt(KP * I))\n    print(round(zeta, 2), round(vot_lo(kd), 1))\n',
    ),
    py(
      {
        id: 'sai-so-rms',
        nhom: 'Số liệu',
        ten: 'Sai số phép đo và chỉ số RMS',
        tom: 'So hai bộ hệ số bằng RMS thay vì sai số trung bình.',
        canh: 'treo',
        de: '<p>Hai nguyên mẫu dùng hai bộ hệ số: <b>A</b> (Kp = 80, Kd = 2,3) và <b>B</b> (Kp = 30, Kd = 1). Hàm <code>do_sai_so</code> cho gối bám theo một đường hình sin và trả về 200 sai số (độ).</p><p>Với mỗi nguyên mẫu, in một dòng gồm <b>sai số trung bình</b> và <b>RMS</b>, A trước B sau.</p>',
        kiem: [
          { t: 'Đo cả hai nguyên mẫu', f: (S, n) => n.goi.goc >= 400 },
          {
            t: 'In sai số trung bình của A và B',
            f: (S, n) => {
              const a = cuoi(n, 2, -2);
              return n.goi.goc >= 400 && a.length == 2 && giua(0.1, a[0], 0.9) && giua(0.7, a[1], 1.6);
            },
          },
          {
            t: 'In đúng RMS của A và B',
            f: (S, n) => {
              const a = cuoi(n, 2);
              return n.goi.goc >= 400 && a.length == 2 && giua(2.25, a[0], 2.7) && giua(2.75, a[1], 3.3);
            },
          },
        ],
        goi: [
          'sum(e) cộng cả danh sách, len(e) đếm số phần tử.',
          'rms = math.sqrt(sum(x * x for x in e) / len(e))',
          'Lặp qua hai bộ: for kp, kd in [(80, 2.3), (30, 1)].',
        ],
        khen: 'RMS cho thấy sai số mà trung bình giấu đi.',
      },
      DAU +
        TREO +
        'def do_sai_so(kp, kd):\n    robot.set_joint_command(GOI, math.radians(-40), kp=kp, kd=kd)\n    robot.wait(1)\n    e = []\n    for lan in range(200):\n        t = lan * 0.02\n        dich = -40 + 15 * math.sin(2 * math.pi * t)\n        robot.set_joint_command(GOI, math.radians(dich), kp=kp, kd=kd)\n        e.append(math.degrees(robot.get_joint_position(GOI)) - dich)\n        robot.wait(0.02)\n    return e\n\n',
      'e = do_sai_so(80, 2.3)\nprint(round(sum(e) / len(e), 2))\n',
      'for kp, kd in [(80, 2.3), (30, 1)]:\n    e = do_sai_so(kp, kd)\n    rms = math.sqrt(sum(x * x for x in e) / len(e))\n    print(round(sum(e) / len(e), 2), round(rms, 2))\n',
    ),
    py(
      {
        id: 'trang-thai-thuong',
        nhom: 'Học tăng cường',
        ten: 'Trạng thái, hành động, phần thưởng',
        tom: 'Chấm điểm ba hành động bằng tổng thưởng có chiết khấu.',
        de: '<p>Nhiệm vụ: robot đi với tốc độ thật <b>0,3 m/s</b>. Hành động là lệnh tốc độ 0,2; 0,4 hoặc 0,6. Hàm <code>mot_luot</code> thử một hành động và trả về tốc độ đo được ở 10 bước.</p><p>Em viết:</p><ol><li><code>thuong(v)</code> = e<sup>−((v − 0,3)/0,1)²</sup></li><li><code>tong_thuong(ds_v)</code> = r₀ + γ·r₁ + γ²·r₂ + … với γ = 0,9</li></ol><p>In mỗi hành động một dòng gồm lệnh và tổng thưởng.</p>',
        kiem: [
          { t: 'Thử cả ba hành động', f: S => S.t > 14 },
          {
            t: 'Tính đúng tổng thưởng có chiết khấu',
            f: (S, n) => {
              const a = cuoi(n, 3);
              return a.length == 3 && giua(5.6, a[1], 6.52);
            },
          },
          {
            t: 'Hành động 0,4 có tổng thưởng cao nhất',
            f: (S, n) => {
              const a = cuoi(n, 3);
              return S.t > 14 && a.length == 3 && a[0] >= 0 && a[1] > 5 && a[0] < 1.5 && a[2] < 1.5;
            },
          },
          VUNG,
        ],
        goi: [
          'math.exp(-((v - MUC_TIEU) / 0.1) ** 2)',
          'Trong vòng lặp theo k, cộng GAMMA ** k * thuong(ds_v[k]).',
          'Lặp qua [0.2, 0.4, 0.6] và gọi tong_thuong(mot_luot(a)).',
        ],
        khen: 'Robot chọn được hành động tốt chỉ nhờ điểm số.',
      },
      DAU +
        'MUC_TIEU = 0.3       # m/s, tốc độ thật mong muốn\nGAMMA = 0.9\n\ndef mot_luot(hanh_dong):\n    robot.walk(hanh_dong)\n    robot.wait(2.5)\n    v = []\n    x0, y0 = robot.sim.get_position()\n    for buoc in range(10):\n        robot.wait(0.29)                 # đúng một chu kì bước chân\n        x1, y1 = robot.sim.get_position()\n        v.append(math.hypot(x1 - x0, y1 - y0) / 0.29)\n        x0, y0 = x1, y1\n    return v\n\n',
      'def thuong(v):\n    return 0\n\ndef tong_thuong(ds_v):\n    return 0\n\nprint(0.2, tong_thuong(mot_luot(0.2)))\n',
      'def thuong(v):\n    return math.exp(-((v - MUC_TIEU) / 0.1) ** 2)\n\ndef tong_thuong(ds_v):\n    G = 0\n    for k in range(len(ds_v)):\n        G += GAMMA ** k * thuong(ds_v[k])\n    return G\n\nfor a in [0.2, 0.4, 0.6]:\n    print(a, round(tong_thuong(mot_luot(a)), 2))\nrobot.stop()\n',
    ),
    py(
      {
        id: 'mang-no-ron',
        nhom: 'Mạng nơ-ron',
        ten: 'Mạng nơ-ron và chính sách điều khiển',
        tom: 'Viết phép tính của một mạng nhỏ rồi cho nó giữ khớp gối.',
        canh: 'treo',
        de: '<p>Mạng trong bài có 2 đầu vào (góc lệch, tốc độ), 2 nơ-ron ẩn và 1 đầu ra (moment gối). Trọng số đã có sẵn.</p><p>Em viết:</p><ol><li><code>lop(x, W, B)</code>: mỗi nơ-ron tính <code>z = B[i] + W[i][0]·x[0] + W[i][1]·x[1]</code>. Trả về danh sách các z.</li><li><code>mang(x)</code>: qua lớp ẩn, áp dụng <code>elu</code> cho từng số, rồi qua lớp ra.</li></ol><p>Mạng đúng thì giữ được gối ở −45 độ.</p>',
        kiem: [
          {
            t: 'Điều khiển gối chỉ bằng moment từ mạng',
            f: (S, n) => S.dich.kp[3] == 0 && S.dich.kd[3] == 0 && n.goi.goc > 200,
          },
          {
            t: 'Giữ gối ở −45 độ, lệch dưới 2 độ',
            f: (S, n) =>
              S.dich.kp[3] == 0 && n.goi.goc > 400 && Math.abs(S.goc[3] / RAD + 45) < 2 && Math.abs(S.tocDo[3]) < 0.05,
          },
        ],
        goi: [
          'Trong lop: lặp i theo số hàng của W, bên trong lặp j theo số phần tử của x rồi cộng dồn W[i][j] * x[j].',
          'an = [elu(z) for z in lop(x, W1, B1)]',
          'Lớp ra không qua elu: return lop(an, W2, B2).',
        ],
        khen: 'Mạng sáu trọng số đã giữ được một khớp.',
      },
      DAU +
        TREO +
        'W1 = [[-40, -1.15],      # nơ-ron ẩn 1\n      [40, 1.15]]        # nơ-ron ẩn 2\nB1 = [0, 0]\nW2 = [[1, -1]]           # nơ-ron ra\nB2 = [0]\n\ndef elu(z):\n    return z if z > 0 else math.exp(z) - 1\n\n',
      'def lop(x, W, B):\n    return [0] * len(W)      # viết lại dòng này\n\ndef mang(x):\n    return [0]               # viết lại dòng này\n\n' +
        (duoi =
          'DICH = math.radians(-45)\nfor lan in range(600):\n    x = [robot.get_joint_position(GOI) - DICH, robot.get_joint_velocity(GOI)]\n    tau = mang(x)[0]\n    robot.set_joint_command(GOI, 0, kp=0, kd=0, torque=tau)\n    robot.wait(0.005)\nprint(round(math.degrees(robot.get_joint_position(GOI)), 1))\n'),
      'def lop(x, W, B):\n    y = []\n    for i in range(len(W)):\n        z = B[i]\n        for j in range(len(x)):\n            z += W[i][j] * x[j]\n        y.append(z)\n    return y\n\ndef mang(x):\n    an = [elu(z) for z in lop(x, W1, B1)]\n    return lop(an, W2, B2)\n\n' +
        duoi,
    ),
    py(
      {
        id: 'ngau-nhien-hoa',
        nhom: 'Độ bền',
        ten: 'Ngẫu nhiên hóa miền mô phỏng',
        tom: 'Chọn Kd chạy được trên nhiều robot hơi khác nhau, không chỉ một.',
        canh: 'treo',
        de: '<p>Hàm <code>thu_mo_hinh(kd, I, kp, tre)</code> mô phỏng một khớp gối và trả về <code>True</code> nếu khớp tới đích mà không vọt lố hay rung. Với robot "chuẩn" (I = 0,0258; Kp = 80; không trễ), bốn trong năm giá trị Kd đều đạt.</p><p>Em viết <code>ti_le(kd)</code>: thử trên 60 robot ngẫu nhiên và trả về phần trăm đạt. Ở mỗi robot:</p><ul><li>nhân riêng <b>kd</b>, <b>I</b>, <b>Kp</b> với <code>random.uniform(0.8, 1.2)</code>;</li><li>độ trễ là <code>random.randint(0, 10)</code> mili giây.</li></ul><p>In mỗi Kd một dòng gồm Kd và phần trăm đạt. Cuối cùng đặt Kd tốt nhất cho gối robot, góc −45 độ.</p>',
        kiem: [
          {
            t: 'In phần trăm đạt của năm giá trị Kd',
            f: (S, n) => {
              const a = dongSo(n).slice(-5);
              return (
                a.length == 5 &&
                a.every(r => r.length >= 2 && giua(-1, r.at(-1), 101)) &&
                a[0].at(-1) < 12 &&
                giua(5, a[1].at(-1), 62) &&
                a[2].at(-1) > 65
              );
            },
          },
          {
            t: 'Có Kd đạt hơn 70 % số robot',
            f: (S, n) => {
              const a = cuoi(n, 5);
              return a.length == 5 && a[3] > 70 && giua(45, a[4], 98);
            },
          },
          {
            t: 'Đặt Kd tốt nhất cho robot',
            f: S =>
              S.trangThai == 'manual' &&
              giua(2.2, S.dich.kd[3], 3.6) &&
              Math.abs(S.goc[3] / RAD + 45) < 2 &&
              Math.abs(S.tocDo[3]) < 0.05,
          },
        ],
        goi: [
          'Lặp 60 lần, mỗi lần gọi thu_mo_hinh với bốn số ngẫu nhiên. Đếm số lần True.',
          'I ngẫu nhiên: 0.0258 * random.uniform(0.8, 1.2).',
          'robot.set_joint_command("left_knee_joint", math.radians(-45), kd=...) rồi chờ 1 giây.',
        ],
        khen: 'Bộ số em chọn chịu được cả những robot em chưa gặp.',
      },
      RD +
        'random.seed(1)\n\ndef thu_mo_hinh(kd, I, kp, tre):\n    dt = 0.001\n    q = v = 0.0\n    cho = [0.0] * (tre + 1)            # moment tới trễ vài mili giây\n    cao = 0\n    for i in range(600):\n        cho.append(kp * (0.14 - q) - kd * v)\n        tau = max(-14, min(14, cho.pop(0)))\n        v += (tau - 0.01 * v) / I * dt\n        q += v * dt\n        cao = max(cao, q)\n        if i > 400 and abs(q - 0.14) > 0.014:\n            return False\n    return cao < 0.14 * 1.2\n\n',
      'for kd in [1.0, 1.5, 2.3, 3, 4]:\n    print(kd, thu_mo_hinh(kd, 0.0258, 80, 0))\n',
      'def ti_le(kd):\n    dat = 0\n    for lan in range(60):\n        I = 0.0258 * random.uniform(0.8, 1.2)\n        kp = 80 * random.uniform(0.8, 1.2)\n        if thu_mo_hinh(kd * random.uniform(0.8, 1.2), I, kp, random.randint(0, 10)):\n            dat += 1\n    return dat / 60 * 100\n\nfor kd in [1.0, 1.5, 2.3, 3, 4]:\n    print(kd, round(ti_le(kd)))\nrobot.set_joint_command("left_knee_joint", math.radians(-45), kd=3)\nrobot.wait(1)\n',
    ),
    py(
      {
        id: 'doc-do-thi',
        nhom: 'Huấn luyện',
        ten: 'Huấn luyện và đọc đồ thị',
        tom: 'Cho máy tự học giữ con lắc ngược rồi tìm mốc nó học xong.',
        de: '<p>Chương trình cho máy tự học giữ một con lắc ngược, là mô hình rút gọn của robot đứng một chân. Mỗi vòng, máy đổi thử hai hệ số và giữ lại nếu điểm không giảm. Điểm là số bước đứng được, nhiều nhất 200.</p><p>Đồ thị thô nhấp nhô nên khó đọc. Em tính <b>trung bình trượt</b> của 10 vòng gần nhất rồi in hai dòng:</p><ol><li>Vòng <b>đầu tiên</b> có trung bình trượt lớn hơn 180.</li><li>Điểm trung bình của <b>10 vòng cuối</b>.</li></ol>',
        kiem: [
          { t: 'Chạy đủ 120 vòng và in đồ thị', f: (S, n) => (n.in.match(/#/g) || []).length > 50 },
          {
            t: 'Tìm đúng vòng đầu tiên vượt mốc 180',
            f: (S, n) => {
              const a = dongSo(n);
              return a.length >= 14 && a.at(-2).length == 1 && giua(MOC - 2, a.at(-2)[0], MOC + 2);
            },
          },
          {
            t: 'In điểm trung bình của 10 vòng cuối',
            f: (S, n) => {
              const a = dongSo(n);
              return a.length >= 14 && a.at(-1).length == 1 && giua(195, a.at(-1)[0], 201);
            },
          },
        ],
        goi: [
          'Trung bình trượt tại vòng i: sum(diem[i - 9:i + 1]) / 10, bắt đầu từ i = 9.',
          'Gặp vòng đầu tiên lớn hơn 180 thì in i rồi break.',
          '10 vòng cuối là diem[-10:].',
        ],
        khen: 'Em đọc được lúc nào máy học xong bằng một con số.',
      },
      RD +
        'random.seed(3)\n\ndef choi(k, c):\n    goc, toc = 0.1, 0.0\n    for buoc in range(200):\n        gia_toc = 33 * goc - k * goc - c * toc + random.gauss(0, 1)\n        toc += gia_toc * 0.02\n        goc += toc * 0.02\n        if abs(goc) > 0.5:               # đổ\n            return buoc\n    return 200\n\nk, c = 0.0, 0.0\ntot = 0\ndiem = []                    # điểm của từng vòng\nfor vong in range(120):\n    k2 = k + random.gauss(0, 4)\n    c2 = c + random.gauss(0, 0.8)\n    d = sum(choi(k2, c2) for i in range(4)) / 4\n    if d >= tot:\n        k, c, tot = k2, c2, d\n    diem.append(d)\n\nfor i in range(0, 120, 10):\n    print(i, round(diem[i]), "#" * round(diem[i] / 10))\n\n',
      '# Tìm vòng đầu tiên có trung bình trượt lớn hơn 180\n\n# Tính điểm trung bình của 10 vòng cuối\n',
      'for i in range(9, 120):\n    if sum(diem[i - 9:i + 1]) / 10 > 180:\n        print(i)\n        break\nprint(round(sum(diem[-10:]) / 10))\n',
    ),
    py(
      {
        id: 'danh-gia-bam-lenh',
        nhom: 'Đánh giá',
        ten: 'Đánh giá chính sách: tốc độ giao và tốc độ đạt',
        tom: 'Đo chính sách khi đi tới, đi ngang và xoay.',
        de: '<p>Chính sách của robot nhận ba lệnh: tới <code>vx</code>, ngang <code>vy</code> (m/s) và xoay <code>wz</code> (rad/s). Hàm <code>do(vx, vy, wz)</code> cho robot đi và trả về ba tốc độ đạt được.</p><p>Em đo ba lệnh: <b>(0.5, 0, 0)</b>, <b>(0, 0.3, 0)</b>, <b>(0, 0, 0.5)</b>. Mỗi lệnh in một dòng gồm <b>tốc độ đạt</b> ở đúng thành phần được giao và <b>sai số phần trăm</b> có dấu.</p>',
        kiem: [
          { t: 'Đo đủ ba lệnh', f: S => S.t > 13 },
          {
            t: 'In đúng tốc độ đạt được',
            f: (S, n) => {
              const a = cuoi(n, 3, -2);
              return S.t > 13 && a.length == 3 && [0.413, 0.23, 0.243].every((v, i) => Math.abs(a[i] - v) < 0.035);
            },
          },
          {
            t: 'In đúng sai số phần trăm',
            f: (S, n) => {
              const a = dongSo(n).slice(-3);
              return (
                S.t > 13 &&
                a.length == 3 &&
                a.every((r, i) => r.length >= 2 && Math.abs(r.at(-1) - (r.at(-2) / [0.5, 0.3, 0.5][i] - 1) * 100) < 1.5)
              );
            },
          },
          VUNG,
        ],
        goi: [
          'kq = do(0.5, 0, 0) trả về ba số, kq[0] là tốc độ tới.',
          'Sai số phần trăm = (đạt − giao) / giao × 100.',
          'Có thể viết for i, lenh in enumerate([...]) rồi lấy kq[i] và lenh[i].',
        ],
        khen: 'Một chính sách có thể tốt ở lệnh này và kém ở lệnh khác.',
      },
      DAU +
        'def do(vx, vy, wz):\n    robot.walk(vx, vy, wz)\n    robot.wait(2)                        # lấy đà\n    x0, y0 = robot.sim.get_position()\n    h0 = robot.get_imu().yaw\n    tien = ngang = quay = 0\n    for lan in range(29):                # đo trong 2,9 giây\n        robot.wait(0.1)\n        x1, y1 = robot.sim.get_position()\n        h = robot.get_imu().yaw\n        quay += math.atan2(math.sin(h - h0), math.cos(h - h0))\n        # đổi quãng đường từ hệ sàn sang hệ thân robot\n        tien += (x1 - x0) * math.cos(h) + (y1 - y0) * math.sin(h)\n        ngang += -(x1 - x0) * math.sin(h) + (y1 - y0) * math.cos(h)\n        x0, y0, h0 = x1, y1, h\n    return tien / 2.9, ngang / 2.9, quay / 2.9\n\n',
      'kq = do(0.5, 0, 0)\nprint(round(kq[0], 3))\n',
      'LENH = [(0.5, 0, 0), (0, 0.3, 0), (0, 0, 0.5)]\nfor i, lenh in enumerate(LENH):\n    kq = do(*lenh)\n    print(round(kq[i], 3), round((kq[i] - lenh[i]) / lenh[i] * 100, 1))\nrobot.stop()\n',
    ),
    py(
      {
        id: 'sim2sim',
        nhom: 'Sim2Sim',
        ten: 'Chuyển sang MuJoCo (Sim2Sim)',
        tom: 'So cấu hình hai phần mềm mô phỏng và tìm những chỗ khác nhau.',
        de: '<p>Hai bảng dưới đây lấy từ mã nguồn dự án: cấu hình lúc huấn luyện trong Isaac Lab và lúc chạy thử trong MuJoCo.</p><ol><li>In mọi mục có giá trị <b>khác nhau</b>, mỗi mục một dòng gồm tên và hai giá trị.</li><li>In một dòng gồm <b>bước chính sách</b> (giây) của hai bên: bước vật lí × decimation.</li><li>Cho robot đi 0,5 m/s trong 6 giây để thấy chính sách vẫn chạy được trong MuJoCo.</li></ol>',
        kiem: [
          {
            t: 'Tìm đủ bốn mục khác nhau, không kể nhầm mục giống nhau',
            f: (S, n) =>
              ['buoc_vat_ly', 'decimation', 'armature', 'gioi_han_goi'].every(t => n.in.includes(t)) &&
              !/action_scale|kp_goi|kd_goi|gyro|so_khung/.test(n.in),
          },
          {
            t: 'In bước chính sách của hai bên',
            f: (S, n) => dongSo(n).some(a => a.length == 2 && a.every(x => Math.abs(x - 0.02) < 1e-6)),
          },
          { t: 'Robot đi 6 giây, được hơn 1,5 m', f: S => S.t > 5.9 && S.viTri[0] > 1.5 },
          VUNG,
        ],
        goi: [
          'Lặp qua các tên: for ten in isaac.',
          'So sánh bằng !=. Nếu khác thì print(ten, isaac[ten], mujoco[ten]).',
          'robot.walk_for(6, 0.5)',
        ],
        khen: 'Bốn chỗ khác nhau, nhưng nhịp ra quyết định vẫn trùng khớp.',
      },
      DAU +
        'isaac = {"buoc_vat_ly": 0.005, "decimation": 4, "action_scale": 0.25,\n         "kp_goi": 80, "kd_goi": 2.3, "armature": 0.00625,\n         "gioi_han_goi": -2.3, "ti_le_gyro": 0.25, "so_khung": 10}\nmujoco = {"buoc_vat_ly": 0.001, "decimation": 20, "action_scale": 0.25,\n          "kp_goi": 80, "kd_goi": 2.3, "armature": 0.01,\n          "gioi_han_goi": -1.57, "ti_le_gyro": 0.25, "so_khung": 10}\n\n',
      '# 1. Tìm các mục khác nhau\n\n# 2. Bước chính sách của hai bên\n\n# 3. Cho robot đi\n',
      'for ten in isaac:\n    if isaac[ten] != mujoco[ten]:\n        print(ten, isaac[ten], mujoco[ten])\nprint(isaac["buoc_vat_ly"] * isaac["decimation"], mujoco["buoc_vat_ly"] * mujoco["decimation"])\nrobot.walk_for(6, 0.5)\n',
    ),
    py(
      {
        id: 'tu-nga-den-di',
        nhom: 'Dự án',
        ten: 'Dự án: Từ ngã đến đi',
        tom: 'Viết bài kiểm tra cuối gồm ít nhất năm phép thử có số đo.',
        de: '<p>Robot của em đã đi từ chỗ sụp xuống tới chỗ tự bước. Dự án này chứng minh điều đó bằng số liệu.</p><p>Phép thử đứng đã viết sẵn. Em thêm ít nhất <b>bốn</b> phép thử: <b>đi tới</b>, <b>đi lùi</b>, <b>đi ngang</b>, <b>xoay tại chỗ</b>. Mỗi phép thử có một số đo và một mốc đạt do em chọn.</p><p>Tự đặt mốc sao cho robot hỏng thì trượt. Mốc "x lớn hơn 0" quá dễ.</p>',
        kiem: [
          { t: 'Có ít nhất năm phép thử', f: (S, n) => (n.in.match(/\bDAT\b/g) || []).length >= 5 },
          {
            t: 'Đã thử tới, lùi, ngang và xoay',
            f: (S, n, X) => X.toi > 0.5 && X.lui > 0.5 && X.ngang > 0.5 && X.quay > 0.5,
          },
          {
            t: 'Mọi phép thử đều đạt',
            f: (S, n) => (n.in.match(/\bDAT\b/g) || []).length >= 5 && !/KHONG DAT/.test(n.in),
          },
          VUNG,
        ],
        goi: [
          'x, y, goc = di(0.5, 0, 0, 5) rồi cham("Toi", x, x > 1).',
          'Đi lùi thì x âm: x < -0.5.',
          'Robot luôn chậm hơn lệnh, nhất là khi xoay. Chạy thử, xem số đo rồi mới chọn mốc.',
        ],
        khen: 'Từ giờ mỗi lần sửa chính sách, em chạy lại bài kiểm tra này.',
      },
      DAU +
        'ket_qua = []\n\ndef cham(ten, so_do, dat):\n    print(ten, round(so_do, 2), "DAT" if dat else "KHONG DAT")\n    ket_qua.append(dat)\n\ndef di(vx, vy, wz, giay):\n    """Trả về quãng x, quãng y (m) và góc xoay (độ)."""\n    x0, y0 = robot.sim.get_position()\n    h = robot.get_imu().yaw\n    quay = 0\n    robot.walk(vx, vy, wz)\n    for lan in range(int(giay * 10)):\n        robot.wait(0.1)\n        h1 = robot.get_imu().yaw\n        quay += math.atan2(math.sin(h1 - h), math.cos(h1 - h))\n        h = h1\n    x1, y1 = robot.sim.get_position()\n    return x1 - x0, y1 - y0, math.degrees(quay)\n\nrobot.walk(0)            # bước tại chỗ\nrobot.wait(3)\nnghieng = abs(math.degrees(robot.get_imu().pitch))\ncham("Dung", nghieng, nghieng < 5)\n',
      '\n# Thêm ít nhất bốn phép thử ở đây\n',
      'x, y, goc = di(0.5, 0, 0, 4)\ncham("Toi", x, x > 1)\nx, y, goc = di(-0.4, 0, 0, 5)\ncham("Lui", x, x < -0.5)\nx, y, goc = di(0, 0.3, 0, 4)\ncham("Ngang", y, y > 0.4)\nx, y, goc = di(0, 0, 0.5, 4)\ncham("Xoay", goc, goc > 30)\nprint(sum(ket_qua), "/", len(ket_qua))\nrobot.stop()\n',
    ),
    py(
      {
        id: 'sim2real',
        nhom: 'Sim2Real',
        ten: 'Khoảng cách giữa mô phỏng và thực tế',
        tom: 'Đo cùng một robot ở hai thế giới rồi tính mức chênh.',
        canh: 'go-ghe',
        de: '<p>Web chưa có số liệu đo trên robot thật. Trong bài này, sân có các <b>gờ cao 8 mm</b> đóng vai "thế giới thật" mà mô phỏng ban đầu không biết tới.</p><p>Trên sàn phẳng, với lệnh 0,4 m/s, robot đi được <b>0,316 m/s</b> và thân rung <b>0,37 độ</b> (độ lệch chuẩn của góc chúi).</p><p>Hàm <code>do()</code> trả về tốc độ và danh sách góc chúi trên sân này. Em in hai dòng:</p><ol><li>Tốc độ và mức chênh so với sàn phẳng (%).</li><li>Độ lệch chuẩn của góc chúi và tỉ số so với sàn phẳng (lần).</li></ol>',
        kiem: [
          { t: 'Đi qua đoạn đường có gờ', f: S => S.viTri[0] > 1.8 },
          {
            t: 'In tốc độ và phần trăm chênh',
            f: (S, n) => {
              const a = dongSo(n).at(-2);
              return (
                a?.length >= 2 && giua(0.27, a.at(-2), 0.34) && Math.abs(a.at(-1) - (a.at(-2) / 0.316 - 1) * 100) < 1
              );
            },
          },
          {
            t: 'In độ lệch chuẩn và tỉ số',
            f: (S, n) => {
              const a = dongSo(n).at(-1);
              return a?.length >= 2 && giua(2.2, a.at(-2), 3.1) && Math.abs(a.at(-1) - a.at(-2) / 0.37) < 0.2;
            },
          },
          VUNG,
        ],
        goi: [
          'Phần trăm chênh = (đo − phẳng) / phẳng × 100.',
          'Độ lệch chuẩn: lấy trung bình tb, rồi căn bậc hai của trung bình các (x − tb)².',
          'Tỉ số = độ lệch chuẩn / 0.37.',
        ],
        khen: 'Tốc độ gần như không đổi, nhưng độ rung thì khác hẳn.',
      },
      DAU +
        'V_PHANG = 0.316       # m/s\nRUNG_PHANG = 0.37     # độ\n\ndef do():\n    robot.walk(0.4)\n    robot.wait(2)\n    x0, y0 = robot.sim.get_position()\n    goc = []\n    for lan in range(290):\n        goc.append(math.degrees(robot.get_imu().pitch))\n        robot.wait(0.02)\n    x1, y1 = robot.sim.get_position()\n    return (x1 - x0) / 5.8, goc\n\n',
      'v, goc = do()\nprint(round(v, 3))\n',
      'v, goc = do()\nprint(round(v, 3), round((v - V_PHANG) / V_PHANG * 100, 1))\ntb = sum(goc) / len(goc)\ns = math.sqrt(sum((x - tb) ** 2 for x in goc) / len(goc))\nprint(round(s, 2), round(s / RUNG_PHANG, 1))\nrobot.stop()\n',
    ),
    {
      id: 'bao-cao-sim2real',
      cap: 'thpt',
      kieu: 'phieu',
      nhom: 'Dự án',
      ten: 'Dự án: Báo cáo khoa học về Sim2Real',
      tom: 'Chọn một câu hỏi, đo, phân tích rồi viết báo cáo ngắn.',
      de: '<p>Làm theo nhóm trong 3 buổi. Chọn <b>một</b> điều kiện khác giữa hai thế giới: sàn trơn, đường gồ ghề, dốc, bậc thềm hoặc tốc độ lệnh.</p><ol><li>Viết giả thuyết có thể kiểm chứng, kèm dự đoán bằng số.</li><li>Đo ở sàn phẳng và ở điều kiện đã chọn. Mỗi bên ít nhất 5 lần, mỗi lần bắt đầu đo ở một thời điểm khác nhau.</li><li>Tính trung bình và độ lệch chuẩn, vẽ biểu đồ.</li><li>Kết luận: số liệu ủng hộ hay bác bỏ giả thuyết?</li></ol><p>Dùng lại chương trình của bài trước. Sân chơi có đủ các loại mặt đường.</p>',
      mo: ['#/san-choi', 'Mở sân chơi mô phỏng'],
      phieu: [
        { q: 'Giả thuyết của nhóm (nếu … thì … vì …):', tu: 1 },
        {
          q: 'Câu nào là giả thuyết kiểm chứng được?',
          ch: [
            'Robot đi trên sàn trơn sẽ tệ hơn',
            'Ma sát giảm từ 1 xuống 0,4 thì tốc độ giảm ít nhất 5 % ở lệnh 0,5 m/s',
            'Sàn trơn rất nguy hiểm',
          ],
          d: 1,
          g: 'Câu này nói rõ thay đổi gì, đo gì và bao nhiêu thì đúng.',
        },
        { q: 'Bảng số liệu: trung bình ± độ lệch chuẩn ở mỗi điều kiện:', tu: 1 },
        {
          q: 'Số liệu bác bỏ giả thuyết của nhóm. Nên làm gì?',
          ch: [
            'Bỏ bớt số đo không hợp',
            'Báo cáo đúng số liệu và tìm cách giải thích',
            'Sửa giả thuyết rồi coi như đã đoán đúng',
          ],
          d: 1,
          g: 'Kết quả ngược với dự đoán vẫn là kết quả có giá trị.',
        },
        { q: 'Kết luận và ít nhất hai hạn chế của thí nghiệm:', tu: 1 },
      ],
      khen: '',
    },
    py(
      {
        id: 'tay-kep',
        nhom: 'Tay máy',
        ten: 'Tải trọng và điểm làm việc của tay kẹp',
        tom: 'Đo chân treo, thay bàn chân bằng cổ tay và tay kẹp, rồi tính cánh tay còn nâng được bao nhiêu.',
        canh: 'treo',
        de: '<p>Cánh tay của MyBimanual dùng lại hông, đùi và cẳng của chân: hông thành <b>vai</b>, gối thành <b>khuỷu</b>. Bàn chân được tháo ra, thay bằng cổ tay và tay kẹp nặng 1,494 kg. Xem cách đổi ở <a href="#/san-choi/kham-pha">trang cấu tạo robot</a>.</p><p>Hàm <code>vuon(vai, khuyu)</code> đo moment của chân đang treo, đổi sang moment của cánh tay, rồi trả về <b>tầm với</b> ngang (m) và <b>moment vai</b> (N·m). Khi lắp thành tay, đùi xoay nửa vòng, nên <b>phía sau của chân là phía trước của tay</b>. Vì vậy chân treo sẽ đưa ra sau.</p><ol><li>Tầm với đang tính tới cổ tay. Sửa <code>tam_voi</code> để tính tới <b>điểm làm việc</b> ở đầu ngón kẹp, xa hơn cổ tay 0,269 m.</li><li>Tính <b>tải trọng còn lại</b> (kg) khi chỉ dùng một nửa giới hạn 17 N·m. In ở cuối mỗi dòng. Số âm nghĩa là riêng cánh tay đã vượt mức cho phép.</li></ol>',
        kiem: [
          { t: 'Đo moment vai ở ba tư thế', f: (S, n) => n.goi.momen >= 3 },
          {
            t: 'Tính tầm với tới đầu ngón kẹp',
            f: (S, n) => {
              const a = dongSo(n).slice(-3);
              return (
                n.goi.momen >= 3 && a.length == 3 && [0.611, 0.43, 0.42].every((x, i) => Math.abs(a[i][0] - x) < 0.02)
              );
            },
          },
          {
            t: 'Tính đúng tải trọng ở cả ba tư thế',
            f: (S, n) => {
              const a = cuoi(n, 3);
              return (
                n.goi.momen >= 3 && a.length == 3 && [-0.12, 0.55, 1.09].every((x, i) => Math.abs(a[i] - x) < 0.12)
              );
            },
          },
        ],
        goi: [
          'Cẳng tay và tay kẹp thẳng hàng, nên tam_voi = co_tay + DAU_KEP * huong.',
          'Moment còn lại cho vật = 17 × 0,5 − moment vai đang dùng.',
          'Vật nặng m ở tầm với L gây moment m × G × L, nên m = moment còn lại / (G × L).',
        ],
        khen: 'Cùng một cánh tay, co lại thì nâng được, vươn hết cỡ thì không.',
      },
      DAU +
        'GIOI_HAN = 17        # N.m, moment lớn nhất của khớp vai\nAN_TOAN = 0.5        # chỉ dùng một nửa giới hạn\nDAU_KEP = 0.269      # m, từ cổ tay tới đầu ngón kẹp\nG = 9.81\n\ndef vuon(vai, khuyu):\n    robot.set_joint_command("left_hip_pitch_joint", math.radians(vai))\n    robot.set_joint_command("left_knee_joint", math.radians(khuyu))\n    robot.wait(2)\n    h = robot.get_joint_position("left_hip_pitch_joint")\n    k = robot.get_joint_position("left_knee_joint")\n    huong = math.sin(h - k)                       # cẳng tay nằm ngang thì bằng 1\n    co_tay = 0.188 * math.sin(h) + 0.154 * huong  # m, từ vai tới cổ tay\n    chan = abs(robot.get_joint_torque("left_hip_pitch_joint"))\n    bo = 0.151 * G * (co_tay + 0.026 * huong)     # tháo bàn chân\n    them = 1.494 * G * (co_tay + 0.090 * huong)   # lắp cổ tay và tay kẹp\n',
      '    tam_voi = co_tay                              # sửa cho tới đầu ngón kẹp\n    return tam_voi, chan - bo + them\n\nfor vai, khuyu in [(90, 0), (45, 0), (0, -80)]:\n    L, mo = vuon(vai, khuyu)\n    print(round(L, 3), round(mo, 2))     # thêm tải trọng vào cuối dòng\n',
      '    tam_voi = co_tay + DAU_KEP * huong\n    return tam_voi, chan - bo + them\n\nfor vai, khuyu in [(90, 0), (45, 0), (0, -80)]:\n    L, mo = vuon(vai, khuyu)\n    tai = (GIOI_HAN * AN_TOAN - mo) / (G * L)\n    print(round(L, 3), round(mo, 2), round(tai, 2))\n',
    ),
    py(
      {
        id: 'tay-dan-tay-theo',
        nhom: 'Tay máy',
        ten: 'Điều khiển từ xa: tay dẫn và tay theo',
        tom: 'Chân trái làm tay dẫn, chân phải làm tay theo, có và không có phản hồi lực.',
        canh: 'treo',
        de: '<p>Cẳng chân <b>trái</b> là tay dẫn, có người đẩy bằng moment 2 N·m. Cẳng chân <b>phải</b> là tay theo, bắt chước góc của tay dẫn. Tay theo gặp vật cản ở −40 độ và không gập thêm được.</p><p>Điều khiển một chiều thì tay dẫn không biết có vật cản. Em thêm <b>phản hồi lực</b>: moment kéo tay dẫn về phía tay theo, tỉ lệ với độ lệch giữa hai tay.</p><p class="kt-ct">luc = phan_hoi · (theo − dan)</p><p>In độ lệch cuối cùng khi <code>phan_hoi</code> bằng <b>0</b> rồi bằng <b>20</b>.</p>',
        kiem: [
          {
            t: 'Không phản hồi: hai tay lệch hơn 40 độ',
            f: (S, n) => {
              const a = cot(n);
              return a.length >= 2 && a.at(-2) > 40;
            },
          },
          {
            t: 'Có phản hồi: lệch dưới 8 độ',
            f: (S, n) => {
              const a = cot(n);
              return a.length >= 2 && a.at(-2) > 40 && giua(0.5, a.at(-1), 8);
            },
          },
        ],
        goi: ['Sửa dòng luc = 0 thành công thức trong đề.', 'In hai lần: thu(0) rồi thu(20).'],
        khen: 'Người cầm tay dẫn giờ cảm thấy vật cản ở phía bên kia.',
      },
      DAU +
        'DAN = "left_knee_joint"       # tay dẫn: người cầm\nTHEO = "right_knee_joint"     # tay theo: làm việc\nVAT_CAN = math.radians(-40)   # tay theo không gập quá góc này\nfor khop in ["left_hip_pitch_joint", "right_hip_pitch_joint", DAN, THEO]:\n    robot.set_joint_command(khop, 0)\nrobot.wait(1)\n\ndef thu(phan_hoi):\n    for lan in range(200):\n        dan = robot.get_joint_position(DAN)\n        theo = robot.get_joint_position(THEO)\n',
      '        luc = 0                          # viết phản hồi lực ở đây\n' +
        (duoi =
          '        robot.set_joint_command(DAN, 0, kp=0, kd=0.5, torque=-2 + luc)\n        robot.set_joint_command(THEO, max(dan, VAT_CAN))\n        robot.wait(0.01)\n    lech = math.degrees(robot.get_joint_position(THEO) - robot.get_joint_position(DAN))\n    robot.set_joint_command(DAN, 0)      # đưa hai tay về chỗ cũ\n    robot.set_joint_command(THEO, 0)\n    robot.wait(1)\n    return lech\n\nprint(round(thu(0), 1))\n'),
      '        luc = phan_hoi * (theo - dan)\n' + duoi + 'print(round(thu(20), 1))\n',
    ),
    py(
      {
        id: 'hoc-bat-chuoc',
        nhom: 'Học máy',
        ten: 'Học bắt chước từ dữ liệu làm mẫu',
        tom: 'Ghi lại cách người lái sửa hướng rồi dạy robot làm theo.',
        de: '<p>Hàm <code>nguoi_day(yaw)</code> đóng vai người lái: thấy robot lệch hướng thì bẻ lái ngược lại, tay hơi run. Chương trình đã ghi 80 cặp số liệu: <code>X</code> là góc lệch, <code>Y</code> là lệnh xoay của người lái.</p><p>Em tìm hệ số K sao cho <b>Y ≈ K·X</b> bằng công thức bình phương tối thiểu:</p><p class="kt-ct">K = (x₁y₁ + x₂y₂ + …) / (x₁² + x₂² + …)</p><p>In K. Sau đó chương trình cho robot tự lái bằng K vừa học và in góc lệch còn lại (độ).</p>',
        kiem: [
          { t: 'In K gần với cách lái của người dạy', f: (S, n) => dongSo(n).some(a => giua(-2.3, a[0], -1.75)) },
          {
            t: 'Robot tự lái, góc lệch cuối cùng dưới 12 độ',
            f: (S, n) => {
              const a = dongSo(n);
              return S.t > 10.5 && a.length >= 2 && giua(-2.3, a.at(-2)[0], -1.75) && Math.abs(a.at(-1)[0]) < 12;
            },
          },
          VUNG,
        ],
        goi: [
          'Tử số: sum(x * y for x, y in zip(X, Y)).',
          'Mẫu số: sum(x * x for x in X).',
          'K phải âm vì người lái bẻ ngược chiều lệch.',
        ],
        khen: 'Robot học được cách lái mà không cần hàm thưởng.',
      },
      RD +
        'random.seed(2)\n\ndef nguoi_day(yaw):\n    return -2 * yaw + random.gauss(0, 0.1)\n\n# 1. Ghi dữ liệu làm mẫu\nX = []       # điều người lái thấy\nY = []       # việc người lái làm\nrobot.walk(0.4, 0, 0.6)\nrobot.wait(1.5)                 # cố ý cho robot lệch hướng\nfor lan in range(80):\n    yaw = robot.get_imu().yaw\n    wz = nguoi_day(yaw)\n    robot.walk(0.4, 0, wz)\n    X.append(yaw)\n    Y.append(wz)\n    robot.wait(0.05)\n\n# 2. Học: tìm K từ X và Y\n',
      'K = 0\nprint(round(K, 2))\n' +
        (duoi =
          '\n# 3. Cho robot tự lái\nrobot.walk(0.4, 0, -0.6)\nrobot.wait(1.5)\nfor lan in range(80):\n    robot.walk(0.4, 0, K * robot.get_imu().yaw)\n    robot.wait(0.05)\nprint(round(math.degrees(robot.get_imu().yaw), 1))\n'),
      'K = sum(x * y for x, y in zip(X, Y)) / sum(x * x for x in X)\nprint(round(K, 2))\n' + duoi,
    ),
  );
  const THU_TU = [
      'vector-chan',
      'dong-hoc-thuan',
      'mo-hinh-robot',
      'tha-khop',
      'con-lac-khop',
      'thoi-gian-roi-rac',
      'dao-dong-tat-dan',
      'kp-kd',
      'sai-so-rms',
      'may-trang-thai',
      'trang-thai-thuong',
      'mang-no-ron',
      'ngau-nhien-hoa',
      'doc-do-thi',
      'giu-thang-bang',
      'bam-huong',
      'danh-gia-bam-lenh',
      'sai-so-toc-do',
      'sim2sim',
      'tu-nga-den-di',
      'sim2real',
      'bao-cao-sim2real',
      'tay-kep',
      'tay-dan-tay-theo',
      'hoc-bat-chuoc',
    ],
    hang = b =>
      ['tieu-hoc', 'thcs', 'thpt'].indexOf(b.cap) * 100 +
      (b.cap != 'thpt' ? 0 : THU_TU.includes(b.id) ? THU_TU.indexOf(b.id) : 50);
  BAILT.sort((a, b) => hang(a) - hang(b));

  Object.assign(THPT, { cot, cuoi });
})();
