// Bài lập trình THCS: hình tương tác.
(() => {
  const { HINH, vn, RAD, dg, tr, cn, ch, duong, chan, CT } = THCS;

  const NHOM = [
    ['Khung', 'Thân, đùi, cẳng chân và bàn chân in 3D giữ hình dạng cho robot.'],
    ['Động cơ', 'Mười động cơ ở hông, gối, cổ chân làm khớp quay.'],
    ['Điều khiển', 'Máy tính trong thân tính lệnh cho mười khớp.'],
    ['Cảm biến', 'IMU trong thân đo độ nghiêng, encoder trong động cơ đo góc khớp.'],
  ];
  const CUM = [
    ['thân', 2.733, 0.411],
    ['hông', 1.384, 0.371],
    ['đùi', 0.913, 0.268],
    ['cẳng chân', 1.798, 0.122],
    ['bàn chân', 0.302, 0.022],
  ];
  Object.assign(HINH, {
    changtay: {
      cao: 320,
      keo: [['Khớp số', 1, 8, 1, 1, '', 0]],
      ve(n, w) {
        const Y = [44, 66, 88, 156, 214, 238, 262, 292],
          x1 = w * 0.27,
          x2 = w * 0.73,
          tay = CT.map(c => c[1]),
          cot = (x, so, ten) => {
            let o =
              ch(x, 16, ten, 'middle', 'dam') +
              cn(x - 12, 34, 24, 64, 'than') +
              cn(x - 11, 102, 22, 46, 'than') +
              cn(x - 9, 164, 18, 42, 'than') +
              (so == 5
                ? cn(x - 26, 224, 52, 13, 'than')
                : cn(x - 8, 222, 16, 60, 'than') +
                  dg(x - 8, 292, x - 13, 314, 'xg') +
                  dg(x + 8, 292, x + 13, 314, 'xg'));
            for (let i = 0; i < so; i++) o += tr(x, Y[i], i == n - 1 ? 9 : 5, i == n - 1 ? 'cam' : 'k');
            return o;
          };
        return (n < 6 ? dg(x1 + 14, Y[n - 1], x2 - 14, Y[n - 1], 'dut') : '') + cot(x1, 5, 'Chân') + cot(x2, 8, 'Tay');
      },
      doc: n =>
        CT[n - 1][0]
          ? `Chân: <b>${CT[n - 1][0]}</b>. Tay: <b>${CT[n - 1][1]}</b>. Cùng một động cơ.`
          : `Tay: <b>${CT[n - 1][1]}</b>. Chân không có khớp này, phải lắp thêm động cơ.`,
    },
    bonnhom: {
      cao: 300,
      keo: [['Nhóm', 1, 4, 1, 1, '', 0]],
      ve(n, w) {
        const x = w / 2,
          k = n == 1 ? 'cam' : 'than',
          m = n == 2 ? 'cam' : 'd';
        let o =
          cn(x - 38, 16, 76, 96, k) +
          cn(x - 18, 34, 36, 26, n == 3 ? 'cam' : 'tuong') +
          tr(x, 80, 8, n == 4 ? 'cam' : 'k');
        for (const s of [-1, 1]) {
          const X = x + s * 44;
          o += cn(X - 11, 112, 22, 70, k) + cn(X - 9, 186, 18, 72, k) + cn(X - 20, 266, 44, 13, k);
          for (const y of [104, 122, 140, 184, 262]) o += tr(X, y, 9, m) + (n == 4 ? tr(X, y, 4, 'cam') : '');
        }
        return (
          o +
          (n == 3
            ? ch(x + 52, 52, 'máy tính', 'start', 'mo')
            : n == 4
              ? ch(x + 52, 85, 'IMU', 'start', 'mo') + ch(x + 72, 188, 'encoder', 'start', 'mo')
              : n == 2
                ? ch(x + 64, 145, '5 động cơ', 'start', 'mo') + ch(x + 64, 163, 'mỗi chân', 'start', 'mo')
                : '')
        );
      },
      doc: n => `<b>${NHOM[n - 1][0]}.</b> ${NHOM[n - 1][1]}`,
    },
    mach: {
      cao: 230,
      keo: [['Công suất robot dùng', 20, 200, 5, 60, 'W', 0]],
      ve(p, w) {
        const a = 50,
          b = w - 40,
          y1 = 30,
          y2 = 190,
          ds = ['Máy tính', 'Chân trái', 'Chân phải'];
        let o =
          `<polyline points="${a},90 ${a},${y1} ${b},${y1}" class="n"/><polyline points="${a},130 ${a},${y2} ${b},${y2}" class="n"/>` +
          cn(a - 16, 88, 32, 44, 'cam') +
          ch(a + 24, 115, '36 V', 'start', 'dam') +
          tr(a + (b - a) * 0.18, y1, 4, 'd') +
          tr(a + (b - a) * 0.28, y1, 4, 'd') +
          dg(a + (b - a) * 0.18, y1, a + (b - a) * 0.28, y1, 'nd') +
          ch(a + (b - a) * 0.23, y1 + 20, 'công tắc', 'middle', 'mo');
        ds.forEach((t, i) => {
          const x = a + (b - a) * (0.52 + i * 0.235),
            h = (b - a) * 0.1;
          o +=
            dg(x, y1, x, 88) +
            dg(x, 132, x, y2) +
            cn(x - h, 88, 2 * h, 44, 'vien') +
            tr(x, y1, 4, 'd') +
            tr(x, y2, 4, 'd') +
            ch(x, 106, t.split(' ')[0]) +
            ch(x, 124, t.split(' ')[1] || '');
        });
        return o;
      },
      doc: p =>
        `Dòng điện I = ${p} / 36 = <b>${vn(p / 36, 2)} A</b>. Thời gian dùng = 180 / ${p} = <b>${vn(180 / p, 1)} giờ</b>.`,
    },
    sup: {
      cao: 290,
      keo: [['Góc gối', 10, 110, 1, 29, 'độ', 0]],
      ve(a, w, h) {
        const y = h - 26,
          x = w / 2 - 50,
          c = chan(x, y, a, 0.5),
          X = x + 14;
        return (
          c.svg +
          dg(20, y + 9, w - 20, y + 9, 't') +
          dg(X, c.hy - 40, X, y + 6, 'dutdo') +
          `<path d="M${X},${y + 6}l-6,-11h12z" class="cam"/>` +
          ch(Math.max(X - 60, 70), y - 18, 'trọng lực', 'end', 'mo') +
          dg(X, c.gy, c.gx, c.gy, 'nd') +
          ch(c.gx + 12, c.gy + 5, 'd', 'start', 'dam')
        );
      },
      doc: a => {
        const d = Math.max(0, 154 * Math.sin((a / 2) * RAD) - 28);
        return `Khoảng lệch từ trục gối tới đường trọng lực: d ≈ <b>${vn(d, 0)} mm</b>. ${a > 70 ? 'Gối khó giữ hơn nhiều.' : ''}`;
      },
    },
    thenang: {
      cao: 240,
      keo: [['Độ cao thân lúc tắt động cơ', 0.12, 0.36, 0.01, 0.36, 'm', 2]],
      ve(z, w, h) {
        const s = 460,
          y = h - 24,
          x = w * 0.32,
          b = w * 0.72,
          E = v => (v - 0.1) * 71.3,
          H = (E(z) / 18.6) * 160;
        return (
          dg(15, y, w - 15, y, 't') +
          cn(x - 34, y - z * s - 46 + 30, 68, 46, 'than') +
          dg(x, y - z * s + 30, x, y, 'xg') +
          dg(x + 56, y - z * s + 30, x + 56, y - 0.1 * s + 30, 'nd') +
          ch(x + 66, y - ((z + 0.1) * s) / 2 + 34, `rơi ${vn((z - 0.1) * 100, 0)} cm`, 'start', 'mo') +
          cn(b - 26, y - 160, 52, 160, 'vien') +
          cn(b - 26, y - H, 52, H, 'do1') +
          ch(b, y - 168, 'thế năng', 'middle', 'mo')
        );
      },
      doc: z =>
        `10 × 7,13 × ${vn(z - 0.1)} = <b>${vn((z - 0.1) * 71.3, 1)} J</b>, bằng ${vn(((z - 0.1) / 0.26) * 100, 0)} % so với khi tắt lúc đang đứng.`,
    },
    trongtam: {
      cao: 290,
      keo: [['Vật nặng thêm trên lưng', 0, 4, 0.1, 0, 'kg', 1]],
      tinh(t) {
        const d = [...CUM, ['vật thêm', t, 0.45]],
          m = d.reduce((a, x) => a + x[1], 0);
        return [d, d.reduce((a, x) => a + x[1] * x[2], 0) / m, m];
      },
      ve(t, w, h) {
        const s = 480,
          y = h - 24,
          [d, z] = this.tinh(t),
          x = w * 0.42;
        let o =
          dg(15, y, w - 15, y, 't') + cn(x - 34, y - 0.5 * s, 68, 0.16 * s, 'than') + dg(x, y - 0.34 * s, x, y, 'xg');
        for (const [n, m, c] of d)
          if (m)
            o +=
              tr(x, y - c * s, 5 + m * 4, n == 'vật thêm' ? 'cam1' : 'k') +
              (w > 330 || n != 'vật thêm'
                ? ch(
                    x - 44,
                    y - c * s + 5 + (n == 'vật thêm' ? -6 : n == 'thân' ? -4 : n == 'hông' ? 5 : 0),
                    n,
                    'end',
                    'mo',
                  )
                : '');
        return (
          o +
          dg(x - 30, y - z * s, w - 90, y - z * s, 'nd') +
          tr(x, y - z * s, 6, 'cam') +
          ch(w - 84, y - z * s + 5, vn(z * 100, 1) + ' cm', 'start', 'dam')
        );
      },
      doc(t) {
        const [, z, m] = this.tinh(t);
        return `Tổng m = ${vn(m, 2)} kg, tổng m × z = ${vn(m * z, 3)}. Trọng tâm cao <b>${vn(z, 3)} m</b>.`;
      },
    },
    chande: {
      cao: 270,
      keo: [['Ngả (dương là ra trước)', -20, 20, 1, 0, 'độ', 0]],
      ve(a, w, h) {
        const s = Math.min(480, w * 1.25),
          y = h - 26,
          x = w / 2,
          t = Math.tan(a * RAD) * 0.295,
          G = [x + t * s, y - 0.295 * s],
          hong = t > 0.081 || t < -0.066,
          q = (X, Y) => [
            x + (X * Math.cos(a * RAD) + Y * Math.sin(a * RAD)) * s,
            y - (-X * Math.sin(a * RAD) + Y * Math.cos(a * RAD)) * s,
          ],
          p = ds => ds.map(v => q(...v).join()).join(' ');
        return (
          cn(x - 0.066 * s, y, 0.147 * s, 9, hong ? 'do1' : 'xanh') +
          dg(15, y + 9, w - 15, y + 9, 't') +
          `<polygon points="${p([
            [-0.06, 0.27],
            [0.05, 0.27],
            [0.05, 0.45],
            [-0.06, 0.45],
          ])}" class="than"/>` +
          dg(...q(0, 0.27), ...q(0, 0.01), 'xg') +
          dg(x - 0.055 * s, y - 3, x + 0.07 * s, y - 3, 'xg') +
          dg(G[0], G[1], G[0], y + 9, hong ? 'dutdo' : 'dutxanh') +
          tr(...G, 7, 'cam') +
          ch(x - 0.066 * s - 6, y - 8, 'mép sau', 'end', 'mo') +
          ch(x + 0.081 * s + 6, y - 8, 'mép trước', 'start', 'mo')
        );
      },
      doc: a => {
        const t = Math.tan(a * RAD) * 29.5;
        return `Đường trọng lực dời ${vn(Math.abs(t), 1)} cm ${a < 0 ? 'ra sau' : 'ra trước'}. ${t > 8.1 || t < -6.6 ? 'Ra khỏi bàn chân: robot <b>đổ</b>.' : `Còn cách mép <b>${vn(a < 0 ? 6.6 + t : 8.1 - t, 1)} cm</b>.`}`;
      },
    },
    suasai: {
      cao: 240,
      keo: [['Hệ số sửa k', 0, 2.5, 0.1, 0.3, '', 1]],
      ve(k, w, h) {
        const x0 = 40,
          W = w - 56,
          ym = h / 2,
          s = (h / 2 - 26) / 2;
        let e = 1.6,
          p = [],
          o =
            dg(x0, ym, x0 + W, ym, 't') +
            dg(x0, 20, x0, h - 20, 't') +
            ch(x0 - 6, ym - 1.6 * s + 5, '1,6', 'end', 'mo') +
            ch(x0 - 6, ym + 5, '0', 'end', 'mo') +
            ch(4, 14, 'sai lệch (độ)', 'start', 'mo') +
            ch(x0 + W, h - 6, '10 vòng', 'end', 'mo');
        for (let i = 0; i <= 10; i++) {
          p.push([x0 + (i / 10) * W, ym - Math.max(-2, Math.min(2, e)) * s]);
          e *= 1 - k;
        }
        return o + duong(p, 'nd') + p.map(q => tr(...q, 4.5, 'k')).join('');
      },
      doc: k => {
        const e = 1.6 * (1 - k) ** 5;
        return `Sau 5 vòng còn <b>${vn(Math.abs(e), 2)} độ</b>. ${k == 0 ? 'Không sửa: vòng hở.' : k <= 1 ? 'Về đích êm.' : k < 2 ? 'Vọt qua rồi mới về.' : k == 2 ? 'Nhảy qua nhảy lại mãi.' : 'Sửa quá tay, càng lúc càng lệch.'}`;
      },
    },
    haigoi: {
      cao: 240,
      keo: [['Thời gian', 0, 1, 0.01, 0.07, 'giây', 2]],
      g: (t, k) => -37 - 7 * Math.sin(2 * Math.PI * (t / 0.29 + k * 0.5)),
      ve(t, w, h) {
        const x0 = 44,
          W = w - 60,
          y = a => 34 + ((-a - 15) / 38) * (h - 78),
          X = v => x0 + v * W,
          p = [[], []];
        for (let v = 0; v <= 1; v += 0.01) [0, 1].forEach(k => p[k].push([X(v), y(this.g(v, k))]));
        return (
          dg(x0, 24, x0, h - 34, 't') +
          dg(x0, h - 34, x0 + W, h - 34, 't') +
          ch(4, 14, 'góc gối (độ)', 'start', 'mo') +
          [-20, -30, -40, -50].map(a => ch(x0 - 6, y(a) + 5, '−' + -a, 'end', 'mo')).join('') +
          ch(x0 + W, h - 14, '1 giây', 'end', 'mo') +
          duong(p[0], 'nd') +
          duong(p[1], 'n') +
          dg(X(t), 24, X(t), h - 34, 'dut') +
          tr(X(t), y(this.g(t, 0)), 5, 'cam') +
          tr(X(t), y(this.g(t, 1)), 5, 'd') +
          ch(x0 + 8, h - 14, 'cam: trái, xám: phải', 'start', 'mo')
        );
      },
      doc(t) {
        const a = this.g(t, 0),
          b = this.g(t, 1);
        return `Trái ${vn(a, 0)}°, phải ${vn(b, 0)}°. Chân <b>${a < b ? 'trái' : 'phải'}</b> đang vung.`;
      },
    },
    tieuchi: {
      cao: 170,
      keo: [['Sai cho phép', 1, 25, 1, 10, 'độ', 0]],
      ds: [88, 93, 86, 97, 91, 79, 104, 90],
      ve(d, w) {
        const X = v => 24 + ((v - 60) / 60) * (w - 48);
        return (
          cn(X(90 - d), 40, X(90 + d) - X(90 - d), 60, 'xanh') +
          dg(20, 100, w - 20, 100, 't') +
          [60, 70, 80, 90, 100, 110, 120]
            .map(v => dg(X(v), 100, X(v), 106, 't') + ch(X(v), 124, v, 'middle', 'mo'))
            .join('') +
          this.ds.map((v, i) => tr(X(v), 54 + (i % 3) * 16, 6, Math.abs(v - 90) < d ? 'cam' : 'do')).join('') +
          ch(w / 2, 28, 'góc xoay đo được, tám lần thử') +
          ch(w - 20, 146, 'độ', 'end', 'mo')
        );
      },
      doc(d) {
        return `Đạt khi ${90 - d} &lt; góc &lt; ${90 + d}. Có <b>${this.ds.filter(v => Math.abs(v - 90) < d).length}/8</b> lần đạt.`;
      },
    },
    doc: {
      cao: 270,
      keo: [['Độ dốc', 0, 20, 1, 5, 'độ', 0]],
      ve(a, w, h) {
        const y = h - 58,
          L = Math.min(w - 60, 560),
          x0 = (w - L) / 2,
          H = Math.tan(a * RAD) * L,
          px = x0 + L * 0.5,
          py = y - H * 0.5,
          r = a * RAD,
          ux = Math.cos(r),
          uy = -Math.sin(r),
          P = 100,
          k = Math.sin(r) * P * 1.5;
        return (
          `<polygon points="${x0},${y} ${x0 + L},${y} ${x0 + L},${y - H}" class="xanh"/>` +
          dg(x0, y, x0 + L, y - H, 'n') +
          `<g transform="translate(${px},${py}) rotate(${-a})">${cn(-16, -74, 32, 40, 'than')}${dg(-7, -34, -7, -5, 'xg')}${dg(7, -34, 7, -5, 'xg')}</g>` +
          dg(px, py - 54, px, py - 54 + P, 'n') +
          `<path d="M${px},${py - 48 + P}l-6,-11h12z" class="d"/>` +
          ch(px + 10, py - 58 + P, 'trọng lực', 'start', 'mo') +
          (a
            ? dg(px - ux * 20, py - 54 - uy * 20, px - ux * (k + 20), py - 54 - uy * (k + 20), 'nd') +
              tr(px - ux * (k + 20), py - 54 - uy * (k + 20), 4, 'cam') +
              ch(
                Math.max(px - ux * (k + 20) - 10, 103),
                py - (px - ux * (k + 20) < 113 ? 72 : 60) - uy * (k + 20),
                'kéo xuống dốc',
                'end',
              )
            : '')
        );
      },
      doc: a =>
        `Cứ 100 N trọng lực thì có <b>${vn(Math.sin(a * RAD) * 100, 0)} N</b> kéo ngược xuống dốc. Robot nặng 71 N bị kéo lại khoảng ${vn(Math.sin(a * RAD) * 71.3, 1)} N.`,
    },
    thietke: {
      cao: 220,
      keo: [
        ['Tới mép trước', 4, 14, 0.5, 8, 'cm', 1],
        ['Độ cao trọng tâm', 20, 40, 0.5, 29.5, 'cm', 1],
      ],
      ve(d, z, w, h) {
        const s = 4.3,
          y = h - 26,
          x = w * 0.38;
        return (
          dg(15, y + 8, w - 15, y + 8, 't') +
          cn(x - 6.6 * s, y, (6.6 + d) * s, 8, 'cam') +
          dg(x, y, x, y - z * s, 'xg') +
          tr(x, y - z * s, 9, 'cam') +
          dg(x, y - z * s, x + d * s, y, 'dut') +
          dg(x, y - z * s, x, y, 'dut') +
          ch(x + d * s + 8, y - 4, 'mép trước', 'start', 'mo') +
          ch(x - 14, y - z * s + 5, 'trọng tâm', 'end', 'mo') +
          ch(x + 14, y - z * s + 44, `${vn(Math.atan(d / z) / RAD, 1)}°`, 'start', 'dam')
        );
      },
      doc: (d, z) =>
        `tan α = ${vn(d, 1)} / ${vn(z, 1)}. Góc đổ ra trước <b>${vn(Math.atan(d / z) / RAD, 1)}°</b>, bàn chân hiện tại là ${vn(Math.atan(8 / 29.5) / RAD, 1)}°.`,
    },
  });
})();
