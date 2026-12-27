// Mô hình robot 3D và các cảnh dùng trong bài. Cần js/lib/three.min.js.
// Mô hình đi bộ rút gọn: trạng thái = (tốc độ 0..4, độ chao đảo 0..5). Chao đảo tới 6 là ngã.
window.RL = {
  up: [0.04, 0.2, 0.36, 0.52, 0.72],
  step(s, w, a) {
    s = Math.max(0, Math.min(4, s + a - 1));
    w = Math.random() < RL.up[s] ? w + 1 : Math.max(0, w - 1);
    return [s, w, w >= 6];
  },
  reward(s, w, fall, k) {
    return (k.v * s) / 4 - k.b * (w / 12 + (fall ? 14 : 0)) - (k.e * (s * s)) / 16;
  },
  train(k, eps = 20000) {
    const Q = Array.from({ length: 30 }, () => [0, 0, 0]),
      hist = [];
    let acc = 0;
    for (let n = 0; n < eps; n++) {
      let s = 0,
        w = 0,
        tot = 0;
      const e = Math.max(0.05, 1 - n / (eps * 0.6)),
        lr = 0.2 * (1 - n / eps) ** 2 + 0.002;
      for (let t = 0; t < 60; t++) {
        const q = Q[s * 6 + w],
          a = Math.random() < e ? (Math.random() * 3) | 0 : RL.best(q);
        const [s2, w2, f] = RL.step(s, w, a),
          r = RL.reward(s2, w2, f, k);
        tot += r;
        q[a] += lr * (r + (f ? 0 : 0.8 * Math.max(...Q[s2 * 6 + w2])) - q[a]);
        if (f) break;
        s = s2;
        w = w2;
      }
      acc += tot;
      if ((n + 1) % (eps / 50) == 0) {
        hist.push(acc / (eps / 50));
        acc = 0;
      }
    }
    return { Q, hist };
  },
  best(q) {
    let b = 0;
    for (let i = 1; i < 3; i++) if (q[i] > q[b] + 1e-9) b = i;
    return b;
  },
  test(Q, n = 400) {
    let v = 0,
      c = 0,
      f = 0;
    for (let i = 0; i < n; i++) {
      let s = 0,
        w = 0;
      for (let t = 0; t < 60; t++) {
        const r = RL.step(s, w, RL.best(Q[s * 6 + w]));
        s = r[0];
        w = r[1];
        v += s;
        c++;
        if (r[2]) {
          f++;
          break;
        }
      }
    }
    return { speed: v / c / 4, fall: f / n };
  },
};

