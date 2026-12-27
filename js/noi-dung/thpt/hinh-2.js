// Bài lập trình THPT, mười lăm bài tiếp theo: hình tương tác.
(() => {
  const { HINH, vn, RAD, dg, tr, cn, ch, duong, mui, dothi } = THPT;

  /* Khớp gối có bộ PD: lệch q (độ) so với đích sau mỗi 5 ms. ck: chu kì tính moment (ms), tre: moment tới muộn (ms) */
  const buocNhay = (q0, giay, kp, kd, ck = 1, tre = 0, I = 0.0258) => {
    const p = [q0],
      cho = Array(tre).fill(0);
    let q = q0 * RAD,
      v = 0,
      t = 0;
    for (let i = 0; i < giay * 1000; i++) {
      if (i % ck == 0) t = -kp * q - kd * v;
      cho.push(t);
      v += ((Math.max(-14, Math.min(14, cho.shift())) - 0.01 * v) / I) * 0.001;
      q += v * 0.001;
      if (i % 5 == 4) p.push(q / RAD);
    }
    return p;
  };
  // 60 robot ngẫu nhiên cố định cho hình ngẫu nhiên hóa, mỗi robot 4 số trong [0 ; 1)
  const NGAU = (() => {
    let s = 7;
    const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    return Array.from({ length: 60 }, () => [r(), r(), r(), r()]);
  })();
  // Điểm 120 vòng học của chương trình mẫu trong bài doc-do-thi
  const HOC = [
    20, 21, 21, 22, 22, 21, 24, 24, 22, 25, 24, 31, 35, 28, 31, 32, 33, 30, 43, 48, 52, 52, 62, 50, 47, 51, 39, 200,
    200, 74, 200, 200, 155, 200, 200, 200, 200, 200, 200, 200, 200, 200, 200, 200, 200, 200, 200, 200, 200, 200, 200,
    200, 200, 200, 200, 200, 200, 200, 200, 200, 200, 200, 200, 200, 200, 200, 200, 200, 200, 200, 200, 156, 200, 168,
    200, 104, 200, 200, 200, 200, 200, 168, 129, 200, 200, 200, 151, 190, 200, 200, 200, 200, 200, 200, 200, 200, 200,
    200, 200, 200, 200, 200, 200, 200, 200, 200, 200, 200, 200, 200, 200, 200, 200, 200, 200, 200, 200, 200, 200, 200,
  ];
  const truot = (i, m) => {
    const a = HOC.slice(Math.max(0, i - m + 1), i + 1);
    return a.reduce((x, y) => x + y, 0) / a.length;
  };
  const MAU = NGAU.slice(0, 24).map(([a, b]) => {
    const x = (a - 0.35) * 0.7;
    return [x, -2 * x + (b - 0.5) * 0.5];
  });
  Object.assign(HINH, {
    roirac: {
      cao: 250,
      keo: [['Chu kì tính moment', 1, 30, 1, 2, 'ms', 0]],
      tinh: t => buocNhay(15, 1, 80, 2.3, t, 0, 0.0171),
      ve(t, w, h) {
        return dothi(this.tinh(t), w, h, 44, 1, 20, [15, 0, -15]) + ch(4, 14, 'lệch so với đích (độ)', 'start', 'mo');
      },
      doc(t) {
        const c = Math.max(...this.tinh(t).slice(-60).map(Math.abs)),
          k = (2.3 * t) / 17.1;
        return `Kd·T/I = ${vn(k, 2)}. ${c < 0.3 ? 'Khớp <b>dừng được</b>.' : `Khớp <b>vẫn rung ${vn(c, 1)}°</b> ở cuối.`}`;
      },
    },
    tatdan: {
      cao: 250,
      keo: [
        ['Kd', 0.1, 6, 0.1, 0.5, 'N·m·s/rad', 1],
        ['Kp', 20, 160, 5, 80, 'N·m/rad', 0],
      ],
      ve: (d, p, w, h) =>
        dothi(buocNhay(-8, 0.8, p, d), w, h, 44, '0,8', 10, [8, 0, -8]) +
        ch(4, 14, 'lệch so với đích (độ)', 'start', 'mo'),
      doc(d, p) {
        const z = d / 2 / Math.sqrt(p * 0.0258),
          v = (Math.max(0, ...buocNhay(-8, 0.8, p, d)) / 8) * 100;
        return `ζ = <b>${vn(z, 2)}</b>, ${Math.abs(z - 1) < 0.03 ? 'tới hạn' : z < 1 ? 'dưới tắt dần' : 'quá tắt dần'}. Vọt lố ${vn(v, 0)}&nbsp;%.`;
      },
    },
    rms: {
      cao: 250,
      keo: [
        ['Lệch đều', -3, 3, 0.1, 0, 'độ', 1],
        ['Độ rung', 0, 5, 0.1, 3, 'độ', 1],
      ],
      ve(b, a, w, h) {
        const x0 = 44,
          W = w - 58,
          y = v => h / 2 + 4 - (v * (h / 2 - 34)) / 8,
          r = Math.sqrt(b * b + (a * a) / 2),
          p = [];
        for (let i = 0; i <= 150; i++) p.push([x0 + (i / 150) * W, y(b + a * Math.sin((i / 150) * 6 * Math.PI))]);
        return (
          cn(x0, y(r), W, y(-r) - y(r), 'cam1') +
          dg(x0, 22, x0, h - 26, 't') +
          dg(x0, y(0), x0 + W, y(0), 't') +
          [5, 0, -5].map(v => ch(x0 - 6, y(v) + 5, vn(v, 0), 'end', 'mo')).join('') +
          duong(p) +
          dg(x0, y(b), x0 + W, y(b), 'dutxanh') +
          ch(4, 14, 'sai số (độ)', 'start', 'mo') +
          ch(x0 + W, h - 6, 'nét đứt: trung bình, dải màu: ±RMS', 'end', 'mo')
        );
      },
      doc: (b, a) => `Trung bình <b>${vn(b, 1)}°</b>, RMS = <b>${vn(Math.sqrt(b * b + (a * a) / 2), 2)}°</b>.`,
    },
    chietkhau: {
      cao: 230,
      keo: [['γ', 0.5, 0.99, 0.01, 0.9, '', 2]],
      ve(g, w, h) {
        const x0 = 40,
          W = w - 54,
          H = h - 66,
          b = W / 30;
        let o =
          dg(x0, h - 34, x0 + W, h - 34, 't') +
          ch(x0 - 6, 34, '1', 'end', 'mo') +
          ch(x0 - 6, h - 29, '0', 'end', 'mo') +
          ch(4, 14, 'giá trị của 1 điểm thưởng', 'start', 'mo') +
          ch(x0 + W, h - 12, 'bước thứ 30', 'end', 'mo');
        for (let k = 0; k < 30; k++) o += cn(x0 + k * b + 1, h - 34 - g ** k * H, b - 2, g ** k * H, 'cam');
        return o;
      },
      doc: g =>
        `Điểm ở bước 20 còn đáng giá <b>${vn(g ** 20, 2)}</b>. Tầm nhìn khoảng 1/(1 − γ) = <b>${vn(1 / (1 - g), 0)} bước</b>.`,
    },
    noron: {
      cao: 250,
      keo: [
        ['Đầu vào x', -2, 2, 0.1, -1, '', 1],
        ['Trọng số w', -3, 3, 0.1, 2, '', 1],
        ['Độ lệch b', -2, 2, 0.1, 0, '', 1],
      ],
      ve(x, u, b, w, h) {
        const f = z => (z > 0 ? z : Math.exp(z) - 1),
          X = z => w / 2 + (z / 8) * (w / 2 - 20),
          Y = v => h - 70 - (v * (h - 100)) / 8,
          z = u * x + b,
          p = [];
        for (let i = -8; i <= 8; i += 0.1) p.push([X(i), Y(f(i))]);
        return (
          dg(20, Y(0), w - 20, Y(0), 't') +
          dg(X(0), 20, X(0), h - 20, 't') +
          dg(20, Y(-1), w - 20, Y(-1), 'dut') +
          ch(24, Y(-1) + 20, '−1', 'start', 'mo') +
          duong(p, 'nd') +
          dg(X(z), Y(0), X(z), Y(f(z)), 'dut') +
          tr(X(z), Y(f(z)), 7, 'cam') +
          ch(w - 20, Y(0) - 8, 'z', 'end', 'mo') +
          ch(X(0) + 10, 30, 'y = ELU(z)', 'start', 'mo')
        );
      },
      doc(x, u, b) {
        const z = u * x + b,
          y = z > 0 ? z : Math.exp(z) - 1;
        return `z = ${vn(u, 1)} × (${vn(x, 1)}) + (${vn(b, 1)}) = ${vn(z, 2)}. Nơ-ron trả ra <b>${vn(y, 2)}</b>.${z < -3 ? ' Gần như không phản ứng nữa.' : ''}`;
      },
    },
    nnhoa: {
      cao: 270,
      keo: [
        ['Kd', 0.5, 5, 0.1, 1.5, '', 1],
        ['Mức thay đổi', 0, 40, 5, 0, '%', 0],
      ],
      tinh: (d, m) =>
        NGAU.map(([a, b, c, e]) => {
          const s = r => 1 + ((2 * r - 1) * m) / 100,
            tre = Math.round((e * m) / 2),
            p = buocNhay(-8, 0.6, 80 * s(b), d * s(c), 1, tre, 0.0258 * s(a));
          return [s(a), tre, Math.max(...p) < 1.6 && p.slice(80).every(x => Math.abs(x) < 0.8)];
        }),
      ve(d, m, w, h) {
        const x0 = 44,
          W = w - 58,
          H = h - 76;
        return (
          dg(x0, h - 44, x0 + W, h - 44, 't') +
          dg(x0, 24, x0, h - 44, 't') +
          ch(4, 14, 'độ trễ (ms)', 'start', 'mo') +
          [0, 10, 20].map(t => ch(x0 - 6, h - 39 - (t / 20) * H, t, 'end', 'mo')).join('') +
          [0.6, 1, 1.4]
            .map(t => ch(x0 + 10 + ((t - 0.6) / 0.8) * (W - 20), h - 24, vn(t, 1), 'middle', 'mo'))
            .join('') +
          ch(x0 + W, h - 6, 'quán tính so với robot chuẩn', 'end', 'mo') +
          this.tinh(d, m)
            .map(([a, t, ok]) => {
              const x = x0 + 10 + ((a - 0.6) / 0.8) * (W - 20),
                y = h - 44 - (t / 20) * H;
              return ok ? tr(x, y, 5, 'cam') : dg(x - 4, y - 4, x + 4, y + 4) + dg(x - 4, y + 4, x + 4, y - 4);
            })
            .join('')
        );
      },
      doc(d, m) {
        return `Chấm cam: đạt, dấu ×: hỏng. <b>${Math.round(this.tinh(d, m).filter(x => x[2]).length / 0.6)}&nbsp;%</b> trong 60 robot đạt.`;
      },
    },
    hocmay: {
      cao: 250,
      keo: [['Số vòng lấy trung bình', 1, 30, 1, 1, 'vòng', 0]],
      ve(m, w, h) {
        const x0 = 44,
          W = w - 58,
          y = v => h - 36 - (v / 210) * (h - 66),
          X = i => x0 + (i / 119) * W;
        return (
          dg(x0, 22, x0, h - 36, 't') +
          dg(x0, h - 36, x0 + W, h - 36, 't') +
          [0, 100, 200].map(v => ch(x0 - 6, y(v) + 5, v, 'end', 'mo')).join('') +
          dg(x0, y(180), x0 + W, y(180), 'dutxanh') +
          ch(x0 + 6, y(180) + 18, 'mốc 180', 'start', 'mo') +
          HOC.map((v, i) => tr(X(i), y(v), 2, 'd')).join('') +
          duong(
            HOC.map((_, i) => [X(i), y(truot(i, m))]),
            'nd',
          ) +
          ch(4, 14, 'điểm', 'start', 'mo') +
          ch(x0 + W, h - 12, 'vòng 120', 'end', 'mo')
        );
      },
      doc(m) {
        const i = HOC.findIndex((_, i) => i >= m - 1 && truot(i, m) > 180);
        return `Đường cam vượt mốc 180 lần đầu ở vòng <b>${i}</b>. ${m < 4 ? 'Còn nhấp nhô nhiều.' : m > 18 ? 'Rất mượt nhưng báo muộn.' : ''}`;
      },
    },
    hethan: {
      cao: 260,
      keo: [
        ['Hướng mặt robot h', -180, 180, 5, 30, 'độ', 0],
        ['Hướng di chuyển', -180, 180, 5, 90, 'độ', 0],
      ],
      ve(a, d, w, h) {
        const X = w / 2,
          Y = h / 2 + 4,
          L = 92,
          u = g => [Math.cos(g * RAD), -Math.sin(g * RAD)],
          [mx, my] = u(a),
          [vx, vy] = u(d),
          t = Math.cos((d - a) * RAD),
          px = X + mx * L * t,
          py = Y + my * L * t;
        return (
          dg(20, Y, w - 20, Y, 'dut') +
          dg(X, 18, X, h - 10, 'dut') +
          ch(w - 20, Y + 18, 'x sàn', 'end', 'mo') +
          ch(X + 8, 24, 'y sàn', 'start', 'mo') +
          `<g transform="translate(${X},${Y}) rotate(${-a})">${cn(-20, -26, 40, 52, 'than')}<polygon points="20,-9 34,0 20,9" class="d"/></g>` +
          dg(px, py, X + vx * L, Y + vy * L, 'dut') +
          mui(X, Y, X + vx * L, Y + vy * L) +
          (Math.abs(t) > 0.08 ? mui(X, Y, px, py, 'nd', 'cam') : '')
        );
      },
      doc(a, d) {
        const t = Math.cos((d - a) * RAD),
          n = Math.sin((d - a) * RAD);
        return `Tốc độ 1 m/s tách thành: tới <b>${vn(t, 2)}</b>, ngang <b>${vn(n, 2)}</b> (dương là sang trái).${Math.abs(t) < 0.05 ? ' Robot đang đi ngang hoàn toàn.' : ''}`;
      },
    },
    decim: {
      cao: 170,
      keo: [
        ['Bước vật lí', 1, 10, 1, 1, 'ms', 0],
        ['Decimation', 1, 40, 1, 4, '', 0],
      ],
      ve(t, d, w, h) {
        const x0 = 20,
          W = w - 40,
          X = v => x0 + (v / 60) * W;
        let o = dg(x0, 90, x0 + W, 90, 't') + ch(x0, 22, 'xám: vật lí, cam: chính sách', 'start', 'mo');
        for (let v = 0; v <= 60; v += t) o += dg(X(v), 78, X(v), 90, 't');
        for (let v = 0; v <= 60; v += t * d) o += dg(X(v), 44, X(v), 90, 'nd') + tr(X(v), 44, 5, 'cam');
        return (
          o +
          [0, 20, 40, 60]
            .map(v => dg(X(v), 90, X(v), 100, 'n') + ch(X(v), 122, v, v == 60 ? 'end' : v ? 'middle' : 'start', 'mo'))
            .join('') +
          ch(w / 2, 148, 'mili giây', 'middle', 'mo')
        );
      },
      doc: (t, d) =>
        `Bước chính sách = ${t} × ${d} = <b>${t * d} ms</b>. ${t * d == 20 ? 'Đúng nhịp lúc huấn luyện.' : t * d < 20 ? 'Ra lệnh dày hơn lúc huấn luyện.' : 'Ra lệnh thưa hơn lúc huấn luyện.'}`,
    },
    nhieuthu: {
      cao: 230,
      keo: [
        ['Mỗi phép thử đạt', 50, 100, 1, 90, '%', 0],
        ['Số phép thử', 1, 12, 1, 5, '', 0],
      ],
      ve(p, n, w, h) {
        const x0 = 44,
          W = w - 58,
          H = h - 66,
          b = W / 12;
        let o =
          dg(x0, h - 36, x0 + W, h - 36, 't') +
          [0, 50, 100].map(v => ch(x0 - 6, h - 31 - (v / 100) * H, v, 'end', 'mo')).join('') +
          ch(4, 14, 'khả năng đạt hết (%)', 'start', 'mo') +
          ch(x0 + W, h - 2, 'số phép thử', 'end', 'mo');
        for (let k = 1; k <= 12; k++) {
          const y = (p / 100) ** k * H;
          o +=
            cn(x0 + (k - 1) * b + 2, h - 36 - y, b - 4, y, k == n ? 'cam' : 'cam1') +
            (k % 2 || w > 330 ? ch(x0 + (k - 0.5) * b, h - 19, k, 'middle', 'mo') : '');
        }
        return o;
      },
      doc: (p, n) =>
        `${vn(p / 100, 2)}<sup>${n}</sup> = <b>${vn((p / 100) ** n * 100, 0)}&nbsp;%</b> khả năng đạt cả ${n} phép thử.`,
    },
    haithegioi: {
      cao: 230,
      keo: [
        ['Mức chênh trung bình', 0, 10, 0.5, 4, 'cm/s', 1],
        ['Dao động mỗi lần đo', 0.5, 5, 0.5, 1.5, 'cm/s', 1],
      ],
      ve(d, s, w, h) {
        const X = v => 20 + ((v + 15) / 32) * (w - 40),
          y0 = h - 40,
          H = Math.min(150, 230 / s ** 0.5),
          g = m => {
            const p = [];
            for (let v = -15; v <= 17; v += 0.25) p.push([X(v), y0 - H * Math.exp(-(((v - m) / s) ** 2) / 2)]);
            return p;
          };
        return (
          dg(20, y0, w - 20, y0, 't') +
          duong(g(4), 'n') +
          duong(g(4 - d), 'nd') +
          dg(X(4), y0, X(4), y0 + 8, 'n') +
          dg(X(4 - d), y0, X(4 - d), y0 + 8, 'nd') +
          ch(w - 20, 18, 'xám: mô phỏng, cam: thực tế', 'end', 'mo') +
          ch(w / 2, h - 8, 'tốc độ đo được', 'middle', 'mo')
        );
      },
      doc: (d, s) =>
        `Mức chênh bằng <b>${vn(d / s, 1)} lần</b> độ dao động. ${d / s >= 3 ? 'Hai thế giới khác nhau rõ.' : d / s >= 1 ? 'Có dấu hiệu khác nhau, cần đo nhiều lần.' : 'Chưa thể kết luận từ vài lần đo.'}`,
    },
    solando: {
      cao: 230,
      keo: [['Số lần đo n', 1, 30, 1, 1, 'lần', 0]],
      ve(n, w, h) {
        const x0 = 44,
          W = w - 58,
          H = h - 72,
          X = k => x0 + ((k - 1) / 29) * W,
          y = k => h - 38 - H / Math.sqrt(k),
          p = [];
        for (let k = 1; k <= 30; k += 0.25) p.push([X(k), y(k)]);
        return (
          dg(x0, 24, x0, h - 38, 't') +
          dg(x0, h - 38, x0 + W, h - 38, 't') +
          ch(4, 14, 'sai số của trung bình', 'start', 'mo') +
          ch(x0 - 6, h - 33 - H, 's', 'end', 'mo') +
          ch(x0 - 6, h - 33 - H / 2, 's/2', 'end', 'mo') +
          ch(x0 - 6, h - 33, '0', 'end', 'mo') +
          duong(p) +
          dg(X(n), y(n), X(n), h - 38, 'dut') +
          dg(x0, y(n), X(n), y(n), 'dut') +
          tr(X(n), y(n), 7, 'cam') +
          ch(x0 + W, h - 14, '30 lần đo', 'end', 'mo')
        );
      },
      doc: n => `s / √${n} = <b>${vn(1 / Math.sqrt(n), 2)}·s</b>.`,
    },
    taikep: {
      cao: 260,
      keo: [
        ['Tầm với L', 0.15, 0.61, 0.01, 0.3, 'm', 2],
        ['Phần giới hạn được dùng', 0.3, 1, 0.05, 0.5, '', 2],
      ],
      tai: (l, k) => (17 * k - (9.23 * l) / 0.611) / (9.81 * l),
      ve(l, k, w, h) {
        const x0 = 44,
          W = w - 58,
          X = v => x0 + ((v - 0.15) / 0.46) * W,
          y = v => h - 40 - (Math.max(0, Math.min(10, v)) / 10) * (h - 72),
          p = [];
        for (let v = 0.15; v <= 0.611; v += 0.005) p.push([X(v), y(this.tai(v, k))]);
        return (
          dg(x0, 24, x0, h - 40, 't') +
          dg(x0, h - 40, x0 + W, h - 40, 't') +
          ch(4, 14, 'tải trọng còn lại (kg)', 'start', 'mo') +
          [0, 5, 10].map(v => ch(x0 - 6, y(v) + 5, v, 'end', 'mo')).join('') +
          ch(x0, h - 14, '15 cm', 'start', 'mo') +
          ch(x0 + W, h - 14, 'tầm với 61 cm', 'end', 'mo') +
          duong(p) +
          dg(X(l), y(this.tai(l, k)), X(l), h - 40, 'dut') +
          tr(X(l), y(this.tai(l, k)), 7, 'cam')
        );
      },
      doc(l, k) {
        const t = this.tai(l, k);
        return `Tay duỗi thẳng, tầm với ${vn(l * 100, 0)} cm: ${t > 0 ? `nâng thêm được <b>${vn(t, 1)} kg</b>` : '<b>không nâng thêm được gì</b>, riêng cánh tay đã vượt mức cho phép'}.`;
      },
    },
    dantheo: {
      cao: 240,
      keo: [['Phản hồi k', 0, 60, 1, 0, 'N·m/rad', 0]],
      dan(k) {
        let a = 40,
          b = 90;
        if (k * 50 * RAD + 0.94 < 2) return 90;
        for (let i = 0; i < 30; i++) {
          const m = (a + b) / 2;
          k * (m - 40) * RAD + 0.94 * Math.sin(m * RAD) < 2 ? (a = m) : (b = m);
        }
        return a;
      },
      ve(k, w, h) {
        const L = Math.min(110, w * 0.36),
          d = this.dan(k),
          ve1 = (x, a, t, c) => {
            const X = x - L * Math.sin(a * RAD),
              Y = 44 + L * Math.cos(a * RAD);
            return (
              dg(x, 44, x, 44 + L + 16, 'dut') +
              dg(x, 44, X, Y, 'xg') +
              tr(x, 44, 6, 'k') +
              tr(X, Y, 8, c) +
              ch(x, 24, t, 'middle', 'mo')
            );
          },
          x1 = w * 0.42,
          x2 = w * 0.88,
          u = 40 * RAD,
          bx = x2 - L * Math.sin(u) - 9,
          by = 44 + L * Math.cos(u) - 7;
        return (
          ve1(x1, d, 'tay dẫn', 'cam') +
          ve1(x2, 40, 'tay theo', 'cam') +
          dg(bx - 16 * Math.cos(u) + 14, by - 16 * Math.sin(u) - 20, bx - 14, by + 22, 'xg') +
          ch(x2 - 6, h - 24, 'vật cản ở 40°', 'end', 'mo')
        );
      },
      doc(k) {
        const d = this.dan(k);
        return `Tay dẫn dừng ở ${vn(d, 0)}°, lệch <b>${vn(d - 40, 1)}°</b>. ${k ? '' : 'Người cầm không biết có vật cản.'}`;
      },
    },
    hoiquy: {
      cao: 260,
      keo: [['K', -4, 1, 0.1, 0, '', 1]],
      ve(k, w, h) {
        const X = v => w / 2 + (v / 0.5) * (w / 2 - 20),
          Y = v => h / 2 + 4 - (v / 1.9) * (h / 2 - 28);
        return (
          dg(20, Y(0), w - 20, Y(0), 't') +
          dg(X(0), 22, X(0), h - 12, 't') +
          MAU.map(([a, b]) => dg(X(a), Y(b), X(a), Y(k * a), 'dutdo')).join('') +
          dg(X(-0.3), Y(-0.3 * k), X(0.46), Y(0.46 * k), 'nd') +
          MAU.map(([a, b]) => tr(X(a), Y(b), 4)).join('') +
          ch(X(0) + 8, 24, 'lệnh xoay y', 'start', 'mo') +
          ch(20, Y(0) + 20, 'góc lệch x', 'start', 'mo')
        );
      },
      doc(k) {
        const s = K => MAU.reduce((t, [a, b]) => t + (b - K * a) ** 2, 0),
          tot = MAU.reduce((t, [a, b]) => t + a * b, 0) / MAU.reduce((t, [a]) => t + a * a, 0);
        return `Tổng bình phương sai số: <b>${vn(s(k), 2)}</b>. ${Math.abs(k - tot) < 0.1 ? 'Đây là đáy, đường khớp nhất.' : 'Còn giảm được nữa.'}`;
      },
    },
  });
})();
