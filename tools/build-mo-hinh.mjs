// Tạo thư mục mo-hinh/ cho sân chơi mô phỏng từ kho Mybipedal-deploy. Chỉ chạy lại khi kho deploy đổi mô hình hoặc policy.
//   npm i --no-save meshoptimizer
//   node tools/build-mo-hinh.mjs [đường dẫn kho Mybipedal-deploy]
// Kết quả: robot.json + robot.bin (lưới 3D đã rút gọn), policy.json + policy.bin (trọng số mạng), mybipedal.xml (MJCF không kèm lưới)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
const goc = path.resolve(import.meta.dirname, '..'),
  kho = path.resolve(process.argv[2] || path.join(goc, '../Mybipedal-deploy')),
  mod = path.join(kho, 'src/module');
const { MeshoptSimplifier: Rut } = await import(
  pathToFileURL(createRequire(path.join(process.env.THU_VIEN || goc, 'x.js')).resolve('meshoptimizer')).href
);
await Rut.ready;
const ra = path.join(goc, 'mo-hinh');
fs.mkdirSync(ra, { recursive: true });

/* ---------- MJCF: đọc cây thân để biết gốc của từng thân trong hệ trục CAD ---------- */
let xml = fs.readFileSync(path.join(mod, 'sim_module/model/mjcf/robot/mjmodel.xml'), 'utf8');
const than = {},
  ngan = []; // than[tên] = [x, y, z] so với base_link, vì mọi thân đều không xoay ở tư thế zero
for (const m of xml.matchAll(/<body name="([^"]+)"(?: pos="([^"]+)")?[^>]*>|<\/body>/g)) {
  if (!m[1]) {
    ngan.pop();
    continue;
  }
  const p = m[1] == 'base_link' ? [0, 0, 0] : (m[2] || '0 0 0').trim().split(/\s+/).map(Number),
    cha = ngan.at(-1) || [0, 0, 0],
    g = p.map((x, i) => x + cha[i]);
  ngan.push(g);
  than[m[1]] = g;
}

/* ---------- lưới 3D ---------- */
function docSTL(f) {
  const b = fs.readFileSync(f),
    n = b.readUInt32LE(80),
    so = new Map(),
    P = [],
    I = new Uint32Array(n * 3);
  for (let i = 0, o = 84; i < n; i++, o += 50)
    for (let k = 0; k < 3; k++) {
      const q = o + 12 + k * 12,
        x = b.readFloatLE(q),
        y = b.readFloatLE(q + 4),
        z = b.readFloatLE(q + 8),
        kh = `${Math.round(x * 100)},${Math.round(y * 100)},${Math.round(z * 100)}`;
      let j = so.get(kh);
      if (j == null) {
        j = P.length / 3;
        so.set(kh, j);
        P.push(x, y, z);
      }
      I[i * 3 + k] = j;
    }
  return { P: new Float32Array(P), I, n };
}
// Mỗi lưới gắn vào một thân. Động cơ RS không cần chi tiết vì phần lớn nằm trong vỏ.
const LUOI = Object.keys(than)
  .filter(t => t != 'imu_link')
  .map(t => {
    const ten = t == 'base_link' || /^(battery|RS)/.test(t) ? t : t + '_1';
    return { ten, than: t, dongCo: /^RS/.test(t) };
  });
const kq = [],
  tep = [];
let vi = 0,
  tong0 = 0,
  tong1 = 0,
  voThan;
