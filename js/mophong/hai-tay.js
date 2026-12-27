// Lõi mô phỏng robot hai tay MyBimanual: MuJoCo WASM + động học ngược. Không đụng tới giao diện nên chạy được trong Node (tools/kiem-hai-tay.mjs).
// Đây là điều khiển lập trình sẵn, KHÔNG phải policy học tăng cường: kho mybimanual_isaac_lab chưa kèm policy đã huấn luyện.
//   mybimanual.py   Kp, Kd, mô-men tối đa, tư thế sẵn sàng, góc đóng mở tay kẹp
//   place/…/joint_pos_env_cfg.py   kích thước hộp và khối
const KHOP = [
    'hip_pitch_joint',
    'hip_roll_joint',
    'hip_yaw_joint',
    'knee_joint',
    'wrist_pitch_joint',
    'wrist_roll',
    'wrist_yaw',
  ],
  DAU = [1, -1, -1, 1, 1, -1, -1],
  KP = [80, 80, 40, 60, 40, 20, 20],
  KD = [5, 5, 1.5, 5, 2.1, 1.1, 0.95];
// Bàn tay chúi về trước CHUI rad so với phương thẳng đứng. Góc này, tư thế sẵn sàng, độ cao vai và chỗ đặt hộp được dò bằng máy để tay với tới khắp vùng làm việc.
const CHUI = 0.9,
  SAN_SANG = [0, -0.5, -0.48, -1.74, 0.75, 0.1, -0.68];
export const DONG = 1.82,
  BEN = ['left', 'right'],
  KHOI = 0.048;
const HOP = { x: 0.3, y: 0, rong: 0.212, day: 0.005, vach: 0.006, cao: 0.045 },
  LONG = HOP.rong / 2 - HOP.vach - KHOI / 2;
export const VIEC = {
  hop: {
    ten: 'Đặt khối vào hộp',
    mo: 'Gắp hai khối bỏ vào hộp xanh. Mỗi tay lo một khối.',
    hop: 1,
    xong: 'Hai khối đã nằm trong hộp!',
  },
  xep: { ten: 'Xếp chồng', mo: 'Đặt khối này lên trên khối kia. Việc này cần khéo tay hơn.', xong: 'Xếp chồng xong!' },
};
const kep = (x, a, b) => (x < a ? a : x > b ? b : x),
  cheo = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const tuTheTay = v => ({ left: [...v], right: v.map((x, i) => x * DAU[i]) });
// Giải hệ A·x = b (6 ẩn) bằng khử Gauss
function giai(A, b) {
  const n = b.length;
  for (let i = 0; i < n; i++) {
    let p = i;
    for (let k = i + 1; k < n; k++) if (Math.abs(A[k][i]) > Math.abs(A[p][i])) p = k;
    [A[i], A[p]] = [A[p], A[i]];
    [b[i], b[p]] = [b[p], b[i]];
    for (let k = i + 1; k < n; k++) {
      const f = A[k][i] / A[i][i];
      for (let j = i; j < n; j++) A[k][j] -= f * A[i][j];
      b[k] -= f * b[i];
    }
  }
  for (let i = n - 1; i >= 0; i--) {
    for (let j = i + 1; j < n; j++) b[i] -= A[i][j] * b[j];
    b[i] /= A[i][i];
  }
  return b;
}

