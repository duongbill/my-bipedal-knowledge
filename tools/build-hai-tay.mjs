// Tạo mô hình robot hai tay cho sân chơi từ kho mybimanual_isaac_lab (Apache-2.0). Chạy sau tools/build-mo-hinh.mjs.
//   npm i --no-save meshoptimizer
//   node tools/build-hai-tay.mjs [kho mybimanual_isaac_lab] [kho Mybipedal-deploy]
// Kết quả: hai-tay.json + hai-tay.bin (chỉ gồm chi tiết mới: cổ tay, tay kẹp) và mybimanual.xml (MJCF)
// Khung từ thân đến cẳng giống hệt robot hai chân nên không chép lại: hai-tay.json ghi phép xoay và dời [R 9 số, t 3 số] đưa lưới của robot.bin vào chỗ trên tay.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
const goc = path.resolve(import.meta.dirname, '..'),
  khoT = path.resolve(process.argv[2] || path.join(goc, '../mybimanual_isaac_lab')),
  khoC = path.resolve(process.argv[3] || path.join(goc, '../Mybipedal-deploy'));
const { MeshoptSimplifier: Rut } = await import(
  pathToFileURL(createRequire(path.join(process.env.THU_VIEN || goc, 'x.js')).resolve('meshoptimizer')).href
);
await Rut.ready;
const ra = path.join(goc, 'mo-hinh'),
  T = path.join(khoT, 'src/mybimanual_isaac_lab/tasks/manager_based/manipulation/assets/Mybimanual'),
  luoiC = path.join(khoC, 'src/module/sim_module/model/meshes');
const urdf = fs.readFileSync(path.join(T, 'urdf/mybimanual.urdf'), 'utf8').replace(/<!--[\s\S]*?-->/g, ''),
  so = s => s.trim().split(/\s+/).map(Number),
  tt = (s, k) => s?.match(new RegExp(`\\b${k}\\s*=\\s*"([^"]*)"`))?.[1],
  the = (s, k) => s.match(new RegExp(`<${k}\\b[^>]*>`))?.[0];
const tron = x => +x.toFixed(6);

/* ---------- cây thân ---------- */
const link = {},
  khop = [];
for (const m of urdf.matchAll(/<link\s+name="([^"]+)"\s*>([\s\S]*?)<\/link>/g)) link[m[1]] = m[2];
for (const m of urdf.matchAll(/<joint\s+name="([^"]+)"\s+type="([^"]+)"\s*>([\s\S]*?)<\/joint>/g)) {
  const s = m[3],
    o = the(s, 'origin'),
    g = the(s, 'limit'),
    b = the(s, 'mimic');
  if (so(tt(o, 'rpy') || '0 0 0').some(Boolean)) throw Error('Khớp có góc xoay sẵn: ' + m[1]);
  khop.push({
    ten: m[1],
    loai: m[2],
    cha: tt(the(s, 'parent'), 'link'),
    con: tt(the(s, 'child'), 'link'),
    p: so(tt(o, 'xyz')),
    truc: the(s, 'axis') && so(tt(the(s, 'axis'), 'xyz')),
    gh: g && [+tt(g, 'lower'), +tt(g, 'upper')],
    luc: g && +tt(g, 'effort'),
    theo: b && [tt(b, 'joint'), +tt(b, 'multiplier')],
  });
}
const than = [];
(function di(ten, cha, j, g) {
  const i = than.length;
  than.push({ ten, cha, j, g, p: j?.p || [0, 0, 0] });
  for (const k of khop)
    if (k.cha == ten)
      di(
        k.con,
        i,
        k,
        g.map((x, a) => x + k.p[a]),
      );
})('base_link', -1, null, [0, 0, 0]);

/* ---------- lưới ---------- */
function docSTL(f) {
  const b = fs.readFileSync(f),
    n = b.readUInt32LE(80),
    V = new Float32Array(n * 9);
  for (let i = 0; i < n; i++) for (let k = 0; k < 9; k++) V[i * 9 + k] = b.readFloatLE(96 + i * 50 + k * 4);
  return V;
}
function gop(V) {
  const m = new Map(),
    P = [],
    I = new Uint32Array(V.length / 3);
  for (let i = 0; i < I.length; i++) {
    const v = V.subarray(i * 3, i * 3 + 3),
      k = `${Math.round(v[0] * 100)},${Math.round(v[1] * 100)},${Math.round(v[2] * 100)}`;
    let j = m.get(k);
    if (j == null) {
      m.set(k, (j = P.length / 3));
      P.push(...v);
    }
    I[i] = j;
  }
  return { P: new Float32Array(P), I };
}
const tru = (a, b) => a.map((x, i) => x - b[i]),
  dai = a => Math.hypot(...a),
  cheo = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  chia = a => {
    const l = dai(a);
    return a.map(x => x / l);
  };
