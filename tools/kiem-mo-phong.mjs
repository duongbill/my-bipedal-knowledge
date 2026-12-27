// Kiểm lõi mô phỏng của sân chơi bằng Node, không cần trình duyệt:  node tools/kiem-mo-phong.mjs [lọc]
// Mỗi dòng là một tình huống: đứng yên 1 giây, sang walk, chạy 10 giây rồi so với điều mong đợi.
import fs from 'node:fs';
import path from 'node:path';
import nap from '../js/lib/mujoco/mujoco.js';
import { MoPhong } from '../js/mophong/mo-phong.js';
const goc = path.resolve(import.meta.dirname, '../mo-hinh'),
  M = await nap(),
  S = await MoPhong.nap(M, async t => {
    const b = fs.readFileSync(path.join(goc, t));
    return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength);
  });
const CA = [
  // tên, cảnh, lệnh, điều kiện
  ['tiến', 'phang', [0.4, 0, 0], s => !s.nga && s.viTri[0] > 2],
  ['lùi', 'phang', [-0.4, 0, 0], s => !s.nga && s.viTri[0] < -2],
  ['đi ngang', 'phang', [0, 0.3, 0], s => !s.nga && s.viTri[1] > 1],
  ['xoay', 'phang', [0, 0, 0.8], s => !s.nga && Math.abs(s.viTri[0]) < 0.6],
  ['bước tại chỗ', 'phang', [0, 0, 0], s => !s.nga && Math.hypot(s.viTri[0], s.viTri[1]) < 0.3],
  ['nhanh nhất', 'phang', [0.9, 0, 0], s => !s.nga],
  ['dốc', 'doc', [0.4, 0, 0], s => !s.nga && s.viTri[2] > 0.4],
  ['gồ ghề', 'go-ghe', [0.4, 0, 0], s => !s.nga && s.viTri[0] > 2],
  ['bậc 1 cm', 'bac', [0.4, 0, 0], s => !s.nga && s.viTri[0] > 2],
  ['sàn trơn', 'tron', [0.4, 0, 0], s => !s.nga && s.viTri[0] > 2],
  ['bậc cao', 'bac-cao', [0.4, 0, 0], () => true],
  ['đẩy ngang 10 N', 'phang', [0.3, 0, 0], s => !s.nga, s => s.dayRobot(0, 10)],
  ['đẩy ngang 40 N', 'phang', [0.3, 0, 0], () => true, s => s.dayRobot(0, 40)],
  ['đẩy ngang 80 N', 'phang', [0.3, 0, 0], () => true, s => s.dayRobot(0, 80)],
];
let sai = 0;
const t0 = performance.now();
let tong = 0;
for (const [ten, canh, l, dk, giua] of CA.filter(c => !process.argv[2] || c[0].includes(process.argv[2]))) {
  S.datCanh(canh);
  for (let i = 0; i < 1000; i++) S.buoc();
  if (S.nga) console.log('  ngã ngay khi đứng');
  S.doi('walk');
  S.datLenh(...l);
  let tn = 0;
  for (let i = 0; i < 10000; i++) {
    if (i == 5000) giua?.(S);
    S.buoc();
    if (S.nga && !tn) tn = i / 1000;
  }
  tong += 11;
  const ok = dk(S);
  if (!ok) sai++;
  console.log(
    ok ? 'đạt ' : 'SAI ',
    ten.padEnd(16),
    tn ? `ngã lúc ${tn.toFixed(1)} s` : 'không ngã',
    S.viTri.map(x => x.toFixed(2)).join(' '),
    'yaw',
    S.imu.yaw.toFixed(2),
  );
}
// tắt động cơ thì phải sụp; idle không được sang thẳng walk
S.datCanh('phang');
S.doi('idle');
const cam = S.doi('walk');
for (let i = 0; i < 3000; i++) S.buoc();
tong += 3;
if (cam || S.viTri[2] > 0.3) {
  sai++;
  console.log('SAI  idle');
} else console.log('đạt  idle: sụp xuống còn', S.viTri[2].toFixed(2), 'm, không cho sang walk');
console.log(`${sai} lỗi. Nhanh hơn thời gian thực ${((tong * 1000) / (performance.now() - t0)).toFixed(1)} lần`);
process.exit(sai ? 1 : 0);