for (const l of LUOI) {
  const { P, I, n } = docSTL(path.join(mod, 'sim_module/model/meshes', l.ten + '.stl')),
    g = than[l.than];
  const dich = l.dongCo ? 900 : 4500;
  let [J] = Rut.simplify(I, P, 3, Math.min(I.length, dich * 3), 0.004, []);
  if (J.length > dich * 3 * 1.3 && l.dongCo) [J] = Rut.simplifySloppy(I, P, 3, null, dich * 3, 0.05);
  const [doi, so] = Rut.compactMesh((J = new Uint32Array(J))),
    V = new Int16Array(so * 3); // đơn vị 0,01 mm, tính từ gốc của thân
  for (let i = 0; i < doi.length; i++) {
    const j = doi[i];
    if (j == 0xffffffff) continue;
    for (let k = 0; k < 3; k++) {
      const v = Math.round((P[i * 3 + k] - g[k] * 1000) * 100);
      if (Math.abs(v) > 32767) throw Error('Tràn int16 ở ' + l.ten);
      V[j * 3 + k] = v;
    }
  }
  const T = new Uint16Array(J),
    ghi = a => {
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
  kq.push({ ten: l.ten, than: l.than, dongCo: l.dongCo || undefined, v: ghi(V), i: ghi(T) });
  tong0 += n;
  tong1 += T.length / 3;
  if (l.ten == 'base_link') voThan = P;
}
fs.writeFileSync(path.join(ra, 'robot.bin'), Buffer.concat(tep));
fs.writeFileSync(path.join(ra, 'robot.json'), JSON.stringify({ donVi: 0.00001, luoi: kq }));

/* ---------- policy: đọc trọng số thẳng từ ONNX (chỉ gồm MatMul, Add, Elu) ---------- */
function pb(b) {
  let i = 0;
  const o = [],
    v = () => {
      let r = 0n,
        s = 0n,
        x;
      do {
        x = b[i++];
        r |= BigInt(x & 127) << s;
        s += 7n;
      } while (x & 128);
      return Number(r);
    };
  while (i < b.length) {
    const k = v(),
      w = k & 7;
    if (w == 0) o.push([k >> 3, v()]);
    else {
      const n = w == 2 ? v() : w == 5 ? 4 : 8;
      o.push([k >> 3, b.subarray(i, i + n)]);
      i += n;
    }
  }
  return o;
}
const lay = (q, f) => q.find(x => x[0] == f)?.[1],
  chu = b => Buffer.from(b).toString(),
  ts = [],
  pol = {};
let vp = 0;
const CAU = fs.readFileSync(path.join(mod, 'control_module/cfg/rl_mybipedal_sim.yaml'), 'utf8'),
  tenTep = k => CAU.match(new RegExp(k + ':\\s*\\S*/(\\S+\\.onnx)'))[1];
for (const [k, f] of [
  ['encoder', tenTep('encoder_file')],
  ['actor', tenTep('policy_file')],
]) {
  const g = pb(lay(pb(fs.readFileSync(path.join(mod, 'control_module/policy', f))), 7)),
    hs = {};
  for (const [q, b] of g)
    if (q == 5) {
      const t = pb(b),
        r = lay(t, 9),
        a = new Float32Array(new Uint8Array(r).buffer);
      hs[chu(lay(t, 8))] = {
        a,
        d: t.filter(x => x[0] == 1).flatMap(x => (typeof x[1] == 'number' ? [x[1]] : [...x[1]])),
      };
    }
  const lop = [];
  for (const [q, b] of g) {
    if (q != 1) continue;
    const n = pb(b),
      op = chu(lay(n, 4)),
      vao = n
        .filter(x => x[0] == 1)
        .map(x => hs[chu(x[1])])
        .find(Boolean);
    if (op == 'Elu') {
      lop.at(-1).elu = true;
      continue;
    }
    if (!vao || !['MatMul', 'Add'].includes(op)) throw Error('Phép tính lạ: ' + op);
    const o = vp;
    ts.push(Buffer.from(vao.a.buffer));
    vp += vao.a.length;
    if (op == 'MatMul') lop.push({ vao: vao.d[0], ra: vao.d[1], w: o });
    else lop.at(-1).b = o;
  }
  pol[k] = { tep: f, lop };
}
fs.writeFileSync(path.join(ra, 'policy.bin'), Buffer.concat(ts));
fs.writeFileSync(path.join(ra, 'policy.json'), JSON.stringify(pol));

/* ---------- MJCF cho web: bỏ lưới, giữ nguyên khối lượng, khớp, motor, cảm biến và bốn điểm chạm ở mỗi bàn chân ---------- */
const bao = [];
{
  // vỏ va chạm của thân máy: các điểm xa nhất theo 162 hướng
  const N = 162,
    da = new Set();
  for (let i = 0; i < N; i++) {
    const y = 1 - (2 * (i + 0.5)) / N,
      r = Math.sqrt(1 - y * y),
      f = i * 2.399963,
      h = [Math.cos(f) * r, y, Math.sin(f) * r];
    let t = -1e9,
      j = 0;
    for (let q = 0; q < voThan.length; q += 3) {
      const s = voThan[q] * h[0] + voThan[q + 1] * h[1] + voThan[q + 2] * h[2];
      if (s > t) {
        t = s;
        j = q;
      }
    }
    if (!da.has(j)) {
      da.add(j);
      bao.push(...[0, 1, 2].map(k => +(voThan[j + k] / 1000).toFixed(5)));
    }
  }
}
xml = xml
  .replace(/<asset>[\s\S]*?<\/asset>/, `<asset>\n    <mesh name="vo_than" vertex="${bao.join(' ')}"/>\n  </asset>`)
  .replace(/<visual>[\s\S]*?<\/visual>/, '')
  .replace('meshdir="../meshes/"', '')
  .replace(
    '<geom type="mesh" mesh="base_link" class="collision"/>',
    '<geom type="mesh" mesh="vo_than" class="collision"/>',
  )
  .replace(/^\s*<geom [^>]*mesh="(?!vo_than)[^"]*"[^>]*\/>\s*\n/gm, '')
  .replace(/^\s*<geom [^>]*rgba = "255[^>]*\/>\s*\n/gm, '');
// Thêm cho web: đùi và cẳng chân có vỏ va chạm, để khi ngã chân không xuyên xuống sàn. Lúc đi bình thường chúng không chạm gì.
for (const [b, d] of [
  ['left', 1],
  ['right', -1],
]) {
  const them = (moc, g) => {
    const i = xml.indexOf(`<joint name="${b}_${moc}"`),
      j = xml.indexOf('>', i) + 1;
    xml = xml.slice(0, j) + '\n' + g + xml.slice(j);
  };
  them('hip_yaw_joint', '              <geom class="collision" fromto="0 0 -0.02 0 0 -0.125" size="0.042"/>');
  them(
    'knee_joint',
    `              <geom class="collision" fromto="0 ${-0.0276 * d} -0.01 0 ${-0.0276 * d} -0.115" size="0.034"/>`,
  );
}
xml = xml.replace(
  '<mujoco',
  '<!-- Tạo bởi tools/build-mo-hinh.mjs từ Mybipedal-deploy (MulanPSL-2.0). Không sửa tay. -->\n<mujoco',
);
fs.writeFileSync(path.join(ra, 'mybipedal.xml'), xml);
console.log(
  `Lưới: ${tong0} -> ${tong1} tam giác`,
  fs
    .readdirSync(ra)
    .map(f => `${f} ${(fs.statSync(path.join(ra, f)).size / 1024).toFixed(0)} KB`)
    .join(', '),
);