// Phép xoay và dời đưa lưới P trùng khít lưới Q (cùng thứ tự đỉnh). Báo lỗi nếu lệch quá 0,05 mm, tức hai chi tiết không phải một.
function khit(P, Q, ten) {
  if (P.length != Q.length) throw Error('Khác số tam giác: ' + ten);
  const n = P.length / 3,
    l = (A, i) => [...A.subarray(i * 3, i * 3 + 3)];
  let b = 0,
    c = 0,
    m = 0;
  const p0 = l(P, 0);
  for (let i = 0; i < n; i++) {
    const d = dai(tru(l(P, i), p0));
    if (d > m) {
      m = d;
      b = i;
    }
  }
  const u = tru(l(P, b), p0);
  m = 0;
  for (let i = 0; i < n; i++) {
    const d = dai(cheo(u, tru(l(P, i), p0)));
    if (d > m) {
      m = d;
      c = i;
    }
  }
  const khung = A => {
      const x = chia(tru(l(A, b), l(A, 0))),
        z = chia(cheo(x, tru(l(A, c), l(A, 0))));
      return [x, cheo(z, x), z];
    },
    F = khung(P),
    G = khung(Q),
    R = [];
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) R.push(F.reduce((s, f, k) => s + G[k][i] * f[j], 0));
  const xoay = v => [0, 3, 6].map(i => R[i] * v[0] + R[i + 1] * v[1] + R[i + 2] * v[2]),
    t = tru(l(Q, 0), xoay(p0));
  let lech = 0;
  for (let i = 0; i < n; i++)
    lech = Math.max(
      lech,
      dai(
        tru(
          xoay(l(P, i)).map((x, k) => x + t[k]),
          l(Q, i),
        ),
      ),
    );
  if (lech > 0.05) throw Error(`${ten} lệch ${lech.toFixed(3)} mm`);
  return { R, t, xoay, lech };
}
// thân máy và hông giữ nguyên bên; đùi giữ nguyên bên, xoay nửa vòng; cẳng chân đổi bên (hướng dẫn lắp MyBimanual)
const CHUNG = {
  base_link: 'base_link',
  battery_1: 'battery_1',
  RS02_1_1: 'RS02_1_1',
  RS02_2_1: 'RS02_2_1',
  RS02_3_1: 'RS02_3_1',
  RS02_4_1: 'RS02_4_1',
  RS05_1_1: 'RS05_1_1',
  RS05_2_1: 'RS05_2_1',
};
for (const b of ['left', 'right']) {
  for (const t of ['hip_pitch', 'hip_roll', 'hip_yaw']) CHUNG[`${b}_${t}_link_1`] = `${b}_${t}_link_1`;
  CHUNG[`${b}_knee_link_1`] = `${b == 'left' ? 'right' : 'left'}_knee_link_1`;
}
const DC5 = { RS05_3_1: 1, RS05_4_1: 1, RS05_5_1: 1, RS05_6_1: 1 },
  CANG = {
    RS00_1_1: ['RS00_3_1', 'left_knee_link_1'],
    RS00_2_1: ['RS00_4_1', 'left_knee_link_1'],
    RS00_3_1: ['RS00_1_1', 'right_knee_link_1'],
    RS00_4_1: ['RS00_2_1', 'right_knee_link_1'],
  };
// gốc của từng thân trên robot hai chân
const gocC = {},
  ngan = [];
for (const m of fs
  .readFileSync(path.join(ra, 'mybipedal.xml'), 'utf8')
  .matchAll(/<body name="([^"]+)"(?: pos="([^"]+)")?[^>]*>|<\/body>/g)) {
  if (!m[1]) {
    ngan.pop();
    continue;
  }
  const p = m[1] == 'base_link' ? [0, 0, 0] : so(m[2] || '0 0 0'),
    g = p.map((x, i) => x + (ngan.at(-1)?.[i] || 0));
  ngan.push(g);
  gocC[m[1]] = g;
}
const chan = Object.fromEntries(
  JSON.parse(fs.readFileSync(path.join(ra, 'robot.json'))).luoi.map(l => [l.ten, l.than]),
);
const luoi = [],
  tep = [],
  phep = {};
