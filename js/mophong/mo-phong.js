// Lõi mô phỏng: MuJoCo WASM + policy thật của nhóm. Không đụng tới giao diện nên chạy được cả trong Node (tools/kiem-mo-phong.mjs).
// Chép lại đúng cách làm của kho Mybipedal-deploy:
//   sim_module.cc     mô-men = (góc đích − góc)·Kp + (vận tốc đích − vận tốc)·Kd, mỗi bước 1 ms
//   pd_controller.cc  chuyển tư thế trong 2 giây
//   rl_controller.cc  20 ms nghĩ một lần: 42 quan sát × 10 khung → encoder → actor → 10 góc khớp, qua bộ lọc thông thấp
//   joy_vel_limiter   lệnh tốc độ tăng giảm từ từ
export const KHOP = [
  'left_hip_pitch_joint',
  'left_hip_roll_joint',
  'left_hip_yaw_joint',
  'left_knee_joint',
  'left_ankle_pitch_joint',
  'right_hip_pitch_joint',
  'right_hip_roll_joint',
  'right_hip_yaw_joint',
  'right_knee_joint',
  'right_ankle_pitch_joint',
];
export const DUNG = [-0.2, 0, 0, -0.5, -0.3, -0.2, 0, 0, -0.5, -0.3],
  KP = [80, 80, 30, 80, 50, 80, 80, 30, 80, 50],
  KD = [2.3, 2.3, 1.5, 2.3, 1.8, 2.3, 2.3, 1.5, 2.3, 1.8],
  TAU = [17, 17, 6, 14, 14, 17, 17, 6, 14, 14];
const KHONG = Array(10).fill(0),
  TANG = [0.5, 0.3, 0.5],
  NHIP = 20,
  LICHSU = 10,
  OBS = 42; // TANG: mức tăng tốc độ tối đa mỗi giây (joy_mybipedal.yaml)
// Máy trạng thái (rl_mybipedal_sim.yaml): từ trạng thái nào được sang trạng thái nào. "manual" là phần thêm của web, dùng khi em tự ra lệnh từng khớp.
export const TRUOC = {
  idle: ['zero', 'stand', 'manual'],
  zero: ['idle', 'stand', 'manual'],
  stand: ['zero', 'walk', 'manual'],
  walk: ['stand'],
  manual: ['idle', 'zero', 'stand', 'walk'],
};
export const GIOIHAN = { vx: [-0.6, 0.9], vy: [-0.8, 0.8], wz: [-1, 1] };
const kep = (x, a, b) => (x < a ? a : x > b ? b : x);

/* ---------- các cảnh. Robot xuất phát ở gốc, mặt quay về hướng +x. Đơn vị mét ---------- */
const hop = (x, y, z, dx, dy, dz, them) => ({ p: [x, y, z], s: [dx / 2, dy / 2, dz / 2], ...them }),
  can = (x, y, dx, dy, dz = 0.3) => hop(x, y, dz / 2, dx, dy, dz, { can: 1 });
