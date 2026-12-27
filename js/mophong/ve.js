// Dựng hình cho sân chơi mô phỏng: lưới 3D thật của robot, sàn, vật cản, máy quay đi theo robot. Cần window.THREE (js/lib/three.min.js).
import { CANH } from './mo-phong.js';
const T = window.THREE,
  mau = h => new T.Color(h).convertSRGBToLinear();
// Pháp tuyến mượt trên mặt cong, sắc ở cạnh gãy hơn 32 độ
function hinhLuoi(P, I) {
  const n = I.length / 3,
    F = new Float32Array(I.length),
    ke = new Uint32Array(P.length / 3 + 1),
    V = new Float32Array(I.length * 3),
    N = new Float32Array(I.length * 3),
    C = Math.cos(0.56);
  for (let f = 0; f < n; f++) {
    const [a, b, c] = [I[f * 3] * 3, I[f * 3 + 1] * 3, I[f * 3 + 2] * 3],
      ux = P[b] - P[a],
      uy = P[b + 1] - P[a + 1],
      uz = P[b + 2] - P[a + 2],
      vx = P[c] - P[a],
      vy = P[c + 1] - P[a + 1],
      vz = P[c + 2] - P[a + 2];
    F[f * 3] = uy * vz - uz * vy;
    F[f * 3 + 1] = uz * vx - ux * vz;
    F[f * 3 + 2] = ux * vy - uy * vx;
  }
  for (const i of I) ke[i + 1]++;
  for (let i = 1; i < ke.length; i++) ke[i] += ke[i - 1];
  const cho = ke.slice(),
    A = new Uint32Array(I.length);
  I.forEach((v, k) => (A[cho[v]++] = (k / 3) | 0));
  for (let k = 0; k < I.length; k++) {
    const f = ((k / 3) | 0) * 3,
      v = I[k],
      x = F[f],
      y = F[f + 1],
      z = F[f + 2],
      l = Math.hypot(x, y, z) || 1;
    let sx = 0,
      sy = 0,
      sz = 0;
    for (let j = ke[v]; j < ke[v + 1]; j++) {
      const g = A[j] * 3,
        m = Math.hypot(F[g], F[g + 1], F[g + 2]) || 1;
      if ((F[g] * x + F[g + 1] * y + F[g + 2] * z) / l / m > C) {
        sx += F[g];
        sy += F[g + 1];
        sz += F[g + 2];
      }
    }
    const m = Math.hypot(sx, sy, sz) || 1;
    N[k * 3] = sx / m;
    N[k * 3 + 1] = sy / m;
    N[k * 3 + 2] = sz / m;
    V[k * 3] = P[v * 3];
    V[k * 3 + 1] = P[v * 3 + 1];
    V[k * 3 + 2] = P[v * 3 + 2];
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(V, 3));
  g.setAttribute('normal', new T.BufferAttribute(N, 3));
  return g;
}
export function docLuoi(mo, bin) {
  return mo.luoi.map(l => {
    const v = new Int16Array(bin, ...l.v),
      P = new Float32Array(v.length);
    for (let i = 0; i < v.length; i++) P[i] = v[i] * mo.donVi;
    return { ...l, geo: hinhLuoi(P, new Uint16Array(bin, ...l.i)) };
  });
}