let vi = 0,
  tamTong = 0;
const ghi = a => {
  const b = Buffer.from(a.buffer, a.byteOffset, a.byteLength),
    o = vi;
  tep.push(b);
  vi += b.length;
  if (vi % 4) {
    const d = Buffer.alloc(4 - (vi % 4));
    tep.push(d);
    vi += d.length;
  }
  return [o, a.length];
};
// q_tay = R·(p_chân + gốc_chân) + t − gốc_tay, đơn vị mét
const M = (f, tuC, gT) => {
  const d = f.xoay(gocC[tuC]);
  return [...f.R, ...d.map((x, i) => x + f.t[i] / 1000 - gT[i])].map(tron);
};
for (const b of than) {
  const f = path.join(T, 'meshes', b.ten + '.stl');
  if (!fs.existsSync(f)) continue;
  const dongCo = /^RS/.test(b.ten) || undefined;
  if (CHUNG[b.ten] || DC5[b.ten]) {
    const n = CHUNG[b.ten] || 'RS05_1_1',
      k = (phep[b.ten] = khit(docSTL(path.join(luoiC, n + '.stl')), docSTL(f), b.ten));
    luoi.push({ than: b.ten, tu: n, thanChan: chan[n], moi: DC5[b.ten], dongCo, M: M(k, chan[n], b.g) });
    continue;
  }
  if (CANG[b.ten]) {
    const [n, vo] = CANG[b.ten];
    luoi.push({ than: b.ten, tu: n, thanChan: chan[n], dongCo, M: M(phep[vo], chan[n], b.g) });
    continue;
  }
  const { P, I } = gop(docSTL(f)),
    [J0] = Rut.simplify(I, P, 3, Math.min(I.length, 4000 * 3), 0.004, []),
    J = new Uint32Array(J0),
    [doi, n] = Rut.compactMesh(J),
    V = new Int16Array(n * 3);
  for (let i = 0; i < doi.length; i++)
    if (doi[i] != 0xffffffff)
      for (let k = 0; k < 3; k++) {
        const v = Math.round((P[i * 3 + k] - b.g[k] * 1000) * 100);
        if (Math.abs(v) > 32767) throw Error('Tràn int16 ở ' + b.ten);
        V[doi[i] * 3 + k] = v;
      }
  tamTong += J.length / 3;
  luoi.push({ than: b.ten, moi: 1, v: ghi(V), i: ghi(new Uint16Array(J)) });
}
fs.writeFileSync(path.join(ra, 'hai-tay.bin'), Buffer.concat(tep));
fs.writeFileSync(
  path.join(ra, 'hai-tay.json'),
  JSON.stringify({
    donVi: 0.00001,
    than: than.map(b => ({
      ten: b.ten,
      cha: b.cha,
      p: b.p,
      ...(b.j?.truc && b.j.loai != 'fixed'
        ? {
            khop: b.j.ten,
            loai: b.j.loai == 'prismatic' ? 'truot' : 'xoay',
            truc: b.j.truc,
            gh: b.j.gh,
            luc: b.j.luc,
            theo: b.j.theo || undefined,
          }
        : {}),
    })),
    luoi,
  }),
);

/* ---------- MJCF: khối lượng, khớp, giới hạn từ URDF; đệm ngón tay và độ đàn hồi từ cấu hình huấn luyện ---------- */
// Thân máy đặt cao 0,42 m so với mặt bàn (kho gốc: 0,35 m) để bàn tay chúi xuống được.
// Vỏ va chạm được đơn giản hóa cho web: hộp và viên nhộng thay cho vỏ lồi. nhom 1: tay trái, 2: tay phải, 4: bàn, hộp, khối
const DEM = [
    [0.00345, -0.02924, -0.06631],
    [0.01432, 0.00588, 0.01739],
  ],
  vaCham = t => {
    const b = t.startsWith('left') ? 1 : 2,
      l = `contype="${b}" conaffinity="${7 - b}"`;
    if (/_[lr]_gripper_1$/.test(t))
      return `<geom type="box" pos="${DEM[0][0]} ${t.includes('_l_gripper') ? DEM[0][1] : -DEM[0][1]} ${DEM[0][2]}" size="${DEM[1].join(' ')}" ${l} friction="1.5 .02 .001" condim="6" solref=".005 1"/>`;
    if (/gripper_base/.test(t)) return `<geom type="box" pos="0 0 -.06" size="0.03 0.0955 0.034" ${l}/>`;
    if (/hip_yaw_link/.test(t)) return `<geom type="capsule" fromto="0 0 -0.02 0 0 -0.125" size="0.042" ${l}/>`;
    if (/knee_link/.test(t))
      return `<geom type="capsule" fromto="0 ${b == 1 ? 0.0276 : -0.0276} -0.01 0 ${b == 1 ? 0.0276 : -0.0276} -0.115" size="0.034" ${l}/>`;
    return '';
  };
