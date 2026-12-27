// Bộ khối lệnh robot cho Blockly. Mỗi khối sinh ra đúng lệnh Python của myrobot_sdk, để học sinh chuyển dần sang gõ tay.
// napKhoi() tải Blockly khi cần (js/lib/blockly/, khoảng 0,9 MB). KHOIROBOT.bang(cấp) trả về bảng khối cho từng cấp.
(() => {
  const goc = document.currentScript.src.replace(/js\/lap-trinh\/khoi-robot\.js.*$/, ''),
    tep = u =>
      new Promise((ok, hong) => {
        const s = document.createElement('script');
        s.src = goc + 'js/lib/blockly/' + u;
        s.onload = ok;
        s.onerror = () => hong(Error('Không tải được ' + u));
        document.head.append(s);
      });
  let tai = null;
  window.napKhoi = () =>
    (tai =
      tai ||
      tep('blockly.min.js')
        .then(() => tep('python_compressed.js'))
        .then(() => tep('vi.js'))
        .then(khai)
        .catch(e => {
          tai = null;
          throw e;
        }));
  const KHOPV = [
    ['hông trước sau trái', 'left_hip_pitch_joint'],
    ['hông sang bên trái', 'left_hip_roll_joint'],
    ['hông xoay trái', 'left_hip_yaw_joint'],
    ['gối trái', 'left_knee_joint'],
    ['cổ chân trái', 'left_ankle_pitch_joint'],
    ['hông trước sau phải', 'right_hip_pitch_joint'],
    ['hông sang bên phải', 'right_hip_roll_joint'],
    ['hông xoay phải', 'right_hip_yaw_joint'],
    ['gối phải', 'right_knee_joint'],
    ['cổ chân phải', 'right_ankle_pitch_joint'],
  ];
  const MAU = { di: '#2f6fb3', cam: '#1c7f86', khop: '#6b57b5', dk: '#b8650f', sim: '#5b6b7d' };
  const so = (name, value, min, max, precision) => ({ type: 'field_number', name, value, min, max, precision }),
    chon = (name, options) => ({ type: 'field_dropdown', name, options }),
    vao = (name, check = 'Number') => ({ type: 'input_value', name, check });
  function khai() {
    window.Blockly.Scrollbar.scrollbarThickness = 10;
    window.Blockly.Msg.TEXT_PRINT_TITLE = 'in ra màn hình %1'; // sửa lỗi chính tả của bản dịch gốc
    const B = window.Blockly,
      P = window.python.pythonGenerator,
      O = window.python.Order,
      cau = (type, message0, args0, colour, them) => ({
        type,
        message0,
        args0,
        colour,
        previousStatement: null,
        nextStatement: null,
        inputsInline: true,
        ...them,
      }),
      gt = (type, message0, args0, colour, output = 'Number', them) => ({
        type,
        message0,
        args0,
        colour,
        output,
        inputsInline: true,
        ...them,
      });
    B.defineBlocksWithJsonArray([
      cau('rb_tien', 'đi tới %1 giây', [so('N', 2, 0.5, 30, 0.5)], MAU.di),
      cau('rb_lui', 'đi lùi %1 giây', [so('N', 2, 0.5, 30, 0.5)], MAU.di),
      cau(
        'rb_ngang',
        'bước ngang sang %1 %2 giây',
        [
          chon('H', [
            ['trái', '0.2'],
            ['phải', '-0.2'],
          ]),
          so('N', 2, 0.5, 30, 0.5),
        ],
        MAU.di,
      ),
      cau(
        'rb_xoay',
        'xoay sang %1 %2 độ',
        [
          chon('H', [
            ['trái', '1'],
            ['phải', '-1'],
          ]),
          so('G', 90, 5, 360, 5),
        ],
        MAU.di,
      ),
      cau('rb_dung', 'dừng lại %1 giây', [so('N', 1, 0.5, 30, 0.5)], MAU.di),
      {
        type: 'rb_neucan',
        message0: 'nếu phía trước có vật cản gần hơn %1 m',
        args0: [so('D', 0.8, 0.3, 3, 0.1)],
        message1: 'thì %1',
        args1: [{ type: 'input_statement', name: 'A' }],
        message2: 'còn không %1',
        args2: [{ type: 'input_statement', name: 'B' }],
        previousStatement: null,
        nextStatement: null,
        colour: MAU.dk,
      },
      // Khối riêng của Tiểu học, dùng với cảnh robot treo trên giá
      cau('rb_cho', 'chờ %1 giây', [so('N', 1, 0.5, 30, 0.5)], MAU.dk),
      cau(
        'rb_gap',
        'gập %1 %2',
        [
          chon('K', [
            ['hông', 'hip'],
            ['gối', 'knee'],
            ['cổ chân', 'ankle'],
          ]),
          chon('B', [
            ['trái', 'left'],
            ['phải', 'right'],
          ]),
        ],
        MAU.khop,
      ),
      cau(
        'rb_dongco',
        '%1 động cơ ở %2',
        [
          chon('T', [
            ['bật', 'True'],
            ['tắt', 'False'],
          ]),
          chon('K', [
            ['hông', 'hip'],
            ['gối', 'knee'],
            ['cổ chân', 'ankle'],
            ['mọi chỗ', 'all'],
          ]),
        ],
        MAU.khop,
      ),
      cau('rb_ha', 'hạ robot xuống sàn', [], MAU.sim),
      cau(
        'rb_dang',
        'chọn dáng %1',
        [
          chon('D', [
            ['thẳng chân', 'straight'],
            ['ngồi thấp', 'low'],
            ['chân trước chân sau', 'split'],
          ]),
        ],
        MAU.khop,
      ),
      cau(
        'rb_day',
        'đẩy robot từ %1',
        [
          chon('H', [
            ['phía trước', 'front'],
            ['phía sau', 'back'],
            ['bên trái', 'left'],
            ['bên phải', 'right'],
          ]),
        ],
        MAU.sim,
      ),
      cau(
        'rb_buoc',
        '%1 chân %2',
        [
          chon('P', [
            ['nhấc', 'lift'],
            ['đưa', 'swing'],
            ['đặt', 'place'],
          ]),
          chon('B', [
            ['trái', 'left'],
            ['phải', 'right'],
          ]),
        ],
        MAU.khop,
      ),
      {
        type: 'rb_neunghieng',
        message0: 'nếu robot nghiêng hơn %1 độ',
        args0: [so('D', 10, 1, 90, 1)],
        message1: 'thì %1',
        args1: [{ type: 'input_statement', name: 'A' }],
        message2: 'còn không %1',
        args2: [{ type: 'input_statement', name: 'B' }],
        previousStatement: null,
        nextStatement: null,
        colour: MAU.dk,
      },
      cau('rb_noi', 'nói %1', [{ type: 'field_input', name: 'T', text: 'Xin chào!' }], MAU.sim),
      cau('rb_walk', 'đi với tốc độ tiến %1 ngang %2 m/s, xoay %3 rad/s', [vao('VX'), vao('VY'), vao('WZ')], MAU.di),
      cau('rb_stop', 'dừng tại chỗ', [], MAU.di),
      cau('rb_wait', 'chờ %1 giây', [vao('S')], MAU.dk),
      cau(
        'rb_mode',
        'chuyển trạng thái %1',
        [
          chon('M', [
            ['đứng', 'stand'],
            ['đi', 'walk'],
            ['duỗi thẳng', 'zero'],
            ['thả lỏng', 'idle'],
          ]),
        ],
        MAU.di,
      ),
      {
        type: 'rb_mai',
        message0: 'lặp mãi %1',
        args0: [{ type: 'input_statement', name: 'A' }],
        previousStatement: null,
        colour: MAU.dk,
      },
      gt(
        'rb_imu',
        '%1 (độ)',
        [
          chon('T', [
            ['độ chúi trước', 'pitch'],
            ['độ nghiêng bên', 'roll'],
            ['hướng mặt', 'yaw'],
          ]),
        ],
        MAU.cam,
      ),
      gt(
        'rb_dist',
        'khoảng cách tới vật cản %1 (m)',
        [
          chon('G', [
            ['phía trước', '0'],
            ['bên trái', '90'],
            ['bên phải', '-90'],
          ]),
        ],
        MAU.cam,
      ),
      gt(
        'rb_joy',
        'tay cầm: tốc độ %1',
        [
          chon('T', [
            ['tiến', 'vx'],
            ['ngang', 'vy'],
            ['xoay', 'wz'],
          ]),
        ],
        MAU.cam,
      ),
      gt('rb_goc', 'góc khớp %1 (độ)', [chon('K', KHOPV)], MAU.cam),
      gt('rb_mm', 'mô-men khớp %1 (N·m)', [chon('K', KHOPV)], MAU.cam),
      gt('rb_time', 'thời gian (giây)', [], MAU.cam),
      gt('rb_nga', 'robot đã ngã', [], MAU.cam, 'Boolean'),
      cau('rb_khop', 'đặt khớp %1 tới %2 độ', [chon('K', KHOPV), vao('G')], MAU.khop),
      cau('rb_goi', 'chùng gối cả hai chân %1 độ', [vao('G')], MAU.khop),
    ]);
    const F = P.forBlock,
      v = (b, n, d = '0') => P.valueToCode(b, n, O.NONE) || d,
      tt = (s, o = O.FUNCTION_CALL) => [s, o],
      than = (b, n) => P.statementToCode(b, n) || P.INDENT + 'pass\n',
      f = (b, n) => b.getFieldValue(n);
    F.rb_tien = b => `robot.walk_for(${f(b, 'N')}, 0.3)\n`;
    F.rb_lui = b => `robot.walk_for(${f(b, 'N')}, -0.3)\n`;
    F.rb_ngang = b => `robot.walk_for(${f(b, 'N')}, 0, ${f(b, 'H')})\n`;
    F.rb_xoay = b => `robot.turn(${f(b, 'H') * f(b, 'G')})\n`;
    F.rb_dung = b => `robot.stop()\nrobot.wait(${f(b, 'N')})\n`;
    F.rb_neucan = b =>
      `if robot.sim.get_distance() < ${f(b, 'D')}:\n${than(b, 'A')}` +
      (b.getInputTargetBlock('B') ? `else:\n${than(b, 'B')}` : '');
    F.rb_noi = b => `print(${P.quote_(f(b, 'T'))})\n`;
    F.rb_walk = b => `robot.walk(${v(b, 'VX')}, ${v(b, 'VY')}, ${v(b, 'WZ')})\n`;
    F.rb_stop = () => 'robot.stop()\n';
    F.rb_wait = b => `robot.wait(${v(b, 'S', '0.1')})\n`;
    F.rb_mode = b => `robot.set_mode("${f(b, 'M')}")\n`;
    F.rb_mai = b => `while True:\n${than(b, 'A')}`;
    F.rb_imu = b => tt(`math.degrees(robot.get_imu().${f(b, 'T')})`);
    F.rb_dist = b => tt(`robot.sim.get_distance(${f(b, 'G') == '0' ? '' : f(b, 'G')})`);
    F.rb_joy = b => tt(`robot.get_joystick_command().${f(b, 'T')}`, O.MEMBER);
    F.rb_goc = b => tt(`math.degrees(robot.get_joint_position("${f(b, 'K')}"))`);
    F.rb_mm = b => tt(`robot.get_joint_torque("${f(b, 'K')}")`);
    F.rb_time = () => tt('robot.get_time()');
    F.rb_nga = () => tt('robot.is_fallen()');
    F.rb_khop = b => `robot.set_joint_command("${f(b, 'K')}", math.radians(${v(b, 'G')}))\n`;
    F.rb_goi = b => {
      const h = P.provideFunction_('bend_knees', [
        `def ${P.FUNCTION_NAME_PLACEHOLDER_}(degrees):`,
        '    a = math.radians(degrees)',
        '    for side in ("left", "right"):',
        '        robot.set_joint_command(side + "_hip_pitch_joint", -a / 2)',
        '        robot.set_joint_command(side + "_knee_joint", -a)',
        '        robot.set_joint_command(side + "_ankle_pitch_joint", -a / 2)',
      ]);
      return `${h}(${v(b, 'G')})\n`;
    };
    const ham = (ten, dong) =>
      P.provideFunction_(
        ten,
        dong.map((d, i) => (i ? d : d.replace('TEN', P.FUNCTION_NAME_PLACEHOLDER_))),
      );
    F.rb_cho = b => `robot.wait(${f(b, 'N')})\n`;
    F.rb_ha = () => 'robot.sim.lower()\nrobot.wait(2.5)\n';
    F.rb_gap = b =>
      `robot.set_joint_command("${f(b, 'B')}_${{ hip: 'hip_pitch', knee: 'knee', ankle: 'ankle_pitch' }[f(b, 'K')]}_joint", ${{ hip: -1.1, knee: -1.4, ankle: 0.4 }[f(b, 'K')]})\nprint("${b.getField('K').getText()} ${b.getField('B').getText()}")\nrobot.wait(1)\n`;
    F.rb_dongco = b =>
      `${ham('motors', ['def TEN(part, on):', '    stand = {"hip_pitch": -0.2, "hip_roll": 0, "hip_yaw": 0, "knee": -0.5, "ankle_pitch": -0.3}', '    for side in ("left", "right"):', '        for name, angle in stand.items():', '            if part == "all" or name.startswith(part):', '                joint = side + "_" + name + "_joint"', '                if on:', '                    robot.set_joint_command(joint, angle)', '                else:', '                    robot.set_joint_command(joint, angle, kp=0, kd=0)', '    robot.wait(0.5)'])}("${f(b, 'K')}", ${f(b, 'T')})\n`;
    const TUTHE = ham =>
      ham('legs', [
        'def TEN(side, hip, knee, ankle):',
        '    robot.set_joint_command(side + "_hip_pitch_joint", hip)',
        '    robot.set_joint_command(side + "_knee_joint", knee)',
        '    robot.set_joint_command(side + "_ankle_pitch_joint", ankle)',
      ]);
    F.rb_dang = b => {
      const l = TUTHE(ham),
        [t, p] = {
          straight: ['-0.03, -0.07, -0.03', '-0.03, -0.07, -0.03'],
          low: ['-0.7, -1.4, -0.7', '-0.7, -1.4, -0.7'],
          split: ['-0.55, -0.5, 0.05', '0.15, -0.44, -0.59'],
        }[f(b, 'D')];
      return `${l}("left", ${t})\n${l}("right", ${p})\nrobot.wait(1)\n`;
    };
    F.rb_day = b =>
      `robot.sim.push(${{ front: '-13, 0', back: '13, 0', left: '0, -22', right: '0, 22' }[f(b, 'H')]})\nrobot.wait(2)\n`;
    F.rb_buoc = b => {
      const l = TUTHE(ham),
        P1 = f(b, 'P'),
        s = f(b, 'B'),
        k = s == 'left' ? 'right' : 'left';
      return `print("${b.getField('P').getText()} chân ${b.getField('B').getText()}")\n${l}("${s}", ${{ lift: '-0.7, -1.2, -0.4', swing: '-0.8, -0.6, -0.1', place: '-0.55, -0.5, 0.05' }[P1]})\n${P1 == 'place' ? `${l}("${k}", 0.15, -0.44, -0.59)\n` : ''}robot.wait(1)\n`;
    };
    F.rb_neunghieng = b =>
      `if ${ham('tilt', ['def TEN():', '    imu = robot.get_imu()', '    return math.degrees(max(abs(imu.pitch), abs(imu.roll)))'])}() > ${f(b, 'D')}:\n${than(b, 'A')}` +
      (b.getInputTargetBlock('B') ? `else:\n${than(b, 'B')}` : '');
    P.INDENT = '    ';
    P.addReservedWords('robot,math');
  }
  const S = x => ({ shadow: { type: 'math_number', fields: { NUM: x } } }),
    k = (type, inputs, fields) => ({ kind: 'block', type, inputs, fields });
  const NHOM = {
    di: [k('rb_walk', { VX: S(0.3), VY: S(0), WZ: S(0) }), k('rb_stop'), k('rb_mode'), k('rb_tien'), k('rb_xoay')],
    cam: [k('rb_joy'), k('rb_imu'), k('rb_dist'), k('rb_goc'), k('rb_mm'), k('rb_time'), k('rb_nga')],
    khop: [k('rb_khop', { G: S(-30) }), k('rb_goi', { G: S(40) })],
    dk: [
      k('rb_mai'),
      k('controls_repeat', {}, { TIMES: 4 }),
      k('controls_if'),
      k('controls_ifelse'),
      k('controls_whileUntil'),
      k('rb_wait', { S: S(0.1) }),
    ],
    tinh: [
      k('math_number'),
      k('math_arithmetic', { A: S(1), B: S(1) }),
      k('logic_compare', { A: S(0), B: S(0) }),
      k('logic_operation'),
      k('logic_negate'),
      k('math_single'),
    ],
    noi: [k('rb_noi'), k('text_print', { TEXT: { shadow: { type: 'text', fields: { TEXT: 'abc' } } } })],
  };
  // Viết chương trình khối ngắn gọn: [kiểu, {trường}, {cổng: số | [khối] | [[khối], ...]}]
  const mot = ([type, fields, cong]) => ({
      type,
      fields,
      inputs:
        cong &&
        Object.fromEntries(
          Object.entries(cong).map(([n, x]) => [
            n,
            typeof x == 'number' ? S(x) : { block: Array.isArray(x[0]) ? chuoi(x) : mot(x) },
          ]),
        ),
    }),
    chuoi = ds =>
      ds.reduceRight((sau, x) => {
        const b = mot(x);
        if (sau) b.next = { block: sau };
        return b;
      }, null);
  window.KHOIROBOT = {
    dungSan: ds => (ds?.length ? { blocks: { languageVersion: 0, blocks: [{ ...chuoi(ds), x: 24, y: 24 }] } } : null),
    // bo: chỉ hiện các khối này (bài Tiểu học)
    bang: (cap, bo) =>
      bo
        ? { kind: 'flyoutToolbox', contents: bo.map(t => k(t, {}, t == 'controls_repeat' ? { TIMES: 4 } : undefined)) }
        : cap == 'tieu-hoc'
          ? {
              kind: 'flyoutToolbox',
              contents: [
                k('rb_tien'),
                k('rb_lui'),
                k('rb_xoay'),
                k('rb_ngang'),
                k('rb_dung'),
                k('controls_repeat', {}, { TIMES: 4 }),
                k('rb_neucan'),
                k('rb_noi'),
              ],
            }
          : {
              kind: 'categoryToolbox',
              contents: [
                ['Đi', 'di', MAU.di],
                ['Cảm biến', 'cam', MAU.cam],
                ['Khớp', 'khop', MAU.khop],
                ['Điều khiển', 'dk', MAU.dk],
                ['Tính toán', 'tinh', '#3f7d4e'],
                ['In ra', 'noi', MAU.sim],
              ]
                .map(([name, n, colour]) => ({ kind: 'category', name, colour, contents: NHOM[n] }))
                .concat({ kind: 'category', name: 'Biến', colour: '#a5425b', custom: 'VARIABLE' }),
            },
    // Đổi khối thành Python. danhDau: chèn thêm lệnh báo khối đang chạy để tô sáng
    python(ws, danhDau) {
      const P = window.python.pythonGenerator;
      P.STATEMENT_PREFIX = danhDau ? '__khoi__(%1)\n' : null;
      const ma = P.workspaceToCode(ws).trim();
      P.STATEMENT_PREFIX = null;
      return `import math\nimport myrobot_sdk as robot\n\n${ma}\n`;
    },
  };
})();