export class HaiTay {
  constructor(M, xml, viec = 'hop', ngau = Math.random) {
    this.M = M;
    this.xml = xml;
    this.ngau = ngau;
    this.nghe = new Set();
    this.dt = 0.002;
    this.datViec(viec);
  }
  datViec(ten) {
    this.viec = VIEC[ten] ? ten : 'hop';
    const v = VIEC[this.viec],
      h = HOP,
      r = h.rong / 2,
      t = h.vach / 2,
      z = h.day + h.cao / 2,
      vo = 'contype="4" conaffinity="7" friction="1"',
      o = (p, s) => `<geom type="box" pos="${p.join(' ')}" size="${s.join(' ')}" ${vo}/>`;
    this.hop = v.hop
      ? [
          [
            [h.x, 0, h.day / 2],
            [r, r, h.day / 2],
          ],
          [
            [h.x + r - t, 0, z],
            [t, r, h.cao / 2],
          ],
          [
            [h.x - r + t, 0, z],
            [t, r, h.cao / 2],
          ],
          [
            [h.x, r - t, z],
            [r - h.vach, t, h.cao / 2],
          ],
          [
            [h.x, -r + t, z],
            [r - h.vach, t, h.cao / 2],
          ],
        ]
      : [];
    const canh =
      `<geom name="ban" type="plane" size="0 0 .1" ${vo}/>` +
      this.hop.map(x => o(...x)).join('') +
      [0, 1]
        .map(
          i =>
            `<body name="khoi${i}" pos="0 0 1"><freejoint/><geom type="box" size="${KHOI / 2} ${KHOI / 2} ${KHOI / 2}" mass="0.1" contype="4" conaffinity="7" friction="1 .01 .001"/></body>`,
        )
        .join('');
    const M = this.M,
      m = M.MjModel.from_xml_string(this.xml.replace('</worldbody>', canh + '</worldbody>')),
      d = new M.MjData(m),
      d2 = new M.MjData(m);
    this.d?.delete();
    this.d2?.delete();
    this.m?.delete();
    Object.assign(this, { m, d, d2 });
    const id = (l, t) => M.mj_name2id(m, M.mjtObj[l].value ?? M.mjtObj[l], t);
    this.than = {};
    for (const [, t] of (this.xml + canh).matchAll(/<body name="([^"]+)"/g)) this.than[t] = id('mjOBJ_BODY', t);
    this.j = {};
    for (const b of BEN) this.j[b] = [...KHOP, 'gripper'].map(k => id('mjOBJ_JOINT', `${b}_${k}`));
    this.mt = {};
    for (const b of BEN) this.mt[b] = [...KHOP, 'gripper'].map(k => id('mjOBJ_ACTUATOR', `${b}_${k}`));
    this.site = { left: id('mjOBJ_SITE', 'left_tcp'), right: id('mjOBJ_SITE', 'right_tcp') };
    this.gh = {};
    for (const b of BEN) this.gh[b] = this.j[b].map(i => [m.jnt_range[i * 2], m.jnt_range[i * 2 + 1]]);
    this.qk = [0, 1].map(i => m.jnt_qposadr[m.body_jntadr[this.than['khoi' + i]]]);
    this.datLai();
  }
  datLai() {
    const { M, m, d } = this,
      q = d.qpos;
    M.mj_resetData(m, d);
    this.t = this.k = 0;
    this.xong = false;
    this.tuDong = null;
    this.qd = tuTheTay(SAN_SANG);
    this.kepD = { left: 0, right: 0 };
    this.viTri = [0.16, 0, 0.3];
    for (const b of BEN) this.qd[b].forEach((x, i) => (q[this.j[b][i]] = x));
    const n = (a, b) => a + this.ngau() * (b - a);
    [1, -1].forEach((s, i) => {
      const y = n(0.21, 0.26) * s,
        g = n(-0.3, 0.3),
        a = this.qk[i];
      q.set([n(0.23, 0.31), y, KHOI / 2, Math.cos(g / 2), 0, 0, Math.sin(g / 2)], a);
    });
    M.mj_forward(m, d);
    this.nha = {};
    this.dich = {};
    for (const b of BEN) {
      this.dongHoc(b);
      const p = this.tcp(b, this.d2);
      this.nha[b] = [0.27, b == 'left' ? 0.2 : -0.2, 0.14];
      this.dich[b] = { p, g: 0, cham: [...p], gc: 0 };
      this.dich[b].p = [...this.nha[b]];
    }
    this.bao('lai');
  }
  bao(...a) {
    this.nghe.forEach(f => f(...a));
  }
  tcp(b, d = this.d) {
    const i = this.site[b] * 3;
    return [d.site_xpos[i], d.site_xpos[i + 1], d.site_xpos[i + 2]];
  }
  khoi(i) {
    const q = this.d.qpos,
      a = this.qk[i],
      [w, x, y, z] = q.slice(a + 3, a + 7);
    return { p: [q[a], q[a + 1], q[a + 2]], g: Math.atan2(2 * (w * z + x * y), 1 - 2 * (y * y + z * z)) };
  }
  dongHoc(b) {
    const q = this.d2.qpos;
    this.qd[b].forEach((x, i) => (q[this.j[b][i]] = x));
    this.M.mj_kinematics(this.m, this.d2);
  }
  // Một bước động học ngược: đổi góc 7 khớp để đầu ngón tay tới điểm p, bàn tay chúi xuống và xoay góc g. Khớp thừa được kéo nhẹ về tư thế sẵn sàng.
  nguoc(b, p, g) {
    this.dongHoc(b);
    const d = this.d2,
      x = this.tcp(b, d),
      h = this.than[`${b}_gripper_base_1`] * 9,
      R = d.xmat,
      c = Math.cos(g),
      s = Math.sin(g),
      C = Math.cos(CHUI),
      N = Math.sin(CHUI),
      T = [c * C, -s, -c * N, s * C, c, -s * N, N, 0, C],
      e = p.map((v, i) => v - x[i]);
    for (let k = 0; k < 3; k++) {
      const a = [R[h + k], R[h + 3 + k], R[h + 6 + k]],
        t = [T[k], T[3 + k], T[6 + k]];
      cheo(a, t).forEach((v, i) => (e[3 + i] = (e[3 + i] || 0) + v / 2));
    }
    const J = this.j[b].slice(0, 7).map(j => {
      const a = [...d.xaxis.slice(j * 3, j * 3 + 3)],
        o = d.xanchor.slice(j * 3, j * 3 + 3);
      return [
        ...cheo(
          a,
          x.map((v, i) => v - o[i]),
        ),
        ...a,
      ];
    });
    const n0 = tuTheTay(SAN_SANG)[b].map((v, i) => (v - this.qd[b][i]) * 0.05),
      A = [],
      u = e.map((v, r) => v - J.reduce((t, c, i) => t + c[r] * n0[i], 0));
    for (let r = 0; r < 6; r++)
      A.push(Array.from({ length: 6 }, (_, k) => J.reduce((t, c) => t + c[r] * c[k], 0) + (r == k ? 4e-4 : 0)));
    const y = giai(A, u);
    J.forEach((c, i) => {
      const dq = n0[i] + c.reduce((t, v, r) => t + v * y[r], 0);
      this.qd[b][i] = kep(this.qd[b][i] + kep(dq, -0.08, 0.08), ...this.gh[b][i]);
    });
  }
  // Lái tay b: dời đích đi một đoạn (m), xoay một góc (rad), luôn giữ trong vùng với tới và không cho hai tay va nhau
  doi(b, dx, dy, dz, dg = 0) {
    const o = this.dich[b],
      s = b == 'left' ? 1 : -1,
      kia = this.dich[b == 'left' ? 'right' : 'left'].p;
    o.p[0] = kep(o.p[0] + dx, 0.21, 0.38);
    o.p[1] = s * kep(s * (o.p[1] + dy), -0.05, 0.3);
    if (s * (o.p[1] - kia[1]) < 0.21) o.p[1] = kia[1] + 0.21 * s;
    o.p[2] = kep(o.p[2] + dz, 0.018, 0.16);
    o.g = kep(o.g + dg, -0.5, 0.5);
  }
  // Đỡ người lái: khi tay trống ở gần một khối thì tự xoay bàn tay cho song song với mặt khối
  nanThang(b) {
    const o = this.dich[b],
      q = Math.PI / 2;
    if (this.kepD[b]) return;
    let g = 0;
    for (const i of [0, 1]) {
      const k = this.khoi(i);
      if (Math.hypot(k.p[0] - o.p[0], k.p[1] - o.p[1]) < 0.07) g = kep(k.g - Math.round(k.g / q) * q, -0.5, 0.5);
    }
    o.g = g;
  }
  kepTay(b, dong = !this.kepD[b]) {
    this.kepD[b] = dong ? DONG : 0;
  }
  trongHop(i) {
    const { p } = this.khoi(i);
    return (
      !!this.hop.length &&
      Math.abs(p[0] - HOP.x) < LONG + 0.005 &&
      Math.abs(p[1]) < LONG + 0.005 &&
      p[2] < KHOI / 2 + HOP.day + 0.01
    );
  }
  dangGiu(b) {
    return this.kepD[b] > 0 && this.d.qpos[this.j[b][7]] < DONG - 0.15 && [0, 1].some(i => this.gan(b, i) < 0.03);
  }
  gan(b, i) {
    const t = this.tcp(b),
      { p } = this.khoi(i);
    return Math.hypot(t[0] - p[0], t[1] - p[1], t[2] - p[2]);
  }
  daXong() {
    if (VIEC[this.viec].hop) return [0, 1].every(i => this.trongHop(i)) && BEN.every(b => !this.kepD[b]);
    const [a, b] = [0, 1].map(i => this.khoi(i).p),
      z = Math.abs(a[2] - b[2]);
    return (
      Math.abs(z - KHOI) < 0.004 && Math.hypot(a[0] - b[0], a[1] - b[1]) < KHOI / 2 && BEN.every(b => !this.kepD[b])
    );
  }
  // Tự làm: danh sách việc nhỏ [tay, điểm đến, góc, đóng tay, lời]; mỗi việc xong khi tay tới nơi và chờ đủ lâu
  batDau() {
    const gap = (b, i, den, z) => {
      const { p, g } = this.khoi(i),
        q = Math.PI / 2,
        a = g - Math.round(g / q) * q,
        tay = b == 'left' ? 'Tay trái' : 'Tay phải',
        n = this.nha[b];
      return [
        [b, [p[0], p[1], 0.1], a, 0, `${tay}: đưa tới phía trên khối`],
        [b, [p[0], p[1], 0.02], a, 0, `${tay}: hạ xuống`],
        [b, [p[0], p[1], 0.02], a, 1, `${tay}: kẹp lại`, 0.7],
        [b, [p[0], p[1], 0.13], a, 1, `${tay}: nhấc lên`],
        [b, [...den, 0.14], 0, 1, `${tay}: đưa tới đích`],
        [b, [...den, z], 0, 1, `${tay}: hạ xuống`, 0.2],
        [b, [...den, z], 0, 0, `${tay}: thả ra`, 0.5],
        [b, [...den, 0.14], 0, 0, `${tay}: rút tay lên`],
        [b, [...n], 0, 0, `${tay}: về chỗ`],
      ];
    };
    const gapDuoc = i => (this.khoi(i).p[1] > 0 ? 'left' : 'right');
    let v = [];
    this.dich.left.p = [...this.nha.left];
    this.dich.right.p = [...this.nha.right];
    this.kepD = { left: 0, right: 0 };
    if (VIEC[this.viec].hop)
      [0, 1].forEach(i => {
        if (!this.trongHop(i)) {
          const b = gapDuoc(i);
          v.push(...gap(b, i, [HOP.x, b == 'left' ? 0.045 : -0.045], 0.03));
        }
      });
    else if (!this.daXong()) {
      const c = [0.29, 0];
      v = [...gap(gapDuoc(0), 0, c, 0.021), ...gap(gapDuoc(1), 1, c, 0.021 + KHOI)];
    }
    this.tuDong = v.length ? { v, i: 0, cho: 0 } : null;
    this.bao('tu-dong', this.tuDong?.v[0][4]);
  }
  dungTuDong() {
    if (this.tuDong) {
      this.tuDong = null;
      this.bao('tu-dong', '');
    }
  }
  buocTuDong(dt) {
    const a = this.tuDong,
      [b, p, g, k, , cho = 0.1] = a.v[a.i],
      o = this.dich[b];
    o.p = [...p];
    o.g = g;
    this.kepD[b] = k ? DONG : 0;
    const t = this.tcp(b),
      lech = Math.hypot(...p.map((x, i) => x - t[i]));
    a.lau = (a.lau || 0) + dt;
    if (lech < (k ? 0.014 : 0.008) || a.lau > 6) a.cho += dt;
    if (a.cho >= cho) {
      a.cho = a.lau = 0;
      if (++a.i >= a.v.length) this.dungTuDong();
      else this.bao('tu-dong', a.v[a.i][4]);
    }
  }
  // Một bước vật lý 2 ms. Cứ 20 ms tính động học ngược một lần.
  buoc() {
    const { M, m, d, dt } = this;
    if (this.k % 10 == 0) {
      const T = 0.02;
      if (this.tuDong) this.buocTuDong(T);
      for (const b of BEN) {
        const o = this.dich[b],
          e = o.p.map((x, i) => x - o.cham[i]),
          l = Math.hypot(...e),
          v = Math.min(1, (0.28 * T) / (l || 1));
        o.cham = o.cham.map((x, i) => x + e[i] * v);
        o.gc += kep(o.g - o.gc, -1.6 * T, 1.6 * T);
        for (let i = 0; i < 2; i++) this.nguoc(b, o.cham, o.gc);
      }
      if (!this.xong && this.t > 0.5 && this.daXong()) {
        this.xong = true;
        this.bao('xong');
      }
    }
    const q = d.qpos,
      v = d.qvel,
      c = d.ctrl,
      n = d.qfrc_bias;
    for (const b of BEN) {
      const J = this.j[b],
        U = this.mt[b];
      for (let i = 0; i < 7; i++) {
        const j = J[i];
        c[U[i]] = (this.qd[b][i] - q[j]) * KP[i] - v[j] * KD[i] + n[j];
      }
      const j = J[7];
      c[U[7]] = kep((this.kepD[b] - q[j]) * 5 - v[j] * 0.45, -1, 1);
    }
    M.mj_step(m, d);
    this.t += dt;
    this.k++;
  }
  huy() {
    this.d?.delete();
    this.d2?.delete();
    this.m?.delete();
    this.d = this.d2 = this.m = null;
  }
}
