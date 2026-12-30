// Trang Sân chơi (#/san-choi/<cảnh>): lái robot trong mô phỏng vật lý bằng bàn phím, phím trên màn hình, tay cầm hoặc cần ảo. Phần mô phỏng ở js/mophong/.
(() => {
  const vn = (x, n = 2) => {
    const s = Math.abs(x) < 0.5 / 10 ** n ? (0).toFixed(n) : x.toFixed(n);
    return s.replace('.', ',').replace('-', '−');
  };
  const TT = {
    idle: ['Thả lỏng', '1', 'Tắt lực ở mọi khớp, robot sụp xuống'],
    zero: ['Duỗi', '2', 'Đưa mọi khớp về góc 0'],
    stand: ['Đứng', '3', 'Chùng gối nhẹ, sẵn sàng đi'],
    walk: ['Đi', '4', 'Bật policy đi bộ'],
  };
  window.TENTT = { ...Object.fromEntries(Object.entries(TT).map(([k, v]) => [k, v[0]])), manual: 'Tự điều khiển' };
  const hinh = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const H = {
    so: hinh('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
    lai: hinh('<path d="M4 12a8 8 0 1 0 2.5-5.8M4 4v5h5"/>'),
    day: hinh('<path d="M3 12h13M11 6l6 6-6 6M21 5v14"/>'),
    dung: hinh('<path d="M8 5v14M16 5v14"/>'),
    chay: hinh('<path d="M7 4.5v15l12-7.5z"/>'),
  };
  const PHIM = [
    ['KeyQ', 'Q', 'Sang trái'],
    ['KeyW', 'W', 'Tiến'],
    ['KeyE', 'E', 'Sang phải'],
    ['KeyA', 'A', 'Xoay trái'],
    ['KeyS', 'S', 'Lùi'],
    ['KeyD', 'D', 'Xoay phải'],
  ];
  const TUONGDUONG = { KeyW: 'ArrowUp', KeyS: 'ArrowDown', KeyA: 'ArrowLeft', KeyD: 'ArrowRight' };
  const viec = (v, ten, phim) =>
    `<button type="button" data-v="${v}" aria-label="${ten}"${phim ? ` title="${ten} (phím ${phim})"` : ` title="${ten}"`}>${H[v]}<span>${ten}</span></button>`;
  let san = null,
    luot = 0;
  // Tải trước để bấm vào là chơi được: mở thẳng trang, hoặc vừa rê chuột, chạm vào link sân chơi. Máy tính mạng tốt thì tải sẵn lúc rảnh, chỉ để vào bộ nhớ đệm.
  const canTai = h => /^#\/san-choi(?!\/kham-pha)/.test(h || ''),
    som = () => import('../mophong/san.js').then(m => m.napTruoc()).catch(() => {});
  if (canTai(location.hash)) som();
  for (const t of ['pointerover', 'touchstart', 'focusin'])
    addEventListener(
      t,
      e => {
        if (canTai(e.target.closest?.('a[href]')?.getAttribute('href'))) som();
      },
      { passive: true },
    );
  addEventListener('load', () =>
    setTimeout(() => {
      const c = navigator.connection;
      if (innerWidth < 900 || c?.saveData || (c && c.effectiveType != '4g')) return;
      ['js/lib/mujoco/mujoco.js', 'js/lib/mujoco/mujoco.wasm', 'mo-hinh/robot.bin', 'mo-hinh/policy.bin']
        .reduce((p, u) => p.then(() => fetch(u, { priority: 'low' })).then(r => r.arrayBuffer()), Promise.resolve())
        .catch(() => {});
    }, 4000),
  );
  window.dongSanChoi = () => {
    luot++;
    san?.huy();
    san = null;
    window.dongSanTay?.();
    document.body.classList.remove('sc-mo');
  };

  window.trangSanChoi = async (app, canh, them) => {
    if (canh == 'hai-tay') return trangHaiTay(app, them);
    if (canh == 'kham-pha') return trangKhamPha(app, them);
    const l = ++luot;
    app.innerHTML = `<div class="sc"><section class="sc-san" aria-label="Mô phỏng robot"><h1 class="sc-an">Sân chơi mô phỏng</h1><p class="sc-tai" role="status">Đang bật bộ vật lý…</p>
  <div class="sc-dau">${cheDoSan('')}<div class="sc-canh" role="group" aria-label="Chọn cảnh"></div><p class="sc-mota"></p></div>
  <aside class="sc-so" aria-label="Số đo" hidden>
   <table><thead><tr><th scope="col">Tốc độ</th><th scope="col">Lệnh</th><th scope="col">Thật</th></tr></thead><tbody>${[
     ['Tiến', 'm/s'],
     ['Ngang', 'm/s'],
     ['Xoay', 'rad/s'],
   ]
     .map(([t, d]) => `<tr><th scope="row">${t} <small>${d}</small></th><td data-lenh></td><td data-that></td></tr>`)
     .join('')}</tbody></table>
   <canvas class="sc-dothi" aria-hidden="true"></canvas><p class="sc-chu"><span>Lệnh tiến</span><span>Tiến thật</span></p>
   <dl><div><dt>Nghiêng ngang</dt><dd id="d-ngang"></dd></div><div><dt>Nghiêng trước</dt><dd id="d-truoc"></dd></div><div><dt>Quãng đường</dt><dd id="d-qd"></dd></div></dl>
   <p class="sc-gt"><b>Mô-men gối</b> tối đa 14 N·m</p><div class="sc-mm">${['Trái', 'Phải'].map(t => `<span>${t}</span><i aria-hidden="true"></i><output></output>`).join('')}</div></aside>
  <div class="sc-phim" role="group" aria-label="Phím lái, giữ để đi" hidden>${PHIM.map(([c, k, t]) => `<button type="button" data-phim="${c}"><b>${k}</b><span>${t}</span></button>`).join('')}</div>
  <div class="sc-dock" hidden><div class="sc-tt" role="group" aria-label="Trạng thái robot">${Object.entries(TT)
    .map(([k, v]) => `<button type="button" data-tt="${k}" title="${v[2]} (phím ${v[1]})">${v[0]}</button>`)
    .join('')}</div>
   <div class="sc-viec" role="group" aria-label="Thao tác">${viec('so', 'Số đo')}${viec('day', 'Đẩy robot', 'F')}${viec('lai', 'Đặt lại', 'R')}${viec('dung', 'Tạm dừng')}</div></div>
  <p class="sc-nhac" role="status" hidden></p><div class="sc-bao" role="status" hidden></div><p class="sc-cham" hidden>Máy này chạy chậm hơn thời gian thực</p></section></div>`;
    const $ = s => app.querySelector(s),
      $$ = s => [...app.querySelectorAll(s)],
      host = $('.sc-san'),
      bao = $('.sc-bao'),
      nhac = $('.sc-nhac');
    document.body.classList.add('sc-mo');
    scrollTo(0, 0);
    let m,
      henNhac = 0,
      daDi = false,
      daToi = false,
      kt = 0;
    const lichSu = [],
      doThi = [];
    const noi = (t, giay) => {
      clearTimeout(henNhac);
      nhac.textContent = t;
      nhac.hidden = !t;
      if (giay)
        henNhac = setTimeout(() => {
          nhac.hidden = true;
          if (!daDi) moiDi();
        }, giay * 1000);
    };
    const moiDi = () =>
      noi(
        matchMedia('(max-width:900px)').matches
          ? 'Đẩy cần bên trái lên để robot bước tới.'
          : 'Giữ phím W để robot bước tới. Kéo chuột để xoay góc nhìn.',
      );
    const hien = (t, n) => {
      bao.innerHTML = `<b>${t}</b>`;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'nut';
      b.textContent = n;
      b.onclick = () => san.S.datLai();
      bao.append(b);
      bao.hidden = false;
    };

    function lam(v) {
      const S = san?.S;
      if (!S) return;
      if (v == 'lai') S.datLai();
      if (v == 'day') {
        const a = S.imu.yaw + Math.PI / 2;
        S.dayRobot(25 * Math.cos(a), 25 * Math.sin(a));
      }
      if (v == 'dung') {
        san.dung = !san.dung;
        const b = $('[data-v=dung]'),
          t = san.dung ? 'Chạy tiếp' : 'Tạm dừng';
        b.innerHTML = `${san.dung ? H.chay : H.dung}<span>${t}</span>`;
        b.title = t;
        b.setAttribute('aria-label', t);
      }
      if (v == 'so') {
        const mo = $('.sc-so').classList.toggle('mo');
        $('[data-v=so]').setAttribute('aria-expanded', mo);
      }
    }
    function doi(k) {
      const S = san.S;
      if (S.nga && k != 'idle') return noi('Robot đang nằm. Bấm "Đặt lại" trước.', 4);
      const tu = S.trangThai;
      if (!S.doi(k))
        noi(
          k == 'walk'
            ? 'Robot phải đứng trước khi đi. Bấm "Đứng".'
            : tu == 'walk'
              ? 'Robot đang đi. Bấm "Đứng" trước.'
              : `Không chuyển thẳng từ "${TENTT[tu]}" sang "${TENTT[k]}" được.`,
          4,
        );
    }
    const veTT = () => {
      const S = san.S;
      $$('[data-tt]').forEach(b => {
        const k = b.dataset.tt;
        b.setAttribute('aria-pressed', k == S.trangThai);
        b.classList.toggle('chua', k != S.trangThai && !m.TRUOC[k].includes(S.trangThai));
      });
    };

    function veDoThi() {
      const c = $('.sc-dothi'),
        r = Math.min(devicePixelRatio || 1, 2),
        w = c.clientWidth,
        h = c.clientHeight;
      if (!w) return;
      if (c.width != Math.round(w * r) || c.height != Math.round(h * r)) {
        c.width = Math.round(w * r);
        c.height = Math.round(h * r);
      }
      const g = c.getContext('2d'),
        k = getComputedStyle(document.documentElement),
        mau = t => k.getPropertyValue(t).trim();
      g.setTransform(r, 0, 0, r, 0, 0);
      g.clearRect(0, 0, w, h);
      const y = v => h / 2 - (Math.max(-0.7, Math.min(0.7, v)) / 0.7) * (h / 2 - 3);
      g.strokeStyle = mau('--ke');
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(0, h / 2);
      g.lineTo(w, h / 2);
      g.stroke();
      [
        [0, '--mo', [4, 3], 1.5],
        [1, '--cam', [], 2],
      ].forEach(([i, t, net, d]) => {
        g.strokeStyle = mau(t);
        g.setLineDash(net);
        g.lineWidth = d;
        g.beginPath();
        doThi.forEach((p, j) => g.lineTo((w * (j + 100 - doThi.length)) / 99, y(p[i])));
        g.stroke();
      });
      g.setLineDash([]);
    }
    function moiKhung(S, x) {
      if (!daDi && S.trangThai == 'walk' && S.lenh.some(v => Math.abs(v) > 0.05)) {
        daDi = true;
        noi('');
      }
      for (const [c] of PHIM)
        $(`[data-phim=${c}]`).classList.toggle('nhan', san?.phim.has(c) || san?.phim.has(TUONGDUONG[c]) || false);
      if (++kt % 6) return;
      const c = Math.cos(S.imu.yaw),
        n = Math.sin(S.imu.yaw),
        [vx, vy] = S.vanToc;
      if (lichSu.length && lichSu.at(-1)[0] > S.t) lichSu.length = doThi.length = 0;
      const dung = lichSu.length && lichSu.at(-1)[0] == S.t;
      if (!dung) lichSu.push([S.t, vx * c + vy * n, vy * c - vx * n, S.imu.gyro[2]]);
      while (lichSu.length && S.t - lichSu[0][0] > 1) lichSu.shift();
      const tb = i => (lichSu.length ? lichSu.reduce((a, r) => a + r[i], 0) / lichSu.length : 0);
      if (!dung) {
        doThi.push([S.lenh[0], tb(1)]);
        if (doThi.length > 100) doThi.shift();
      }
      $$('[data-lenh]').forEach((e, i) => (e.textContent = vn(S.lenh[i])));
      $$('[data-that]').forEach((e, i) => (e.textContent = vn(tb(i + 1))));
      $('#d-ngang').textContent = vn(S.imu.roll * 57.3, 1) + '°';
      $('#d-truoc').textContent = vn(S.imu.pitch * 57.3, 1) + '°';
      $('#d-qd').textContent = vn(S.quangDuong, 1) + ' m';
      $$('.sc-mm i').forEach((e, i) => {
        const v = Math.abs(S.momen[3 + i * 5]),
          r = Math.min(1, v / 14);
        e.style.setProperty('--r', r);
        e.classList.toggle('do', r > 0.85);
        e.nextElementSibling.textContent = vn(v, 1);
      });
      veDoThi();
      $('.sc-cham').hidden = !x.cham;
      if (!daToi && !S.nga && S.toiDich()) {
        daToi = true;
        hien('Tới đích rồi!', 'Đi lại');
      }
    }

    try {
      m = await import('../mophong/san.js');
      if (l != luot) return;
      // Hiện sẵn các cảnh, bấm được khi bộ vật lý đã chạy
      const cc = $('.sc-canh'),
        dau = m.CANH[canh] ? canh : 'phang';
      cc.innerHTML = Object.entries(m.CANH)
        .filter(x => !x[1].an)
        .map(([k, v]) => `<button type="button" data-canh="${k}" aria-pressed="${k == dau}" disabled>${v.ten}</button>`)
        .join('');
      $('.sc-mota').textContent = m.CANH[dau].mo;
      const PH = { Digit1: 'idle', Digit2: 'zero', Digit3: 'stand', Digit4: 'walk' };
      const s = await m.taoSan(host, {
        canh,
        xanh: 1,
        moiKhung,
        nhin: V => {
          V.lech = 26;
          V.q.xa = host.clientHeight < 420 ? 2.3 : 1.85;
          V.co();
        },
        phim: c => {
          if (PH[c]) return (doi(PH[c]), true);
          if (c == 'KeyR') return (lam('lai'), true);
          if (c == 'KeyF') return (lam('day'), true);
        },
      });
      if (l != luot) return s?.huy();
      if (!s) return;
      san = s;
      $('.sc-tai').remove();
      $$('.sc-dau,.sc-so,.sc-phim,.sc-dock').forEach(e => (e.hidden = false));
      s.S.nghe.add(t => {
        if (t == 'lai') {
          bao.hidden = true;
          daToi = false;
          if (daDi) noi('');
        }
        if (t == 'nga') {
          noi('');
          hien('Robot ngã rồi.', 'Đặt lại');
        }
        veTT();
      });
      veTT();
      moiDi();
      const veCanh = () => {
        $$('[data-canh]').forEach(b => {
          const d = b.dataset.canh == s.S.canh;
          b.setAttribute('aria-pressed', d);
          if (d) cc.scrollLeft = b.offsetLeft - (cc.clientWidth - b.offsetWidth) / 2;
        });
        $('.sc-mota').textContent = m.CANH[s.S.canh].mo;
      };
      $$('[data-canh]').forEach(b => (b.disabled = false));
      veCanh();
      cc.onclick = e => {
        const b = e.target.closest('[data-canh]');
        if (!b) return;
        s.datCanh(b.dataset.canh);
        veCanh();
        history.replaceState(null, '', '#/san-choi/' + b.dataset.canh);
        b.blur();
      };
      $('.sc-dock').onclick = e => {
        const b = e.target.closest('button');
        if (!b) return;
        b.dataset.tt ? doi(b.dataset.tt) : lam(b.dataset.v);
        b.blur();
      };
      // Phím trên màn hình: giữ để đi, thả ra thì dừng
      $$('[data-phim]').forEach(b => {
        const c = b.dataset.phim,
          tha = () => s.phim.delete(c);
        b.onpointerdown = e => {
          e.preventDefault();
          b.setPointerCapture(e.pointerId);
          s.phim.add(c);
        };
        b.onpointerup = b.onpointercancel = b.onlostpointercapture = b.onblur = tha;
        b.oncontextmenu = e => e.preventDefault();
        b.onkeydown = e => {
          if (e.key == ' ' || e.key == 'Enter') {
            e.preventDefault();
            s.phim.add(c);
          }
        };
        b.onkeyup = tha;
      });
      const coTay = () => {
        if (l != luot) return removeEventListener('gamepadconnected', coTay);
        noi('Đã nhận tay cầm. Giữ LB rồi đẩy cần, như khi lái robot thật.', 6);
      };
      addEventListener('gamepadconnected', coTay);
      host.append(
        m.canAo('Tiến, ngang', (x, y) => {
          s.can[0] = -y;
          s.can[1] = -x;
        }),
        m.canAo(
          'Xoay',
          x => {
            s.can[2] = -x;
          },
          true,
        ),
      );
      window.SAN = s;
    } catch (e) {
      console.error(e);
      if (l == luot && $('.sc-tai'))
        $('.sc-tai').innerHTML =
          `Không mở được mô phỏng. ${/WebGL/i.test(e.message) ? 'Trình duyệt này chưa bật đồ họa 3D (WebGL).' : 'Hãy kiểm tra mạng rồi tải lại trang.'}`;
    }
  };
})();
