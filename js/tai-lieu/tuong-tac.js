// Hình tương tác trong tài liệu. Trong file .md đặt: <div class="tuongtac" data-tt="TÊN"></div>
// TÊN: khop3d | robot3d | may-trang-thai | pd | tu-the | pha | thuong | danh-dau | can | imu
// TLTT.gan(gốc) dựng mọi hình trong gốc, trả về hàm dọn dẹp (dừng hoạt ảnh, giải phóng 3D).
(() => {
  const vn = (x, n = 2) => (+x).toFixed(n).replace('.', ',').replace('-', '−');
  const mau = k => getComputedStyle(document.documentElement).getPropertyValue(k).trim() || '#888';
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const h = html => {
    const d = document.createElement('div');
    d.innerHTML = html.trim();
    return d.firstElementChild;
  };
  const thanhKeo = (ten, min, max, step, val, donvi = '', fmt = 2) => {
    const w = h(
      `<label class="tt-keo"><span>${ten}</span><input type="range" min="${min}" max="${max}" step="${step}" value="${val}"><output></output></label>`,
    );
    const i = w.querySelector('input'),
      o = w.querySelector('output');
    const cap = () => (o.textContent = vn(i.value, fmt) + (donvi ? ' ' + donvi : ''));
    i.addEventListener('input', cap);
    cap();
    w.v = () => +i.value;
    w.dat = v => {
      i.value = v;
      cap();
    };
    w.i = i;
    return w;
  };
  const khungVe = (el, cao) => {
    const c = document.createElement('canvas');
    c.className = 'tt-ve';
    c.style.height = cao + 'px';
    el.append(c);
    const g = c.getContext('2d');
    const co = () => {
      const r = devicePixelRatio || 1,
        w = c.clientWidth;
      if (c.width != Math.round(w * r)) {
        c.width = Math.round(w * r);
        c.height = Math.round(cao * r);
      }
      g.setTransform(r, 0, 0, r, 0, 0);
      return [w, cao];
    };
    return { c, g, co };
  };
  const T = {};

  /* ---------- robot 3D đi bộ (dùng lại js/mophong/robot3d.js) ---------- */
  T.robot3d = el => {
    el.classList.add('tt-3d');
    const s = h('<div class="san"><p class="say">Kéo để xoay quanh robot</p></div>');
    el.append(s);
    const c = window.R3 ? R3.mount(s, 'dibo') : null;
    if (!c) s.append(h('<p class="nogl">Chưa tải được mô hình 3D.</p>'));
    return () => c && c.destroy();
  };

  /* ---------- máy trạng thái: bấm nút như tay cầm ---------- */
  T['may-trang-thai'] = el => {
    const VAO = { idle: ['zero', 'stand'], zero: ['idle', 'stand'], stand: ['zero', 'walk'], walk: ['stand'] }; // trạng thái đích ← được vào từ đâu
    const NUT = [
      ['START', 'idle', '#5b6170'],
      ['B', 'zero', '#b42318'],
      ['A', 'stand', '#157347'],
      ['X', 'walk', '#1b4f7d'],
    ];
    const MO = {
      idle: 'Kp = Kd = 0: động cơ thả lỏng, robot sụp xuống.',
      zero: 'PD kéo mọi khớp về góc 0 trong 2 giây: chân duỗi thẳng.',
      stand: 'PD kéo về tư thế đứng [−0,2; 0; 0; −0,5; −0,3] trong 2 giây.',
      walk: 'Chính sách RL chạy 50 Hz. Giữ LB và đẩy cần để lái.',
    };
    el.innerHTML = `<p class="tt-de">Thử làm người cầm tay cầm. Robot bắt đầu ở <b>idle</b>.</p>
      <div class="tt-mt"><div class="tt-mt-s">${['idle', 'zero', 'stand', 'walk'].map(s => `<div data-s="${s}"><b>${s}</b></div>`).join('')}</div>
      <svg class="tt-mt-rb" viewBox="-60 -110 120 120" aria-hidden="true"><g class="rb"><rect x="-22" y="-100" width="44" height="34" rx="7" fill="#fcc038" stroke="#12304b" stroke-width="3"/><rect x="-12" y="-92" width="24" height="7" rx="3" fill="#12304b"/><polyline class="l1" fill="none" stroke="#12304b" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><polyline class="l2" fill="none" stroke="#12304b" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></g><path d="M-55 2H55" stroke="#ecdcb9" stroke-width="4"/></svg></div>
      <div class="tt-nut">${NUT.map(([k, s, c]) => `<button type="button" data-k="${k}" data-s="${s}" style="--c:${c}">${k}</button>`).join('')}</div>
      <div class="tt-tien" hidden><i></i></div><p class="tt-kq" role="status"></p>`;
    let s = 'idle',
      lan = -1e9,
      chuyen = 0,
      tu = null,
      raf = 0,
      t0 = performance.now();
    // Tư thế nhìn nghiêng: [góc hông, góc gối] (radian, quy ước URDF: âm = đùi đưa ra trước / gối gập)
    const TT = { idle: [-1.1, -2.0], zero: [0, 0], stand: [-0.2, -0.5], walk: [-0.2, -0.5] };
    const L1 = 34,
      L2 = 32,
      NEN = 0;
    const chan = (pl, hip, knee, dx, day) => {
      const th2 = hip - knee,
        k = [dx - L1 * Math.sin(hip), day + L1 * Math.cos(hip)],
        f = [k[0] - L2 * Math.sin(th2), k[1] + L2 * Math.cos(th2)];
      pl.setAttribute('points', `${dx},${day} ${k[0]},${k[1]} ${f[0]},${f[1]} ${f[0] + 14},${f[1]}`);
    };
    const ve = now => {
      const p = tu ? Math.min(1, (now - chuyen) / 2000) : 1,
        A = TT[tu || s],
        B = TT[s],
        m = s == 'idle' ? Math.min(1, p * 4) : p; // idle sụp nhanh
      let hip = A[0] + (B[0] - A[0]) * m,
        knee = A[1] + (B[1] - A[1]) * m;
      const t = (now - t0) / 1000,
        w = s == 'walk' && !calm ? Math.sin(t * 6) * 0.32 : 0;
      const cao = (h, q) => L1 * Math.cos(h) + L2 * Math.cos(h - q);
      const H = Math.max(cao(hip + w, knee - Math.max(0, w) * 1.4), cao(hip - w, knee - Math.max(0, -w) * 1.4)),
        day = NEN - H;
      el.querySelector('.rb').setAttribute('transform', `translate(-6 ${day + 66})`);
      chan(el.querySelector('.l1'), hip + w, knee - Math.max(0, w) * 1.4, -4, -66);
      chan(el.querySelector('.l2'), hip - w, knee - Math.max(0, -w) * 1.4, 4, -66);
      const tien = el.querySelector('.tt-tien');
      tien.hidden = !tu || p >= 1 || s == 'walk' || s == 'idle';
      tien.firstChild.style.width = p * 100 + '%';
      if (p >= 1) tu = null;
      raf = requestAnimationFrame(ve);
    };
    const dat = () => el.querySelectorAll('.tt-mt-s div').forEach(d => d.classList.toggle('on', d.dataset.s == s));
    const kq = (t, loi) => {
      const p = el.querySelector('.tt-kq');
      p.textContent = t;
      p.classList.toggle('loi', !!loi);
    };
    el.querySelectorAll('.tt-nut button').forEach(
      b =>
        (b.onclick = () => {
          const d = b.dataset.s,
            now = performance.now();
          if (d == s) return kq(`Đang ở ${s} rồi.`);
          if (now - lan < 1000)
            return kq('Bị bỏ qua: hai lần chuyển phải cách nhau ít nhất 1 giây (Throttler 1000 ms).', 1);
          if (!VAO[d].includes(s))
            return kq(
              `Không chuyển được ${s} → ${d}. Vào ${d} chỉ được từ: ${VAO[d].join(', ')}.${s == 'walk' ? ' Hãy bấm A về stand trước.' : ''}`,
              1,
            );
          tu = s;
          s = d;
          lan = chuyen = now;
          dat();
          kq(`${b.dataset.k}: ${tu} → ${s}. ${MO[s]}`);
        }),
    );
    dat();
    kq(MO.idle);
    raf = requestAnimationFrame(ve);
    return () => cancelAnimationFrame(raf);
  };

  /* ---------- PD một khớp: đáp ứng bước ---------- */
  T.pd = el => {
    el.innerHTML = `<p class="tt-de">Mô hình đơn giản hóa: <b>khớp gối</b> kéo cẳng chân (đang treo, không chạm đất) từ 0 tới góc đích. Quán tính 0,022 kg·m² (cẳng và bàn chân tính từ URDF, cộng armature), trọng lực m·g·l = 0,94 N·m, mô-men kẹp ±14 N·m. Kéo thanh trượt rồi xem đường cong.</p>`;
    const kp = thanhKeo('Kp', 0, 200, 1, 80, 'N·m/rad', 0),
      kd = thanhKeo('Kd', 0, 8, 0.1, 2.3, 'N·m·s/rad', 1),
      qd = thanhKeo('Góc đích', -1.5, 0, 0.05, -0.5, 'rad');
    const hang = h('<div class="tt-hang"></div>');
    hang.append(kp, kd, qd);
    el.append(hang);
    const nut = h(
      `<div class="tt-chon"><button type="button" data-v="80,2.3">Mybipedal (80; 2,3)</button><button type="button" data-v="80,0">Bỏ Kd</button><button type="button" data-v="15,0.6">Quá mềm</button><button type="button" data-v="200,0.5">Cứng, ít giảm chấn</button></div>`,
    );
    el.append(nut);
    const v = khungVe(el, 220),
      so = h('<p class="tt-so" role="status"></p>');
    el.append(so);
    nut.querySelectorAll('button').forEach(
      b =>
        (b.onclick = () => {
          const [a, c] = b.dataset.v.split(',');
          kp.dat(a);
          kd.dat(c);
          ve();
        }),
    );
    const I = 0.022,
      mgl = 0.94,
      TMAX = 14,
      DT = 0.0002,
      TT = 0.4;
    const ve = () => {
      const Kp = kp.v(),
        Kd = kd.v(),
        q0 = qd.v();
      let q = 0,
        w = 0,
        tmax = 0,
        kep = false;
      const ys = [];
      for (let t = 0; t <= TT; t += DT) {
        let tau = Kp * (q0 - q) - Kd * w;
        if (Math.abs(tau) > TMAX) {
          tau = Math.sign(tau) * TMAX;
          kep = true;
        }
        tmax = Math.max(tmax, Math.abs(tau));
        const a = (tau - mgl * Math.sin(q)) / I;
        w += a * DT;
        q += w * DT;
        ys.push(q);
      }
      const [W, H] = v.co(),
        g = v.g,
        L = 46,
        R = 10,
        Tp = 14,
        B = 26,
        x = i => L + ((W - L - R) * i) / (ys.length - 1),
        lo = Math.min(-1.6, ...ys),
        hi = Math.max(0.3, ...ys),
        y = q => Tp + ((H - Tp - B) * (hi - q)) / (hi - lo);
      g.clearRect(0, 0, W, H);
      g.font = '11px "Be Vietnam Pro",sans-serif';
      g.fillStyle = mau('--mo');
      g.strokeStyle = mau('--ke');
      g.lineWidth = 1;
      for (let k = Math.ceil(lo * 2) / 2; k <= hi; k += 0.5) {
        g.beginPath();
        g.moveTo(L, y(k));
        g.lineTo(W - R, y(k));
        g.stroke();
        g.fillText(vn(k, 1), 6, y(k) + 4);
      }
      for (let s = 0; s <= TT + 1e-9; s += 0.1) g.fillText(vn(s, 1) + ' s', x((s / TT) * (ys.length - 1)) - 12, H - 8);
      g.setLineDash([5, 4]);
      g.strokeStyle = mau('--luc');
      g.beginPath();
      g.moveTo(L, y(q0));
      g.lineTo(W - R, y(q0));
      g.stroke();
      g.setLineDash([]);
      g.strokeStyle = mau('--cam');
      g.lineWidth = 2.5;
      g.beginPath();
      ys.forEach((q, i) => (i ? g.lineTo(x(i), y(q)) : g.moveTo(x(i), y(q))));
      g.stroke();
      // số liệu
      const cuoi = ys[ys.length - 1],
        sg = Math.sign(q0) || 1,
        vl = q0 ? (Math.max(0, ...ys.map(q => sg * (q - q0))) / Math.abs(q0)) * 100 : 0;
      let xl = null;
      for (let i = ys.length - 1; i >= 0; i--)
        if (Math.abs(ys[i] - q0) > 0.02 * Math.abs(q0 || 1)) {
          xl = (i + 1) * DT;
          break;
        }
      const zeta = Kp > 0 ? Kd / (2 * Math.sqrt(Kp * I)) : 0;
      so.innerHTML = `Vọt lố: <b>${vn(Math.max(0, vl), 0)} %</b> · Xác lập (±2 %): <b>${xl === null || xl >= TT - DT ? 'chưa' : vn(xl * 1000, 0) + ' ms'}</b> · Sai số cuối: <b>${vn(Math.abs(cuoi - q0), 3)} rad</b> · Mô-men lớn nhất: <b class="${kep ? 'do' : ''}">${vn(tmax, 1)} N·m${kep ? ' (chạm giới hạn)' : ''}</b> · Hệ số tắt dần ζ ≈ <b>${vn(zeta, 2)}</b> ${zeta < 0.7 ? '(dao động)' : zeta > 1.2 ? '(chậm, quá giảm chấn)' : '(vừa)'}`;
    };
    [kp, kd, qd].forEach(k => k.i.addEventListener('input', ve));
    const ro = new ResizeObserver(ve);
    ro.observe(v.c);
    ve();
    return () => ro.disconnect();
  };

  /* ---------- tư thế chân: hành động → góc khớp ---------- */
  T['tu-the'] = el => {
    const MD = [-0.2, -0.5, -0.3],
      TEN = ['Hông pitch', 'Gối', 'Cổ chân'],
      GH = [
        [-2.85, 2.32],
        [-2.17, 0.12],
        [-1.45, 1.31],
      ];
    el.innerHTML = `<p class="tt-de">Nhìn chân trái từ bên hông (mũi chân hướng sang phải). Chính sách xuất hành động <b>a</b>; góc đích là <b>q* = mặc định + 0,25·a</b>. Độ dài khâu lấy từ URDF: đùi 0,188 m, cẳng 0,154 m.</p>`;
    const ks = TEN.map((t, i) => thanhKeo(`a ${t.toLowerCase()}`, -8, 8, 0.1, 0, '', 1));
    const hang = h('<div class="tt-hang"></div>');
    ks.forEach(k => hang.append(k));
    el.append(hang);
    const nut = h(
      `<div class="tt-chon"><button type="button" data-p="stand">Tư thế đứng (a = 0)</button><button type="button" data-p="zero">Tư thế zero (q = 0)</button><button type="button" data-p="ngoi">Chùng sâu</button></div>`,
    );
    el.append(nut);
    const v = khungVe(el, 260),
      so = h('<p class="tt-so" role="status"></p>');
    el.append(so);
    const P = { stand: [0, 0, 0], zero: MD.map(m => -m / 0.25), ngoi: [-3.2, -5, -2.6] };
    nut.querySelectorAll('button').forEach(
      b =>
        (b.onclick = () => {
          P[b.dataset.p].forEach((a, i) => ks[i].dat(a));
          ve();
        }),
    );
    const ve = () => {
      const a = ks.map(k => k.v()),
        q = a.map((x, i) => MD[i] + 0.25 * x);
      const [W, H] = v.co(),
        g = v.g,
        s = 520 * Math.min(1, W / 520) * 0.5;
      g.clearRect(0, 0, W, H);
      // URDF: pitch +y, knee −y, ankle +y. Nhìn từ bên trái (trục y hướng về người xem): góc dương quay mũi chân lên.
      // Quy ước vẽ: hướng tiến = +x màn hình. Góc tuyệt đối của đùi so với phương thẳng đứng.
      const th1 = q[0],
        th2 = q[0] - q[1],
        th3 = q[0] - q[1] + q[2];
      const hip = [W / 2, 36],
        L1 = 0.188 * s * 2.2,
        L2 = 0.154 * s * 2.2;
      const kne = [hip[0] - L1 * Math.sin(th1), hip[1] + L1 * Math.cos(th1)],
        ank = [kne[0] - L2 * Math.sin(th2), kne[1] + L2 * Math.cos(th2)];
      const toe = [ank[0] + 46 * Math.cos(th3), ank[1] + 46 * Math.sin(th3)],
        heel = [ank[0] - 18 * Math.cos(th3), ank[1] - 18 * Math.sin(th3)];
      g.fillStyle = mau('--ke');
      g.fillRect(0, H - 14, W, 3);
      g.fillStyle = '#fcc038';
      g.strokeStyle = '#12304b';
      g.lineWidth = 3;
      g.beginPath();
      g.roundRect(hip[0] - 34, hip[1] - 30, 68, 34, 8);
      g.fill();
      g.stroke();
      g.lineCap = 'round';
      g.lineJoin = 'round';
      g.strokeStyle = mau('--chu');
      g.lineWidth = 12;
      g.beginPath();
      g.moveTo(...hip);
      g.lineTo(...kne);
      g.lineTo(...ank);
      g.stroke();
      g.lineWidth = 8;
      g.beginPath();
      g.moveTo(...heel);
      g.lineTo(...toe);
      g.stroke();
      [
        [hip, '#c4470d'],
        [kne, '#157347'],
        [ank, '#157347'],
      ].forEach(([p, c]) => {
        g.fillStyle = c;
        g.beginPath();
        g.arc(p[0], p[1], 7, 0, 7);
        g.fill();
      });
      g.font = '12px "Be Vietnam Pro",sans-serif';
      g.fillStyle = mau('--mo');
      g.fillText('← sau', 8, H - 22);
      g.fillText('trước →', W - 52, H - 22);
      so.innerHTML =
        TEN.map((t, i) => {
          const ra = q[i] < GH[i][0] || q[i] > GH[i][1];
          return `${t}: a = ${vn(a[i], 1)} → q* = <b class="${ra ? 'do' : ''}">${vn(q[i], 3)} rad</b> (${vn((q[i] * 180) / Math.PI, 0)}°)${ra ? ' vượt giới hạn mềm' : ''}`;
        }).join('<br>') +
        `<br><span class="nho">Hông roll và yaw giữ 0 trong hình này. Muốn đứng thẳng (zero) thì chính sách phải xuất a gối = +2 vì mặc định gối là −0,5.</span>`;
    };
    ks.forEach(k => k.i.addEventListener('input', ve));
    const ro = new ResizeObserver(ve);
    ro.observe(v.c);
    ve();
    return () => ro.disconnect();
  };

  /* ---------- pha dáng đi ---------- */
  T.pha = el => {
    el.innerHTML = `<p class="tt-de">Biến pha φ chạy vòng 0 → 1. Hai bàn chân có chỉ số φ và φ + offset; chân <b>trụ</b> khi chỉ số &lt; duration, còn lại là <b>bay</b>. Đổi offset thành 0 để thấy hai chân bật nhảy cùng lúc.</p>`;
    const f = thanhKeo('Tần số', 0.4, 2, 0.05, 0.8, 'Hz'),
      of = thanhKeo('Offset', 0, 1, 0.05, 0.5),
      du = thanhKeo('Duration', 0.2, 0.8, 0.05, 0.5),
      sh = thanhKeo('Độ cao nhấc', 0.02, 0.16, 0.01, 0.12, 'm');
    const hang = h('<div class="tt-hang"></div>');
    [f, of, du, sh].forEach(k => hang.append(k));
    el.append(hang);
    const dk = h(
      `<div class="tt-chon"><button type="button" class="chay">${calm ? 'Chạy' : 'Tạm dừng'}</button><span class="nho">Khi huấn luyện: tần số 0,8–1,0 · offset 0,5 · duration 0,5 · cao 0,06–0,12 m. Deploy cố định 0,8 / 0,5 / 0,5 / 0,12.</span></div>`,
    );
    el.append(dk);
    const v = khungVe(el, 230),
      so = h('<p class="tt-so" role="status"></p>');
    el.append(so);
    let phi = 0,
      chay = !calm,
      raf = 0,
      tc = performance.now();
    dk.querySelector('.chay').onclick = e => {
      chay = !chay;
      e.target.textContent = chay ? 'Tạm dừng' : 'Chạy';
    };
    const buoc = now => {
      const dt = Math.min(0.05, (now - tc) / 1000);
      tc = now;
      if (chay) phi = (phi + dt * f.v()) % 1;
      const [W, H] = v.co(),
        g = v.g;
      g.clearRect(0, 0, W, H);
      const D = du.v(),
        idx = [phi, (phi + of.v()) % 1],
        cao = idx.map(i => (i < D ? 0 : sh.v() * Math.sin((Math.PI * (i - D)) / (1 - D))));
      // vòng pha
      const cx = 70,
        cy = 110,
        r = 52;
      g.lineWidth = 10;
      g.strokeStyle = mau('--ke');
      g.beginPath();
      g.arc(cx, cy, r, 0, 7);
      g.stroke();
      g.strokeStyle = '#1b4f7d';
      g.beginPath();
      g.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + D * 2 * Math.PI);
      g.stroke();
      g.strokeStyle = mau('--cam');
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(cx, cy);
      g.lineTo(cx + r * Math.sin(phi * 2 * Math.PI), cy - r * Math.cos(phi * 2 * Math.PI));
      g.stroke();
      g.fillStyle = mau('--chu');
      g.font = '600 13px "Be Vietnam Pro",sans-serif';
      g.textAlign = 'center';
      g.fillText('φ = ' + vn(phi, 2), cx, cy + r + 30);
      g.font = '11px "Be Vietnam Pro",sans-serif';
      g.fillStyle = mau('--mo');
      g.fillText('xanh: vùng trụ', cx, cy + r + 46);
      // hai chân
      const x0 = 170,
        w = Math.max(200, W - x0 - 20),
        san = H - 40,
        k = 520;
      g.fillStyle = mau('--ke');
      g.fillRect(x0, san, w, 3);
      [0, 1].forEach(j => {
        const x = x0 + w * (j ? 0.7 : 0.3),
          y = san - cao[j] * k,
          tru = cao[j] === 0;
        g.strokeStyle = mau('--chu');
        g.lineWidth = 9;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(x, 40);
        g.lineTo(x + (j ? 6 : -6), (40 + y) / 2);
        g.lineTo(x, y - 8);
        g.stroke();
        g.fillStyle = tru ? '#1b4f7d' : '#fcc038';
        g.beginPath();
        g.roundRect(x - 24, y - 10, 48, 12, 4);
        g.fill();
        g.fillStyle = mau('--chu');
        g.font = '600 12px "Be Vietnam Pro",sans-serif';
        g.fillText(j ? 'Chân thứ hai' : 'Chân thứ nhất', x, 26);
        g.font = '11px "Be Vietnam Pro",sans-serif';
        g.fillStyle = tru ? '#1b4f7d' : mau('--cam');
        g.fillText(tru ? 'TRỤ' : 'BAY ' + vn(cao[j] * 100, 1) + ' cm', x, san + 22);
      });
      g.textAlign = 'left';
      const hai = cao.filter(c => c === 0).length;
      so.innerHTML = `sin 2πφ = <b>${vn(Math.sin(2 * Math.PI * phi), 2)}</b> · cos 2πφ = <b>${vn(Math.cos(2 * Math.PI * phi), 2)}</b> · chu kỳ <b>${vn(1 / f.v(), 2)} s</b> · ${hai == 2 ? 'hai chân cùng trụ' : hai == 0 ? '<b class="do">cả hai chân trên không</b>' : 'một chân trụ'}`;
      raf = requestAnimationFrame(buoc);
    };
    raf = requestAnimationFrame(buoc);
    return () => cancelAnimationFrame(raf);
  };

  /* ---------- phần thưởng bám vận tốc ---------- */
  T.thuong = el => {
    el.innerHTML = `<p class="tt-de">Thành phần <code>track_lin_vel_x_exp</code>: r = exp(−(lệnh − thực)² / σ²), trọng số 1,0, σ² = 0,30. Thử xem robot được bao nhiêu điểm khi đi sai lệnh một chút.</p>`;
    const lc = thanhKeo('Lệnh vx', -1, 1, 0.05, 0.5, 'm/s'),
      th = thanhKeo('vx thực tế', -1, 1.2, 0.01, 0.3, 'm/s'),
      sg = thanhKeo('σ²', 0.02, 1, 0.01, 0.3, '');
    const hang = h('<div class="tt-hang"></div>');
    [lc, th, sg].forEach(k => hang.append(k));
    el.append(hang);
    const v = khungVe(el, 200),
      so = h('<p class="tt-so" role="status"></p>');
    el.append(so);
    const ve = () => {
      const c = lc.v(),
        a = th.v(),
        s2 = sg.v(),
        e = c - a,
        r = Math.exp((-e * e) / s2);
      const [W, H] = v.co(),
        g = v.g,
        L = 40,
        R = 12,
        Tp = 12,
        B = 28,
        x = e => L + ((W - L - R) * (e + 1.5)) / 3,
        y = r => Tp + (H - Tp - B) * (1 - r);
      g.clearRect(0, 0, W, H);
      g.strokeStyle = mau('--ke');
      g.lineWidth = 1;
      g.font = '11px "Be Vietnam Pro",sans-serif';
      g.fillStyle = mau('--mo');
      [0, 0.5, 1].forEach(k => {
        g.beginPath();
        g.moveTo(L, y(k));
        g.lineTo(W - R, y(k));
        g.stroke();
        g.fillText(vn(k, 1), 10, y(k) + 4);
      });
      [-1.5, -1, -0.5, 0, 0.5, 1, 1.5].forEach(k => g.fillText(vn(k, 1), x(k) - 8, H - 10));
      g.fillText('sai số (m/s)', W - 80, H - 10 - 14);
      g.strokeStyle = mau('--mo');
      g.setLineDash([4, 4]);
      g.beginPath();
      for (let k = -1.5; k <= 1.5; k += 0.02) {
        const q = Math.exp((-k * k) / 0.3);
        k == -1.5 ? g.moveTo(x(k), y(q)) : g.lineTo(x(k), y(q));
      }
      g.stroke();
      g.setLineDash([]);
      g.strokeStyle = mau('--cam');
      g.lineWidth = 2.5;
      g.beginPath();
      for (let k = -1.5; k <= 1.5; k += 0.02) {
        const q = Math.exp((-k * k) / s2);
        k == -1.5 ? g.moveTo(x(k), y(q)) : g.lineTo(x(k), y(q));
      }
      g.stroke();
      g.fillStyle = mau('--luc');
      g.beginPath();
      g.arc(x(Math.max(-1.5, Math.min(1.5, e))), y(r), 7, 0, 7);
      g.fill();
      so.innerHTML = `Sai số <b>${vn(e, 2)} m/s</b> → r = <b>${vn(r, 3)}</b> · mỗi bước cộng 1,0 × r × 0,02 = <b>${vn(r * 0.02, 4)}</b> · cả lượt 20 s (1000 bước) tối đa 20 điểm, đang được <b>${vn(r * 20, 1)}</b>. Đường đứt: σ² = 0,30 gốc.`;
    };
    [lc, th, sg].forEach(k => k.i.addEventListener('input', ve));
    const ro = new ResizeObserver(ve);
    ro.observe(v.c);
    ve();
    return () => ro.disconnect();
  };

  // Mô hình thật của robot: kéo từng khớp, trục quay hiện bằng thanh màu
  T.khop3d = el => {
    let r = null,
      song = true,
      truc = null;
    el.innerHTML =
      '<div class="k3-san"><p class="sc-tai" role="status">Đang tải mô hình 3D…</p></div><div class="k3-ben"></div>';
    const khung = el.firstChild,
      ben = el.lastChild,
      tai = khung.firstChild,
      RAD = Math.PI / 180;
    const TEN = [
      ['Hông pitch', -60, 40, -0.2],
      ['Hông roll', -40, 15, 0],
      ['Hông yaw', -45, 45, 0],
      ['Gối', -90, 14, -0.5],
      ['Cổ chân pitch', -50, 40, -0.3],
    ];
    let chon = 0;
    const ke = TEN.map(([ten, a, b, g], i) => {
      const k = thanhKeo(ten, a, b, 1, Math.round(g / RAD), 'độ', 0);
      const f = () => {
        chon = i;
        dat();
      };
      k.i.addEventListener('input', f);
      k.i.addEventListener('focus', f);
      return k;
    });
    const dat = () => {
      if (!r) return;
      const k = r.dat([...ke.map(x => x.v() * RAD), ...TEN.map(x => x[3])])[chon],
        X = window.THREE;
      truc.position.set(...k.tam);
      truc.quaternion.setFromUnitVectors(new X.Vector3(0, 1, 0), new X.Vector3(...k.truc));
    };
    const lai = h('<button type="button" class="nut phu nhonho">Về tư thế đứng</button>');
    lai.onclick = () => {
      ke.forEach((k, i) => k.dat(Math.round(TEN[i][3] / RAD)));
      dat();
    };
    ben.append(
      h('<p class="nho">Kéo để quay từng khớp của chân trái. Thanh màu cam là trục quay của khớp đang chọn.</p>'),
      ...ke,
      lai,
    );
    // Tự tải khi người đọc sắp cuộn tới
    const mo = async () => {
      try {
        const m = await import('../mophong/tu-the.js');
        if (!song) return;
        r = await m.moTuThe(khung);
      } catch (e) {
        console.error(e);
        tai.textContent = 'Không tải được mô hình. Hãy kiểm tra mạng rồi tải lại trang.';
        return;
      }
      if (!song) return r?.huy();
      if (!r) return;
      tai.remove();
      const X = window.THREE;
      truc = new X.Mesh(
        new X.CylinderGeometry(0.004, 0.004, 0.26, 12),
        new X.MeshBasicMaterial({ color: 0xd9480f, depthTest: false, transparent: true }),
      );
      truc.renderOrder = 9;
      r.V.s.add(truc);
      dat();
    };
    const canh = new IntersectionObserver(
      e => {
        if (e.some(x => x.isIntersecting)) {
          canh.disconnect();
          mo();
        }
      },
      { rootMargin: '700px' },
    );
    canh.observe(el);
    return () => {
      song = false;
      canh.disconnect();
      truc?.geometry.dispose();
      r?.huy();
    };
  };

  /* ---------- danh sách kiểm tra: bật các ô tick trong trang và nhớ trên máy ---------- */
  T['danh-dau'] = el => {
    const KEY = 'mybi-checklist',
      goc = el.closest('.tl-than') || document,
      o = [...goc.querySelectorAll('li > input[type=checkbox]')];
    let da = {};
    try {
      da = JSON.parse(localStorage.getItem(KEY) || '{}');
    } catch (e) {}
    const ten = i => i.closest('li').textContent.trim();
    el.classList.add('tt-dd');
    el.innerHTML =
      '<p class="tt-kq" role="status"></p><div class="tt-tien"><i></i></div><button type="button" class="nut phu nhonho">Xóa dấu, làm lại từ đầu</button>';
    const ve = () => {
      const n = o.filter(i => i.checked).length;
      el.querySelector('p').innerHTML =
        `Đã đạt <b>${n}/${o.length}</b>. Bấm vào ô để đánh dấu. Dấu được lưu trên trình duyệt này.`;
      el.querySelector('i').style.width = (n / (o.length || 1)) * 100 + '%';
    };
    const luu = () => {
      da = {};
      o.forEach(i => {
        if (i.checked) da[ten(i)] = 1;
      });
      try {
        localStorage.setItem(KEY, JSON.stringify(da));
      } catch (e) {}
      ve();
    };
    o.forEach(i => {
      i.disabled = false;
      i.checked = !!da[ten(i)];
      i.setAttribute('aria-label', ten(i));
      i.closest('li').classList.add('tt-o');
      i.addEventListener('change', luu);
      i.closest('li').addEventListener('click', e => {
        if (!e.target.closest('input,a,.tu-tl')) i.click();
      });
    });
    el.querySelector('button').onclick = () => {
      if (!o.some(i => i.checked) || !confirm('Xóa mọi dấu đã đánh?')) return;
      o.forEach(i => (i.checked = false));
      luu();
    };
    ve();
  };

  /* ---------- CAN: soạn khung stop / đặt điểm 0 và giải mã khung phản hồi (theo robstride.cpp) ---------- */
  T.can = el => {
    // [khớp, kênh, ID, loại], theo joint_control.yaml
    const DC = [
      ['Gối phải', 0, 1, '00'],
      ['Cổ chân phải', 0, 2, '00'],
      ['Gối trái', 1, 1, '00'],
      ['Cổ chân trái', 1, 2, '00'],
      ['Hông pitch trái', 2, 1, '02'],
      ['Hông roll trái', 2, 2, '02'],
      ['Hông yaw trái', 2, 3, '05'],
      ['Hông pitch phải', 3, 1, '02'],
      ['Hông roll phải', 3, 2, '02'],
      ['Hông yaw phải', 3, 3, '05'],
    ];
    const TH = { '00': [33, 14], '02': [44, 17], '05': [50, 6] },
      LOI = ['thấp áp', 'quá dòng', 'quá nhiệt', 'lỗi encoder từ', 'lỗi encoder Hall', 'chưa hiệu chuẩn'];
    const LOAI = { 1: 'lệnh MIT', 3: 'bật', 4: 'stop', 6: 'đặt điểm 0' };
    el.classList.add('tt-can');
    el.innerHTML = `<p class="tt-de"><b>Soạn khung.</b> Chọn khớp, chép lệnh rồi chạy trên máy của robot.</p>
      <label class="tt-o1"><span>Khớp</span><select>${DC.map((d, i) => `<option value="${i}">${d[0]} (can${d[1]}, ID ${d[2]})</option>`).join('')}</select></label>
      <p class="tt-nhan">Nghe phản hồi</p><code class="tt-lenh" data-l="nghe"></code>
      <p class="tt-nhan">Khung stop, không tạo lực</p><code class="tt-lenh" data-l="stop"></code>
      <p class="tt-nhan">Đặt điểm 0 tại tư thế hiện tại</p><code class="tt-lenh" data-l="khong"></code>
      <hr><p class="tt-de"><b>Giải mã.</b> Dán một dòng của <code>candump</code> vào đây.</p>
      <label class="tt-o1"><span>Dòng candump</span><input type="text" spellcheck="false" autocomplete="off" placeholder="can2  020001FF   [8]  81 04 7F FF 7F FF 01 31"></label>
      <button type="button" class="nut phu nhonho">Điền ví dụ</button><p class="tt-kq" role="status"></p>`;
    const ch = el.querySelector('select'),
      vao = el.querySelector('input'),
      kq = el.querySelector('.tt-kq'),
      lenh = k => el.querySelector(`[data-l=${k}]`);
    const soan = () => {
      const [, c, id] = DC[ch.value],
        i2 = '0' + id;
      lenh('nghe').textContent = `candump can${c}`;
      lenh('stop').textContent = `cansend can${c} 0400FF${i2}#0000000000000000`;
      lenh('khong').textContent = `cansend can${c} 0600FF${i2}#0100000000000000`;
      giai();
    };
    const giai = () => {
      const s = vao.value.trim();
      kq.classList.remove('loi');
      if (!s) {
        kq.textContent = '';
        return;
      }
      const loi = t => {
        kq.classList.add('loi');
        kq.textContent = t;
      };
      const m = s.match(/(?:^|\s)([0-9a-f]{8})(?:\s*\[8\]\s*|\s*#\s*|\s+)((?:[0-9a-f]{2}\s*){8})$/i);
      if (!m) return loi('Chưa đọc được. Cần ID 8 chữ số và 8 byte dữ liệu.');
      const id = parseInt(m[1], 16) & 0x1fffffff,
        loai = id >>> 24,
        b = m[2]
          .replace(/\s/g, '')
          .match(/../g)
          .map(x => parseInt(x, 16));
      if (loai != 2)
        return loi(
          LOAI[loai]
            ? `Đây là khung ${LOAI[loai]} do máy tính gửi đi, không phải khung phản hồi.`
            : `Khung loại ${loai} không phải khung phản hồi.`,
        );
      const so = (id >> 8) & 255,
        tt = (id >> 16) & 255,
        tenKenh = s.match(/\bcan([0-3])\b/),
        c = tenKenh ? +tenKenh[1] : DC[ch.value][1],
        d = DC.find(x => x[1] == c && x[2] == so);
      if (!d) return loi(`Động cơ ID ${so} trên can${c} không có trong bảng của robot. Kiểm tra lại ID.`);
      const s0 = (x, n = 2) => vn(Math.abs(x) < 0.5 / 10 ** n ? 0 : x, n),
        u = i => (b[i] << 8) | b[i + 1],
        doi = (x, g) => -g + (x / 65535) * 2 * g,
        [v, t] = TH[d[3]],
        goc = doi(u(0), 4 * Math.PI),
        co = LOI.filter((_, i) => (tt >> i) & 1);
      kq.classList.toggle('loi', !!co.length);
      kq.innerHTML = `<b>${d[0]}</b> (can${c}, ID ${so}), ${tt >> 6 == 2 ? 'đang bật' : 'không bật'}.<br>Góc ${s0(goc, 3)} rad (${s0((goc * 180) / Math.PI, 1)}°), tốc độ ${s0(doi(u(2), v))} rad/s, mô-men ${s0(doi(u(4), t))} N·m, nhiệt độ ${s0(u(6) / 10, 1)} °C.<br>${co.length ? 'Cờ lỗi: ' + co.join(', ') + '.' : 'Không có cờ lỗi.'}${tenKenh ? '' : ` Dòng không ghi tên kênh nên lấy kênh can${c} đang chọn.`}`;
    };
    ch.onchange = soan;
    vao.oninput = giai;
    el.querySelector('button').onclick = () => {
      vao.value = 'can2  020001FF   [8]  81 04 7F FF 7F FF 01 31';
      giai();
    };
    soan();
  };

  /* ---------- IMU: quaternion → trọng lực chiếu và hướng nghiêng ---------- */
  T.imu = el => {
    const MAU = [
      ['Đứng thẳng', [0, 0, 0, 1]],
      ['Chúi trước 20°', [0, 0.1736, 0, 0.9848]],
      ['Nghiêng trái 20°', [-0.1736, 0, 0, 0.9848]],
    ];
    el.innerHTML = `<label class="tt-o1"><span>Phần orientation từ <code>ros2 topic echo</code></span><textarea rows="4" spellcheck="false"></textarea></label>
      <div class="tt-chon">${MAU.map((m, i) => `<button type="button" data-i="${i}">${m[0]}</button>`).join('')}</div><p class="tt-kq" role="status"></p>`;
    const o = el.querySelector('textarea'),
      kq = el.querySelector('.tt-kq');
    const tinh = () => {
      const s = o.value,
        l = k => {
          const m = s.match(new RegExp('(?:^|[\\s,{])' + k + '\\s*:\\s*(-?[\\d.]+(?:e[-+]?\\d+)?)', 'i'));
          return m ? +m[1] : NaN;
        };
      let q = ['x', 'y', 'z', 'w'].map(l);
      const n = Math.hypot(...q);
      kq.classList.remove('loi');
      if (!s.trim()) {
        kq.textContent = '';
        return;
      }
      if (!(n > 0.9 && n < 1.1)) {
        kq.classList.add('loi');
        kq.textContent = 'Cần đủ bốn số x, y, z, w của orientation, và độ dài của chúng phải gần 1.';
        return;
      }
      const [x, y, z, w] = q.map(v => v / n),
        g = [-2 * (x * z - w * y), -2 * (y * z + w * x), -(1 - 2 * (x * x + y * y))],
        D = 180 / Math.PI;
      const a = Math.asin(Math.max(-1, Math.min(1, g[0]))) * D,
        b = Math.atan2(g[1], -g[2]) * D,
        hu = [];
      if (Math.abs(a) > 3) hu.push((a > 0 ? 'chúi ra trước ' : 'ngả ra sau ') + vn(Math.abs(a), 0) + '°');
      if (Math.abs(b) > 3) hu.push((b > 0 ? 'nghiêng sang trái ' : 'nghiêng sang phải ') + vn(Math.abs(b), 0) + '°');
      kq.innerHTML = `Trọng lực chiếu: <b>(${g.map(v => vn(Math.abs(v) < 0.005 ? 0 : v)).join('; ')})</b><br>IMU báo robot đang ${g[2] > 0 ? 'lộn ngược. Nếu robot đang đứng thẳng thì IMU gắn úp hoặc sai hệ trục' : hu.length ? '<b>' + hu.join(', ') + '</b>. Phải giống hướng bạn đang nghiêng thật' : '<b>đứng thẳng</b>'}.`;
    };
    o.oninput = tinh;
    el.querySelector('.tt-chon').onclick = e => {
      const b = e.target.closest('button');
      if (!b) return;
      const q = MAU[b.dataset.i][1];
      o.value = ['x', 'y', 'z', 'w'].map((k, i) => `${k}: ${q[i]}`).join('\n');
      tinh();
    };
    el.querySelector('.tt-chon button').click();
  };

  window.TLTT = {
    gan(goc) {
      const don = [];
      goc.querySelectorAll('.tuongtac[data-tt]').forEach(el => {
        const f = T[el.dataset.tt];
        if (!f) return;
        try {
          const d = f(el);
          if (d) don.push(d);
        } catch (e) {
          el.textContent = 'Không dựng được hình tương tác: ' + e.message;
        }
      });
      return () =>
        don.forEach(d => {
          try {
            d();
          } catch (e) {}
        });
    },
  };
})();