const doc = (x0, dai, do_, rong = 2) => {
  const r = (do_ * Math.PI) / 180,
    c = Math.cos(r),
    s = Math.sin(r),
    h = 0.04;
  return hop(x0 + (dai / 2) * c + (h / 2) * s, 0, (dai / 2) * s - (h / 2) * c, dai, rong, h, { nghieng: r });
};
const GIA = [
  hop(-0.34, 0, 0.4, 0.04, 0.04, 0.8),
  hop(-0.17, 0, 0.78, 0.38, 0.04, 0.04),
  hop(0, 0, 0.69, 0.012, 0.012, 0.16),
  hop(-0.34, 0, 0.01, 0.3, 0.4, 0.02),
];
// Góc chúi (rad) của giá nghiêng: đứng yên 2 giây, rồi cứ 3 giây nghiêng một lần, đổi phía mỗi lần
const LAC = t => {
  const u = t - 2;
  return u < 0 || u % 3 > 2 ? 0 : (Math.floor(u / 3) % 2 ? -1 : 1) * 0.44 * Math.sin((Math.PI * (u % 3)) / 2);
};
export const CANH = {
  phang: { ten: 'Sân phẳng', mo: 'Sàn phẳng, không vật cản. Nơi tốt nhất để làm quen.' },
  'vat-can': {
    ten: 'Đường vật cản',
    mo: 'Lái robot vòng qua các khối để tới vùng xanh.',
    dich: [4.4, 0, 0.4],
    hop: [can(1.5, -0.35, 0.25, 1.5), can(3, 0.4, 0.25, 1.6), can(2.2, 1.7, 4.6, 0.12), can(2.2, -1.7, 4.6, 0.12)],
  },
  doc: {
    ten: 'Dốc 5 độ',
    mo: 'Lên một con dốc dài 2 m rồi đi trên mặt cao.',
    dich: [3.8, 0, 0.4],
    hop: [
      doc(0.8, 2, 5),
      hop(0.8 + 2 * Math.cos((5 * Math.PI) / 180) + 1, 0, Math.sin((5 * Math.PI) / 180) - 0.06, 2, 2, 0.12),
    ],
  },
  'go-ghe': {
    ten: 'Đường gồ ghề',
    mo: 'Mười hai gờ cao 8 mm nằm ngang đường đi.',
    dich: [4.2, 0, 0.4],
    hop: Array.from({ length: 12 }, (_, i) => hop(0.8 + i * 0.25, 0, 0.004, 0.06, 2, 0.008)),
  },
  bac: {
    ten: 'Bậc thềm 1 cm',
    mo: 'Ba bậc nối nhau, mỗi bậc cao 1 cm.',
    dich: [4, 0, 0.4],
    hop: [hop(2.9, 0, 0.005, 3.6, 2, 0.01), hop(3.3, 0, 0.01, 2.8, 2, 0.02), hop(3.7, 0, 0.015, 2, 2, 0.03)],
  },
  tron: { ten: 'Sàn trơn', mo: 'Ma sát chỉ còn 0,4, giống nền gạch ướt.', maSat: 0.4 },
  'dich-gan': { an: 1, ten: 'Đích gần', mo: '', dich: [1.6, 0, 0.4] },
  tuong: {
    an: 1,
    ten: 'Bức tường',
    mo: '',
    dich: [1, 1.7, 0.6],
    hop: [can(1.75, 0.6, 0.15, 4.4), can(-0.3, 2.9, 4, 0.15)],
  },
  // treo: thân bị giữ ở độ cao này (m), hai chân không chạm sàn. gia: phần chỉ để vẽ, robot không va vào. lac: giá tự nghiêng tới lui
  treo: { an: 1, ten: 'Giá treo', mo: '', treo: 0.44, gia: GIA },
  'treo-lac': { an: 1, ten: 'Giá treo nghiêng', mo: '', treo: 0.44, gia: GIA, lac: 1 },
  'bac-cao': {
    ten: 'Bậc thềm 2,5 cm',
    mo: 'Thử thách khó: chính sách này chưa từng học bước lên bậc, robot thường vấp ngã.',
    dich: [3, 0, 0.4],
    hop: [hop(2.4, 0, 0.0125, 2.8, 2, 0.025)],
  },
};

/* ---------- bộ lọc thông thấp bậc hai (utilities.cc) ---------- */
class Loc {
  constructor(ts, wc = 100) {
    const a = ts * ts * wc * wc,
      b = ts * wc,
      d = 2500 * a + 7071 * b + 10000;
    this.a = (2500 * a) / d;
    this.b = (20000 - 5000 * a) / d;
    this.c = -(2500 * a - 7071 * b + 10000) / d;
  }
  dat(v) {
    this.i1 = this.i2 = this.o1 = this.o2 = v;
  }
  vao(v) {
    const o = this.a * (v + 2 * this.i1 + this.i2) + this.b * this.o1 + this.c * this.o2;
    this.i2 = this.i1;
    this.i1 = v;
    this.o2 = this.o1;
    return (this.o1 = o);
  }
}

/* ---------- mạng nơ-ron: y = ELU(x·W + b) qua từng lớp ---------- */
export class Mang {
  constructor(mo, W) {
    this.lop = mo.lop.map(l => ({
      ...l,
      W: W.subarray(l.w, l.w + l.vao * l.ra),
      B: W.subarray(l.b, l.b + l.ra),
      y: new Float32Array(l.ra),
    }));
  }
  chay(x) {
    for (const { vao, ra, W, B, y, elu } of this.lop) {
      y.set(B);
      for (let i = 0, k = 0; i < vao; i++, k += ra) {
        const v = x[i];
        if (v) for (let j = 0; j < ra; j++) y[j] += v * W[k + j];
      }
      if (elu) for (let j = 0; j < ra; j++) if (y[j] < 0) y[j] = Math.exp(y[j]) - 1;
      x = y;
    }
    return x;
  }
}

