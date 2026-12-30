// Kiểm mô phỏng hai tay bằng Node:  node tools/kiem-hai-tay.mjs [số lần mỗi việc] [voi|keo|gap|hop|xep] [số bắt đầu]
// Mỗi lần đặt khối ở chỗ khác (số ngẫu nhiên cố định) rồi cho robot tự làm tới khi xong, tối đa 60 giây mô phỏng.
import fs from 'node:fs';
import path from 'node:path';
import nap from '../js/lib/mujoco/mujoco.js';
import { HaiTay, VIEC } from '../js/mophong/hai-tay.js';
const M = await nap(),
  xml = fs.readFileSync(path.resolve(import.meta.dirname, '../mo-hinh/mybimanual.xml'), 'utf8'),
  N = +process.argv[2] || 10;
let s = +process.argv[4] || 1;
const ngau = () => (s = (s * 48271) % 2147483647) / 2147483647;
let sai = 0,
  tong = 0;
const t0 = performance.now();
for (const v in VIEC) {
  if (process.argv[3] && process.argv[3] != v) continue;
  let ok = 0,
    lau = 0;
  for (let n = 0; n < N; n++) {
    const S = new HaiTay(M, xml, v, ngau);
    for (let i = 0; i < 500; i++) S.buoc();
    S.batDau();
    while (S.tuDong && S.t < 60) S.buoc();
    for (let i = 0; i < 250; i++) S.buoc();
    tong += S.t;
    if (S.xong && S.daXong()) {
      ok++;
      lau = Math.max(lau, S.t);
    } else
      console.log(
        '  hỏng',
        v,
        n,
        `mở ${S.doMo().toFixed(3)} cách ${S.cachDich().map(x => x.toFixed(3))}`,
        S.dsKhoi
          .map(i =>
            S.khoi(i)
              .p.map(x => x.toFixed(3))
              .join(' '),
          )
          .join(' | '),
      );
    S.huy();
  }
  if (ok < N) sai++;
  console.log(`${VIEC[v].ten}: ${ok}/${N}, lâu nhất ${lau.toFixed(1)} s`);
}
console.log(`Nhanh hơn thời gian thực ${((tong * 1000) / (performance.now() - t0)).toFixed(1)} lần`);
process.exit(sai ? 1 : 0);