window.R3 = (() => {
  if (!window.THREE) return null;
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const M = {
    ivory: new THREE.MeshStandardMaterial({ color: 0xefe8d6, roughness: 0.7 }),
    dark: new THREE.MeshStandardMaterial({ color: 0x34363c, roughness: 0.45, metalness: 0.3 }),
    steel: new THREE.MeshStandardMaterial({ color: 0x8b9099, roughness: 0.35, metalness: 0.5 }),
    orange: new THREE.MeshStandardMaterial({ color: 0xf07a1c, roughness: 0.6 }),
    ghost: new THREE.MeshBasicMaterial({
      color: 0xff8a2a,
      transparent: true,
      opacity: 0.6,
      depthWrite: false,
      depthTest: false,
    }),
    target: new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.28, depthWrite: false }),
    line: new THREE.LineBasicMaterial({ color: 0x2a2c33, transparent: true, opacity: 0.55 }),
  };
  for (const k in M) M[k].color.convertSRGBToLinear();
  const C = h => new THREE.Color(h).convertSRGBToLinear();
  function add(g, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, rz);
    m.castShadow = m.receiveShadow = true;
    const ln = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 28), M.line);
    ln.raycast = () => {};
    m.add(ln);
    g.add(m);
    return m;
  }
  const cyl = (r, l, n = 36) => new THREE.CylinderGeometry(r, r, l, n),
    box = (a, b, c) => new THREE.BoxGeometry(a, b, c),
    H = Math.PI / 2;
  function ext(sh, d) {
    const g = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false, curveSegments: 24 });
    g.translate(0, 0, -d / 2);
    return g;
  }
  const hole = (sh, x, y, r) => {
    const p = new THREE.Path();
    p.absarc(x, y, r, 0, Math.PI * 2, true);
    sh.holes.push(p);
  };
  function ring(R, r, l) {
    const s = new THREE.Shape();
    s.absarc(0, 0, R, 0, Math.PI * 2);
    hole(s, 0, 0, r);
    return ext(s, l);
  }
  function motor(r, l, ax) {
    const g = new THREE.Group(),
      k = new THREE.Group();
    add(k, cyl(r, l), M.dark);
    add(k, cyl(r * 0.55, 0.03), M.steel, 0, l / 2 + 0.015);
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      add(k, cyl(r * 0.07, 0.03, 8), M.steel, Math.cos(a) * r * 0.76, l / 2 + 0.015, Math.sin(a) * r * 0.76);
    }
    if (ax == 'x') k.rotation.z = -H;
    if (ax == 'z') k.rotation.x = H;
    g.add(k);
    return g;
  }
  // Hình dạng dựng theo bản vẽ phân rã nguyên mẫu 2 (khối đơn giản, 1 đơn vị ≈ 100 mm)
  const make = {
    rs02p: () => motor(0.38, 0.32, 'x'),
    rs02r: () => motor(0.36, 0.62, 'z'),
    rs05: () => motor(0.23, 0.42, 'y'),
    rs00: () => motor(0.31, 0.5, 'x'),
    vong() {
      const g = new THREE.Group();
      add(g, cyl(0.44, 0.1), M.ivory, -0.46, 0, 0, 0, 0, H);
      add(g, ring(0.47, 0.37, 0.5), M.ivory);
      return g;
    },
    chac() {
      const g = new THREE.Group();
      for (const z of [-0.38, 0.38]) {
        const s = new THREE.Shape();
        s.absarc(0, 0, 0.43, 0, Math.PI);
        s.lineTo(-0.4, -0.55);
        s.lineTo(0.4, -0.55);
        hole(s, 0, 0, 0.14);
        add(g, ext(s, 0.09), M.ivory, 0, 0, z);
      }
      add(g, box(0.8, 0.09, 0.85), M.ivory, 0, -0.55, 0);
      return g;
    },
    dui() {
      const g = new THREE.Group(),
        s = new THREE.Shape();
      s.moveTo(-0.33, 0.45);
      s.lineTo(0.33, 0.45);
      s.lineTo(0.36, -0.1);
      s.lineTo(0.27, -0.5);
      s.lineTo(-0.27, -0.5);
      s.lineTo(-0.36, -0.1);
      add(g, ext(s, 0.66), M.ivory, 0, 0, 0, 0, H);
      for (const x of [-0.32, 0.32]) {
        add(g, cyl(0.42, 0.1), M.ivory, x, -1, 0, 0, 0, H);
        add(g, box(0.1, 0.62, 0.6), M.ivory, x, -0.72, 0);
      }
      return g;
    },
    cang() {
      const g = new THREE.Group(),
        s = new THREE.Shape();
      s.absarc(0, 0, 0.4, -0.7, Math.PI + 0.7);
      s.lineTo(-0.2, -1);
      s.absarc(0, -1.45, 0.38, Math.PI - 0.9, 0.9 + Math.PI * 2);
      s.lineTo(0.2, -0.5);
      hole(s, 0, 0, 0.32);
      hole(s, 0, -1.45, 0.32);
      add(g, ext(s, 0.48), M.ivory, 0, 0, 0, 0, -H);
      return g;
    },
    ban() {
      const g = new THREE.Group(),
        s = new THREE.Shape();
      s.moveTo(-0.55, -0.7);
      s.lineTo(1, -0.7);
      s.lineTo(1.05, -0.6);
      s.lineTo(0.75, -0.5);
      s.lineTo(-0.55, -0.5);
      add(g, ext(s, 0.8), M.ivory, 0, 0, 0, 0, -H);
      for (const x of [-0.33, 0.33]) {
        const c = new THREE.Shape();
        c.absarc(0, 0, 0.4, 0, Math.PI);
        c.lineTo(-0.52, -0.52);
        c.lineTo(0.62, -0.52);
        hole(c, 0, 0, 0.12);
        add(g, ext(c, 0.1), M.ivory, x, 0, 0, 0, -H);
      }
      return g;
    },
    kep() {
      const g = new THREE.Group();
      add(g, cyl(0.32, 0.72), M.dark, 0, 0, 0, 0, 0, H);
      add(g, cyl(0.24, 0.5), M.dark, 0, -0.5, 0.1);
      add(g, cyl(0.28, 0.12), M.orange, 0, -0.8, 0.1);
      add(g, box(1.7, 0.1, 0.16), M.steel, 0, -0.9, 0.1);
      g.userData.f = [-1, 1].map(q => {
        const f = new THREE.Group(),
          s = new THREE.Shape();
        s.moveTo(-0.14, 0);
        s.lineTo(0.16, 0);
        s.lineTo(0.1, -0.45);
        s.lineTo(-0.12, -0.8);
        s.lineTo(-0.2, -0.75);
        add(f, ext(s, 0.3), M.orange);
        add(f, box(0.05, 0.42, 0.26), M.dark, -0.17, -0.58, 0);
        f.scale.x = q;
        f.position.set(q * 0.5, -0.92, 0.1);
        g.add(f);
        return f;
      });
      return g;
    },
  };
  const SL = [
    // loại, nhóm khớp mang nó, vị trí khi lắp xong, vị trí trên bàn
    { k: 'rs02p', g: 'root', p: [0.8, 4.2, 0], t: [2.75, 5.2] },
    { k: 'vong', g: 'pitch', p: [1.46, 4.2, 0], t: [3.95, 5.2] },
    { k: 'rs02r', g: 'pitch', p: [1.46, 4.2, 0], t: [5.1, 5.2] },
    { k: 'chac', g: 'roll', p: [1.46, 4.2, 0], t: [2.85, 3.75] },
    { k: 'rs05', g: 'roll', p: [1.46, 3.42, 0], t: [4.05, 3.95] },
    { k: 'dui', g: 'yaw', p: [1.46, 3.2, 0], t: [5.2, 3.75] },
    { k: 'rs00', g: 'yaw', p: [1.46, 2.2, 0], t: [2.85, 2.2] },
    { k: 'cang', g: 'knee', p: [1.46, 2.2, 0], t: [4, 2.35] },
    { k: 'rs00', g: 'knee', p: [1.46, 0.75, 0], t: [5.2, 1.6] },
    { k: 'ban', g: 'ankle', p: [1.46, 0.75, 0], t: [2.9, 0.75] },
  ];
  const PIV = {
    root: [0, 0, 0],
    pitch: [0.8, 4.2, 0],
    roll: [1.46, 4.2, 0],
    yaw: [1.46, 3.42, 0],
    knee: [1.46, 2.2, 0],
    ankle: [1.46, 0.75, 0],
  };
  function Leg(full = true) {
    const g = {};
    let par = null,
      pp = [0, 0, 0];
    for (const k in PIV) {
      const o = (g[k] = new THREE.Group()),
        q = PIV[k];
      o.position.set(q[0] - pp[0], q[1] - pp[1], q[2] - pp[2]);
      if (par) par.add(o);
      par = o;
      pp = q;
    }
    g.parts = SL.map(s => {
      const o = make[s.k]();
      o.userData.s = s;
      if (full) mount(g, o, s);
      return o;
    });
    return g;
  }
  function mount(g, o, s) {
    const q = PIV[s.g];
    g[s.g].add(o);
    o.position.set(s.p[0] - q[0], s.p[1] - q[1], s.p[2] - q[2]);
  }
  function pose(L, h, r, y, k, a) {
    L.pitch.rotation.x = h;
    L.roll.rotation.z = r;
    L.yaw.rotation.y = y;
    L.knee.rotation.x = k;
    L.ankle.rotation.x = a;
  }
  function torso() {
    const g = new THREE.Group(),
      s = new THREE.Shape();
    s.moveTo(-0.55, 3.75);
    s.lineTo(0.55, 3.75);
    s.lineTo(0.65, 4);
    s.lineTo(0.65, 5.2);
    s.lineTo(0.4, 5.6);
    s.lineTo(-0.65, 5.6);
    s.lineTo(-0.65, 4);
    add(g, ext(s, 1.28), M.ivory, 0, 0, 0, 0, -H);
    add(g, box(0.8, 0.12, 0.03), M.dark, 0, 5.05, 0.66);
    add(g, box(0.9, 0.18, 0.8), M.dark, 0, 5.68, -0.1);
    add(g, box(0.35, 0.08, 0.35), M.steel, 0, 5.8, -0.1);
    return g;
  }
  function Robot(R = Leg(), L = Leg()) {
    const g = new THREE.Group();
    g.add(torso());
    g.add(R.root);
    L.root.scale.x = -1;
    g.add(L.root);
    const o = {
      g,
      R,
      L,
      ph: 0,
      walk(sp, dt, sway = 0) {
        o.ph += dt * (3 + sp * 5) * (sp > 0.02 ? 1 : 0);
        const A = Math.min(1, sp * 1.6) * 0.42;
        let top = 0;
        [
          [R, 0],
          [L, Math.PI],
        ].forEach(([q, f]) => {
          const s = Math.sin(o.ph + f),
            c = Math.max(0, Math.cos(o.ph + f)),
            h = -0.32 - A * s,
            k = 0.64 + A * 1.5 * c;
          pose(q, h, 0, 0, k, -(h + k));
          top = Math.max(top, 2 * Math.cos(h) + 1.45 * Math.cos(h + k) + 0.75);
        });
        g.position.y = (top - 4.2) * g.scale.x;
        g.rotation.z = sway;
      },
      sit(u) {
        [R, L].forEach(q => {
          const h = -0.32 - u * 0.75,
            k = 0.64 + u * 1.4;
          pose(q, h, 0, 0, k, -(h + k));
          g.position.y = (2 * Math.cos(h) + 1.45 * Math.cos(h + k) + 0.75 - 4.2) * g.scale.x;
        });
      },
    };
    return o;
  }

  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const vn = (x, n) => x.toFixed(n).replace('.', ',');
  // mount(khung, tên cảnh) -> { set(trạng thái), destroy() }
  function mountScene(el, kind) {
    let ren;
    try {
      ren = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch (e) {
      el.insertAdjacentHTML(
        'beforeend',
        '<p class="nogl">Trình duyệt chưa bật WebGL nên không hiện được mô hình 3D. Phần chữ và số liệu vẫn dùng được.</p>',
      );
      return { set() {}, destroy() {} };
    }
    ren.setPixelRatio(Math.min(devicePixelRatio, 2));
    ren.outputEncoding = THREE.sRGBEncoding;
    ren.shadowMap.enabled = true;
    ren.shadowMap.type = THREE.PCFSoftShadowMap;
    const cv = ren.domElement;
    el.prepend(cv);
    const scene = new THREE.Scene(),
      cam = new THREE.PerspectiveCamera(32, 1, 0.1, 200);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x5a78c8, 0.75));
    const sun = new THREE.DirectionalLight(0xfff4e2, 0.85);
    sun.position.set(6, 12, 9);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, far: 40 });
    sun.shadow.bias = -0.001;
    scene.add(sun);
    const fl = new THREE.Mesh(new THREE.CircleGeometry(40, 48), new THREE.ShadowMaterial({ opacity: 0.24 }));
    fl.rotation.x = -H;
    fl.receiveShadow = true;
    scene.add(fl);
    const grid = new THREE.GridHelper(40, 40, 0xffffff, 0xffffff);
    grid.material.transparent = true;
    grid.material.opacity = 0.13;
    scene.add(grid);
    const orb = { az: 0.5, el: 0.12, t: V(0, 2.7, 0), w: 6, h: 6.8 };
    const tag = (c = '') => {
      const d = document.createElement('div');
      d.className = 'tag3 ' + c;
      el.append(d);
      return d;
    };
    const S = SCENES[kind]({
      scene,
      orb,
      grid,
      tag,
      say: t => {
        const s = el.querySelector('.say');
        if (s) s.textContent = t;
      },
    });
    const place = () => {
      const w = el.clientWidth,
        h = el.clientHeight;
      if (!w || !h) return;
      ren.setSize(w, h, false);
      cam.aspect = w / h;
      cam.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(place);
    ro.observe(el);
    place();
    let drag = null,
      hien = true;
    const io = new IntersectionObserver(e => (hien = e[e.length - 1].isIntersecting));
    io.observe(el);
    cv.onpointerdown = e => {
      drag = [e.clientX, e.clientY];
      cv.setPointerCapture(e.pointerId);
    };
    cv.onpointermove = e => {
      if (!drag) return;
      orb.az -= (e.clientX - drag[0]) * 0.007;
      if (e.pointerType != 'touch') orb.el = Math.max(-0.03, Math.min(1.45, orb.el + (e.clientY - drag[1]) * 0.005));
      drag = [e.clientX, e.clientY];
    };
    cv.onpointerup = cv.onpointercancel = () => (drag = null);
    // ghim nhãn chữ vào một điểm 3D, không cho tràn khỏi khung
    const at = (d, v) => {
      const p = v.clone().project(cam),
        W = el.clientWidth,
        h = el.clientHeight,
        a = d.offsetWidth / 2 + 4,
        b = d.offsetHeight / 2 + 4;
      d.style.left = Math.max(a, Math.min(W - a, ((p.x + 1) / 2) * W)) + 'px';
      d.style.top = Math.max(b, Math.min(h - b, ((1 - p.y) / 2) * h)) + 'px';
    };
    let t0 = performance.now();
    ren.setAnimationLoop(t => {
      const dt = Math.max(0, Math.min(0.05, (t - t0) / 1000));
      t0 = t;
      if (!hien) return;
      const tn = Math.tan((cam.fov * Math.PI) / 360),
        d = Math.max(orb.h / 2 / tn, orb.w / 2 / tn / cam.aspect) * 1.06,
        c = Math.cos(orb.el);
      cam.position.set(
        orb.t.x + d * c * Math.sin(orb.az),
        orb.t.y + d * Math.sin(orb.el),
        orb.t.z + d * c * Math.cos(orb.az),
      );
      cam.lookAt(orb.t);
      cam.updateMatrixWorld();
      S.tick(dt, t / 1000, at);
      ren.render(scene, cam);
    });
    return {
      set: S.set || (() => {}),
      destroy() {
        ren.setAnimationLoop(null);
        ro.disconnect();
        io.disconnect();
        ren.dispose();
        ren.forceContextLoss();
        cv.remove();
        el.querySelectorAll('.tag3').forEach(x => x.remove());
      },
    };
  }
  // vật liệu cho mũi tên, đường kẻ: luôn vẽ đè lên trên
  const flat = (c, o = 1) =>
    new THREE.MeshBasicMaterial({ color: C(c), transparent: true, opacity: o, depthTest: false });
  function rod(g, mat, r = 0.05) {
    const q = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 12), mat);
    q.renderOrder = 5;
    g.add(q);
    return q;
  }
  function cone(g, mat) {
    const q = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.38, 20), mat);
    q.renderOrder = 5;
    g.add(q);
    return q;
  }

  const SCENES = {
    // Trang chủ và trang lộ trình: robot đi tại chỗ
    dibo({ scene, orb, grid }) {
      const b = Robot();
      scene.add(b.g);
      Object.assign(orb, { az: 0.62, el: 0.1, w: 6, h: 6.9 });
      let x = 0;
      b.walk(0.5, 0.12);
      return {
        tick(dt) {
          if (calm) return;
          b.walk(0.5, dt);
          grid.position.z = -((x += dt * 2) % 1);
        },
      };
    },

    // Sân thử ở trang chủ: đẩy robot từ phía sau. Coi robot là khối cứng 8,4 kg lật quanh mũi chân,
    // chỉ đổ khi cú đẩy đủ nâng trọng tâm qua mũi chân. set({u: độ chùng gối 0..1}) hoặc set({J: xung lực N·s, xong: hàm nhận true nếu đứng vững})
    day({ scene, orb }) {
      const rong = matchMedia('(min-width:1001px),(max-height:500px) and (orientation:landscape)'),
        khung = () =>
          Object.assign(
            orb,
            rong.matches
              ? { w: 8, h: 9.2, t: V(0, 3.2, innerWidth < 1251 ? -1.6 : -0.3) }
              : { w: 10, h: 7, t: V(0, 2.8, 2.5) },
          );
      orb.az = -1.12;
      orb.el = 0.1;
      const B = 0.95,
        lat = new THREE.Group(),
        b = Robot();
      lat.position.z = B;
      b.g.position.z = -B;
      lat.add(b.g);
      scene.add(lat);
      const ten = new THREE.Group(),
        mt = flat(0xfcc038),
        th = rod(ten, mt, 0.1),
        mui = cone(ten, mt);
      th.rotation.x = mui.rotation.x = H;
      mui.position.z = 0.75;
      mui.scale.setScalar(1.5);
      ten.scale.setScalar(0.8);
      ten.visible = false;
      scene.add(ten);
      let u = 0,
        uu = 0,
        a = 0,
        w = 0,
        J = 0,
        pha = '',
        cho = 0,
        md = 0,
        xong = null,
        hang = null;
      const so = () => {
        const h = 0.42 - 0.1 * uu,
          k = B / 10;
        return { r: Math.hypot(k, h), al: Math.atan(k / h) };
      };
      const day = n => {
        pha = 'day';
        md = 0.32;
        J = n.J;
        xong = n.xong;
        ten.visible = true;
      };
      return {
        set(n) {
          if ('u' in n) u = n.u;
          if (n.J) hang = n;
        },
        tick(dt, t) {
          khung();
          if (!pha && hang && Math.abs(u - uu) < 0.03) {
            day(hang);
            hang = null;
          }
          if (!pha) uu += (u - uu) * Math.min(1, dt * 7);
          b.sit(uu * 0.62 - 0.38 * (1 - uu));
          b.g.rotation.z = pha || calm ? 0 : Math.sin(t * 1.3) * 0.008;
          if (pha == 'day') {
            md -= dt;
            ten.position.set(0, 4.5 - uu, -1.75 - md * 3);
            if (md <= 0) {
              w = J / 8.4 / so().r;
              pha = 'lat';
            }
          } else if (pha == 'lat') {
            const { r, al } = so();
            for (let i = 0; i < 4; i++) {
              w -= ((9.8 / r) * Math.sin(al - a) * dt) / 4;
              a += (w * dt) / 4;
            }
            if (a <= 0 || a > 0.7) ten.visible = false;
            if (a <= 0) {
              a = w = 0;
              pha = 'nghi';
              cho = 0.7;
              xong(true);
            } else if (a > 1.42) {
              a = 1.42;
              w = 0;
              pha = 'nga';
              cho = 2;
              xong(false);
            }
          } else if (pha) {
            cho -= dt;
            if (cho <= 0) {
              a = pha == 'nga' ? Math.max(0, a - dt * 1.8) : 0;
              if (!a) pha = '';
            }
          }
          lat.rotation.x = a;
        },
      };
    },

    // Robot lắp dần ở trang lộ trình: phần chưa có thì vẽ mờ. set({co: [tên nhóm khớp hoặc 'than']})
    lap({ scene, orb }) {
      Object.assign(orb, { az: 0.5, el: 0.12, w: 5.4, h: 6.9, t: V(0, 2.8, 0) });
      const b = Robot(),
        mo = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.1, depthWrite: false }),
        nh = [[b.g.children[0], 'than']];
      [b.R, b.L].forEach(l => l.parts.forEach(p => nh.push([p, p.userData.s.g])));
      nh.forEach(([p]) =>
        p.traverse(m => {
          if (m.isMesh) m.userData.m = m.material;
        }),
      );
      b.sit(-0.1);
      scene.add(b.g);
      const set = n =>
        nh.forEach(([p, g]) =>
          p.traverse(m => {
            if (m.isMesh) {
              const co = n.co.includes(g);
              m.material = co ? m.userData.m : mo;
              m.castShadow = co;
            }
          }),
        );
      set({ co: [] });
      return {
        set,
        tick(dt) {
          if (!calm) orb.az += dt * 0.25;
        },
      };
    },

    // Cánh cửa: cùng lực F, đổi khoảng cách d tới bản lề. 5 đơn vị = 1 m
    cua({ scene, orb, tag }) {
      Object.assign(orb, { az: 0.35, el: 0.62, w: 7.4, h: 6, t: V(0, 1.5, 0) });
      const s = { d: 0.4, F: 20, anM: 0 };
      const g = new THREE.Group();
      scene.add(g);
      for (const x of [-2.35, 2.35]) add(g, box(0.3, 3.7, 0.45), M.ivory, x, 1.85, 0);
      add(g, box(5, 0.3, 0.45), M.ivory, 0, 3.85, 0);
      const dr = new THREE.Group();
      dr.position.set(-2.15, 0, 0);
      g.add(dr);
      add(dr, box(4.2, 3.5, 0.14), M.orange, 2.13, 1.8, 0);
      add(dr, cyl(0.07, 0.3), M.steel, 3.95, 1.75, 0.18);
      for (const y of [0.6, 3]) add(g, cyl(0.11, 0.5), M.steel, -2.15, y, 0.12);
      const P = rod(dr, flat(0xffffff), 0.06),
        hd = cone(dr, flat(0xffffff)),
        L = rod(dr, flat(0xffe08a), 0.05);
      P.rotation.x = hd.rotation.x = -H;
      L.rotation.z = H;
      const lF = tag(),
        ld = tag(),
        lM = tag('big');
      let a = 0,
        v = 0,
        push = 0,
        wait = 0,
        dd = s.d;
      return {
        set(n) {
          Object.assign(s, n);
          if (n.push) {
            a = v = 0;
            push = 0.9;
            wait = 2.2;
          } else if ('d' in n) a = v = push = wait = 0;
        },
        tick(dt, t, at) {
          dd += (s.d - dd) * Math.min(1, dt * 10);
          const X = dd * 5;
          if (push > 0) {
            push -= dt;
            v += s.F * s.d * 0.42 * dt;
          } else v *= Math.max(0, 1 - dt * 2.4);
          a = Math.min(1.45, a + v * dt);
          if (wait > 0 && push <= 0 && (wait -= dt) <= 0) {
            a = v = 0;
          }
          dr.rotation.y = a;
          P.position.set(X, 1.75, 1.05);
          P.scale.y = 1;
          hd.position.set(X, 1.75, 0.36);
          L.position.set(X / 2, 1.75, 0.13);
          L.scale.y = X;
          dr.updateMatrixWorld();
          const w = (x, y, z) => dr.localToWorld(V(x, y, z));
          lF.textContent = 'F = ' + s.F + ' N';
          at(lF, w(X, 2.15, 1.6));
          ld.textContent = 'd = ' + vn(s.d, 1) + ' m';
          at(ld, w(X / 2, 2.75, 0.2));
          lM.hidden = !!s.anM;
          lM.textContent = 'M = ' + vn(s.F * s.d, 0) + ' N·m';
          at(lM, V(0, 4.4, 0));
        },
      };
    },

    // Bàn ô vuông của bài Tiểu học. Camera luôn ở sau lưng robot nên trái, phải của robot trùng với trái, phải của em.
    // set({ban}), set({dat:[cột,hàng,hướng]}), set({di:[cột,hàng]}), set({quay:1|-1}), set({vap:[dx,dy]}), set({lam:'buoc'|'nhun'|'vong'}) kèm xong: hàm gọi khi diễn xong
    // set({goi: đường đi}) hiện chấm vàng, set({vui:1}) nhảy mừng, set({ngu:1}) ngồi ngủ, set({gan:1}) nhìn gần
    choi({ scene, orb }) {
      const T = 2.6,
        san = new THREE.Group(),
        cham = new THREE.Group(),
        bo = new THREE.Group(),
        b = Robot();
      scene.add(san, cham, bo);
      bo.scale.setScalar(0.54);
      bo.add(b.g);
      add(b.g, box(1.02, 0.78, 0.08), M.dark, 0, 4.68, 0.68);
      const mat = [-0.24, 0.24].map(x => {
        const m = new THREE.Mesh(
          new THREE.CircleGeometry(0.14, 24),
          new THREE.MeshBasicMaterial({ color: C(0xffd34d) }),
        );
        m.position.set(x, 4.7, 0.725);
        b.g.add(m);
        return m;
      });
      const mt = new THREE.Shape();
      mt.moveTo(-0.8, 0);
      mt.lineTo(0.8, 0);
      mt.lineTo(0, 0.95);
      const mui = new THREE.Mesh(new THREE.ShapeGeometry(mt), new THREE.MeshBasicMaterial({ color: C(0xfcc038) }));
      mui.rotation.x = H;
      mui.material.side = THREE.DoubleSide;
      mui.position.set(0, 0.12, 1.55);
      bo.add(mui);
      const o1 = new THREE.MeshStandardMaterial({ color: C(0x86a6f5), roughness: 0.9 }),
        o2 = new THREE.MeshStandardMaterial({ color: C(0x7396ee), roughness: 0.9 }),
        vang = new THREE.MeshStandardMaterial({ color: C(0xfcc038), roughness: 0.6 }),
        luc = new THREE.MeshStandardMaterial({ color: C(0x3ecf7a), roughness: 0.5 });
      let G = { c: 1, r: 1 },
        pin = null,
        th = 0,
        A = null,
        ngu = 0,
        ngo = 0,
        vui = 0,
        gan = 1,
        nhay = 0,
        dat = false;
      const X = c => (c - (G.c - 1) / 2) * T,
        Z = r => (r - (G.r - 1) / 2) * T,
        goc = d => Math.PI - d * H;
      const don = g => {
        while (g.children.length) g.remove(g.children[0]);
      };
      const xep = n => {
        G = n;
        don(san);
        don(cham);
        pin = null;
        for (let c = 0; c < G.c; c++)
          for (let r = 0; r < G.r; r++)
            add(san, box(T * 0.95, 0.2, T * 0.95), (c + r) % 2 ? o1 : o2, X(c), -0.08, Z(r));
        (G.hop || []).forEach(h => add(san, box(1.55, 1.35, 1.55), M.orange, X(h[0]), 0.7, Z(h[1])));
        if (G.dich) {
          add(san, cyl(0.95, 0.08), vang, X(G.dich[0]), 0.06, Z(G.dich[1]));
          pin = new THREE.Group();
          add(pin, cyl(0.36, 1), luc, 0, 0, 0);
          add(pin, cyl(0.37, 0.18), M.dark, 0, -0.42, 0);
          add(pin, cyl(0.15, 0.16), M.steel, 0, 0.58, 0);
          pin.position.set(X(G.dich[0]), 1.2, Z(G.dich[1]));
          san.add(pin);
        }
        const d = G.dau;
        bo.position.set(X(d[0]), 0, Z(d[1]));
        th = goc(d[2]);
      };
      const goc3 = () => {
        dat = false;
        orb.az = gan ? 0.35 : 0.12;
        orb.el = gan ? 0.12 : 0.7;
      };
      return {
        set(n) {
          if (n.ban) {
            xep(n.ban);
            A = null;
            vui = 0;
          }
          if ('gan' in n) {
            gan = n.gan;
            goc3();
          }
          if ('ngu' in n) ngu = n.ngu;
          if (n.dat) {
            A = null;
            bo.position.set(X(n.dat[0]), 0, Z(n.dat[1]));
            th = goc(n.dat[2]);
            if (pin) pin.visible = true;
          }
          if (n.vui) {
            vui = 1.8;
            if (pin) pin.visible = false;
          }
          if ('goi' in n) {
            don(cham);
            (n.goi || []).slice(1, -1).forEach(p => add(cham, cyl(0.3, 0.05), vang, X(p[0]), 0.06, Z(p[1])));
          }
          const p = bo.position,
            lam = (k, s, m) => {
              A = { k, t: 0, s, xong: n.xong, x: p.x, z: p.z, th, ...m };
            };
          if (n.di) lam('di', 0.97, { x2: X(n.di[0]), z2: Z(n.di[1]) });
          if (n.quay) lam('quay', 0.7, { th2: th - n.quay * H });
          if (n.vap) lam('vap', 0.9, { dx: n.vap[0], dz: n.vap[1] });
          if (n.lam) lam(n.lam, { buoc: 1.94, nhun: 1.8, vong: 1.7 }[n.lam], { th2: th - Math.PI * 2 });
        },
        tick(dt, t) {
          const w = gan ? 5 : Math.max(5.4, G.c * T + 0.8),
            h = gan ? 5.7 : G.r * T * 0.62 + 4.6,
            ty = gan ? 1.85 : 1.35,
            k = dat ? Math.min(1, dt * 5) : 1;
          dat = true;
          orb.w += (w - orb.w) * k;
          orb.h += (h - orb.h) * k;
          orb.t.y += (ty - orb.t.y) * k;
          if (!gan) {
            orb.az = Math.max(-0.45, Math.min(0.45, orb.az));
            orb.el = Math.max(0.5, Math.min(1.25, orb.el));
          }
          let u = 0,
            di = 0;
          b.g.rotation.x = 0;
          if (A) {
            A.t += dt;
            const q = Math.min(1, A.t / A.s),
              e = q * q * (3 - 2 * q),
              bp = Math.sqrt(Math.sin(Math.PI * q) || 0);
            if (A.k == 'di') {
              di = 0.7 * bp;
              bo.position.x = A.x + (A.x2 - A.x) * e;
              bo.position.z = A.z + (A.z2 - A.z) * e;
            } else if (A.k == 'quay' || A.k == 'vong') {
              di = 0.4 * bp;
              th = A.th + (A.th2 - A.th) * e;
            } else if (A.k == 'vap') {
              const l = Math.sin(Math.PI * Math.min(1, q * 1.6));
              di = q < 0.5 ? 0.5 : 0;
              bo.position.x = A.x + A.dx * l * 0.6;
              bo.position.z = A.z + A.dz * l * 0.6;
              b.g.rotation.x = q > 0.35 ? -Math.sin(((q - 0.35) / 0.65) * Math.PI) * 0.2 : 0;
            } else if (A.k == 'buoc') di = 0.9 * bp;
            else u = 0.5 - 0.5 * Math.cos(q * Math.PI * 4);
            if (q >= 1) {
              const f = A.xong;
              A = null;
              if (f) f();
            }
          }
          ngo += ((ngu ? 1 : 0) - ngo) * Math.min(1, dt * 6);
          if (di) b.walk(di, dt);
          else {
            b.g.rotation.z = 0;
            b.sit(Math.max(u * 0.75, ngo * 0.85));
          }
          if (vui > 0) vui -= dt;
          nhay = vui > 0 && !calm ? Math.abs(Math.sin(vui * 5.2)) * 0.55 : 0;
          bo.position.y = nhay;
          if (nhay) b.g.rotation.z = Math.sin(vui * 10.4) * 0.1;
          if (ngo > 0.5 && !calm) b.g.rotation.x = 0.1 + Math.sin(t * 1.6) * 0.03;
          bo.rotation.y = th;
          mui.visible = !gan;
          const ch = ngo > 0.4 ? 0.12 : t % 3.4 < 0.13 && !calm ? 0.12 : 1;
          mat.forEach(m => (m.scale.y = ch));
          if (pin && !calm) {
            pin.position.y = 1.2 + Math.sin(t * 2.2) * 0.12;
            pin.rotation.y = t;
          }
        },
      };
    },

    // Robot treo trên dây rồi thả, dùng cho bài Tiểu học "Vì sao robot ngã?". on: {hong, goi, co} động cơ bật hay tắt.
    // set({treo:1}): treo lên; {tha:1, xong}: thả dây; {nam: on}: ngã sẵn; {dung:1}: đứng dậy; {khuyu:1}: từ từ khuỵu gối; {hien}: vòng xanh ở khớp đang bật; {ngay:1}: đổi dáng luôn
    nga({ scene, orb }) {
      Object.assign(orb, { az: 0.95, el: 0.1, w: 7.4, h: 8.6, t: V(0, 3, 0) });
      const b = Robot();
      scene.add(b.g);
      add(b.g, box(1.02, 0.78, 0.08), M.dark, 0, 4.68, 0.68);
      const mat = [-0.24, 0.24].map(x => {
        const m = new THREE.Mesh(
          new THREE.CircleGeometry(0.14, 24),
          new THREE.MeshBasicMaterial({ color: C(0xffd34d) }),
        );
        m.position.set(x, 4.7, 0.725);
        b.g.add(m);
        return m;
      });
      const day = add(scene, cyl(0.05, 7, 10), M.orange, 0, 0, 0),
        KH = ['hong', 'goi', 'co'],
        vo = KH.map((k, i) => {
          const m = new THREE.MeshStandardMaterial({
            color: C(0x3ecf7a),
            emissive: C(0x1f9d57),
            emissiveIntensity: 0.5,
            roughness: 0.5,
            transparent: true,
            opacity: 0,
          });
          [b.R, b.L].forEach(q => {
            const v = new THREE.Mesh(cyl([0.52, 0.46, 0.42][i], [0.95, 0.72, 0.7][i]), m);
            v.rotation.z = H;
            q[['roll', 'knee', 'ankle'][i]].add(v);
          });
          return m;
        });
      // dáng: [thân, đùi, cẳng chân, bàn chân], góc so với phương thẳng đứng
      const DG = [0, -0.32, 0.32, 0],
        GOI = [0.25, -1.2, 1.05, 0],
        HG = [1.5, -0.32, 0.32, 0],
        HGOI = [1.2, -1.2, 1.05, 0],
        NAM = [1.6, 1.6, 1.75, 1.5];
      const nga = o => (!o.co ? (o.goi ? [NAM] : [GOI, NAM]) : !o.goi ? [o.hong ? GOI : HGOI] : o.hong ? [DG] : [HG]);
      let on = { hong: 0, goi: 0, co: 0 },
        p = [...DG],
        nang = 1,
        treo = 1,
        hien = 1,
        vui = 0,
        A = [],
        xong = null,
        dy = 0;
      const ong = [0, 0, 0];
      const den = (to, s, l = 0, roi = 0) => A.push({ to, s: calm ? s * 0.5 : s, l, roi, t: 0, tu: null }),
        het = () => {
          while (A.length) {
            const q = A.shift();
            p = [...q.to];
            nang = q.l;
          }
        };
      return {
        set(n) {
          if ('hien' in n) hien = n.hien;
          if (n.on) on = { ...n.on };
          if (n.treo) {
            treo = 1;
            dy = 0;
            A = [];
            den(DG, 0.6, 1);
          }
          if (n.nam) {
            on = { ...n.nam };
            treo = 0;
            dy = 9;
            A = [];
            nga(on).forEach(d => den(d, 0.01));
            het();
          }
          if (n.tha) {
            treo = 0;
            A = [];
            den(DG, 0.24, 0, 1);
            nga(on).forEach(d => den(d, d == NAM ? 0.75 : d == DG ? 0.3 : 0.5, 0, 1));
          }
          if (n.dung) {
            on = { hong: 1, goi: 1, co: 1 };
            treo = 0;
            dy = 9;
            A = [];
            den(DG, 1.1);
          }
          if (n.khuyu) {
            on = { hong: 1, goi: 0, co: 1 };
            treo = 0;
            A = [];
            den(GOI, 1.7);
          }
          if (n.vui) vui = 1.5;
          if (n.ngay) het();
          if ('xong' in n) {
            xong = n.xong;
            if (!A.length) {
              const f = xong;
              xong = null;
              setTimeout(f, 500);
            }
          }
        },
        tick(dt, t) {
          if (A.length) {
            const q = A[0];
            if (!q.tu) {
              q.tu = [...p];
              q.l0 = nang;
            }
            q.t += dt;
            const k = Math.min(1, q.t / q.s),
              e = q.roi ? k * k : k * k * (3 - 2 * k);
            p = q.tu.map((x, i) => x + (q.to[i] - x) * e);
            nang = q.l0 + (q.l - q.l0) * e;
            if (k >= 1) {
              A.shift();
              if (!A.length && xong) {
                const f = xong;
                xong = null;
                f();
              }
            }
          }
          KH.forEach((k, i) => {
            ong[i] += ((on[k] ? 1 : 0) - ong[i]) * Math.min(1, dt * 7);
            vo[i].opacity = hien ? ong[i] * 0.85 : 0;
            vo[i].visible = vo[i].opacity > 0.02;
          });
          const [be, th, ca, ba] = p,
            cao = 0.7 * Math.cos(ba) + Math.sin(ba) + 0.05 + 1.45 * Math.cos(ca) + 2 * Math.cos(th) + nang * 0.8,
            xa = 1.45 * Math.sin(ca) + 2 * Math.sin(th);
          [
            [b.R, 0],
            [b.L, 2.1],
          ].forEach(([q, f]) => {
            const s = calm ? 0.6 : Math.sin(t * 2.7 + f),
              d = [0.3 * s, 0.34 * (1 + s), 0.42 * Math.sin(t * 3.6 + f)].map((x, i) => x * (1 - ong[i]) * nang);
            pose(q, th - be + d[0], 0, 0, ca - th + d[1], ba - ca + d[2]);
          });
          if (vui > 0) vui -= dt;
          const nhay = vui > 0 && !calm && !nang && be < 0.1 && !A.length ? Math.abs(Math.sin(vui * 6.3)) * 0.4 : 0;
          b.g.rotation.x = be;
          b.g.position.set(0, cao - 4.2 * Math.cos(be) + nhay, xa * 0.5 - 4.2 * Math.sin(be));
          if (!treo) dy += dt * 9;
          day.visible = dy < 9;
          day.position.set(0, cao + 1.55 + 3.5 + dy, xa * 0.5);
          const nham = be > 1 ? 0.12 : t % 3.4 < 0.13 && !calm ? 0.12 : 1;
          mat.forEach(m => (m.scale.y = nham));
        },
      };
    },

    // Robot thật đứng trên một chân, dùng cho màn hình học từng bước. Cẳng chân thẳng đứng, đùi nghiêng th độ, đùi dài 0,20 m.
    // set({th, m, hien}): hien gồm P (trọng lượng), g (giá của lực), d (cánh tay đòn), M. set({nhip:[a,b]}): tự chùng qua lại.
    // set({thu:{lech, xong, va}}): lech > 0 động cơ yếu, robot khuỵu; < 0 động cơ thừa sức, gối bật thẳng; 0 đứng vững. set({vui:1}): gật nhẹ
    goi({ scene, orb, tag }) {
      Object.assign(orb, { az: 1.12, el: 0.07, w: 7.2, h: 7.8, t: V(0, 2.95, -0.7) });
      const B = 0.55,
        root = new THREE.Group(),
        b = Robot();
      root.position.z = -B;
      root.add(b.g);
      scene.add(root);
      const hot = M.dark.clone(),
        k0 = hot.color.clone(),
        k1 = C(0xe03a1e);
      b.R.parts.forEach(p => {
        if (p.userData.s.k == 'rs00' && p.userData.s.g == 'yaw')
          p.traverse(q => {
            if (q.isMesh && q.material == M.dark) q.material = hot;
          });
      });
      const nong = new THREE.MeshStandardMaterial({
        color: C(0xe03a1e),
        emissive: C(0xe03a1e),
        emissiveIntensity: 0.35,
        roughness: 0.6,
        transparent: true,
        opacity: 0,
      });
      b.R.knee.add(new THREE.Mesh(cyl(0.43, 0.66), nong));
      b.R.knee.children[b.R.knee.children.length - 1].rotation.z = H; // vỏ gối đỏ dần khi moment lớn
      const hop = add(b.g, box(1.1, 0.75, 0.95), M.orange, 0, 6.15, -0.1),
        g = new THREE.Group();
      scene.add(g);
      const X = 2,
        line = rod(g, flat(0xffffff, 0.6), 0.025),
        d = rod(g, flat(0xffe08a), 0.07),
        P = rod(g, flat(0xffffff), 0.06),
        hd = cone(g, flat(0xffffff)),
        kn = new THREE.Mesh(new THREE.SphereGeometry(0.13, 20, 14), flat(0xffe08a));
      kn.renderOrder = 6;
      g.add(kn);
      hd.rotation.x = Math.PI;
      d.rotation.x = H;
      kn.position.set(X, 2.2, 0);
      const lP = tag(),
        l2 = tag(),
        lM = tag('big'),
        s = { th: 20, m: 8.4, hien: '' };
      let a = 0.35,
        m = 8.4,
        phi = 0,
        w = 0,
        y = 0,
        pha = '',
        cho = 0,
        T = null,
        vui = 0,
        nhip = null,
        rung = 0;
      const xong = () => {
        const f = T && T.xong;
        T = null;
        if (f) f();
      };
      return {
        set(n) {
          if (n.yen) {
            T = null;
            w = y = 0;
            pha = phi || y ? 've' : '';
            cho = 0;
          }
          for (const k of ['th', 'm', 'hien']) if (k in n) s[k] = n[k];
          if ('nhip' in n) nhip = n.nhip;
          if (n.vui && !pha) vui = 0.9;
          if (n.thu) {
            T = n.thu;
            pha = 'thu';
            w = 0;
            cho = 1.5;
          }
        },
        tick(dt0, t, at) {
          const dt = calm ? dt0 * 3 : dt0;
          m += (s.m - m) * Math.min(1, dt * 8);
          rung = 0;
          if (!pha) {
            const dich =
              nhip && !calm ? nhip[0] + (nhip[1] - nhip[0]) * (0.5 - 0.5 * Math.cos(t * 1.1)) : nhip ? nhip[1] : s.th;
            a += ((dich * Math.PI) / 180 - a) * Math.min(1, dt * 7);
          } else if (pha == 'thu') {
            const l = T ? T.lech : 0;
            if (!l) {
              rung = 0.012;
              if ((cho -= dt) <= 0) {
                pha = '';
                vui = 0.9;
                xong();
              }
            } else {
              rung = 0.01;
              w += (l > 0 ? 1.1 + l * 5 : -1.6 + l * 3) * dt;
              a += w * dt;
              if (a > 1.46) {
                a = 1.46;
                w = 0.4;
                pha = 'do';
              } else if (a <= 0) {
                a = 0;
                w = 3.6;
                pha = 'bat';
              }
            }
          } else if (pha == 'do') {
            w += 5 * dt;
            phi += w * dt;
            if (phi >= 0.8) {
              phi = 0.8;
              pha = 'nam';
              cho = 1.5;
              if (T && T.va) T.va();
              xong();
            }
          } else if (pha == 'bat') {
            y += w * dt;
            w -= 11 * dt;
            if (y <= 0) {
              y = 0;
              pha = 'nam';
              cho = 0.9;
              xong();
            }
          } else if (pha == 'nam') {
            if ((cho -= dt) <= 0) pha = 've';
          } else {
            phi = Math.max(0, phi - dt * 1.6);
            y = 0;
            if (!phi) pha = '';
          }
          if (vui > 0) vui -= dt;
          const g1 = vui > 0 && !calm ? Math.sin(vui * 14) * 0.05 : 0,
            ng = rung && !calm ? Math.sin(t * 55) * rung : 0,
            aa = a + ng;
          pose(b.R, -aa, 0, 0, aa, 0);
          const h = -(1.25 + 0.25 * aa);
          pose(b.L, h, 0, 0, 1.35, -(h + 1.35));
          b.g.position.set(-1.46 * 0.35, 2 * Math.cos(aa) - 2, B - 2 * Math.sin(aa));
          b.g.rotation.z = g1;
          root.rotation.x = -phi;
          root.position.y = y;
          hop.visible = s.m > 8.41;
          const hy = 2.2 + 2 * Math.cos(aa),
            hz = -2 * Math.sin(aa),
            F = m * 10,
            dm = 0.2 * Math.sin(aa),
            Mo = F * dm,
            co = k => s.hien.includes(k) && phi == 0 && y == 0;
          {
            const do1 = Math.min(1, Math.max(0, (Mo - 6) / 5.5));
            hot.color.copy(k0).lerp(k1, do1);
            nong.opacity = do1;
          }
          line.visible = co('g');
          line.position.set(X, (hy + 1.4) / 2, hz);
          line.scale.y = hy - 1.4 + 0.6;
          d.visible = co('d') && dm > 0.004;
          kn.visible = co('d') || co('g');
          d.position.set(X, 2.2, hz / 2);
          d.scale.y = Math.max(0.01, -hz);
          const al = 0.35 + F * 0.009;
          P.visible = hd.visible = co('P');
          P.position.set(X, hy - al / 2, hz);
          P.scale.y = al;
          hd.position.set(X, hy - al - 0.15, hz);
          lP.hidden = !co('P');
          l2.hidden = !co('d');
          lM.hidden = !co('M');
          if (co('P')) {
            lP.textContent = 'P = ' + vn(F, 0) + ' N';
            at(lP, V(X, hy + 0.35, hz - 1.1));
          }
          if (co('d')) {
            l2.textContent = 'd = ' + vn(dm, 2) + ' m';
            at(l2, V(X, 1.75, hz / 2 - 0.5));
          }
          if (co('M')) {
            lM.textContent = 'M = ' + vn(Mo, 1) + ' N·m';
            lM.classList.toggle('hot', Mo > 11.2);
            at(lM, V(X, 2.9, 1.7));
          }
        },
      };
    },

    // Khớp gối: một chân đỡ tải, đùi nghiêng th (độ), dài L (m), khối lượng m (kg). 10 đơn vị = 1 m
    moment({ scene, orb, tag }) {
      Object.assign(orb, { az: 1.32, el: 0.07, w: 6.6, h: 6.5, t: V(0, 2.75, -0.5) });
      const s = { m: 8.4, L: 0.2, th: 30 },
        g = new THREE.Group();
      scene.add(g);
      const f = make.ban();
      f.position.set(0, 0.75, 0);
      g.add(f);
      const mo = make.rs00();
      mo.position.set(0, 0.75, 0);
      g.add(mo);
      const c = make.cang();
      c.position.set(0, 2.2, 0);
      g.add(c);
      const kn = new THREE.Group();
      kn.position.set(0, 2.2, 0);
      g.add(kn);
      const hot = M.dark.clone(),
        k0 = hot.color.clone(),
        k1 = C(0xe03a1e);
      add(kn, cyl(0.44, 0.62), hot, 0, 0, 0, 0, 0, H);
      const bar = add(kn, box(0.5, 1, 0.42), M.ivory),
        top = add(kn, cyl(0.34, 0.6), M.ivory, 0, 1, 0, 0, 0, H);
      const ld = new THREE.Group();
      g.add(ld);
      const pl = add(ld, cyl(1, 0.7), M.dark, 0, 0, 0, 0, 0, H);
      add(ld, cyl(0.16, 1.1), M.steel, 0, 0, 0, 0, 0, H);
      const line = rod(g, flat(0xffffff, 0.5), 0.022),
        d = rod(g, flat(0xffe08a), 0.06),
        P = rod(g, flat(0xffffff), 0.06),
        hd = cone(g, flat(0xffffff));
      hd.rotation.x = Math.PI;
      d.rotation.x = H;
      const lP = tag(),
        l2 = tag(),
        lM = tag('big'),
        cur = { ...s },
        X = 0.85;
      return {
        set(n) {
          Object.assign(s, n);
        },
        tick(dt, t, at) {
          for (const k in s) cur[k] += (s[k] - cur[k]) * (calm ? 1 : Math.min(1, dt * 9));
          const a = (cur.th * Math.PI) / 180,
            Lv = cur.L * 10,
            hy = 2.2 + Lv * Math.cos(a),
            hz = -Lv * Math.sin(a),
            F = cur.m * 10,
            dm = cur.L * Math.sin(a),
            T = F * dm,
            r = Math.min(1, Math.max(0, (T - 5) / 9)),
            R = 0.36 + cur.m * 0.03;
          kn.rotation.x = -a;
          bar.scale.y = Lv;
          bar.position.y = Lv / 2;
          top.position.y = Lv;
          ld.position.set(0, hy, hz);
          pl.scale.set(R, 1, R);
          hot.color.copy(k0).lerp(k1, r);
          line.position.set(X, (hy + 2.2) / 2 - 0.2, hz);
          line.scale.y = hy - 2.2 + 1;
          d.position.set(X, 2.2, hz / 2);
          d.scale.y = Math.max(0.01, -hz);
          const al = 0.35 + F * 0.009;
          P.position.set(X, hy - al / 2, hz);
          P.scale.y = al;
          hd.position.set(X, hy - al - 0.15, hz);
          lP.textContent = 'P = ' + vn(F, 0) + ' N';
          at(lP, V(X, hy + 0.1, hz - 1.25));
          l2.textContent = 'd = ' + vn(dm, 2) + ' m';
          at(l2, V(X, 1.8, hz - 0.75));
          lM.textContent = 'M = ' + vn(T, 1) + ' N·m';
          lM.classList.toggle('hot', T > 11.2);
          at(lM, V(X, 2.25, 1.5));
        },
      };
    },

    // Robot học đi. set({Q}) chạy theo chính sách đã học; set({s,w,fall}) do học sinh tự điều khiển
    thuong({ scene, orb, grid, say }) {
      const b = Robot();
      scene.add(b.g);
      Object.assign(orb, { az: 0.75, el: 0.14, w: 7, h: 7.8, t: V(0, 2.55, 0) });
      let Q = null,
        s = 0,
        w = 0,
        t = 0,
        fall = 0,
        vis = 0,
        sw = 0,
        x = 0;
      b.walk(0.5, 0);
      const up = () => {
        s = w = fall = 0;
        b.g.rotation.x = b.g.position.z = 0;
      };
      const nga = () => {
        fall = 1.8;
        say('Robot bị ngã.');
      };
      return {
        set(n) {
          if ('Q' in n) {
            Q = n.Q;
            up();
            say(Q ? 'Robot đang đi theo cách vừa học.' : '');
          } else {
            Q = null;
            if (fall <= 0) {
              s = n.s;
              w = n.w;
            }
            if (n.fall) nga();
            else if (!n.w && !n.s) {
              up();
            }
          }
        },
        tick(dt, T) {
          if (fall > 0) {
            fall -= dt;
            b.g.rotation.x = Math.min(H * 0.93, b.g.rotation.x + dt * 3);
            b.g.position.y = Math.max(0.45, b.g.position.y - dt * 2);
            b.g.position.z = -2.6 * Math.sin(b.g.rotation.x);
            if (fall <= 0) {
              up();
              vis = 0;
              say('Robot đứng dậy.');
            }
            return;
          }
          if (Q && (t += dt) > 0.4) {
            t = 0;
            const r = RL.step(s, w, RL.best(Q[s * 6 + w]));
            s = r[0];
            w = r[1];
            if (r[2]) {
              nga();
              return;
            }
          }
          vis += (s / 4 - vis) * Math.min(1, dt * 4);
          sw += (w - sw) * Math.min(1, dt * 4);
          b.walk(vis, dt, Math.sin(T * 6) * sw * 0.03);
          grid.position.z = -((x += vis * dt * 4) % 1);
        },
      };
    },
  };
  return { mount: mountScene };
})();
