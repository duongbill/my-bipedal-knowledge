// Khám phá cấu tạo: quay từng khớp, tháo rời, và đổi chân thành tay. Chỉ dựng hình, không cần bộ vật lý.
// Khung từ thân đến cẳng là cùng một lưới 3D trên cả hai robot; hai-tay.json ghi chỗ của từng chi tiết khi lên tay (xem tools/build-hai-tay.mjs).
import { KHOP } from './mo-phong.js';
import { Ve, docLuoi } from './ve.js';
import { docThan } from './tu-the.js';
import { lay } from './san.js';
const T = window.THREE,
  chu = b => new TextDecoder().decode(b),
  doc = t => lay(t).then(b => JSON.parse(chu(b)));
const maTran = M =>
  new T.Matrix4().set(M[0], M[1], M[2], M[9], M[3], M[4], M[5], M[10], M[6], M[7], M[8], M[11], 0, 0, 0, 1);
// Lưới của robot hai tay, đã đưa về hệ trục của từng thân trên tay
export const luoiTay = (chan, moT, binT) => {
  const m = Object.fromEntries(chan.map(l => [l.ten, l.geo])),
    moi = docLuoi({ donVi: moT.donVi, luoi: moT.luoi.filter(l => l.v) }, binT);
  return moT.luoi.map(l =>
    l.v
      ? moi.find(x => x.than == l.than)
      : { than: l.than, dongCo: l.dongCo, geo: m[l.tu].clone().applyMatrix4(maTran(l.M)) },
  );
};

const TAY = [
  'hip_pitch_joint',
  'hip_roll_joint',
  'hip_yaw_joint',
  'knee_joint',
  'wrist_pitch_joint',
  'wrist_roll',
  'wrist_yaw',
  'gripper',
];
export const KHOPKP = {
  chan: [
    ['Hông', 'đưa trước, sau', 'RobStride 02', 1],
    ['Hông', 'dang ngang', 'RobStride 02', -1],
    ['Hông', 'xoay đùi', 'EduLite 05', -1],
    ['Gối', 'gập', 'RobStride 00', 1],
    ['Cổ chân', 'gập', 'RobStride 00', 1],
  ],
  tay: [
    ['Vai', 'đưa trước, sau', 'RobStride 02', 1],
    ['Vai', 'dang ngang', 'RobStride 02', -1],
    ['Vai', 'xoay bắp tay', 'EduLite 05', -1],
    ['Khuỷu', 'gập', 'RobStride 00', 1],
    ['Cổ tay', 'gập', 'RobStride 00', 1],
    ['Cổ tay', 'nghiêng', 'EduLite 05', -1],
    ['Cổ tay', 'xoay', 'EduLite 05', -1],
    ['Tay kẹp', 'mở, đóng', 'EduLite 05', 1],
  ],
};
const TUTHE = { chan: [-0.2, 0, 0, -0.5, -0.3], tay: [0.17, -0.13, 0.18, -1.5, -0.24, -0.15, -0.16, 0] }; // đứng chùng gối; FORWARD_POSE trong mybimanual.py
export const BUOC = [
  [0, 'Tháo hai bàn chân'],
  [0.18, 'Đổi bên hai cẳng chân'],
  [0.42, 'Xoay hai đùi nửa vòng'],
  [0.66, 'Lắp cổ tay và tay kẹp'],
  [1, ''],
];
const NANG = { chan: 0.28, tay: 0.4 }; // khi tháo rời thì nâng cả robot lên để chi tiết không chìm xuống sàn
const CAO = 0.47,
  em = x => {
    x = Math.max(0, Math.min(1, x));
    return x * x * (3 - 2 * x);
  };

