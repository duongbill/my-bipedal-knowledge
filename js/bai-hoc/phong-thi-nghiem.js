// Phòng thí nghiệm 3D: dùng cho cả bài học lẫn nhiệm vụ kiểm tra.
(() => {
  const { $, $$, vn, el, nut, san, keo, goiY } = KHUNG;

  function khungLab(kind, thu, xong, cot, doc, vao) {
    const d = el('', 'thinghiem lab'),
      s = san(kind),
      bang = el('', 'bang'),
      ds = el(`<ol class="thu">${thu.map(t => `<li><span>${t.t}</span></li>`).join('')}</ol>`),
      bg = el('', 'cuon'),
      rows = [],
      dat = new Set();
    thu.forEach((t, i) => {
      if (t.goi) $$('.thu li', ds)[i].append(goiY(t.goi));
    });
    const ghi = r => {
      rows.unshift(r);
      bg.innerHTML = `<table><thead><tr>${cot.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows
        .slice(0, 6)
        .map(
          r =>
            `<tr>${doc(r)
              .map(x => `<td>${x}</td>`)
              .join('')}</tr>`,
        )
        .join('')}</tbody></table>`;
      let moi = 0;
      thu.forEach((t, i) => {
        if (!dat.has(i) && t.ok(r)) {
          dat.add(i);
          moi = 1;
          const li = $$('.thu li', ds)[i];
          li.classList.add('xong');
          $('.goi', li)?.remove();
          xong(i);
        }
      });
      tb.className = 'kq ' + (moi ? 'dung' : '');
      tb.textContent = moi
        ? 'Đạt yêu cầu. Số liệu đã ghi vào bảng.'
        : dat.size == thu.length
          ? 'Đã ghi số liệu.'
          : 'Đã ghi số liệu, chưa đạt thêm yêu cầu nào.';
    };
    const tb = el('', 'kq');
    tb.setAttribute('role', 'status');
    d.append(s, bang, ds, bg);
    vao(bang, ghi, s, d);
    bang.append(tb);
    return d;
  }
  const LAB = {
    moment(thu, xong, tenNut) {
      return khungLab(
        'moment',
        thu,
        xong,
        ['Khối lượng', 'Đùi', 'Góc chùng', 'Moment M'],
        r => [
          vn(r.m) + ' kg',
          vn(r.L, 2) + ' m',
          r.th + '°',
          `<b class="${r.M > 11.2 ? 'do' : ''}">${vn(r.M)} N·m</b>`,
        ],
        (bang, ghi, s, d) => {
          const v = { m: 8.4, L: 0.2, th: 20 };
          let c;
          const up = k => x => {
            v[k] = x;
            c.set(v);
          };
          bang.append(
            keo('Khối lượng phải đỡ', 4, 14, 0.2, x => vn(x) + ' kg', v.m, up('m')),
            keo('Chiều dài đùi', 0.1, 0.3, 0.01, x => vn(x, 2) + ' m', v.L, up('L')),
            keo('Góc chùng của đùi', 0, 75, 1, x => x + '°', v.th, up('th')),
            nut(tenNut, () => ghi({ ...v, M: 10 * v.m * v.L * Math.sin((v.th * Math.PI) / 180) })),
          );
          d.sau = () => {
            c = s.gan();
            c.set(v);
          };
        },
      );
    },
    thuong(thu, xong, tenNut) {
      return khungLab(
        'thuong',
        thu,
        xong,
        ['w₁', 'w₂', 'w₃', 'Tốc độ', 'Tỉ lệ ngã'],
        r => [
          vn(r.w[0]),
          vn(r.w[1]),
          vn(r.w[2]),
          vn(r.v, 0) + ' %',
          `<b class="${r.f > 10 ? 'do' : ''}">${vn(r.f, 0)} %</b>`,
        ],
        (bang, ghi, s, d) => {
          const v = [0, 0, 0];
          let c;
          const g = el('', 'dothi');
          ['w₁ · tốc độ', 'w₂ · chao đảo và ngã', 'w₃ · năng lượng'].forEach((t, i) =>
            bang.append(keo(t, 0, 2, 0.1, vn, v[i], x => (v[i] = x))),
          );
          bang.append(
            nut(tenNut == 'Ghi số liệu' ? 'Huấn luyện và ghi số liệu' : 'Huấn luyện và ' + tenNut.toLowerCase(), () => {
              const r = RL.train({ v: v[0], b: v[1], e: v[2] }),
                t = RL.test(r.Q);
              c.set({ Q: r.Q });
              const a = Math.min(...r.hist),
                b = Math.max(...r.hist),
                y = x => 56 - (b - a < 1e-9 ? 0.5 : (x - a) / (b - a)) * 52;
              g.innerHTML = `<p class="nho">Điểm trung bình qua 20 000 lần tập, từ ${vn(r.hist[0])} đến ${vn(r.hist[49])}</p><svg viewBox="0 0 196 60" preserveAspectRatio="none" role="img" aria-label="Đường học của robot"><polyline points="${r.hist.map((x, i) => i * 4 + ',' + y(x).toFixed(1)).join(' ')}"/></svg>`;
              ghi({ w: [...v], v: t.speed * 100, f: t.fall * 100 });
            }),
            g,
          );
          d.sau = () => {
            c = s.gan();
          };
        },
      );
    },
  };

  Object.assign(KHUNG, { LAB });
})();