let tong = 0;
const viet = (i, l) => {
  const b = than[i],
    s = link[b.ten],
    q = the(s, 'inertial') && s.match(/<inertial>[\s\S]*?<\/inertial>/)[0],
    c = ' '.repeat(l),
    I = q && the(q, 'inertia'),
    m = q ? +tt(the(q, 'mass'), 'value') : 0;
  tong += m;
  if (q && so(tt(the(q, 'origin'), 'rpy') || '0 0 0').some(Boolean)) throw Error('Quán tính bị xoay: ' + b.ten);
  return (
    `${c}<body name="${b.ten}" pos="${i ? b.p.join(' ') : '0 0 0.42'}">\n` +
    (m
      ? `${c} <inertial pos="${tt(the(q, 'origin'), 'xyz')}" mass="${m}" fullinertia="${['ixx', 'iyy', 'izz', 'ixy', 'ixz', 'iyz'].map(k => tt(I, k)).join(' ')}"/>\n`
      : '') +
    (b.j?.truc && b.j.loai != 'fixed'
      ? `${c} <joint name="${b.j.ten}" type="${b.j.loai == 'prismatic' ? 'slide' : 'hinge'}" axis="${b.j.truc.join(' ')}" range="${b.j.gh.join(' ')}" armature="${b.j.loai == 'prismatic' ? 0.001 : 0.01}" damping="0.01"/>\n`
      : '') +
    (/_tcp$/.test(b.ten) ? `${c} <site name="${b.ten}"/>\n` : '') +
    (vaCham(b.ten) && `${c} ${vaCham(b.ten)}\n`) +
    than.map((x, k) => (x.cha == i ? viet(k, l + 1) : '')).join('') +
    `${c}</body>\n`
  );
};
const cay = viet(0, 2),
  theo = khop.filter(k => k.theo),
  chay = khop.filter(k => k.loai == 'revolute' && !k.theo);
fs.writeFileSync(
  path.join(ra, 'mybimanual.xml'),
  `<!-- Tạo bởi tools/build-hai-tay.mjs từ mybimanual_isaac_lab (Apache-2.0). Không sửa tay. -->\n<mujoco model="mybimanual">\n <compiler angle="radian" autolimits="true" inertiafromgeom="auto" balanceinertia="true"/>\n <option timestep="0.002" integrator="implicitfast" cone="elliptic" impratio="10"/>\n <worldbody>\n${cay} </worldbody>\n <equality>\n${theo.map(k => `  <joint joint1="${k.ten}" joint2="${k.theo[0]}" polycoef="0 ${k.theo[1]} 0 0 0" solref="0.004 1" solimp=".95 .99 .001"/>`).join('\n')}\n </equality>\n <actuator>\n${chay
    .map(k => {
      const l = /gripper/.test(k.ten) ? 1 : k.luc;
      return `  <motor name="${k.ten}" joint="${k.ten}" ctrlrange="${-l} ${l}"/>`;
    })
    .join('\n')}\n </actuator>\n</mujoco>\n`,
);
console.log(
  `${than.length} thân, ${chay.length} động cơ, ${tong.toFixed(3)} kg, ${luoi.filter(l => l.tu).length} lưới dùng lại, ${luoi.filter(l => l.v).length} lưới mới (${tamTong} tam giác). Lệch lớn nhất ${Math.max(...Object.values(phep).map(p => p.lech)).toFixed(4)} mm`,
);
for (const t of ['left_hip_pitch_link_1', 'left_hip_yaw_link_1', 'left_knee_link_1'])
  console.log(t, phep[t].R.map(x => +x.toFixed(3)).join(' '));
