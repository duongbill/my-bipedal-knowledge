// Mô hình robot chỉ để xem và quay khớp: không cần bộ vật lý MuJoCo, chỉ tải lưới 3D (khoảng 0,8 MB).
// Vị trí từng chi tiết tính thẳng từ mybipedal.xml: đi từ thân ra bàn chân, mỗi khớp quay quanh trục của nó.
import { KHOP } from './mo-phong.js';
import { Ve, docLuoi } from './ve.js';
const goc = new URL('../../mo-hinh/', import.meta.url),
  lay = (t, k) =>
    fetch(new URL(t, goc)).then(r => {
      if (!r.ok) throw Error('Không tải được ' + t);
      return r[k]();
    });
const so = s => s.trim().split(/\s+/).map(Number);
const nhan = (A, B) => {
  const C = new Array(9);
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 3; j++) C[i * 3 + j] = A[i * 3] * B[j] + A[i * 3 + 1] * B[3 + j] + A[i * 3 + 2] * B[6 + j];
  return C;
};
const quay = (A, v) => [0, 3, 6].map(i => A[i] * v[0] + A[i + 1] * v[1] + A[i + 2] * v[2]);
const theoTruc = ([x, y, z], g) => {
  const c = Math.cos(g),
    s = Math.sin(g),
    t = 1 - c;
  return [
    t * x * x + c,
    t * x * y - s * z,
    t * x * z + s * y,
    t * x * y + s * z,
    t * y * y + c,
    t * y * z - s * x,
    t * x * z - s * y,
    t * y * z + s * x,
    t * z * z + c,
  ];
};

// Danh sách chi tiết theo thứ tự cha trước, con sau
export function docThan(xml) {
  const d = new DOMParser().parseFromString(xml, 'text/xml'),
    ds = [];
  (function di(e, cha) {
    for (const b of e.children)
      if (b.tagName == 'body') {
        const j = [...b.children].find(x => x.tagName == 'joint');
        ds.push({
          ten: b.getAttribute('name'),
          cha,
          nang: +[...b.children].find(x => x.tagName == 'inertial')?.getAttribute('mass') || 0,
          p: so(b.getAttribute('pos') || '0 0 0'),
          khop: j ? KHOP.indexOf(j.getAttribute('name')) : -1,
          truc: j && so(j.getAttribute('axis')),
        });
        di(b, ds.length - 1);
      }
  })(d.querySelector('worldbody'), -1);
  return ds;
}
// q: 10 góc khớp (rad). Trả về vị trí, hướng của từng chi tiết và tâm, trục của từng khớp
export function tinhTuThe(ds, q, cao = 0.42) {
  const xpos = [],
    xmat = [],
    khop = [];
  ds.forEach((b, i) => {
    let R = [1, 0, 0, 0, 1, 0, 0, 0, 1],
      p = [0, 0, cao];
    if (b.cha >= 0) {
      const c = b.cha,
        Rc = xmat.slice(c * 9, c * 9 + 9);
      p = quay(Rc, b.p).map((x, k) => x + xpos[c * 3 + k]);
      R = b.khop < 0 ? Rc : nhan(Rc, theoTruc(b.truc, q[b.khop]));
      if (b.khop >= 0) khop[b.khop] = { tam: p, truc: quay(R, b.truc) };
    }
    xpos.push(...p);
    xmat.push(...R);
  });
  return { xpos, xmat, khop };
}

export async function taiMoHinh() {
  const [xml, mo, bin] = await Promise.all([
    lay('mybipedal.xml', 'text'),
    lay('robot.json', 'json'),
    lay('robot.bin', 'arrayBuffer'),
  ]);
  return { ds: docThan(xml), luoi: docLuoi(mo, bin) };
}

export async function moTuThe(host) {
  const { ds, luoi } = await taiMoHinh();
  if (!host.isConnected) return null;
  const V = new Ve(host, luoi, { cuon: false }),
    S = { than: Object.fromEntries(ds.map((b, i) => [b.ten, i])), viTri: [0, 0, 0.42], d: null };
  let song = true,
    thay = true;
  const nhin = new IntersectionObserver(e => {
    thay = e.at(-1).isIntersecting;
  });
  nhin.observe(host);
  const khung = () => {
    if (!song) return;
    requestAnimationFrame(khung);
    if (thay && S.d) V.ve(S);
  };
  requestAnimationFrame(khung);
  V.vuaDoi = true;
  V.q.xa = 1.32;
  V.q.el = 0.16;
  return {
    V,
    dat(q) {
      S.d = tinhTuThe(ds, q);
      return S.d.khop;
    },
    huy() {
      song = false;
      nhin.disconnect();
      V.huy();
    },
  };
}
