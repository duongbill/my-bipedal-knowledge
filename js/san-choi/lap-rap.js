// Trang Lắp robot (#/lap-rap): kéo từng bộ phận từ khay vào đúng chỗ trên mô hình 3D, hoặc bấm chọn rồi bấm vào chỗ sáng.
// Vị trí, khối lượng, quan hệ nối đọc từ mo-hinh/mybipedal.xml; lưới 3D là mesh thật của robot. Mọi khớp để ở góc 0 nên các bộ phận chỉ tịnh tiến.
(() => {
  const vn = (x, n = 2) => x.toFixed(n).replace('.', ','),
    KG = x => vn(x) + ' kg';
  // Mỗi chân: [khóa, tên trong mô hình (trái, phải), hướng rút ra để lắp (m), tên, việc nó làm]. Trục y hướng ra ngoài thân ở cả hai chân.
  const CHAN = [
    [
      'RS02',
      ['RS02_1_1', 'RS02_2_1'],
      [0, 0.1, 0],
      'Động cơ hông pitch',
      'Nằm trong thân, đưa cả chân ra trước và ra sau.',
    ],
    [
      'hong-pitch',
      ['left_hip_pitch_link', 'right_hip_pitch_link'],
      [0, 0.1, 0],
      'Khung hông pitch',
      'Bắt vào mặt quay của động cơ hông pitch và mang động cơ hông roll.',
    ],
    [
      'RS02',
      ['RS02_4_1', 'RS02_3_1'],
      [-0.11, 0, 0],
      'Động cơ hông roll',
      'Đưa chân sang ngang, giữ robot không đổ sang bên.',
    ],
    [
      'hong-roll',
      ['left_hip_roll_link', 'right_hip_roll_link'],
      [0.12, 0, 0],
      'Khung hông roll',
      'Có hai má ôm động cơ, đỡ trục ở cả hai phía.',
    ],
    [
      'dui',
      ['left_hip_yaw_link', 'right_hip_yaw_link'],
      [0, 0, -0.15],
      'Đùi',
      'Ống rỗng: đầu trên mang khớp xoay hông, đầu dưới nối với gối.',
    ],
    [
      'RS05',
      ['RS05_1_1', 'RS05_2_1'],
      [0, 0, 0.06],
      'Động cơ hông yaw',
      'Nằm ở đầu trên của đùi, xoay cả chân quanh trục đứng khi robot rẽ. Tên bán ra là EduLite 05.',
    ],
    [
      'cang-chan',
      ['left_knee_link', 'right_knee_link'],
      [0, 0, -0.13],
      'Cẳng chân',
      'Hai đầu là hai ổ động cơ: gối ở trên, cổ chân ở dưới.',
    ],
    [
      'RS00',
      ['RS00_1_1', 'RS00_3_1'],
      [0, 0.1, 0],
      'Động cơ gối',
      'Gập và duỗi gối. Khi đứng, khớp này chịu phần lớn sức nặng của robot.',
    ],
    [
      'RS00',
      ['RS00_2_1', 'RS00_4_1'],
      [0, 0.1, 0],
      'Động cơ cổ chân',
      'Nghiêng bàn chân lên xuống để giữ thăng bằng trước sau.',
    ],
    [
      'ban-chan',
      ['left_ankle_pitch_link', 'right_ankle_pitch_link'],
      [0, 0, -0.1],
      'Bàn chân',
      'Đế phẳng, hai má ôm động cơ cổ chân. Đây là chỗ duy nhất chạm sàn.',
    ],
  ];
  // Tên và lời dễ hiểu cho Tiểu học, cùng thứ tự với CHAN; dùng khi mở trang này từ một bài Tiểu học
  const DE = [
      ['Động cơ bước chân', 'Đưa cả chân ra trước và ra sau.'],
      ['Khung hông trên', 'Nối động cơ bước chân với phần chân bên dưới.'],
      ['Động cơ dang chân', 'Đưa chân sang ngang để robot không đổ sang bên.'],
      ['Khung hông dưới', 'Nối động cơ dang chân với đùi.'],
      ['Đùi', 'Nối hông với gối.'],
      ['Động cơ xoay chân', 'Xoay cả chân khi robot rẽ.'],
      ['Cẳng chân', 'Nối gối với cổ chân.'],
      ['Động cơ gối', 'Gập và duỗi gối.'],
      ['Động cơ cổ chân', 'Nghiêng bàn chân lên xuống để robot khỏi ngã.'],
      ['Bàn chân', 'Chạm xuống sàn và đỡ cả robot.'],
    ],
    DELOAI = { RS02: 'Động cơ hông', RS05: 'Động cơ xoay chân', RS00: 'Động cơ gối và cổ chân' };
  let de1 = false;
  const BP = [
    {
      id: 'battery_1',
      loai: 'pin',
      huong: [-0.2, 0, 0],
      ten: 'Pin',
      viec: 'Nằm trong thân, cấp điện cho động cơ và máy tính.',
    },
  ];
  [
    ['trái', 1],
    ['phải', -1],
  ].forEach(([ben, d], i) =>
    CHAN.forEach(([k, id, h, ten, viec], j) =>
      BP.push({
        id: id[i],
        loai: /^RS/.test(k) ? k : k + i,
        huong: [h[0], h[1] * d, h[2]],
        ten2: [ten + ' ' + ben, DE[j][0] + ' ' + ben],
        viec2: [viec, DE[j][1]],
        ten: ten + ' ' + ben,
        viec,
        can: { 1: 0, 3: 2, 9: 8 }[j] == null ? null : CHAN[j - 1][1][i],
      }),
    ),
  ); // can: động cơ phải có trước vì khung bắt vào mặt quay của nó
  const LOAI = [...new Set(BP.map(b => b.loai))].sort((a, b) => {
    const t = x => (x == 'pin' ? 0 : /^RS/.test(x) ? 1 : x.endsWith('0') ? 2 : 3);
    return t(a) - t(b);
  });
  const tenLoai = k => (/^RS/.test(k) ? (de1 ? DELOAI[k] : 'Động cơ ' + k) : BP.find(b => b.loai == k).ten),
    hoaDau = s => s[0].toLowerCase() + s.slice(1);
  let X = null,
    luot = 0;
  window.dongLapRap = () => {
    luot++;
    if (!X) return;
    X.huy();
    X = null;
    document.body.classList.remove('sc-mo');
  };

  window.trangLapRap = async app => {
    de1 = BAILT.find(b => b.id == sessionStorage.phieuLap)?.cap == 'tieu-hoc';
    BP.forEach(b => {
      if (b.ten2) [b.ten, b.viec] = [b.ten2[+de1], b.viec2[+de1]];
    });
    const l = ++luot,
      calm = matchMedia('(prefers-reduced-motion:reduce)').matches,
      don = [];
    let song = true;
    X = {
      huy() {
        song = false;
        don.forEach(f => f());
      },
    };
    app.innerHTML = `<div class="lr"><section class="sc-san lr-san" aria-label="Mô hình 3D đang lắp"><p class="sc-tai" role="status">Đang tải mô hình 3D…</p><div class="sc-bao" role="status" hidden></div>
  <div class="lr-dock" hidden><label><span>Tách rời</span><input type="range" id="lr-tach" min="0" max="1" step="0.01" value="0"></label><button type="button" id="lr-xuyen" aria-pressed="false">Nhìn xuyên vỏ</button></div></section>
  <section class="lr-ben" aria-label="Khay bộ phận"><header><h1>Lắp robot</h1><p class="lr-dem"></p><div class="lr-tien" aria-hidden="true"><i></i></div></header>
  <div class="lr-khay" role="group" aria-label="Bộ phận còn lại"></div>
  <div class="lr-tin" role="status"></div>
  <div class="lr-nut"><button type="button" class="nut" data-v="giup">Lắp giúp</button><button type="button" class="nut phu" data-v="het">Tự lắp hết</button><button type="button" class="nut phu" data-v="lai">Làm lại</button></div></section></div>`;
    document.body.classList.add('sc-mo');
    scrollTo(0, 0);
    const $ = s => app.querySelector(s),
      host = $('.lr-san'),
      bao = $('.sc-bao'),
      tin = $('.lr-tin'),
      khay = $('.lr-khay');
    let V, ds;
    try {
      const [m, v] = await Promise.all([import('../mophong/tu-the.js'), import('../mophong/ve.js')]),
        d = await m.taiMoHinh();
      if (!song || l != luot) return;
      ds = d.ds;
      V = new v.Ve(host, d.luoi);
      don.push(() => V.huy());
    } catch (e) {
      console.error(e);
      if (song) $('.sc-tai').textContent = 'Không tải được mô hình. Hãy kiểm tra mạng rồi tải lại trang.';
      return;
    }
    $('.sc-tai').remove();
    $('.lr-dock').hidden = false;

    const T = window.THREE,
      CS = Object.fromEntries(ds.map((b, i) => [b.ten, i])),
      B = Object.fromEntries(BP.map(b => [b.id, b])),
      GOC = 'base_link',
      da = new Set([GOC]),
      bay = {},
      pos = ds.map(() => [0, 0, 0]);
    const mau = h => new T.Color(h).convertSRGBToLinear(),
      vlPin = new T.MeshStandardMaterial({ color: mau(0xd9a23a), roughness: 0.7 }),
      vlDC = new T.MeshStandardMaterial({ color: mau(0x3a414c), roughness: 0.45, metalness: 0.15 });
    for (const b of BP) {
      const t = ds[CS[b.id]];
      b.nang = t.nang;
      b.cha = ds[t.cha].ten;
      b.luoi = V.than[b.id].children[0];
      b.vl = b.loai == 'pin' ? vlPin : /^RS/.test(b.loai) ? vlDC : b.luoi.material;
      const g = b.luoi.geometry;
      g.computeBoundingBox();
      b.tam = g.boundingBox.getCenter(new T.Vector3());
      b.co = g.boundingBox.getSize(new T.Vector3());
    }
    const du = b => da.has(b.cha) && (!b.can || da.has(b.can)),
      tong = ds.reduce((a, b) => a + b.nang, 0),
      conLai = k => BP.filter(b => b.loai == k && !da.has(b.id)),
      choTrong = k => conLai(k).filter(du),
      tenCha = b => (b.can ? hoaDau(B[b.can].ten) : b.cha == GOC ? 'thân robot' : hoaDau(B[b.cha].ten));
    const vlBong = new T.MeshStandardMaterial({
        color: mau(0xf08c2e),
        transparent: true,
        opacity: 0.34,
        depthTest: false,
        depthWrite: false,
        roughness: 0.8,
      }),
      vlTrung = new T.MeshStandardMaterial({ color: mau(0x2f9e63), roughness: 0.55 }),
      vlChon = new T.MeshStandardMaterial({ color: mau(0xe8772e), roughness: 0.55 });
    const tru = new T.Mesh(new T.CylinderGeometry(0.011, 0.011, 1, 20), V.vl.nen),
      de = new T.Mesh(new T.CylinderGeometry(0.075, 0.075, 0.012, 40), V.vl.nen);
    tru.rotation.x = de.rotation.x = Math.PI / 2;
    de.position.set(-0.04, 0, 0.006);
    tru.castShadow = de.castShadow = de.receiveShadow = true;
    V.s.add(tru, de);
    const tay = new T.Mesh(BP[0].luoi.geometry, vlChon);
    tay.visible = false;
    tay.castShadow = true;
    V.s.add(tay);
    don.push(() => {
      [tru, de].forEach(m => m.geometry.dispose());
      BP.forEach(b => b.luoi.geometry.dispose());
    });

    /* ---------- ảnh nhỏ trong khay: chụp chính lưới 3D ---------- */
    const ANH = {};
    {
      const r = new T.WebGLRenderer({ antialias: true, alpha: true });
      r.outputEncoding = T.sRGBEncoding;
      r.setSize(200, 150, false);
      const s = new T.Scene(),
        c = new T.PerspectiveCamera(26, 4 / 3, 0.01, 5),
        d = new T.DirectionalLight(0xffffff, 0.9),
        m = new T.Mesh(BP[0].luoi.geometry, new T.MeshStandardMaterial({ roughness: 0.6 }));
      c.up.set(0, 0, 1);
      d.position.set(-1, -1.4, 2);
      s.add(new T.HemisphereLight(0xffffff, 0x8a94a3, 0.75), d, m);
      for (const k of LOAI) {
        const b = BP.find(x => x.loai == k),
          R = b.co.length() / 2;
        m.geometry = b.luoi.geometry;
        m.material.color = mau(/^RS/.test(k) ? 0x59616d : k == 'pin' ? 0xd9a23a : 0x8f98a5);
        const h = new T.Vector3(-0.62, k.endsWith('1') ? -0.72 : 0.72, 0.42).normalize();
        if (h.y > 0) d.position.y = 1.4;
        else d.position.y = -1.4;
        c.position.copy(b.tam).addScaledVector(h, (R / Math.sin(0.227)) * 0.92);
        c.lookAt(b.tam);
        r.render(s, c);
        ANH[k] = r.domElement.toDataURL();
      }
      m.material.dispose();
      r.dispose();
      r.forceContextLoss();
    }

    /* ---------- khay, tiến độ, lời nhắc ---------- */
    let chon = null,
      xem = null,
      keo = null,
      tachDich = 0,
      tach = 0,
      hen = 0,
      ngang = false;
    khay.innerHTML = LOAI.map(
      k =>
        `<button type="button" data-k="${k}"><img src="${ANH[k]}" alt="" width="200" height="150" draggable="false"><span>${tenLoai(k)}</span><small></small></button>`,
    ).join('');
    const noi = (h, nut) => {
      tin.innerHTML = h;
      if (nut) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'nut phu nhonho';
        b.textContent = nut[0];
        b.onclick = nut[1];
        tin.append(b);
      }
    };
    const the = b =>
      `<b>${b.ten}</b><p>${b.viec}</p><p class="lr-sl">Nặng ${KG(b.nang)} · ${de1 ? '' : [b.co.x, b.co.y, b.co.z].map(x => Math.round(x * 1000)).join(' × ') + ' mm · '} Gắn vào ${tenCha(b)}</p>`;
    const moDau = () =>
      noi(
        '<p>Thân robot đã nằm trên giá. Kéo một bộ phận vào mô hình, hoặc bấm chọn nó rồi bấm vào chỗ sáng màu cam.</p>',
      );
    function ve() {
      const n = da.size - 1;
      $('.lr-dem').textContent =
        `${n}/${BP.length} bộ phận · ${KG(ds.reduce((a, b) => a + (da.has(b.ten) ? b.nang : 0), 0))}`;
      $('.lr-tien i').style.width = (n / BP.length) * 100 + '%';
      khay.querySelectorAll('button').forEach(e => {
        const k = e.dataset.k,
          c = conLai(k).length,
          t = choTrong(k).length;
        e.disabled = !c;
        e.classList.toggle('chua', c > 0 && !t);
        e.setAttribute('aria-pressed', chon == k);
        e.lastChild.textContent = !c ? 'Đã lắp' : !t ? 'Chưa tới lượt' : c > 1 ? `Còn ${c}` : 'Còn 1';
      });
      $('[data-v=giup]').disabled = $('[data-v=het]').disabled = n == BP.length;
      $('[data-v=het]').textContent = hen ? 'Dừng' : 'Tự lắp hết';
      $('[data-v=lai]').disabled = !n;
    }
    function boChon() {
      chon = null;
      xem = null;
    }
    function lap(b, xa) {
      da.add(b.id);
      bay[b.id] = calm ? 0 : xa;
      boChon();
      bao.hidden = true;
      noi(the(b));
      if (da.size > BP.length) xong();
      ve();
    }
    function xong() {
      dungTuLap();
      bao.innerHTML = `<b>Lắp xong! Robot nặng ${KG(tong)}</b>`;
      const b = document.createElement('a');
      b.className = 'nut';
      b.href = '#/san-choi';
      b.textContent = 'Lái thử';
      const p = document.createElement('a');
      p.className = 'nut phu';
      p.href = `#/lap-trinh/${sessionStorage.phieuLap || 'co-the-robot'}/code`;
      p.textContent = 'Điền phiếu bài học';
      bao.append(b, ' ', p);
      bao.hidden = false;
    }
    function thao(b) {
      dungTuLap();
      da.delete(b.id);
      boChon();
      bao.hidden = true;
      noi(`<p>Đã tháo ${hoaDau(b.ten)}.</p>`);
      ve();
    }
    function chuaDuoc(k) {
      let b = conLai(k)[0];
      while (!du(b)) b = B[da.has(b.cha) ? b.can : b.cha];
      noi(`<b>Chưa lắp được ${hoaDau(tenLoai(k))}</b><p>Nó cần chỗ để gắn vào. Hãy lắp ${hoaDau(b.ten)} trước.</p>`);
    }
    const chonLoai = k => {
      dungTuLap();
      xem = null;
      if (!choTrong(k).length) {
        chon = null;
        chuaDuoc(k);
        return ve();
      }
      chon = k;
      const c = choTrong(k);
      noi(
        `<b>${tenLoai(k)}</b><p>${c.length > 1 ? `Có ${c.length} chỗ đang sáng màu cam. Bấm vào một chỗ để lắp.` : 'Bấm vào chỗ sáng màu cam, hoặc bấm lại bộ phận này, để lắp.'}</p>`,
      );
      ve();
    };
    function xemBP(b) {
      xem = b.id;
      chon = null;
      const con = BP.some(x => (x.cha == b.id || x.can == b.id) && da.has(x.id));
      noi(the(b), con ? null : ['Tháo ra', () => thao(b)]);
      ve();
    }
    const buocToi = () => {
      const b = BP.find(x => !da.has(x.id) && du(x));
      if (b) lap(b, 1);
    };
    function dungTuLap() {
      clearInterval(hen);
      hen = 0;
    }
    don.push(dungTuLap);
    $('.lr-nut').onclick = e => {
      const v = e.target.closest('[data-v]')?.dataset.v;
      if (v == 'giup') {
        dungTuLap();
        buocToi();
      }
      if (v == 'het') {
        if (hen) dungTuLap();
        else {
          buocToi();
          if (da.size <= BP.length) hen = setInterval(buocToi, 900);
        }
      }
      if (v == 'lai') {
        dungTuLap();
        da.clear();
        da.add(GOC);
        boChon();
        bao.hidden = true;
        moDau();
      }
      if (v) ve();
    };
    const thanh = $('#lr-tach');
    thanh.oninput = () => {
      tachDich = +thanh.value;
    };
    const xuyen = $('#lr-xuyen');
    xuyen.onclick = () => {
      const x = xuyen.getAttribute('aria-pressed') != 'true';
      xuyen.setAttribute('aria-pressed', x);
      Object.assign(V.vl.nhua, { transparent: x, opacity: x ? 0.3 : 1, depthWrite: !x, needsUpdate: true });
    };

    /* ---------- chuột, ngón tay ---------- */
    const tia = new T.Raycaster(),
      dc = new T.Vector2(),
      ngam = (x, y) => {
        const r = host.getBoundingClientRect();
        dc.set(((x - r.left) / r.width) * 2 - 1, 1 - ((y - r.top) / r.height) * 2);
        tia.setFromCamera(dc, V.cam);
      };
    const tamCho = b => new T.Vector3(...pos[CS[b.id]]).add(b.tam),
      tren = b => {
        const r = host.getBoundingClientRect(),
          v = tamCho(b).project(V.cam);
        return [r.left + ((v.x + 1) / 2) * r.width, r.top + ((1 - v.y) / 2) * r.height];
      };
    // Chỗ trống gần con trỏ nhất; cách dưới 70 px thì coi là đúng chỗ
    const ganNhat = (k, x, y) =>
      choTrong(k)
        .map(b => {
          const p = tren(b);
          return [b, Math.hypot(p[0] - x, p[1] - y)];
        })
        .sort((a, b) => a[1] - b[1])[0];
    let bam = null;
    const cv = V.r.domElement;
    cv.addEventListener('pointerdown', e => {
      bam = [e.clientX, e.clientY];
    });
    cv.addEventListener('pointerup', e => {
      if (!bam || Math.hypot(e.clientX - bam[0], e.clientY - bam[1]) > 7) return;
      ngam(e.clientX, e.clientY);
      if (chon) {
        const c = choTrong(chon),
          t = tia.intersectObjects(c.map(b => b.luoi))[0],
          g = ganNhat(chon, e.clientX, e.clientY),
          b = t ? c.find(b => b.luoi == t.object) : g[1] < 44 && g[0];
        if (b) return lap(b, 1);
      }
      const c = BP.filter(b => da.has(b.id)),
        t = tia.intersectObjects([...c.map(b => b.luoi), V.than[GOC].children[0]]),
        trong =
          xuyen.getAttribute('aria-pressed') == 'true' &&
          t.find(x => c.some(b => b.luoi == x.object && (/^RS/.test(b.loai) || b.loai == 'pin'))),
        o = (trong || t[0])?.object,
        b = c.find(b => b.luoi == o);
      if (b) {
        dungTuLap();
        xemBP(b);
      } else if (o) {
        boChon();
        noi(
          `<b>Thân robot</b><p>Chứa pin, máy tính, cảm biến nghiêng và hai động cơ hông pitch.</p><p class="lr-sl">Nặng ${KG(ds[0].nang)}</p>`,
        );
        ve();
      } else if (chon || xem) {
        boChon();
        moDau();
        ve();
      }
    });
    let vuaKeo = false;
    khay.addEventListener('click', e => {
      const b = e.target.closest('[data-k]');
      if (!b || vuaKeo) return;
      const k = b.dataset.k;
      if (chon == k && choTrong(k).length == 1) return lap(choTrong(k)[0], 1);
      chonLoai(k);
    });
    khay.addEventListener('pointerdown', e => {
      vuaKeo = false;
      const b = e.target.closest('[data-k]:not(:disabled)');
      if (!b || e.button) return;
      const d = { k: b.dataset.k, id: e.pointerId, x0: e.clientX, y0: e.clientY, x: 0, y: 0, dang: false };
      keo = d;
      b.setPointerCapture(e.pointerId);
      const di = ev => {
        if (ev.pointerId != d.id) return;
        if (!d.dang) {
          if (Math.hypot(ev.clientX - d.x0, ev.clientY - d.y0) < 8) return;
          vuaKeo = true;
          if (!choTrong(d.k).length) {
            chuaDuoc(d.k);
            return het();
          }
          d.dang = true;
          dungTuLap();
          xem = null;
          chon = d.k;
          noi(`<b>${tenLoai(d.k)}</b><p>Thả vào chỗ sáng màu cam.</p>`);
          ve();
          document.body.classList.add('lr-keo');
        }
        d.x = ev.clientX;
        d.y = ev.clientY;
      };
      const tha = ev => {
        if (ev.pointerId != d.id) return;
        if (d.dang) {
          const g = ganNhat(d.k, d.x, d.y);
          het();
          if (ev.type == 'pointerup' && g[1] < 70) lap(g[0], 0);
          else if (ev.type == 'pointerup')
            noi(`<b>Chưa đúng chỗ</b><p>Thả gần chỗ sáng màu cam hơn, hoặc bấm thẳng vào chỗ đó.</p>`);
        } else het();
      };
      const het = () => {
        keo = null;
        document.body.classList.remove('lr-keo');
        b.removeEventListener('pointermove', di);
        b.removeEventListener('pointerup', tha);
        b.removeEventListener('pointercancel', tha);
      };
      b.addEventListener('pointermove', di);
      b.addEventListener('pointerup', tha);
      b.addEventListener('pointercancel', tha);
    });
    don.push(() => document.body.classList.remove('lr-keo'));
    const phim = e => {
      if (e.key == 'Escape' && (chon || xem)) {
        boChon();
        moDau();
        ve();
      }
    };
    addEventListener('keydown', phim);
    don.push(() => removeEventListener('keydown', phim));

    /* ---------- vẽ ---------- */
    const S = { than: CS, viTri: [0, 0, 0], d: { xpos: [], xmat: ds.flatMap(() => [1, 0, 0, 0, 1, 0, 0, 0, 1]) } };
    Object.assign(V.q, { az: -2.45, el: 0.2, xa: host.clientWidth < host.clientHeight * 0.9 ? 1.15 : 1.28 });
    V.tam.set(-0.03, 0, 0.3);
    let truoc = 0;
    const khung = t => {
      if (!song) return;
      requestAnimationFrame(khung);
      const dt = Math.min(0.05, (t - truoc) / 1000 || 0);
      truoc = t;
      const cu = tach;
      tach = calm || Math.abs(tachDich - tach) < 0.001 ? tachDich : tach + (tachDich - tach) * Math.min(1, dt * 9);
      V.q.xa *= (1 + 0.5 * tach) / (1 + 0.5 * cu);
      const cao = 0.4 + 0.37 * tach;
      ds.forEach((b, i) => {
        const p = b.cha < 0 ? [0, 0, cao] : pos[b.cha],
          q = b.cha < 0 ? [0, 0, 0] : b.p,
          x = B[b.ten];
        let k = 0;
        if (x) {
          bay[b.ten] = Math.max(0, (bay[b.ten] || 0) - dt * 1.7);
          const y = bay[b.ten];
          k = tach + y * y * (3 - 2 * y);
        }
        pos[i] = p.map((v, j) => v + q[j] + (x ? x.huong[j] * k : 0));
      });
      S.d.xpos = pos.flat();
      tru.scale.y = cao - 0.04;
      tru.position.set(-0.04, 0, (cao - 0.04) / 2);
      const bong = chon ? choTrong(chon) : [];
      let trung = null;
      tay.visible = false;
      if (keo?.dang && bong.length) {
        const g = ganNhat(keo.k, keo.x, keo.y);
        if (g[1] < 70) trung = g[0];
        else {
          ngam(keo.x, keo.y);
          const m = new T.Plane().setFromNormalAndCoplanarPoint(V.cam.getWorldDirection(new T.Vector3()), tamCho(g[0])),
            p = tia.ray.intersectPlane(m, new T.Vector3());
          if (p) {
            tay.geometry = g[0].luoi.geometry;
            tay.position.copy(p).sub(g[0].tam);
            tay.visible = true;
          }
        }
      }
      for (const b of BP) {
        const g = da.has(b.id),
          o = bong.includes(b);
        b.luoi.visible = g || o;
        b.luoi.material = g ? (xem == b.id ? vlChon : b.vl) : b == trung ? vlTrung : vlBong;
        b.luoi.renderOrder = !g && b != trung ? 5 : 0;
        b.luoi.castShadow = g;
      }
      const z = cao - 0.16 - 0.165 * tach;
      V.tam.z = z;
      S.viTri = [V.tam.x, V.tam.y, z + 0.13];
      V.ve(S);
    };
    requestAnimationFrame(khung);
    moDau();
    ve();
    window.LAP = { V, da, BP, tren, dat: id => lap(B[id], 0) };
  };
})();
