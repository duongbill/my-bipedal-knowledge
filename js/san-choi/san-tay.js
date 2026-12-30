// Hai trang con của Sân chơi: #/san-choi/hai-tay (MyBimanual gắp khối) và #/san-choi/kham-pha (xem cấu tạo, đổi chân thành tay).
// Phần tính toán ở js/mophong/hai-tay.js và js/mophong/kham-pha.js.
(() => {
  const vn = (x, n = 0) => {
    const s = Math.abs(x) < 0.5 / 10 ** n ? (0).toFixed(n) : x.toFixed(n);
    return s.replace('.', ',').replace('-', '−');
  };
  const hinh = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`,
    H = {
      so: hinh('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
      lai: hinh('<path d="M4 12a8 8 0 1 0 2.5-5.8M4 4v5h5"/>'),
    };
  const viec = (v, ten, h, phim = '') =>
    `<button type="button" data-v="${v}" aria-label="${ten}" title="${ten}${phim}">${H[h]}<span>${ten}</span></button>`;
  let mo = null,
    luot = 0;
  window.dongSanTay = () => {
    luot++;
    mo?.();
    mo = null;
  };
  window.cheDoSan = k =>
    `<nav class="sc-che" aria-label="Chế độ sân chơi">${[
      ['', 'Hai chân', 'Lái đi'],
      ['hai-tay', 'Hai tay', 'Năm việc'],
      ['kham-pha', 'Cấu tạo', 'Xem robot'],
    ]
      .map(
        ([d, t, p]) =>
          `<a href="#/san-choi${d && '/' + d}"${d == k ? ' aria-current="page"' : ''}>${t}<span> · ${p}</span></a>`,
      )
      .join('')}</nav>`;
  const loi = (app, e) => {
    console.error(e);
    const t = app.querySelector('.sc-tai');
    if (t)
      t.innerHTML = `Không mở được mô phỏng. ${/WebGL/i.test(e.message) ? 'Trình duyệt này chưa bật đồ họa 3D (WebGL).' : 'Hãy kiểm tra mạng rồi tải lại trang.'}`;
  };

  /* ---------- hai tay gắp khối ---------- */
  const PHIM = [
      ['KeyQ', 'Q', 'Hạ'],
      ['KeyW', 'W', 'Ra xa'],
      ['KeyE', 'E', 'Nâng'],
      ['KeyA', 'A', 'Trái'],
      ['KeyS', 'S', 'Lại gần'],
      ['KeyD', 'D', 'Phải'],
    ],
    HUONG = {
      KeyW: [0, 1, 0],
      ArrowUp: [0, 1, 0],
      KeyS: [0, -1, 0],
      ArrowDown: [0, -1, 0],
      KeyA: [-1, 0, 0],
      ArrowLeft: [-1, 0, 0],
      KeyD: [1, 0, 0],
      ArrowRight: [1, 0, 0],
      KeyQ: [0, 0, -1],
      KeyE: [0, 0, 1],
    };
  window.trangHaiTay = async (app, viecDau) => {
    const l = ++luot;
    document.body.classList.add('sc-mo');
    scrollTo(0, 0);
    app.innerHTML = `<div class="sc sc-2t"><section class="sc-san" aria-label="Mô phỏng robot hai tay"><h1 class="sc-an">Robot hai tay gắp khối</h1><p class="sc-tai" role="status">Đang tải mô phỏng…</p>
  <div class="sc-dau">${cheDoSan('hai-tay')}<div class="sc-canh" role="group" aria-label="Chọn việc" hidden></div><p class="sc-mota" hidden></p></div>
  <aside class="sc-so" aria-label="Số đo" hidden><table><thead><tr><th scope="col">Bàn tay <small>cm</small></th><th scope="col">Trái</th><th scope="col">Phải</th></tr></thead><tbody>${['Ra trước', 'Lệch ngang', 'Cao'].map(t => `<tr><th scope="row">${t}</th><td></td><td></td></tr>`).join('')}</tbody></table>
   <dl><div class="d-giu"><dt>Tay trái giữ khối</dt><dd id="d-gt"></dd></div><div class="d-giu"><dt>Tay phải giữ khối</dt><dd id="d-gp"></dd></div><div id="d-tien"><dt></dt><dd></dd></div></dl>
   <p class="sc-ghi">Robot làm theo các bước lập trình sẵn. Phần tự học của MyBimanual chạy trong Isaac Lab, chưa đưa lên web.</p></aside>
  <div class="sc-phim" role="group" aria-label="Phím đưa tay, giữ để di chuyển" hidden>${PHIM.map(([c, k, t]) => `<button type="button" data-phim="${c}"><b>${k}</b><span>${t}</span></button>`).join('')}</div>
  <div class="sc-dock" hidden><div class="sc-tt"><button type="button" data-v="tu" title="Robot tự làm (phím Enter)">Tự làm</button><button type="button" data-v="tay" title="Đổi tay đang lái (phím C)"></button><button type="button" data-v="kep" title="Kẹp hoặc thả (phím cách)"></button></div><div class="sc-viec" role="group" aria-label="Thao tác">${viec('so', 'Số đo', 'so')}${viec('lai', 'Đặt lại', 'lai', ' (phím R)')}</div></div>
  <p class="sc-nhac" role="status" hidden></p><div class="sc-bao" role="status" hidden></div></section></div>`;
    const $ = s => app.querySelector(s),
      $$ = s => [...app.querySelectorAll(s)],
      host = $('.sc-san'),
      nhac = $('.sc-nhac'),
      bao = $('.sc-bao'),
      noi = t => {
        nhac.textContent = t;
        nhac.hidden = !t;
      };
    try {
      const [{ HaiTay, VIEC, BEN }, { napHet, lay, canAo, theoTai }, { Ve, docLuoi }, { luoiTay }] = await Promise.all(
        ['hai-tay', 'san', 've', 'kham-pha'].map(f => import(`../mophong/${f}.js`)),
      );
      const nap = napHet();
      setTimeout(() => theoTai(host));
      const [{ M, mo: moC, bin }, moT, binT, xml] = await Promise.all([
        nap,
        lay('hai-tay.json').then(b => JSON.parse(new TextDecoder().decode(b))),
        lay('hai-tay.bin'),
        lay('mybimanual.xml').then(b => new TextDecoder().decode(b)),
      ]);
      if (l != luot || !host.isConnected) return;
      const S = new HaiTay(M, xml, viecDau),
        V = new Ve(host, luoiTay(docLuoi(moC, bin), moT, binT), { xanh: 1 }),
        T = window.THREE;
      let song = true,
        truoc = 0,
        no = 0,
        kt = 0,
        tay = 'left',
        daLai = false;
      const phim = new Set(),
        can = [0, 0, 0];
      mo = () => {
        song = false;
        removeEventListener('keydown', xuong);
        removeEventListener('keyup', len);
        removeEventListener('blur', tha);
        V.canh.children.forEach(m => m.material.dispose());
        V.huy();
        S.huy();
      };
      // Bàn, chân bàn, trụ giữ thân, hộp và hai khối
      const mau = h => new T.Color(h).convertSRGBToLinear(),
        khoiHop = (p, s, vl) => {
          const m = new T.Mesh(new T.BoxGeometry(...s.map(x => x * 2)), vl);
          m.position.set(...p);
          m.castShadow = m.receiveShadow = true;
          V.canh.add(m);
          return m;
        },
        vl = (h, o) => new T.MeshStandardMaterial({ color: mau(h), roughness: 0.75, ...o }),
        go = vl(0xe9d3ad),
        tru = vl(0x2b3038);
      khoiHop([0.16, 0, -0.015], [0.32, 0.46, 0.015], go);
      for (const x of [-0.12, 0.44]) for (const y of [-0.42, 0.42]) khoiHop([x, y, -0.24], [0.018, 0.018, 0.21], tru);
      khoiHop([-0.135, 0, 0.28], [0.016, 0.03, 0.28], tru);
      khoiHop([-0.115, 0, 0.5], [0.03, 0.04, 0.012], tru);
      V.san.position.z = -0.45;
      const hopVl = vl(0x4f8df0),
        khoiM = [0xf07a1c, 0xfcc038].map(h => {
          const m = khoiHop([0, 0, 0], [0.024, 0.024, 0.024], vl(h));
          m.matrixAutoUpdate = false;
          return m;
        }),
        vong = new T.Mesh(
          new T.RingGeometry(0.02, 0.026, 32),
          new T.MeshBasicMaterial({ color: mau(0xf07a1c), transparent: true, opacity: 0.9, depthWrite: false }),
        );
      V.canh.add(vong);
      // Đồ riêng của từng việc: hộp, tủ và ngăn kéo, quả cầu đánh dấu đích
      const tuVl = vl(0xf3ead8),
        keoVl = vl(0xd9a566),
        cauVl = [0xf07a1c, 0xfcc038].map(h => vl(h, { transparent: true, opacity: 0.55, depthWrite: false }));
      let doVat = [],
        keoM = null,
        cauM = [];
      const dungDo = () => {
        doVat.forEach(m => {
          m.geometry?.dispose();
          m.parent.remove(m);
        });
        const nhom = (ds, vl) => {
          const g = new T.Group();
          V.canh.add(g);
          ds.forEach(x => g.add(khoiHop(...x, vl)));
          return g;
        };
        doVat = S.hop.map(x => khoiHop(...x, hopVl));
        keoM = null;
        if (S.tu.length) doVat.push((keoM = [nhom(S.tu, tuVl), nhom(S.nganKeo, keoVl)])[0], keoM[1]);
        cauM = S.diemDich.map((_, i) => {
          const m = new T.Mesh(new T.SphereGeometry(0.016, 24, 16), cauVl[i]);
          V.canh.add(m);
          doVat.push(m);
          return m;
        });
        khoiM.forEach((m, i) => (m.visible = i < S.dsKhoi.length));
        $$('.d-giu').forEach(e => (e.hidden = !S.dsKhoi.length));
        $('#d-tien').hidden = S.viec == 'xep';
        $('#d-tien dt').textContent = S.hop.length
          ? 'Khối trong hộp'
          : S.tu.length
            ? 'Ngăn kéo mở'
            : S.dsKhoi.length
              ? 'Khối cách đích'
              : 'Hai tay cách đích';
        // tủ quay lưng ra ngoài nên phải nhìn từ bên hông mới thấy tay nắm
        V.q.az = S.tu.length ? -1.95 : -0.62;
        V.vuaDoi = true;
      };
      Object.assign(V.q, {
        az: -0.62,
        el: 0.42,
        xa:
          host.clientWidth < 500
            ? 2.2
            : host.clientWidth < host.clientHeight
              ? 1.75
              : host.clientHeight < 420
                ? 1.9
                : host.clientWidth < 1200
                  ? 2.05
                  : 1.7,
      });
      V.lech = host.clientWidth < host.clientHeight ? -30 : -22;
      V.co();
      V.vuaDoi = true;
      $('.sc-tai').remove();
      $$('.sc-canh,.sc-mota,.sc-so,.sc-phim,.sc-dock').forEach(e => (e.hidden = false));
      const cc = $('.sc-canh');
      cc.innerHTML = Object.entries(VIEC)
        .map(([k, v]) => `<button type="button" data-viec="${k}">${v.ten}</button>`)
        .join('');
      const ve = () => {
        $$('[data-viec]').forEach(b => b.setAttribute('aria-pressed', b.dataset.viec == S.viec));
        const chon = $(`[data-viec=${S.viec}]`);
        if (chon.offsetLeft < cc.scrollLeft || chon.offsetLeft + chon.offsetWidth > cc.scrollLeft + cc.clientWidth)
          cc.scrollLeft = chon.offsetLeft - 20;
        $('.sc-mota').textContent = VIEC[S.viec].mo;
        const n = (v, t, p) => {
          const b = $(`[data-v=${v}]`);
          b.textContent = t;
          if (p != null) b.setAttribute('aria-pressed', p);
        };
        n('tu', S.tuDong ? 'Dừng' : 'Tự làm', !!S.tuDong);
        n('tay', tay == 'left' ? 'Tay trái' : 'Tay phải');
        n('kep', S.kepD[tay] ? 'Thả' : 'Kẹp');
      };
      const goi = () =>
        noi(
          matchMedia('(max-width:900px)').matches
            ? 'Bấm "Tự làm" để xem robot làm, hoặc đẩy cần để tự lái.'
            : 'Bấm "Tự làm" để xem robot làm, hoặc dùng các phím để tự lái.',
        );
      S.nghe.add((t, x) => {
        if (t == 'tu-dong') noi(x || '');
        if (t == 'lai') {
          bao.hidden = true;
          daLai ? noi('') : goi();
        }
        if (t == 'xong') {
          noi('');
          bao.innerHTML = `<b>${VIEC[S.viec].xong}</b>`;
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'nut';
          b.textContent = 'Làm lại';
          b.onclick = () => S.datLai();
          bao.append(b);
          bao.hidden = false;
        }
        ve();
      });
      function lam(v) {
        if (v == 'lai') S.datLai();
        if (v == 'tu') {
          if (S.tuDong) S.dungTuDong();
          else {
            if (S.xong) S.datLai();
            daLai = true;
            S.batDau();
          }
        }
        if (v == 'tay') {
          S.dungTuDong();
          tay = tay == 'left' ? 'right' : 'left';
        }
        if (v == 'kep') {
          S.dungTuDong();
          S.kepTay(tay);
        }
        if (v == 'so') $('[data-v=so]').setAttribute('aria-expanded', $('.sc-so').classList.toggle('mo'));
        ve();
      }
      const dangGo = e => e.target.closest?.('input,textarea,select,[contenteditable=true]'),
        NUT = { Space: 'kep', KeyC: 'tay', KeyR: 'lai', Enter: 'tu' };
      function xuong(e) {
        if (e.ctrlKey || e.metaKey || e.altKey || dangGo(e)) return;
        if (HUONG[e.code]) {
          phim.add(e.code);
          e.preventDefault();
        } else if (NUT[e.code] && !e.repeat && !e.target.closest?.('button,a')) {
          lam(NUT[e.code]);
          e.preventDefault();
        }
      }
      const len = e => phim.delete(e.code),
        tha = () => phim.clear();
      addEventListener('keydown', xuong);
      addEventListener('keyup', len);
      addEventListener('blur', tha);
      cc.onclick = e => {
        const b = e.target.closest('[data-viec]');
        if (!b) return;
        S.datViec(b.dataset.viec);
        dungDo();
        history.replaceState(null, '', '#/san-choi/hai-tay/' + S.viec);
        ve();
        b.blur();
      };
      $('.sc-dock').onclick = e => {
        const b = e.target.closest('button');
        if (b) {
          lam(b.dataset.v);
          b.blur();
        }
      };
      $$('[data-phim]').forEach(b => {
        const c = b.dataset.phim,
          th = () => phim.delete(c);
        b.onpointerdown = e => {
          e.preventDefault();
          b.setPointerCapture(e.pointerId);
          phim.add(c);
        };
        b.onpointerup = b.onpointercancel = b.onlostpointercapture = b.onblur = th;
        b.oncontextmenu = e => e.preventDefault();
        b.onkeydown = e => {
          if (e.key == ' ' || e.key == 'Enter') {
            e.preventDefault();
            phim.add(c);
          }
        };
        b.onkeyup = th;
      });
      host.append(
        canAo('Đưa tay', (x, y) => {
          can[0] = x;
          can[1] = -y;
        }),
        canAo('Nâng, hạ', (x, y) => {
          can[2] = -y;
        }),
      );
      // Phím đi theo hướng đang nhìn: "ra xa" là xa khỏi mắt người xem
      function lai(dt) {
        const v = [...can];
        for (const p of phim) HUONG[p].forEach((x, i) => (v[i] += x));
        if (!v.some(Boolean)) return;
        if (S.tuDong) S.dungTuDong();
        if (!daLai) {
          daLai = true;
          noi('');
        }
        const c = Math.cos(V.q.az),
          s = Math.sin(V.q.az),
          k = 0.16 * dt,
          [x, y, z] = v.map(a => Math.max(-1, Math.min(1, a)) * k);
        S.doi(tay, -s * x - c * y, c * x - s * y, z);
        S.nanThang(tay);
      }
      const so = $$('.sc-so td');
      requestAnimationFrame(function khung(t) {
        if (!song) return;
        requestAnimationFrame(khung);
        const dt = Math.min(0.1, (t - truoc) / 1000 || 0);
        truoc = t;
        if (!document.hidden) {
          lai(dt);
          no = Math.min(no + dt, 0.1);
          const han = performance.now() + 28;
          while (no >= S.dt && song && performance.now() < han) {
            S.buoc();
            no -= S.dt;
          }
          if (no > 0.05) no = 0;
        }
        keoM?.forEach((g, i) => {
          const p = S.than[i ? 'ngan-keo' : 'tu'] * 3;
          g.position.set(S.d.xpos[p], S.d.xpos[p + 1], S.d.xpos[p + 2]);
        });
        cauM.forEach((m, i) => m.position.set(...S.diemDich[i]));
        S.dsKhoi.forEach(i => {
          const m = khoiM[i],
            p = S.than['khoi' + i] * 3,
            r = p * 3,
            X = S.d.xpos,
            R = S.d.xmat;
          m.matrix.set(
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
          m.matrixWorldNeedsUpdate = true;
        });
        const c = S.tcp(tay);
        vong.position.set(c[0], c[1], 0.002);
        vong.visible = !S.tuDong;
        V.ve(S);
        for (const [p] of PHIM) $(`[data-phim=${p}]`).classList.toggle('nhan', phim.has(p));
        if (++kt % 6) return;
        BEN.forEach((b, i) => S.tcp(b).forEach((x, k) => (so[k * 2 + i].textContent = vn(x * 100, 1))));
        $('#d-gt').textContent = S.dangGiu('left') ? 'Có' : 'Không';
        $('#d-gp').textContent = S.dangGiu('right') ? 'Có' : 'Không';
        $('#d-tien dd').textContent = S.hop.length
          ? S.dsKhoi.filter(i => S.trongHop(i)).length + ' / 2'
          : S.tu.length
            ? vn(S.doMo() * 100, 1) + ' cm'
            : S.cachDich()
                .map(x => vn(x * 100, 1))
                .join(' / ') + ' cm';
      });
      dungDo();
      ve();
      goi();
      window.SANTAY = { S, V };
    } catch (e) {
      if (l == luot) loi(app, e);
    }
  };

  /* ---------- khám phá cấu tạo ---------- */
  window.trangKhamPha = async (app, robot) => {
    const l = ++luot;
    document.body.classList.add('sc-mo');
    scrollTo(0, 0);
    app.innerHTML = `<div class="sc sc-kp"><section class="sc-san" aria-label="Cấu tạo robot"><h1 class="sc-an">Cấu tạo robot</h1><p class="sc-tai" role="status">Đang tải robot…</p><div class="sc-dau">${cheDoSan('kham-pha')}</div>
  <aside class="sc-so sc-khop" aria-label="Các khớp" hidden><h2></h2><p class="sc-ghi">Kéo thanh trượt để quay khớp, hoặc chạm vào robot để chọn. Hai bên quay đối xứng.</p><div class="sc-truot"></div><button type="button" class="nut phu" data-v="ve">Về tư thế đầu</button></aside>
  <div class="sc-dock" hidden><div class="sc-tt"><button type="button" data-v="doi" class="chinh"></button><button type="button" data-v="tach" aria-pressed="false">Tháo rời</button><button type="button" data-v="khop" aria-expanded="false">Khớp</button></div></div><p class="sc-nhac" role="status" hidden></p></section></div>`;
    const $ = s => app.querySelector(s),
      host = $('.sc-san'),
      nhac = $('.sc-nhac'),
      noi = t => {
        nhac.textContent = t || '';
        nhac.hidden = !t;
      };
    try {
      const { moKhamPha, KHOPKP } = await import('../mophong/kham-pha.js');
      if (l != luot) return;
      let tach = false,
        chon = -1;
      const DO = 180 / Math.PI;
      const K = await moKhamPha(host, {
        cham: i => chonKhop(i, true),
        buoc: t => {
          noi(t);
          if (!t) veKhop();
        },
      });
      if (!K) return;
      if (l != luot) return K.huy();
      mo = () => K.huy();
      $('.sc-tai').remove();
      app.querySelectorAll('.sc-dock').forEach(e => (e.hidden = false));
      K.V.lech = 20;
      K.V.co();
      const nut = () => {
        $('[data-v=doi]').textContent = K.loai == 'chan' ? 'Đổi chân thành tay' : 'Đổi tay thành chân';
        $('[data-v=doi]').disabled = $('[data-v=tach]').disabled = K.dangDoi;
      };
      function chonKhop(i, cuon) {
        chon = i;
        K.chonKhop(i);
        app.querySelectorAll('.sc-truot label').forEach((e, k) => {
          e.classList.toggle('chon', k == i);
          if (k == i && cuon) e.scrollIntoView({ block: 'nearest' });
        });
        const k = i >= 0 && KHOPKP[K.loai][i];
        noi(k ? `${k[0]}, ${k[1]}. Động cơ ${k[2]}.` : '');
      }
      function veKhop() {
        const k = K.loai;
        $('.sc-khop').hidden = false;
        $('.sc-khop h2').textContent = k == 'chan' ? 'MyBipedal: 10 khớp' : 'MyBimanual: 14 khớp';
        $('.sc-truot').innerHTML = KHOPKP[k]
          .map(([t, m], i) => {
            const g = K.gioiHan[k][i];
            return `<label><span><b>${t}</b> ${m}</span><output></output><input type="range" min="${g[0]}" max="${g[1]}" step="0.01" value="${K.q[k][i]}"></label>`;
          })
          .join('');
        app.querySelectorAll('.sc-truot label').forEach((e, i) => {
          const r = e.querySelector('input'),
            o = e.querySelector('output'),
            ghi = () => {
              const [a, b] = K.gioiHan[k][i];
              o.textContent = i == 7 ? vn(((r.value - a) / (b - a)) * 100) + ' % đóng' : vn(r.value * DO) + '°';
            };
          ghi();
          r.oninput = () => {
            K.q[k][i] = +r.value;
            ghi();
            if (chon != i) chonKhop(i);
          };
          r.onfocus = () => {
            if (chon != i) chonKhop(i);
          };
        });
        chonKhop(-1);
        nut();
      }
      $('.sc-san').addEventListener('click', e => {
        const b = e.target.closest('[data-v]');
        if (!b) return;
        const v = b.dataset.v;
        if (v == 'doi' && !K.dangDoi) {
          tach = false;
          K.tachRoi(0);
          $('[data-v=tach]').setAttribute('aria-pressed', false);
          const d = K.loai == 'chan' ? 'tay' : 'chan';
          K.doiRobot(d);
          nut();
          $('.sc-khop').hidden = true;
          history.replaceState(null, '', '#/san-choi/kham-pha' + (d == 'tay' ? '/tay' : ''));
        }
        if (v == 'tach') {
          tach = !tach;
          K.tachRoi(tach ? 1 : 0);
          b.setAttribute('aria-pressed', tach);
        }
        if (v == 've') {
          K.veDau();
          veKhop();
        }
        if (v == 'khop') {
          const m = $('.sc-khop').classList.toggle('mo');
          b.setAttribute('aria-expanded', m);
          K.V.lech = m && host.clientWidth < host.clientHeight ? host.clientHeight * 0.2 : 20;
          K.V.co();
        }
      });
      if (robot == 'tay') K.doiRobot('tay', true);
      veKhop();
      window.KHAMPHA = K;
    } catch (e) {
      if (l == luot) loi(app, e);
    }
  };
})();
