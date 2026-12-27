// Bài lập trình THPT, nhóm bài đầu: hình tương tác.
(() => {
  const { HINH, vn, RAD, dg, tr, cn, ch, duong } = THPT;

  // Giải phương trình cẳng chân quanh gối: I·q̈ = m(q, q̇) − 0,94·sin q − b·q̇. q tính bằng rad, trả về góc (độ) sau mỗi 10 ms. chan: khớp chạm giới hạn 0,25 rad thì dội lại
  const lac = (q, giay, tau, b = 0.01, chan) => {
    const p = [q / RAD];
    let v = 0;
    for (let i = 1; i <= giay * 1000; i++) {
      v += ((Math.max(-14, Math.min(14, tau(q, v))) - 0.9405 * Math.sin(q) - b * v) / 0.0258) * 0.001;
      q += v * 0.001;
      if (chan && q > 0.25) {
        q = 0.25;
        v *= -0.5;
      }
      if (i % 10 == 0) p.push(q / RAD);
    }
    return p;
  };
  const mui = (x1, y1, x2, y2, c = 'n', d = 'd') => {
    const a = Math.atan2(y2 - y1, x2 - x1),
      q = s => `${(x2 - 11 * Math.cos(a + s)).toFixed(1)},${(y2 - 11 * Math.sin(a + s)).toFixed(1)}`;
    return (
      dg(x1, y1, x2, y2, c) +
      `<polygon points="${x2.toFixed(1)},${y2.toFixed(1)} ${q(0.45)} ${q(-0.45)}" class="${d}"/>`
    );
  };
  const dothi = (p, w, h, x0, giay, max, moc) => {
    const W = w - x0 - 14,
      y = a => 26 + ((max - a) / (2 * max)) * (h - 62);
    return (
      dg(x0, 22, x0, h - 34, 't') +
      dg(x0, y(0), x0 + W, y(0), 't') +
      moc.map(a => ch(x0 - 6, y(a) + 5, vn(a, 0), 'end', 'mo')).join('') +
      ch(x0 + W, h - 12, giay + ' giây', 'end', 'mo') +
      duong(
        p.map((a, i) => [x0 + (i / (p.length - 1)) * W, y(Math.max(-max, Math.min(max, a)))]),
        'nd',
      )
    );
  };
  // Chữ đặt vuông góc với đùi để không đè lên khâu nào
  const tenGoi = (gx, gy, q) =>
    ch(gx + 16 * Math.cos(q * RAD), gy + 16 * Math.sin(q * RAD) + 5, 'gối', q < -50 ? 'middle' : 'start', 'mo');
  Object.assign(HINH, {
    vectochan: {
      cao: 310,
      keo: [
        ['Góc hông', -75, 25, 1, -30, 'độ', 0],
        ['Gốc tọa độ (0: hông, 1: sàn)', 0, 1, 1, 0, '', 0],
      ],
      ve(q, g, w, h) {
        const s = 0.5,
          y0 = 38,
          X = w * 0.34,
          S = y0 + 462 * s,
          dx = -Math.sin(q * RAD),
          dz = Math.cos(q * RAD),
          gx = X + 188 * s * dx,
          gy = y0 + 188 * s * dz,
          cx = X + 342 * s * dx,
          cy = y0 + 342 * s * dz,
          ox = g ? X + 37 * s : X,
          oy = g ? S : y0;
        return (
          dg(12, S, w - 12, S, 't') +
          mui(ox, oy, ox + 52, oy) +
          mui(ox, oy, ox, oy - 34) +
          ch(ox + 46, oy + 18, 'x', 'middle', 'mo') +
          ch(ox + 10, oy - 24, 'z', 'start', 'mo') +
          dg(cx, cy, cx, oy, 'dut') +
          dg(cx, cy, ox, cy, 'dut') +
          mui(X, y0, gx, gy, 'nd', 'cam') +
          mui(gx, gy, cx, cy) +
          tr(X, y0, 5, 'k') +
          tr(gx, gy, 5, 'k') +
          tr(cx, cy, 6, 'cam') +
          ch(X - 12, y0 + 5, 'hông', 'end', 'mo') +
          tenGoi(gx, gy, q) +
          tr(ox, oy, 4, 'd')
        );
      },
      doc(q, g) {
        const a = -Math.sin(q * RAD),
          b = -Math.cos(q * RAD),
          x = 342 * a,
          z = 342 * b;
        return `Vector đùi = (${vn(188 * a, 0)} ; ${vn(188 * b, 0)}). Cổ chân, gốc ở ${g ? 'sàn' : 'hông'}: <b>(${vn(x - (g ? 37 : 0), 0)} ; ${vn(z + (g ? 462 : 0), 0)}) mm</b>.`;
      },
    },
    haikhau: {
      cao: 290,
      keo: [
        ['Góc hông h', -80, 30, 1, -45, 'độ', 0],
        ['Góc gối k', -90, 0, 1, -60, 'độ', 0],
      ],
      tinh: (h, k) => {
        const a = -188 * Math.sin(h * RAD),
          b = 188 * Math.cos(h * RAD);
        return [a, b, a - 154 * Math.sin((h - k) * RAD), b + 154 * Math.cos((h - k) * RAD)];
      },
      ve(a, k, w, h) {
        const s = Math.min(0.62, (w * 0.58 - 14) / 342),
          X = w * 0.42,
          y0 = 40,
          [gx, gy, cx, cy] = this.tinh(a, k),
          P = (x, y) => [X + x * s, y0 + y * s],
          thang = Math.abs(cx) < 8;
        return (
          dg(X, y0, X, h - 14, 'dut') +
          mui(X, y0, ...P(gx, gy), 'nd', 'cam') +
          mui(...P(gx, gy), ...P(cx, cy)) +
          dg(...P(0, cy), ...P(cx, cy), thang ? 'dutxanh' : 'dutdo') +
          tr(X, y0, 5, 'k') +
          tr(...P(gx, gy), 5, 'k') +
          tr(...P(cx, cy), 7, 'cam') +
          ch(X - 12, y0 + 5, 'hông', 'end', 'mo') +
          tenGoi(...P(gx, gy), a)
        );
      },
      doc(a, k) {
        const [, , x, y] = this.tinh(a, k);
        return `Cẳng chân lệch h − k = ${vn(a - k, 0)}°. Cổ chân ở <b>(${vn(x, 0)} ; ${vn(-y, 0)}) mm</b>. ${Math.abs(x) < 8 ? 'Thẳng dưới trục hông.' : x > 0 ? 'Đang ở phía trước hông.' : 'Đang ở phía sau hông.'}`;
      },
    },
    nangchan: {
      cao: 260,
      keo: [
        ['Nâng chân', 0, 90, 1, 60, 'độ', 0],
        ['Vật nặng ở bàn chân', 0, 5, 0.1, 0, 'kg', 1],
      ],
      ds: [
        [0.094, 0],
        [0.384, 0],
        [0.214, 0.03],
        [0.234, 0.138],
        [0.222, 0.089],
        [0.248, 0.263],
        [0.325, 0.188],
        [0.325, 0.342],
        [0.151, 0.368],
      ],
      tinh(a, m) {
        return (3.447 + m * 9.81 * 0.37) * Math.sin(a * RAD);
      },
      ve(a, m, w, h) {
        const s = 400,
          X = 40,
          y0 = 40,
          c = Math.cos(a * RAD),
          n = Math.sin(a * RAD),
          P = d => [X + d * s * n, y0 + d * s * c],
          t = this.tinh(a, m),
          y = h - 34,
          W = w - 80,
          d = (2.199 * 0.1598 + m * 0.37) / (2.199 + m);
        return (
          dg(X, y0, ...P(0.38), 'xg') +
          this.ds.map(([k, r]) => tr(...P(r), 3 + k * 16, 'k')).join('') +
          (m ? tr(...P(0.37), 6 + m * 2, 'cam1') : '') +
          dg(X, y0, X, P(d)[1], 'dut') +
          dg(X, P(d)[1], ...P(d), 'nd') +
          tr(...P(d), 5, 'cam') +
          cn(X, y, W, 12, 'vien') +
          cn(X, y, Math.min(1, t / 17) * W, 12, t > 17 ? 'do1' : 'cam') +
          ch(X, y - 8, 'moment hông', 'start', 'mo') +
          ch(X + W, y - 8, '17 N·m', 'end', 'mo')
        );
      },
      doc(a, m) {
        const t = this.tinh(a, m);
        return `Moment trọng lực quanh hông: <b>${vn(t, 2)} N·m</b>, bằng ${vn((t / 17) * 100, 0)}&nbsp;% giới hạn. ${t > 17 ? 'Động cơ <b>không giữ nổi</b>.' : ''}`;
      },
    },
    thakhop: {
      cao: 250,
      keo: [
        ['Kp', 0, 100, 1, 0, 'N·m/rad', 0],
        ['Kd', 0, 3, 0.1, 0, 'N·m·s/rad', 1],
      ],
      tinh: (p, d) => lac(-60 * RAD, 2, (q, v) => p * (-60 * RAD - q) - d * v, 0.01, 1),
      ve(p, d, w, h) {
        return (
          dothi(this.tinh(p, d), w, h, 44, 2, 70, [60, 30, 0, -30, -60]) + ch(4, 14, 'góc gối (độ)', 'start', 'mo')
        );
      },
      doc(p, d) {
        const a = this.tinh(p, d),
          l = Math.max(...a.map(x => Math.abs(x + 60)));
        return `Lệch nhiều nhất <b>${vn(l, 1)}°</b> trong 2 giây. ${!p && !d ? 'Không có gì giữ, cẳng chân rơi tự do tới giới hạn +14° của khớp.' : !p ? 'Kd chỉ làm chậm lại, khớp vẫn trôi về 0°.' : l > 5 ? 'Kp còn nhỏ nên khớp lệch nhiều.' : 'Khớp giữ được góc.'}`;
      },
    },
    lackhop: {
      cao: 250,
      keo: [
        ['Góc thả', 5, 90, 1, 20, 'độ', 0],
        ['Ma sát khớp b', 0, 0.05, 0.005, 0.01, 'N·m·s/rad', 3],
      ],
      tinh: (a, b) => lac(a * RAD, 4, () => 0, b),
      ve(a, b, w, h) {
        const X = 20,
          y = 34,
          L = 76,
          r = a * RAD,
          gx = X + L * Math.sin(r),
          gy = y + L * Math.cos(r);
        return (
          dg(X, y, X, y + L + 14, 'dut') +
          dg(X, y, gx, gy, 'xg') +
          tr(X, y, 5, 'k') +
          tr(gx, gy, 9, 'cam') +
          ch(8, h - 12, 'lúc thả', 'start', 'mo') +
          dothi(this.tinh(a, b), w, h, 146, 4, 95, [90, 45, 0, -45, -90]) +
          ch(118, 14, 'θ (độ)', 'start', 'mo')
        );
      },
      doc(a, b) {
        const p = this.tinh(a, b),
          m = [];
        for (let i = 1; i < p.length; i++) if (p[i - 1] > 0 && p[i] <= 0) m.push(i - p[i] / (p[i] - p[i - 1]));
        const T = (m[1] - m[0]) / 100;
        return `Chu kì <b>${vn(T, 2)} giây</b>. Công thức góc nhỏ cho 1,04 giây, lệch ${vn((T / 1.0406 - 1) * 100, 0)}&nbsp;%.`;
      },
    },
  });

  Object.assign(THPT, { mui, dothi });
})();