export async function moKhamPha(host, o = {}) {
  const [mo, bin, moT, binT, xml] = await Promise.all([
    doc('robot.json'),
    lay('robot.bin'),
    doc('hai-tay.json'),
    lay('hai-tay.bin'),
    lay('mybipedal.xml').then(chu),
  ]);
  if (!host.isConnected) return null;
  const chan = docLuoi(mo, bin),
    lay1 = (ds, k) => ds.find(x => x.ten == k || x.than == k);
  const cayC = docThan(xml).map(b => ({
      ...b,
      p: b.cha < 0 ? [0, 0, 0] : b.p,
      bo: b.khop < 0 ? -1 : b.khop % 5,
      ben: b.khop < 5 ? 1 : -1,
    })),
    cayT = moT.than.map(b => {
      const k = b.theo ? b.theo[0] : b.khop;
      return {
        ...b,
        bo: k ? TAY.findIndex(x => k.endsWith('_' + x)) : -1,
        ben: k?.startsWith('left') ? 1 : -1,
        he: b.theo?.[1] ?? 1,
      };
    });
  const xmlGh = Object.fromEntries(
      [...xml.matchAll(/<joint name="([^"]+)"[^>]*range="([^"]+)"/g)].map(m => [m[1], m[2].split(' ').map(Number)]),
    ),
    gioiHan = {
      chan: KHOP.slice(0, 5).map(k => xmlGh[k]),
      tay: TAY.map(k => moT.than.find(b => b.khop == 'left_' + k).gh),
    };
  // Mỗi chi tiết: lưới, thân trên robot hai chân (c), thân trên robot hai tay (t), phép đưa lưới vào chỗ trên tay (M)
  const ct = [],
    iC = Object.fromEntries(cayC.map((b, i) => [b.ten, i])),
    iT = Object.fromEntries(cayT.map((b, i) => [b.ten, i])),
    dung = new Set();
  for (const l of moT.luoi) {
    if (l.v) {
      ct.push({ geo: docLuoi({ donVi: moT.donVi, luoi: [l] }, binT)[0].geo, t: iT[l.than], c: -1 });
      continue;
    }
    const g = lay1(chan, l.tu);
    if (!l.moi) dung.add(l.tu);
    ct.push({
      geo: l.moi ? g.geo.clone() : g.geo,
      dongCo: l.dongCo,
      t: iT[l.than],
      c: l.moi ? -1 : iC[l.thanChan],
      M: maTran(l.M),
    });
  }
  for (const l of chan) if (!dung.has(l.ten)) ct.push({ geo: l.geo, dongCo: l.dongCo, c: iC[l.than], t: -1 });
  // Hướng tách ra khi tháo rời: từ tâm chi tiết cha tới tâm chi tiết con, ở tư thế các khớp bằng 0
  const tamLuoi = (p, M) => {
    p.geo.computeBoundingBox();
    const v = p.geo.boundingBox.getCenter(new T.Vector3());
    return M ? v.applyMatrix4(M) : v;
  };
  function huongTach(cay, k) {
    const g = [],
      tam = [];
    cay.forEach((b, i) => {
      g[i] = new T.Vector3(...b.p).add(b.cha < 0 ? new T.Vector3() : g[b.cha]);
      const p = ct.find(x => x[k] == i);
      tam[i] = p ? tamLuoi(p, k == 't' ? p.M : null).add(g[i]) : b.cha >= 0 ? tam[b.cha].clone() : g[i].clone();
    });
    cay.forEach((b, i) => {
      b.e = new T.Vector3();
      if (b.cha < 0 || !ct.some(x => x[k] == i)) return;
      const d = /_[lr]_gripper/.test(b.ten)
        ? 0.03
        : /^RS/.test(b.ten)
          ? 0.055
          : /battery/.test(b.ten)
            ? 0.13
            : /crank/.test(b.ten)
              ? 0.035
              : 0.085;
      b.e.subVectors(tam[i], tam[b.cha]);
      if (/battery/.test(b.ten)) b.e.set(0, 0, 1);
      b.e.normalize().multiplyScalar(d);
    });
  }
  huongTach(cayC, 'c');
  huongTach(cayT, 't');
  const q = { chan: [...TUTHE.chan], tay: [...TUTHE.tay] },
    dau = k => KHOPKP[k].map(x => x[3]);
  function thuan(cay, k, tach) {
    const kq = [],
      d = dau(k);
    cay.forEach((b, i) => {
      const cha = kq[b.cha],
        m = new T.Matrix4().makeTranslation(...b.p.map((x, j) => x + b.e.getComponent(j) * tach));
      if (b.bo >= 0) {
        const v = q[k][b.bo] * (b.ben < 0 ? d[b.bo] : 1) * (b.he ?? 1),
          a = new T.Vector3(...b.truc);
        m.multiply(
          b.loai == 'truot'
            ? new T.Matrix4().makeTranslation(a.x * v, a.y * v, a.z * v)
            : new T.Matrix4().makeRotationAxis(a, v),
        );
      }
      kq[i] = (cha ? cha.clone() : new T.Matrix4().makeTranslation(0, 0, CAO + em(tach) * NANG[k])).multiply(m);
    });
    return kq;
  }

  const V = new Ve(
      host,
      ct.map((p, i) => ({ than: 'p' + i, geo: p.geo, dongCo: p.dongCo })),
      { xanh: 1 },
    ),
    S = {
      than: Object.fromEntries(ct.map((_, i) => ['p' + i, i])),
      viTri: [0.05, 0, 0.52],
      d: { xpos: new Float32Array(ct.length * 3), xmat: new Float32Array(ct.length * 9) },
    };
  V.vlChon = V.vl.nhua.clone();
  V.vlChon.color.set(0xf5a623).convertSRGBToLinear();
  const truc = [1, -1].map(() => {
    const m = new T.Mesh(new T.CylinderGeometry(0.0035, 0.0035, 0.3, 10), new T.MeshBasicMaterial({ color: 0xfcc038 }));
    m.visible = false;
    V.s.add(m);
    return m;
  });
  Object.assign(V.q, { az: -0.75, el: 0.2, xa: 1.7 });
  V.vuaDoi = true;
  let song = true,
    doi = 0,
    dich = 0,
    tach = 0,
    tachD = 0,
    chon = -1,
    truoc = 0,
    buocCu = -1,
    chay = false;
  const p1 = new T.Vector3(),
    p2 = new T.Vector3(),
    q1 = new T.Quaternion(),
    q2 = new T.Quaternion(),
    co = new T.Vector3(),
    m2 = new T.Matrix4();
  function xep() {
    const A = thuan(cayC, 'chan', tach),
      B = thuan(cayT, 'tay', tach),
      khung = em(doi / 0.9);
    ct.forEach((p, i) => {
      let s = 1;
      const ten = p.c >= 0 ? cayC[p.c].ten : cayT[p.t].ten,
        ben = Math.sign((p.c >= 0 ? A[p.c] : B[p.t]).elements[13]) || 1;
      if (p.t < 0) {
        const u = em(doi / 0.16);
        m2.copy(A[p.c]);
        m2.elements[14] -= u * 0.12;
        s = 1 - u;
      } else if (p.c < 0) {
        const u = em((doi - 0.68) / 0.3);
        m2.copy(B[p.t]);
        if (p.M) m2.multiply(p.M);
        m2.elements[12] += (1 - u) * 0.22;
        s = u;
      } else {
        const cang = /knee|RS00/.test(ten),
          dui = /hip_yaw|RS05/.test(ten),
          u = cang ? em((doi - 0.18) / 0.5) : dui ? em((doi - 0.42) / 0.26) : khung;
        A[p.c].decompose(p1, q1, co);
        m2.multiplyMatrices(B[p.t], p.M).decompose(p2, q2, co);
        p1.lerp(p2, u);
        q1.slerp(q2, u);
        const h = Math.sin(Math.PI * u);
        if (cang) {
          p1.x += h * 0.2 * ben;
          p1.z -= h * 0.05;
        }
        if (dui) p1.y += h * 0.1 * ben;
        m2.compose(p1, q1, co.set(1, 1, 1));
      }
      s = Math.max(s, 1e-4);
      const e = m2.elements;
      S.d.xpos.set([e[12], e[13], e[14]], i * 3);
      S.d.xmat.set(
        [e[0], e[4], e[8], e[1], e[5], e[9], e[2], e[6], e[10]].map(x => x * s),
        i * 9,
      );
      const cay = doi < 0.5 ? cayC : cayT,
        b = doi < 0.5 ? p.c : p.t;
      let j = b;
      while (j >= 0 && cay[j].bo < 0) j = cay[j].cha;
      p.bo = j < 0 ? -1 : cay[j].bo;
      V.than['p' + i].children[0].material = chon >= 0 && p.bo == chon ? V.vlChon : p.dongCo ? V.vl.dongCo : V.vl.nhua;
      V.than['p' + i].visible = s > 0.01;
    });
    const yen = doi == 0 || doi == 1,
      cay = doi ? cayT : cayC,
      W = doi ? B : A;
    truc.forEach((m, k) => {
      const i = cay.findIndex(b => b.bo == chon && b.ben == (k ? -1 : 1) && b.loai != 'truot');
      m.visible = yen && chon >= 0 && i >= 0;
      if (!m.visible) return;
      W[i].decompose(p1, q1, co);
      m.position.copy(p1);
      m.quaternion.copy(q1).multiply(q2.setFromUnitVectors(p2.set(0, 1, 0), co.set(...cay[i].truc)));
    });
  }
  // Chạm vào một chi tiết để chọn khớp làm nó quay
  const tia = new T.Raycaster(),
    e0 = V.r.domElement;
  let xuong = null;
  e0.addEventListener('pointerdown', e => (xuong = [e.clientX, e.clientY]));
  e0.addEventListener('pointerup', e => {
    if (!xuong || Math.hypot(e.clientX - xuong[0], e.clientY - xuong[1]) > 6 || (doi && doi != 1)) return;
    const r = e0.getBoundingClientRect();
    tia.setFromCamera(
      { x: ((e.clientX - r.left) / r.width) * 2 - 1, y: 1 - ((e.clientY - r.top) / r.height) * 2 },
      V.cam,
    );
    const h = tia.intersectObjects(
      ct
        .map((_, i) => V.than['p' + i])
        .filter(g => g.visible)
        .map(g => g.children[0]),
    )[0];
    o.cham?.(h ? ct[ct.findIndex((_, i) => V.than['p' + i].children[0] == h.object)].bo : -1);
  });
  const nhanh = matchMedia('(prefers-reduced-motion:reduce)').matches;
  (function khung(t) {
    if (!song) return;
    requestAnimationFrame(khung);
    const dt = Math.min(0.05, (t - truoc) / 1000 || 0);
    truoc = t;
    const t0 = tach;
    tach += Math.sign(tachD - tach) * Math.min(Math.abs(tachD - tach), dt * 1.6);
    V.q.xa += (tach - t0) * 0.75;
    S.viTri[2] = 0.52 + tach * 0.12;
    if (doi != dich) {
      doi = nhanh ? dich : doi + Math.sign(dich - doi) * Math.min(Math.abs(dich - doi), dt / 7);
      const b = BUOC.findLastIndex(x => doi >= x[0]);
      if (b != buocCu || doi == dich) {
        buocCu = b;
        o.buoc?.(doi == dich ? null : dich ? BUOC[b][1] : 'Lắp lại hai chân', doi);
      }
    }
    xep();
    V.ve(S);
  })(0);
  return {
    V,
    q,
    gioiHan,
    get loai() {
      return dich ? 'tay' : 'chan';
    },
    get dangDoi() {
      return doi != dich;
    },
    doiRobot(k, ngay) {
      dich = k == 'tay' ? 1 : 0;
      if (ngay) doi = dich;
      chon = -1;
      buocCu = -1;
    },
    tachRoi(x) {
      tachD = x;
    },
    chonKhop(i) {
      chon = i;
    },
    veDau() {
      q.chan = [...TUTHE.chan];
      q.tay = [...TUTHE.tay];
    },
    huy() {
      if (!song) return;
      song = false;
      truc.forEach(m => {
        m.geometry.dispose();
        m.material.dispose();
      });
      V.vlChon.dispose();
      V.huy();
    },
  };
}
