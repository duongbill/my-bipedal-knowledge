// Hình tương tác của bài lập trình: SVG vẽ lại theo bề rộng thật nên chữ luôn đủ lớn.
(() => {
  const { vn, RAD } = KTCHUNG;

  const dg = (x1, y1, x2, y2, c = 'n') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${c}"/>`,
    tr = (x, y, r, c = 'd') => `<circle cx="${x}" cy="${y}" r="${r}" class="${c}"/>`,
    cn = (x, y, w, h, c = 'm') =>
      `<rect x="${x}" y="${y}" width="${Math.max(0, w)}" height="${h}" rx="3" class="${c}"/>`,
    ch = (x, y, s, a = 'middle', c = '') => `<text x="${x}" y="${y}" text-anchor="${a}" class="${c}">${s}</text>`,
    duong = (ds, c = 'n') =>
      `<polyline points="${ds.map(p => p.map(v => v.toFixed(1)).join()).join(' ')}" class="${c}"/>`;
  // robot nhìn nghiêng, gối gập a độ, bàn chân đặt tại (x, y), s px mỗi mm
  const chan = (x, y, a, s, mo = '') => {
    const t = (a / 2) * RAD,
      gx = x + 154 * s * Math.sin(t),
      gy = y - 154 * s * Math.cos(t),
      hx = gx - 188 * s * Math.sin(t),
      hy = gy - 188 * s * Math.cos(t);
    return {
      hx,
      hy,
      gx,
      gy,
      svg: `<g class="${mo}">${cn(hx - 60 * s, hy - 170 * s, 120 * s, 170 * s, 'than')}${dg(hx, hy, gx, gy, 'xg')}${dg(gx, gy, x, y, 'xg')}${dg(x - 50 * s, y + 5, x + 95 * s, y + 5, 'xg')}${tr(hx, hy, 5, 'k')}${tr(gx, gy, 5, 'k')}${tr(x, y, 5, 'k')}</g>`,
    };
  };
  const truc = (x0, y0, w, h, tx, ty) =>
    dg(x0, y0, x0 + w, y0, 't') +
    dg(x0, y0, x0, y0 - h, 't') +
    ch(x0 + w, y0 + 33, tx, 'end', 'mo') +
    ch(x0 - 4, y0 - h - 6, ty, 'start', 'mo');
  const HINH = {
    duong: {
      cao: 190,
      keo: [['Số giây', 0, 9, 1, 2, 'giây', 0]],
      ve(g, w) {
        const s = (w - 50) / 210,
          x = 25 + g * 20 * s;
        let o =
          cn(25 + 120 * s, 60, 80 * s, 80, 'xanh') + ch(25 + 160 * s, 52, 'Vùng xanh') + dg(25, 140, w - 15, 140, 't');
        for (let i = 0; i <= 200; i += w < 420 ? 40 : 20)
          o += dg(25 + i * s, 140, 25 + i * s, 146, 't') + ch(25 + i * s, 163, i, 'middle', 'mo');
        for (let i = 0; i < g; i++) o += `<path d="M${25 + i * 20 * s},134q${10 * s},-26 ${20 * s},0" class="n"/>`;
        return (
          o +
          ch(w - 15, 184, 'cm', 'end', 'mo') +
          cn(x - 11, 88, 22, 24, 'than') +
          dg(x - 5, 112, x - 5, 138, 'xg') +
          dg(x + 5, 112, x + 5, 138, 'xg')
        );
      },
      doc: g => `20 × ${g} = <b>${20 * g} cm</b>. ${20 * g < 120 ? 'Chưa tới vùng xanh.' : 'Tới vùng xanh rồi!'}`,
    },
    dagiac: {
      cao: 270,
      keo: [
        ['Lặp lại', 1, 8, 1, 4, 'lần', 0],
        ['Mỗi lần xoay', 30, 180, 15, 60, 'độ', 0],
      ],
      ve(n, a, w, h) {
        let x = 0,
          y = 0,
          k = 0;
        const p = [[0, 0]];
        for (let i = 0; i < n; i++) {
          x += Math.cos(k * RAD);
          y -= Math.sin(k * RAD);
          p.push([x, y]);
          k += a;
        }
        const X = p.map(q => q[0]),
          Y = p.map(q => q[1]),
          rx = Math.max(...X) - Math.min(...X),
          ry = Math.max(...Y) - Math.min(...Y),
          s = Math.min((w - 90) / Math.max(rx, 1), (h - 80) / Math.max(ry, 1), 130),
          f = q => [
            w / 2 + (q[0] - (Math.max(...X) + Math.min(...X)) / 2) * s,
            h / 2 + (q[1] - (Math.max(...Y) + Math.min(...Y)) / 2) * s,
          ],
          P = p.map(f),
          c = P.at(-1);
        return (
          duong(P, 'nd') +
          P.slice(0, -1)
            .map(q => tr(...q, 4, 'k'))
            .join('') +
          `<path d="M12,0L-8,-8L-8,8Z" class="cam" transform="translate(${c}) rotate(${-k})"/>` +
          ch(P[0][0], P[0][1] + 24, 'Bắt đầu', 'middle', 'mo')
        );
      },
      doc: (n, a) =>
        `Xoay tất cả ${n} × ${a} = <b>${n * a} độ</b>. ${n * a == 360 ? 'Đường đi khép kín!' : n * a < 360 ? 'Chưa đủ một vòng.' : (n * a) % 360 ? 'Xoay quá một vòng rồi.' : 'Đi trùng lên đường cũ.'}`,
    },
    neuthi: {
      cao: 200,
      keo: [
        ['Khoảng cách tới tường', 30, 200, 10, 150, 'cm', 0],
        ['Mốc em chọn', 40, 150, 10, 80, 'cm', 0],
      ],
      ve(d, m, w) {
        const s = (w - 70) / 210,
          T = w - 40,
          x = T - d * s,
          g = d < m;
        return (
          cn(T - m * s, 30, m * s, 90, 'do1') +
          ch(T - (m * s) / 2, 24, 'Vùng gần') +
          cn(T, 20, 14, 100, 'tuong') +
          cn(x - 11, 68, 22, 24, 'than') +
          dg(x - 5, 92, x - 5, 118, 'xg') +
          dg(x + 5, 92, x + 5, 118, 'xg') +
          dg(x + 11, 80, T, 80, 'dut') +
          dg(20, 120, w - 15, 120, 't') +
          cn(20, 140, w / 2 - 30, 44, g ? 'chon' : 'vien') +
          ch(20 + (w / 2 - 30) / 2, 167, 'Đúng: rẽ', 'middle', g ? 'dam' : 'mo') +
          cn(w / 2 + 10, 140, w / 2 - 30, 44, g ? 'vien' : 'chon') +
          ch(w / 2 + 10 + (w / 2 - 30) / 2, 167, 'Sai: đi tiếp', 'middle', g ? 'mo' : 'dam')
        );
      },
      doc: (d, m) =>
        `${d} ${d < m ? 'bé hơn' : d == m ? 'bằng' : 'lớn hơn'} ${m}: điều kiện "gần hơn ${m} cm" là <b>${d < m ? 'đúng' : 'sai'}</b>.`,
    },
    goc: {
      cao: 270,
      keo: [['Góc gối', -90, 14, 1, -29, 'độ', 0]],
      ve(a, w, h) {
        const s = 0.62,
          x = w / 2 - 20,
          y = 34 + 188 * s,
          L = 154 * s,
          t = a * RAD,
          fx = x + L * Math.sin(t),
          fy = y + L * Math.cos(t),
          r = 44;
        return (
          dg(x, 34, x, y, 'xg') +
          dg(x, y, x, y + L + 18, 'dut') +
          dg(x, y, fx, fy, 'xg') +
          `<path d="M${x},${y + r}A${r},${r} 0 0 ${a < 0 ? 1 : 0} ${x + r * Math.sin(t)},${y + r * Math.cos(t)}" class="nd"/><path d="M${x},${y + L}A${L},${L} 0 0 ${a < 0 ? 1 : 0} ${fx},${fy}" class="n"/>` +
          tr(x, 34, 6, 'k') +
          tr(x, y, 6, 'k') +
          tr(fx, fy, 6, 'k') +
          ch(x + 14, 40, 'hông', 'start', 'mo') +
          ch(x + 14, y + 4, 'gối', 'start', 'mo') +
          ch(Math.max(fx - 12, 66), fy + (fx < 78 ? -14 : 18), 'cổ chân', 'end', 'mo')
        );
      },
      doc: a =>
        `${vn(a, 0)}° = <b>${vn(a * RAD, 3)} rad</b>. Cổ chân đi một cung dài 154 mm × ${vn(Math.abs(a * RAD), 3)} = ${vn(154 * Math.abs(a * RAD), 0)} mm.`,
    },
    ngoixuom: {
      cao: 300,
      keo: [['Góc gối a', 0, 90, 1, 29, 'độ', 0]],
      ve(a, w, h) {
        const s = 0.5,
          y = h - 34,
          x = w / 2 - 30,
          c = chan(x, y, a, s),
          z = chan(x, y, 0, s);
        return (
          z.svg.replace('class=""', 'class="bong"') +
          c.svg +
          dg(20, y + 9, w - 20, y + 9, 't') +
          dg(c.hx + 80, c.hy, w - 60, c.hy, 'dut') +
          dg(w - 70, c.hy, w - 70, y, 'nd') +
          ch(w - 62, (c.hy + y) / 2, 'h', 'start', 'dam') +
          tr(c.hx + 4, c.hy - 40 * s, 6, 'cam') +
          ch(c.hx - 42, c.hy - 44 * s, 'trọng tâm', 'end', 'mo')
        );
      },
      doc: a =>
        `Hông ${vn(a / 2, 1)}°, gối ${a}°, cổ chân ${vn(a / 2, 1)}°. h = 342 × cos ${vn(a / 2, 1)}° = <b>${vn(342 * Math.cos((a / 2) * RAD), 0)} mm</b>, thấp hơn lúc duỗi thẳng ${vn(342 * (1 - Math.cos((a / 2) * RAD)), 0)} mm.`,
    },
    laymau: {
      cao: 250,
      keo: [
        ['Đo mỗi', 0.05, 0.6, 0.05, 0.4, 'giây', 2],
        ['Ngưỡng', 0.3, 9, 0.1, 3, 'độ', 1],
      ],
      f: t => (t < 0.5 ? 0 : 10.3 * Math.sin(Math.min(Math.PI, (t - 0.5) * 2.62)) ** 1.3) + 0.4 * Math.sin(t * 41),
      tim(d, n) {
        for (let i = 0; i * d <= 2; i++) if (this.f(i * d) > n) return i * d;
        return null;
      },
      ve(d, n, w, h) {
        const x0 = 34,
          W = w - 50,
          H = h - 66,
          y0 = h - 40,
          X = t => x0 + (t / 2) * W,
          Y = v => y0 - (Math.max(-1, v) / 12) * H,
          p = [];
        for (let t = 0; t <= 2; t += 0.02) p.push([X(t), Y(this.f(t))]);
        let o = truc(x0, y0, W, H, 'thời gian (giây)', 'độ nghiêng');
        o +=
          duong(p, 'n') +
          dg(x0, Y(n), x0 + W, Y(n), 'dutdo') +
          ch(x0 + W, Y(n) - 6, 'ngưỡng', 'end', 'mo') +
          dg(X(0.5), y0, X(0.5), y0 - H, 'dut') +
          ch(X(0.5) + 4, y0 - H + 10, 'bị đẩy', 'start', 'mo');
        for (let i = 0; i * d <= 2; i++) o += tr(X(i * d), Y(this.f(i * d)), 4, this.f(i * d) > n ? 'do' : 'k');
        return o;
      },
      doc(d, n) {
        const t = this.tim(d, n);
        return t == null
          ? 'Không lần đo nào vượt ngưỡng: robot <b>bỏ lỡ</b> cú đẩy.'
          : t < 0.5
            ? '<b>Báo nhầm</b> khi robot còn đứng yên.'
            : `Báo động trễ <b>${vn(t - 0.5, 2)} giây</b> sau cú đẩy.`;
      },
    },
    taycam: {
      cao: 270,
      keo: [
        ['Cần tiến', -1, 1, 0.05, 0.8, '', 2],
        ['Cần ngang (sang trái là dương)', -1, 1, 0.05, 0.6, '', 2],
      ],
      ve(a, b, w, h) {
        const s = Math.min(w / 2 - 50, h / 2 - 22) / 0.55,
          x = w / 2,
          y = h / 2,
          vx = a * 0.5,
          vy = b * 0.3,
          X = x - vy * s,
          Y = y - vx * s,
          mt = (x1, y1, c) => {
            const k = Math.atan2(y1 - y, x1 - x) / RAD;
            return Math.hypot(x1 - x, y1 - y) < 6
              ? ''
              : dg(x, y, x1, y1, c) +
                  `<path d="M0,0L-11,-6L-11,6Z" class="${c == 'nd' ? 'cam' : 'd'}" transform="translate(${x1},${y1}) rotate(${k})"/>`;
          };
        return (
          dg(x, 12, x, h - 12, 't') +
          dg(20, y, w - 20, y, 't') +
          ch(x + 8, 20, 'tiến', 'start', 'mo') +
          ch(22, y - 8, 'trái', 'start', 'mo') +
          ch(w - 22, y - 8, 'phải', 'end', 'mo') +
          dg(X, y, X, Y, 'dut') +
          dg(x, Y, X, Y, 'dut') +
          mt(x, Y, 'n') +
          mt(X, y, 'n') +
          mt(X, Y, 'nd') +
          tr(x, y, 5, 'k')
        );
      },
      doc: (a, b) =>
        `Tiến 0,5 × ${vn(a)} = ${vn(a * 0.5, 3)} m/s. Ngang 0,3 × ${vn(b)} = ${vn(b * 0.3, 3)} m/s. Tốc độ chung <b>${vn(Math.hypot(a * 0.5, b * 0.3), 2)} m/s</b>.`,
    },
    phanung: {
      cao: 190,
      keo: [
        ['Tốc độ', 0.1, 0.6, 0.05, 0.3, 'm/s', 2],
        ['Thời gian giữa hai lần đo', 0.1, 3, 0.1, 1, 'giây', 1],
        ['Ngưỡng', 0.2, 1.5, 0.05, 0.5, 'm', 2],
      ],
      ve(v, t, n, w) {
        const s = (w - 60) / 2,
          T = w - 36,
          x = T - n * s,
          d = v * t,
          e = x + d * s,
          hong = d > n - 0.1;
        return (
          cn(T, 26, 14, 104, 'tuong') +
          dg(15, 130, w - 10, 130, 't') +
          cn(x, 112, Math.min(d, n) * s, 14, hong ? 'do1' : 'xanh') +
          `<g class="bong">${cn(x - 11, 60, 22, 24, 'than')}</g>` +
          dg(x, 40, x, 130, 'dut') +
          ch(x, 32, 'vừa qua ngưỡng', n > 1 ? 'start' : 'middle', 'mo') +
          cn(Math.min(e, T - 11) - 11, 68, 22, 24, 'than') +
          dg(Math.min(e, T - 11), 92, Math.min(e, T - 11), 126, 'xg') +
          ch(
            Math.min(w - 66, Math.max(60, Math.min(e, T) - 10)),
            152,
            `đi thêm ${vn(d * 100, 0)} cm`,
            'middle',
            hong ? 'dodam' : 'dam',
          )
        );
      },
      doc: (v, t, n) =>
        `Đi thêm ${vn(v)} × ${vn(t, 1)} = <b>${vn(v * t)} m</b> rồi mới đo lại. Bàn chân nhô ra trước khoảng 0,1 m. ${v * t > n - 0.1 ? 'Robot <b>đụng tường</b>.' : `Còn dư ${vn(n - 0.1 - v * t)} m.`}`,
    },
    chuki: {
      cao: 250,
      keo: [['Thời gian', 0, 0.72, 0.02, 0.1, 'giây', 2]],
      ve(t, w, h) {
        const x0 = 62,
          W = w - 80,
          X = v => x0 + (v / 0.72) * W,
          b = Math.min(3, Math.floor(t / 0.18 + 1e-6)),
          p = (t - b * 0.18) / 0.18,
          tr1 = b % 2 == 0;
        let o = '';
        ['Chân trái', 'Chân phải'].forEach((n, k) => {
          const y = 158 + k * 34;
          o += ch(x0 - 8, y + 17, n.slice(5), 'end');
          for (let i = 0; i < 4; i++) o += cn(X(i * 0.18) + 1, y, W / 4 - 2, 24, i % 2 == k ? 'cam1' : 'xanh');
        });
        o +=
          dg(X(t), 146, X(t), 226, 'nd') +
          ch(x0, 245, '0', 'middle', 'mo') +
          ch(X(0.36), 245, '0,36', 'middle', 'mo') +
          ch(X(0.72), 245, '0,72 s', 'end', 'mo');
        const cx = w / 2,
          y = 128,
          nang = Math.sin(Math.PI * p) * 24,
          d = (p - 0.5) * 34;
        const C = (dx, up, c) =>
          `<polyline points="${cx},52 ${cx + dx / 2 + 12},${88 - up / 2} ${cx + dx},${y - up}" class="${c}"/>` +
          dg(cx + dx - 8, y - up, cx + dx + 16, y - up, c);
        return (
          cn(cx - 18, 14, 36, 38, 'than') +
          (tr1 ? C(-d, 0, 'xg2') + C(d, nang, 'xgc') : C(-d, 0, 'xg2') + C(d, nang, 'xgc')) +
          dg(cx - 90, y + 4, cx + 90, y + 4, 't') +
          o
        );
      },
      doc: t => {
        const b = Math.min(3, Math.floor(t / 0.18 + 1e-6)),
          n = Math.round((t - b * 0.18) / 0.02);
        return `Chân <b>${b % 2 ? 'phải' : 'trái'}</b> đang vung (màu cam), chân kia làm trụ. Nhịp ${n}, pha = ${n}/9 = ${vn(n / 9)}.`;
      },
    },
    saiso: {
      cao: 260,
      keo: [
        ['Kp', 20, 200, 5, 80, 'N·m/rad', 0],
        ['Moment tải', 0.5, 4, 0.1, 1.8, 'N·m', 1],
      ],
      ve(k, m, w, h) {
        const x0 = 38,
          y0 = h - 40,
          W = w - 56,
          H = h - 72,
          X = v => x0 + (v / 200) * W,
          Y = e => y0 - (Math.min(e, 6.3) / 6) * H,
          e = m / k / RAD,
          p = [];
        for (let v = 8; v <= 200; v += 2) {
          const q = m / v / RAD;
          if (q < 6.3) p.push([X(v), Y(q)]);
        }
        let o = truc(x0, y0, W, H, 'Kp (N·m/rad)', 'sai lệch (độ)');
        for (const v of [2, 4, 6]) o += dg(x0, Y(v), x0 + W, Y(v), 'luoi') + ch(x0 - 6, Y(v) + 5, v, 'end', 'mo');
        for (const v of [40, 80, 150]) o += ch(X(v), y0 + 18, v, 'middle', 'mo');
        return (
          o +
          duong(p, 'nd') +
          dg(X(k), y0, X(k), Y(e), 'dut') +
          dg(x0, Y(e), X(k), Y(e), 'dut') +
          tr(X(k), Y(e), 6, 'cam')
        );
      },
      doc: (k, m) => `${vn(m, 1)} / ${k} = ${vn(m / k, 4)} rad = <b>${vn(m / k / RAD, 2)}°</b>`,
    },
    gocdo: {
      cao: 300,
      keo: [
        ['Độ nghiêng', 0, 40, 1, 12, 'độ', 0],
        ['Độ cao trọng tâm', 0.2, 0.4, 0.005, 0.295, 'm', 3],
      ],
      ve(a, c, w, h) {
        const s = 480,
          y = h - 30,
          x = w / 2 + 60,
          r = -a * RAD,
          R = (px, py) => [
            x + (px * Math.cos(-r) - py * Math.sin(-r)) * s,
            y - (px * Math.sin(r) + py * Math.cos(r)) * s,
          ];
        const q = (px, py) => {
          const X = px * Math.cos(a * RAD) + py * Math.sin(a * RAD),
            Y = -px * Math.sin(a * RAD) + py * Math.cos(a * RAD);
          return [x + X * s, y - Y * s];
        };
        const G = q(-0.15, c),
          do_ = G[0] > x,
          da = (ds, k) => `<polygon points="${ds.map(p => q(...p).join()).join(' ')}" class="${k}"/>`;
        return (
          dg(15, y, w - 15, y, 't') +
          da(
            [
              [-0.3, 0],
              [0, 0],
              [0, 0.02],
              [-0.3, 0.02],
            ],
            'tuong',
          ) +
          da(
            [
              [-0.27, 0.02],
              [-0.21, 0.02],
              [-0.21, 0.24],
              [-0.27, 0.24],
            ],
            'than',
          ) +
          da(
            [
              [-0.09, 0.02],
              [-0.03, 0.02],
              [-0.03, 0.24],
              [-0.09, 0.24],
            ],
            'than',
          ) +
          da(
            [
              [-0.23, 0.24],
              [-0.07, 0.24],
              [-0.07, 0.44],
              [-0.23, 0.44],
            ],
            'than',
          ) +
          dg(G[0], G[1], G[0], y + 14, do_ ? 'dutdo' : 'dutxanh') +
          tr(G[0], G[1], 7, do_ ? 'do' : 'cam') +
          tr(x, y, 5, 'k') +
          ch(x + 8, y + 20, 'mép chân', 'start', 'mo')
        );
      },
      doc: (a, c) => {
        const g = Math.atan(0.15 / c) / RAD;
        return `Góc đổ = arctan(0,15 / ${vn(c, 3)}) = <b>${vn(g, 1)}°</b>. ${a > g ? 'Đường trọng lực đã ra ngoài chân đế: robot <b>đổ</b>.' : `Còn cách ${vn(g - a, 1)}°.`}`;
      },
    },
    conlac: {
      cao: 250,
      keo: [
        ['Hệ số phản hồi k', 0, 4, 0.1, 0, '', 1],
        ['Giảm chấn c', 0, 10, 0.5, 4, '1/s', 1],
      ],
      sim(k, c) {
        const p = [];
        let a = 1,
          v = 0;
        for (let t = 0; t <= 2; t += 0.005) {
          p.push([t, a]);
          v += ((9.81 / 0.3) * (1 - k) * a - c * v) * 0.005;
          a += v * 0.005;
          if (Math.abs(a) > 30) {
            p.push([t, Math.sign(a) * 30]);
            break;
          }
        }
        return p;
      },
      ve(k, c, w, h) {
        const x0 = 40,
          W = w - 58,
          H = h - 50,
          ym = 24 + H / 2,
          p = this.sim(k, c),
          M = Math.max(2, ...p.map(q => Math.abs(q[1]))),
          Y = a => ym - (a / M) * (H / 2 - 4);
        return (
          dg(x0, ym, x0 + W, ym, 't') +
          dg(x0, 24, x0, 24 + H, 't') +
          ch(x0 - 4, 16, 'góc nghiêng (độ)', 'start', 'mo') +
          ch(x0 + W, ym + 18, '2 giây', 'end', 'mo') +
          ch(x0 - 6, 34, '+' + vn(M, 0), 'end', 'mo') +
          ch(x0 - 6, 24 + H, '−' + vn(M, 0), 'end', 'mo') +
          duong(
            p.map(q => [x0 + (q[0] / 2) * W, Y(q[1])]),
            'nd',
          )
        );
      },
      doc(k, c) {
        const p = this.sim(k, c),
          e = p.at(-1);
        return Math.abs(e[1]) >= 30
          ? `Từ 1°, con lắc nghiêng quá 30° sau <b>${vn(e[0], 2)} giây</b>.`
          : k <= 1
            ? 'Góc nghiêng không về 0.'
            : Math.max(...p.slice(-120).map(q => Math.abs(q[1]))) < 0.1
              ? '<b>Đứng vững</b>: góc nghiêng về 0.'
              : '<b>Không ngã</b> nhưng còn lắc qua lại. Tăng giảm chấn để hết lắc.';
      },
    },
    bamhuong: {
      cao: 250,
      keo: [
        ['K (sửa hướng)', 0, 5, 0.1, 0, '1/s', 1],
        ['K₂ (sửa lệch ngang)', 0, 12, 0.5, 0, '', 1],
      ],
      sim(k, l) {
        const p = [];
        let x = 0,
          y = 0.15,
          a = 0,
          m = 0;
        for (let t = 0; t < 14 && x < 4; t += 0.01) {
          p.push([x, y]);
          const wz = Math.max(-1, Math.min(1, -k * a - l * y));
          a += (wz - 0.015) * 0.01;
          x += 0.3 * Math.cos(a) * 0.01;
          y += 0.3 * Math.sin(a) * 0.01;
          m = Math.min(m, y);
        }
        return { p, m };
      },
      ve(k, l, w, h) {
        const x0 = 40,
          W = w - 56,
          ym = h / 2,
          s = (h / 2 - 26) / 0.3,
          X = x => x0 + (x / 4) * W,
          Y = y => ym - Math.max(-0.3, Math.min(0.3, y)) * s,
          r = this.sim(k, l);
        return (
          cn(x0, Y(0.15), W, 0.3 * s, 'xanh') +
          dg(x0, ym, x0 + W, ym, 'dut') +
          ch(x0 - 5, Y(0.15) + 5, '15', 'end', 'mo') +
          ch(x0 - 5, ym + 5, '0', 'end', 'mo') +
          ch(x0 - 5, Y(-0.15) + 5, '−15', 'end', 'mo') +
          ch(4, 16, 'lệch ngang (cm)', 'start', 'mo') +
          ch(x0 + W, h - 4, 'đi được 4 m', 'end', 'mo') +
          duong(
            r.p.filter((_, i) => i % 5 == 0).map(q => [X(q[0]), Y(q[1])]),
            'nd',
          ) +
          tr(X(0), Y(0.15), 5, 'k')
        );
      },
      doc(k, l) {
        const r = this.sim(k, l),
          e = r.p.at(-1)[1] * 100;
        return `Robot bắt đầu lệch 15 cm và bị kéo lệch hướng nhẹ. Cuối đường lệch <b>${vn(e, 1)} cm</b>. ${k == 0 && l == 0 ? 'Vòng hở: không sửa gì cả.' : l == 0 ? 'Chỉ sửa hướng nên không quay về đường.' : r.m < -0.02 && k * k < 1.2 * l ? 'K² nhỏ hơn 4·K₂·v: lượn sóng.' : 'Về đường êm.'}`;
      },
    },
    dotocdo: {
      cao: 250,
      keo: [
        ['Bắt đầu đo lúc', 0, 5, 0.5, 0, 'giây', 1],
        ['Đo trong', 0.5, 4, 0.5, 2, 'giây', 1],
      ],
      x: t => (t < 1.2 ? (0.315 * t * t) / 2.4 : 0.315 * (t - 0.6)),
      ve(a, d, w, h) {
        const x0 = 40,
          y0 = h - 40,
          W = w - 58,
          H = h - 70,
          X = t => x0 + (t / 9) * W,
          Y = x => y0 - (x / 3.6) * H,
          p = [],
          q = [];
        for (let t = 0; t <= 9; t += 0.1) {
          p.push([X(t), Y(this.x(t))]);
          q.push([X(t), Y(0.4 * t)]);
        }
        return (
          cn(X(a), y0 - H, X(a + d) - X(a), H, 'cam1') +
          truc(x0, y0, W, H, 'thời gian (giây)', 'vị trí (m)') +
          duong(q, 'dut') +
          ch(X(6.4), Y(2.9), 'đúng lệnh 0,4', 'end', 'mo') +
          duong(p, 'n') +
          duong(
            [
              [X(a), Y(this.x(a))],
              [X(a + d), Y(this.x(a + d))],
            ],
            'nd',
          ) +
          tr(X(a), Y(this.x(a)), 5, 'cam') +
          tr(X(a + d), Y(this.x(a + d)), 5, 'cam') +
          [1, 2, 3].map(v => ch(x0 - 6, Y(v) + 5, v, 'end', 'mo')).join('') +
          [3, 6].map(v => ch(X(v), y0 + 18, v, 'middle', 'mo')).join('')
        );
      },
      doc(a, d) {
        const v = (this.x(a + d) - this.x(a)) / d;
        return `Δx = ${vn(this.x(a + d) - this.x(a), 3)} m, Δt = ${vn(d, 1)} s. v = <b>${vn(v, 3)} m/s</b>, sai số ${vn(((v - 0.4) / 0.4) * 100, 1)} %. ${a < 1.2 ? 'Đang tính cả đoạn tăng tốc.' : 'Đoạn đi đều: đo đâu cũng như nhau.'}`;
      },
    },
  };
  function veHinh(el, ten) {
    const H = HINH[ten];
    el.innerHTML = `<svg role="img" aria-label="Hình tương tác"></svg><p class="kt-doc" aria-live="polite"></p><div class="kt-keo">${H.keo.map(([t, a, b, s, v], i) => `<label><span>${t}</span><output></output><input type="range" min="${a}" max="${b}" step="${s}" value="${v}" data-i="${i}"></label>`).join('')}</div>`;
    const svg = el.firstChild,
      doc = el.children[1],
      I = [...el.querySelectorAll('input')],
      O = [...el.querySelectorAll('output')];
    let wCu = 0;
    const ve = () => {
      const v = I.map(x => +x.value),
        w = svg.clientWidth;
      if (!w) return;
      I.forEach((x, i) => {
        O[i].textContent = `${vn(v[i], H.keo[i][6])} ${H.keo[i][5]}`;
      });
      svg.setAttribute('viewBox', `0 0 ${w} ${H.cao}`);
      svg.style.height = H.cao + 'px';
      svg.innerHTML = H.ve(...v, w, H.cao);
      doc.innerHTML = H.doc(...v);
    };
    I.forEach(x => x.addEventListener('input', ve));
    const ro = new ResizeObserver(() => {
      const w = svg.clientWidth;
      if (w != wCu) {
        wCu = w;
        ve();
      }
    });
    ro.observe(svg);
    return () => ro.disconnect();
  }

  Object.assign(KTCHUNG, { dg, tr, cn, ch, duong, chan, truc, HINH, veHinh });
})();