const so = (...a) => a.map(x => +x.toFixed(5)).join(' ');
export class MoPhong {
  // lay(ten): trả về Promise<ArrayBuffer> của file mo-hinh/<ten>; M: module MuJoCo đã nạp
  static async nap(M, lay) {
    const chu = async t => new TextDecoder().decode(await lay(t));
    const [xml, mo, W] = await Promise.all([
      chu('mybipedal.xml'),
      chu('policy.json').then(JSON.parse),
      lay('policy.bin').then(b => new Float32Array(b)),
    ]);
    return new MoPhong(M, xml, mo, W);
  }
  constructor(M, xml, mo, W) {
    this.M = M;
    this.xml = xml;
    this.enc = new Mang(mo.encoder, W);
    this.act = new Mang(mo.actor, W);
    this.dt = 0.001;
    this.loc = Array.from({ length: 10 }, () => new Loc(this.dt));
    this.nghe = new Set();
    this.datCanh('phang');
  }
  datCanh(ten) {
    const c = CANH[ten] || CANH.phang,
      M = this.M;
    this.canh = CANH[ten] ? ten : 'phang';
    this.tt = c;
    const g =
      `<geom name="san" type="plane" size="0 0 .1" conaffinity="7" friction="${c.maSat || 1}" priority="1"/>` +
      (c.hop || [])
        .map(
          h =>
            `<geom type="box" pos="${so(...h.p)}" size="${so(...h.s)}"${h.nghieng ? ` euler="0 ${so(-h.nghieng)} 0"` : ''} conaffinity="7" priority="1"/>`,
        )
        .join('');
    const m = M.MjModel.from_xml_string(this.xml.replace('<worldbody>', '<worldbody>' + g)),
      d = new M.MjData(m);
    this.d?.delete();
    this.m?.delete();
    this.m = m;
    this.d = d;
    this.than = {};
    for (const [, t] of this.xml.matchAll(/<body name="([^"]+)"/g))
      this.than[t] = M.mj_name2id(m, M.mjtObj.mjOBJ_BODY.value ?? M.mjtObj.mjOBJ_BODY, t);
    this.datLai();
  }
  datLai(tuThe = DUNG, cao = 0.359) {
    this.M.mj_resetData(this.m, this.d);
    const q = this.d.qpos;
    this.treo = this.tt.treo || 0;
    this.nangThan(this.treo);
    this.dangHa = false;
    q[2] = this.treo || cao;
    for (let i = 0; i < 10; i++) q[7 + i] = tuThe[i];
    this.t = 0;
    this.k = 0;
    this.nga = false;
    this.quangDuong = 0;
    this.lenh = [0, 0, 0];
    this.lenhDich = [0, 0, 0];
    this.day = null;
    this.dich = { p: [...tuThe], v: [...KHONG], t: [...KHONG], kp: [...KP], kd: [...KD] };
    this.M.mj_forward(this.m, this.d);
    this.trangThai = '';
    this.vaoTrangThai('stand', true);
    this.docCamBien();
    this.bao('lai');
  }
  // Hạ robot đang treo xuống sàn (10 cm mỗi giây) rồi thả ra
  ha() {
    if (this.treo) this.dangHa = true;
  }
  // Giữ thân trên giá: đặt lại vị trí thân sau mỗi bước, các khớp vẫn chuyển động theo vật lý
  // Lúc treo, thân được coi như nặng vô cùng (dof_armature): nếu chỉ ép vị trí thì bộ giải tưởng cả robot rơi tự do, hai chân sẽ mất trọng lượng
  nangThan(co) {
    const a = this.m.dof_armature;
    for (let i = 0; i < 6; i++) a[i] = co ? 1e6 : 0;
  }
  giuTreo() {
    const q = this.d.qpos,
      v = this.d.qvel,
      g = this.tt.lac && !this.dangHa ? LAC(this.t) : 0;
    if (this.dangHa) this.treo -= 0.1 * this.dt;
    q[0] = q[1] = 0;
    q[2] = this.treo;
    q[3] = Math.cos(g / 2);
    q[4] = 0;
    q[5] = Math.sin(g / 2);
    q[6] = 0;
    for (let i = 0; i < 6; i++) v[i] = 0;
    const z = t => this.d.xipos[this.than[t] * 3 + 2];
    if (this.dangHa && (Math.min(z('left_ankle_pitch_link'), z('right_ankle_pitch_link')) < 0.0235 || this.treo < 0.1))
      this.nangThan((this.treo = 0));
  }
  bao(ten, x) {
    this.nghe.forEach(f => f(ten, x));
  }
  // Xin đổi trạng thái. Trả về false khi máy trạng thái không cho phép (ví dụ idle sang walk).
  doi(ten) {
    if (ten == this.trangThai) return true;
    if (!TRUOC[ten]?.includes(this.trangThai)) return false;
    this.vaoTrangThai(ten);
    return true;
  }
  vaoTrangThai(ten) {
    const q = this.d.qpos;
    this.trangThai = ten;
    this.pt = 0;
    this.q0 = Array.from({ length: 10 }, (_, i) => q[7 + i]);
    if (ten == 'walk') {
      this.dau = true;
      this.pha = 0;
      this.kw = 0;
      this.a = new Float64Array(10);
      this.aCu = new Float64Array(10);
      this.his = new Float32Array(OBS * LICHSU);
    }
    if (ten == 'manual')
      this.dich = { p: [...this.dich.p], v: [...KHONG], t: [...KHONG], kp: [...this.dich.kp], kd: [...this.dich.kd] };
    this.bao('trang-thai', ten);
  }
  // Ra lệnh một khớp như SetMitCmd của driver Robstride: góc (rad), vận tốc, mô-men cộng thêm, Kp, Kd
  datKhop(i, p, kp = KP[i], kd = KD[i], v = 0, t = 0) {
    if (this.trangThai != 'manual') this.vaoTrangThai('manual');
    const o = this.dich;
    o.p[i] = p;
    o.kp[i] = kep(kp, 0, 500);
    o.kd[i] = kep(kd, 0, 5);
    o.v[i] = v;
    o.t[i] = t;
  }
  datLenh(vx, vy, wz) {
    this.lenhDich = [kep(+vx || 0, ...GIOIHAN.vx), kep(+vy || 0, ...GIOIHAN.vy), kep(+wz || 0, ...GIOIHAN.wz)];
  }
  dayRobot(fx, fy, giay = 0.2) {
    this.day = { fx, fy, den: this.t + giay };
  }
  docCamBien() {
    const s = this.d.sensordata,
      q = this.d.qpos,
      v = this.d.qvel,
      f = this.d.qfrc_actuator,
      [w, x, y, z] = [s[0], s[1], s[2], s[3]];
    this.imu = {
      quat: [w, x, y, z],
      gyro: [s[4], s[5], s[6]],
      acc: [s[13], s[14], s[15]],
      roll: Math.atan2(2 * (w * x + y * z), 1 - 2 * (x * x + y * y)),
      pitch: Math.asin(kep(2 * (w * y - z * x), -1, 1)),
      yaw: Math.atan2(2 * (w * z + x * y), 1 - 2 * (y * y + z * z)),
    };
    this.gz = [-2 * (x * z - w * y), -2 * (y * z + w * x), 2 * (x * x + y * y) - 1];
    this.viTri = [q[0], q[1], q[2]];
    this.vanToc = [v[0], v[1], v[2]];
    this.goc = Array.from({ length: 10 }, (_, i) => q[7 + i]);
    this.tocDo = Array.from({ length: 10 }, (_, i) => v[6 + i]);
    this.momen = Array.from({ length: 10 }, (_, i) => f[6 + i]);
  }
  nghi() {
    const o = (this.o = new Float32Array(OBS)),
      im = this.imu;
    this.pha = (this.pha + 0.8 * NHIP * this.dt) % 1;
    for (let i = 0; i < 3; i++) {
      o[i] = im.gyro[i] * 0.25;
      o[3 + i] = this.gz[i];
    }
    for (let i = 0; i < 10; i++) {
      o[6 + i] = this.goc[i] - DUNG[i];
      o[16 + i] = this.tocDo[i] * 0.05;
      o[26 + i] = this.dau ? 0 : this.aCu[i];
    }
    const f = 2 * Math.PI * this.pha;
    o.set([Math.sin(f), Math.cos(f), 0.8, 0.5, 0.5, 0.12], 36);
    if (this.dau) {
      for (let i = 0; i < 10; i++) this.loc[i].dat(this.goc[i]);
      for (let i = 0; i < LICHSU; i++) this.his.set(o, i * OBS);
      this.dau = false;
    }
    this.his.copyWithin(0, OBS);
    this.his.set(o, OBS * (LICHSU - 1));
    const x = new Float32Array(48),
      e = this.enc.chay(this.his);
    this.uocLuong = [e[0], e[1], e[2]];
    x.set(e);
    for (let i = 0; i < OBS; i++) x[3 + i] = kep(o[i], -100, 100);
    x.set(this.lenh, 45);
    const y = this.act.chay(x);
    for (let i = 0; i < 10; i++) this.a[i] = kep(y[i], -100, 100);
  }
  // Một bước vật lý 1 ms
  buoc() {
    const s = this.trangThai,
      D = this.dich,
      dt = this.dt;
    for (let i = 0; i < 3; i++) this.lenh[i] += kep(this.lenhDich[i] - this.lenh[i], -TANG[i] * dt, TANG[i] * dt);
    if (s == 'walk') {
      if (this.kw++ % NHIP == 0) this.nghi();
      for (let i = 0; i < 10; i++) {
        D.p[i] = this.loc[i].vao(this.a[i] * 0.25 + DUNG[i]);
        D.v[i] = D.t[i] = 0;
        D.kp[i] = KP[i];
        D.kd[i] = KD[i];
        this.aCu[i] = this.a[i];
      }
    } else if (s != 'manual') {
      this.pt = Math.min(1, this.pt + dt / 2);
      const den = s == 'stand' ? DUNG : KHONG;
      for (let i = 0; i < 10; i++) {
        D.p[i] = this.q0[i] * (1 - this.pt) + den[i] * this.pt;
        D.v[i] = D.t[i] = 0;
        D.kp[i] = s == 'idle' ? 0 : KP[i];
        D.kd[i] = s == 'idle' ? 0 : KD[i];
      }
    }
    const c = this.d.ctrl;
    for (let i = 0; i < 10; i++) c[i] = D.t[i] + (D.p[i] - this.goc[i]) * D.kp[i] + (D.v[i] - this.tocDo[i]) * D.kd[i];
    if (this.day) {
      const f = this.d.xfrc_applied,
        b = this.than.base_link * 6,
        on = this.t < this.day.den;
      f[b] = on ? this.day.fx : 0;
      f[b + 1] = on ? this.day.fy : 0;
      if (!on) this.day = null;
    }
    this.M.mj_step(this.m, this.d);
    if (this.treo) this.giuTreo();
    this.t += dt;
    this.k++;
    this.docCamBien();
    this.quangDuong += Math.hypot(this.vanToc[0], this.vanToc[1]) * dt;
    if (!this.nga && this.gz[2] > -0.5) {
      this.nga = true;
      this.bao('nga');
    }
  }
  // Khoảng cách (m) từ tâm robot tới vật cản gần nhất theo hướng goc (rad, 0 là phía trước). Cảm biến ảo: robot thật chưa có.
  khoangCach(goc = 0, xa = 3) {
    const a = this.imu.yaw + goc,
      dx = Math.cos(a),
      dy = Math.sin(a),
      [x, y] = this.viTri;
    let t = xa;
    for (const h of this.tt.hop || []) {
      if (!h.can) continue;
      let a0 = 0,
        a1 = t;
      for (const [o, u, p, s] of [
        [x, dx, h.p[0], h.s[0]],
        [y, dy, h.p[1], h.s[1]],
      ]) {
        if (Math.abs(u) < 1e-9) {
          if (Math.abs(o - p) > s) a1 = -1;
          continue;
        }
        const e = (p - s - o) / u,
          f = (p + s - o) / u;
        a0 = Math.max(a0, Math.min(e, f));
        a1 = Math.min(a1, Math.max(e, f));
      }
      if (a1 >= a0) t = Math.min(t, a0);
    }
    return t;
  }
  toiDich() {
    const d = this.tt.dich;
    return !!d && Math.hypot(this.viTri[0] - d[0], this.viTri[1] - d[1]) < d[2];
  }
  huy() {
    this.d?.delete();
    this.m?.delete();
    this.d = this.m = null;
  }
}