export class Ve {
  // o.xanh: robot trắng trên nền xanh như ở trang chủ (trang Sân chơi). o.cuon = false: không giành con lăn chuột (hình nằm giữa bài đọc). lech: đẩy robot lên bao nhiêu px để chừa chỗ cho nút phía dưới
  constructor(host, luoi, o = {}) {
    this.host = host;
    this.o = o;
    this.lech = 0;
    const r = (this.r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }));
    r.outputEncoding = T.sRGBEncoding;
    r.shadowMap.enabled = true;
    r.shadowMap.type = T.PCFSoftShadowMap;
    r.domElement.setAttribute('aria-hidden', 'true');
    host.prepend(r.domElement);
    const s = (this.s = new T.Scene());
    s.up.set(0, 0, 1);
    this.cam = new T.PerspectiveCamera(38, 1, 0.03, 40);
    this.cam.up.set(0, 0, 1);
    this.q = { az: -2.3, el: 0.28, xa: 1.75 };
    this.tam = new T.Vector3(0, 0, 0.22);
    this.troi = new T.HemisphereLight(0xffffff, 0x9aa4b2, 0.62);
    const d = (this.nang = new T.DirectionalLight(0xffffff, 0.62));
    d.castShadow = true;
    d.shadow.mapSize.set(1024, 1024);
    Object.assign(d.shadow.camera, { left: -0.9, right: 0.9, top: 0.9, bottom: -0.9, near: 0.5, far: 6 });
    d.shadow.bias = -0.0008;
    d.shadow.normalBias = 0.004;
    s.add(this.troi, d, d.target);
    this.vl = {
      nhua: new T.MeshStandardMaterial({ roughness: 0.62, metalness: 0.02 }),
      dongCo: new T.MeshStandardMaterial({ color: mau(0x2b3038), roughness: 0.42, metalness: 0.35 }),
      can: new T.MeshStandardMaterial({ roughness: 0.85 }),
      nen: new T.MeshStandardMaterial({ roughness: 0.9 }),
      dich: new T.MeshBasicMaterial({ color: mau(0x1f9d63), transparent: true, opacity: 0.38, depthWrite: false }),
    };
    this.than = {};
    for (const l of luoi) {
      const g = (this.than[l.than] = this.than[l.than] || new T.Group()),
        m = new T.Mesh(l.geo, l.dongCo ? this.vl.dongCo : this.vl.nhua);
      m.castShadow = m.receiveShadow = true;
      g.add(m);
      g.matrixAutoUpdate = false;
      s.add(g);
    }
    this.san = new T.Mesh(new T.PlaneGeometry(60, 60), new T.MeshStandardMaterial({ roughness: 0.95 }));
    this.san.receiveShadow = true;
    s.add(this.san);
    this.canh = new T.Group();
    s.add(this.canh);
    this.nen();
    this.keo();
    this.ro = new ResizeObserver(() => this.co());
    this.ro.observe(host);
    this.mo = new MutationObserver(() => this.nen());
    this.mo.observe(document.documentElement, { attributeFilter: ['data-nen'] });
    this.co();
  }
  nen() {
    const toi = document.documentElement.dataset.nen == 'toi',
      xanh = this.o.xanh,
      nen = xanh ? (toi ? 0x122a63 : 0x2f5bd0) : toi ? 0x18222e : 0xc9d2dc,
      gach = xanh
        ? toi
          ? ['#17337a', '#26479a']
          : ['#3a68dc', '#6a90ee']
        : toi
          ? ['#233141', '#33465b']
          : ['#dde3ea', '#c3ccd6'],
      c = document.createElement('canvas');
    c.width = c.height = 256;
    const x = c.getContext('2d');
    x.fillStyle = gach[0];
    x.fillRect(0, 0, 256, 256);
    x.strokeStyle = gach[1];
    x.lineWidth = 3;
    x.strokeRect(0, 0, 256, 256);
    x.lineWidth = 1;
    x.beginPath();
    x.moveTo(128, 0);
    x.lineTo(128, 256);
    x.moveTo(0, 128);
    x.lineTo(256, 128);
    x.stroke();
    const t = new T.CanvasTexture(c);
    t.encoding = T.sRGBEncoding;
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.repeat.set(120, 120);
    t.anisotropy = 8;
    const m = this.san.material;
    m.map?.dispose();
    m.map = t;
    m.needsUpdate = true;
    this.s.background = new T.Color(nen);
    this.s.fog = new T.Fog(nen, 4, 15);
    /* three r128 không đổi sRGB cho nền và sương */ this.vl.nhua.color = mau(
      xanh ? 0xe9ecf1 : toi ? 0xd9d5ca : 0x69707b,
    );
    this.vl.dongCo.color = mau(toi ? 0x2b3038 : 0x1b1e23);
    this.vl.can.color = mau(toi ? 0xc98a3c : 0xe0a050);
    this.vl.nen.color = mau(xanh ? (toi ? 0x3b5cae : 0x9db7f5) : toi ? 0x3d5168 : 0xb9c4d0);
  }
  datCanh(ten) {
    const c = CANH[ten];
    if (c.gia) this.q.az = -0.6; // nhìn từ phía trước để cột giá không che robot
    this.canh.children.forEach(m => m.geometry.dispose());
    this.canh.clear();
    for (const h of [...(c.hop || []), ...(c.gia || [])]) {
      const m = new T.Mesh(new T.BoxGeometry(...h.s.map(x => x * 2)), h.can ? this.vl.can : this.vl.nen);
      m.position.set(...h.p);
      if (h.nghieng) m.rotation.y = -h.nghieng;
      m.castShadow = h.can || h.s[2] < 0.02;
      m.receiveShadow = true;
      this.canh.add(m);
    }
    if (c.dich) {
      const cao = Math.max(
          0,
          ...(c.hop || []).filter(h => !h.can && Math.abs(c.dich[0] - h.p[0]) < h.s[0]).map(h => h.p[2] + h.s[2]),
        ),
        m = new T.Mesh(new T.CircleGeometry(c.dich[2], 40), this.vl.dich);
      m.position.set(c.dich[0], c.dich[1], cao + 0.004);
      this.canh.add(m);
    }
    this.vuaDoi = true;
  }
  co() {
    const w = this.host.clientWidth,
      h = this.host.clientHeight;
    if (!w || !h) return;
    this.r.setPixelRatio(Math.min(devicePixelRatio, 2));
    this.r.setSize(w, h, false);
    this.cam.aspect = w / h;
    this.cam.fov = w < h ? 52 : 38;
    const l = this.lech && (h < 420 ? -16 : this.lech);
    if (l) this.cam.setViewOffset(w, h, 0, l, w, h);
    /* màn thấp: hạ robot xuống khỏi thanh chọn cảnh */ this.cam.updateProjectionMatrix();
  }
  keo() {
    const e = this.r.domElement,
      p = new Map();
    let cach = 0;
    e.addEventListener('pointerdown', ev => {
      p.set(ev.pointerId, [ev.clientX, ev.clientY]);
      e.setPointerCapture(ev.pointerId);
      cach = 0;
    });
    e.addEventListener('pointermove', ev => {
      const a = p.get(ev.pointerId);
      if (!a) return;
      if (p.size == 1) {
        this.q.az -= (ev.clientX - a[0]) * 0.007;
        this.q.el = Math.min(1.45, Math.max(0.03, this.q.el + (ev.clientY - a[1]) * 0.006));
      }
      p.set(ev.pointerId, [ev.clientX, ev.clientY]);
      if (p.size == 2) {
        const [u, v] = [...p.values()],
          d = Math.hypot(u[0] - v[0], u[1] - v[1]);
        if (cach) this.thu(cach / d);
        cach = d;
      }
    });
    for (const t of ['pointerup', 'pointercancel'])
      e.addEventListener(t, ev => {
        p.delete(ev.pointerId);
        cach = 0;
      });
    if (this.o.cuon !== false)
      e.addEventListener(
        'wheel',
        ev => {
          ev.preventDefault();
          this.thu(Math.exp(ev.deltaY * 0.001));
        },
        { passive: false },
      );
  }
  thu(k) {
    this.q.xa = Math.min(6, Math.max(0.7, this.q.xa * k));
  }
  ve(S) {
    const X = S.d.xpos,
      R = S.d.xmat;
    for (const t in this.than) {
      const i = S.than[t],
        p = i * 3,
        r = i * 9;
      this.than[t].matrix.set(
        R[r],
        R[r + 1],
        R[r + 2],
        X[p],
        R[r + 3],
        R[r + 4],
        R[r + 5],
        X[p + 1],
        R[r + 6],
        R[r + 7],
        R[r + 8],
        X[p + 2],
        0,
        0,
        0,
        1,
      );
      this.than[t].matrixWorldNeedsUpdate = true;
    }
    const [x, y, z] = S.viTri,
      k = this.vuaDoi ? 1 : 0.12;
    this.vuaDoi = false;
    this.tam.x += (x - this.tam.x) * k;
    this.tam.y += (y - this.tam.y) * k;
    this.tam.z += (Math.max(0.12, z - 0.13) - this.tam.z) * k * 0.5;
    const { az, el, xa } = this.q,
      c = this.cam.position;
    c.set(
      this.tam.x + xa * Math.cos(el) * Math.cos(az),
      this.tam.y + xa * Math.cos(el) * Math.sin(az),
      Math.max(0.04, this.tam.z + xa * Math.sin(el)),
    );
    this.cam.lookAt(this.tam);
    this.nang.position.set(this.tam.x - 1, this.tam.y - 1.3, this.tam.z + 2.6);
    this.nang.target.position.copy(this.tam);
    this.r.render(this.s, this.cam);
  }
  huy() {
    this.ro.disconnect();
    this.mo.disconnect();
    this.canh.children.forEach(m => m.geometry.dispose());
    this.san.geometry.dispose();
    this.san.material.map?.dispose();
    this.r.dispose();
    this.r.forceContextLoss();
    this.r.domElement.remove();
  }
}
