// Bài lập trình robot (#/lap-trinh/<bài>): kéo thả khối hoặc gõ Python với myrobot_sdk, chạy ngay trong mô phỏng vật lý. Nội dung bài ở js/noi-dung/bai-lap-trinh.js.
(() => {
  const CAP = { 'tieu-hoc': 'Tiểu học', thcs: 'THCS', thpt: 'THPT' };
  window.LAPTRINH = K => {
    const { app, $, $$, el, nut, st, luu } = K;
    let san = null,
      ct = null,
      ws = null,
      luot = 0,
      hen = 0,
      donHinh = null;
    const thu = {},
      nho = id => {
        const m = id == 'xem-thu' ? thu : (st.lt = st.lt || {});
        return (m[id] = m[id] || {});
      },
      cung = b => BAILT.filter(x => x.cap == b.cap && !x.soan == !b.soan),
      bai = id => BAILT.find(b => b.id == id),
      esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
    const dong = () => {
      luot++;
      clearTimeout(hen);
      ct?.dung();
      ct = null;
      ws?.dispose();
      ws = null;
      san?.huy();
      san = null;
      donHinh?.();
      donHinh = null;
      document.body.classList.remove('sc-mo');
    };
    const CACH = { khoi: 'Kéo thả', py: 'Gõ Python', phieu: 'Thực hành, điền phiếu' };
    // Một dòng trong danh sách bài, cùng kiểu với danh sách ở trang cấp học
    const dongBai = b => {
      const qua = nho(b.id).qua;
      return `<a class="bai" href="#/lap-trinh/${b.id}">${KHUNG.icon(qua ? 'qua' : 'hoc')}<span>${b.soan ? '' : KHUNG.mucLuc.tenSo(b.id) + '. '}${b.ten}<small>${b.soan ? `Bài của ${b.tacGia || 'thầy cô'}. ` : ''}${CACH[b.kieu] || 'Kéo thả hoặc Python'}${qua ? '. Đã đạt' : ''}</small><small class="kt-nho">Kiến thức: ${KIENTHUC.KT[b.id].ten}</small></span>${b.soan && b.anh ? `<img src="${esc(b.anh)}" alt="" width="640" height="360" loading="lazy" referrerpolicy="no-referrer">` : ''}</a>`;
    };
    const dsLT = loc => `<div class="lt-dong">${BAILT.filter(loc).map(dongBai).join('')}</div>`;
    function danhSach(cap) {
      const lop = window.capHoc?.() || '',
        ca = cap == 'tat-ca';
      cap = CAP[cap] ? cap : ca ? '' : lop;
      const ds = Object.keys(CAP).filter(c => !cap || c == cap);
      app.innerHTML = `<div class="ct3 lt-ds"><p class="duong"><a href="#/lo-trinh">Học</a> / Tất cả bài lập trình</p><h1>Lập trình robot</h1><p class="phu1">Mỗi bài gồm ba bước: học <b>kiến thức</b> Toán, Khoa học hoặc Tin học, dùng nó để <b>lập trình</b> robot, rồi <b>đúc kết</b> bằng số robot đo được. Mọi bài dùng chung bộ lệnh <code>myrobot_sdk</code>, đặt tên theo phần mềm của robot thật.</p>
   <nav class="lt-loc" aria-label="Chọn cấp học"><a href="#/lap-trinh/cap-tat-ca" ${cap ? '' : 'aria-current="page"'}>Tất cả</a>${Object.entries(
     CAP,
   )
     .map(([k, v]) => `<a href="#/lap-trinh/cap-${k}" ${k == cap ? 'aria-current="page"' : ''}>${v}</a>`)
     .join('')}</nav>${lop ? `<p class="nho">Lớp của em học chương trình ${CAP[lop]}.</p>` : ''}
   <div class="em-giao"></div>${BAILT.some(b => b.soan && b.id != 'xem-thu') ? `<h2>Bài của thầy cô</h2>${dsLT(b => b.soan && b.id != 'xem-thu')}` : ''}${ds.map(c => `<h2>${CAP[c]}</h2>${dsLT(b => b.cap == c && !b.soan)}<p class="tim-bai"><a href="#/lo-trinh/${c}">Xem bài ${CAP[c]} theo từng chặng</a></p>`).join('')}<p class="nho">Muốn lái thử trước? Mở <a href="#/san-choi">Sân chơi mô phỏng</a>. Tra lệnh ở <a href="#/tai-lieu/S.2-danh-sach-ham">tài liệu myrobot_sdk</a>.</p></div>`;
      scrollTo(0, 0);
    }
    async function mo(id, buoc) {
      if (id == 'xem-thu')
        try {
          BAISOAN.dangKy(id, localStorage.getItem('my-bipedal-xem-thu') || '');
        } catch (e) {
          console.error(e);
        }
      const b = bai(id);
      if (!b && /^s-/.test(id)) {
        app.innerHTML = `<div class="kt" data-cho="${esc(id)}"><h1>Bài của thầy cô</h1><p role="status">Đang tìm bài. Nếu đợi lâu mà chưa thấy, có thể em chưa vào lớp hoặc thầy cô đã gỡ bài này.</p><p><a class="nut phu" href="#/vao-lop">Xem lớp của em</a></p></div>`;
        return;
      }
      if (!b) return danhSach((id || '').replace(/^cap-/, ''));
      const l = ++luot,
        n = nho(id),
        cungCap = cung(b),
        i = cungCap.indexOf(b),
        sau = b.soan ? cungCap[i + 1] && '#/lap-trinh/' + cungCap[i + 1].id : KHUNG.mucLuc.baiSau(id)?.di,
        kt = KIENTHUC.KT[id];
      buoc = ['kien-thuc', 'code', 'duc-ket'].includes(buoc) ? buoc : n.hieu || n.qua ? 'code' : 'kien-thuc';
      // Nút "Học tiếp" mở lại bài này, hoặc bài sau nếu em đã học xong
      if (id != 'xem-thu' && !KHUNG.dangNap) {
        st.mo = buoc == 'duc-ket' && n.qua && sau ? sau : '#/lap-trinh/' + id;
        luu();
      }
      if (buoc == 'kien-thuc') {
        donHinh = KIENTHUC.moKienThuc(app, b, i, CAP[b.cap], n, luu);
        return;
      }
      if (buoc == 'duc-ket') return KIENTHUC.moDucKet(app, b, i, CAP[b.cap], n, sau, luu);
      if (b.kieu == 'phieu') return KIENTHUC.moPhieu(app, b, i, CAP[b.cap], n, luu);
      let kieu = b.kieu == 'ca' ? n.kieu || 'khoi' : b.kieu;
      app.innerHTML = `<div class="lt"><section class="lt-trai"><div class="lt-de"><div class="kt-dau"><p class="duong"><a href="#/lo-trinh/${b.cap}">${CAP[b.cap]}</a> / ${KHUNG.mucLuc.tenSo(id)}</p>${KIENTHUC.thanhBuoc(b, n, 'code')}</div><h1>${b.ten}</h1>${kt.nho ? `<p class="lt-nho"><b>Nhớ lại:</b> ${kt.nho}</p>` : ''}${b.de}<ul class="lt-kiem">${b.kiem.map(k => `<li>${k.t}</li>`).join('')}</ul></div>
   <div class="lt-thanh"><div class="lt-tab" role="group" aria-label="Cách viết chương trình">${b.kieu != 'py' ? '<button type="button" data-k="khoi">Kéo thả</button><button type="button" data-k="py">Python</button>' : '<b>bai_lam.py</b>'}</div><span></span></div><div class="lt-soan"></div>
   <div class="lt-chay"></div></section><section class="lt-phai"><div class="sc-san" aria-label="Mô phỏng robot"><p class="sc-tai" role="status">Đang tải mô phỏng…</p><div class="sc-bao" role="status" hidden></div></div><div class="lt-in"><h2>Màn hình in</h2><pre role="log" aria-label="Kết quả in ra"></pre></div></section></div>`;
      document.body.classList.add('sc-mo');
      scrollTo(0, 0);
      const cuonLen = () => {
        const r = host.getBoundingClientRect();
        if (matchMedia('(max-width:900px)').matches && (r.top < 60 || r.bottom > innerHeight))
          scrollTo({
            top: r.top + scrollY - 70,
            behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth',
          });
      };
      const soan = $('.lt-soan'),
        man = $('.lt-in pre'),
        bao = $('.sc-bao'),
        host = $('.sc-san'),
        thanh = $('.lt-thanh span'),
        py = soanPython(n.ma ?? b.ma ?? '', s => {
          n.ma = s;
          hoan();
        });
      let dat = [],
        X = null,
        chay = null;
      const mauKhoi = () => b.khoiS || KHOIROBOT.dungSan(b.khoi);
      const hoan = () => {
          clearTimeout(hen);
          hen = setTimeout(luu, 600);
        },
        ghi = (t, c) => {
          const s = document.createElement('span');
          if (c) s.className = c;
          s.textContent = t;
          man.append(s);
          while (man.childNodes.length > 400) man.firstChild.remove();
          man.scrollTop = 1e6;
        };
      const veKiem = () => $$('.lt-kiem li').forEach((e, j) => e.classList.toggle('dat', !!dat[j]));
      async function veSoan() {
        $$('.lt-tab button').forEach(x => x.setAttribute('aria-pressed', x.dataset.k == kieu));
        soan.classList.toggle('keo', kieu == 'khoi');
        thanh.innerHTML = '';
        if (kieu == 'py') {
          if (b.kieu == 'khoi') {
            soan.innerHTML = '';
            const p = el(
              `<p class="nho">Đây là chương trình của em viết bằng Python. Muốn sửa thì quay lại "Kéo thả".</p><pre class="py-xem">${toPython(ws ? KHOIROBOT.python(ws) : '')}</pre>`,
              'lt-xem',
            );
            $('.lt-khoi')?.remove();
            soan.append(p);
          } else {
            if (b.kieu == 'ca' && ws) {
              const m = nut(
                'Lấy code từ khối',
                () => {
                  py.dat(KHOIROBOT.python(ws));
                  n.ma = py.lay();
                  luu();
                },
                'phu nhonho',
              );
              thanh.append(m);
            }
            soan.innerHTML = '';
            soan.append(py);
          }
          return;
        }
        soan.innerHTML = '<div class="lt-khoi"></div>';
        const giu = ws ? Blockly.serialization.workspaces.save(ws) : null;
        ws?.dispose();
        ws = null;
        try {
          await napKhoi();
        } catch (e) {
          soan.innerHTML = '<p class="sc-tai">Không tải được bộ khối lệnh. Hãy kiểm tra mạng rồi tải lại trang.</p>';
          return;
        }
        if (l != luot || kieu != 'khoi') return;
        const nhoMan = innerWidth < 700,
          co = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16,
          w = (ws = Blockly.inject($('.lt-khoi'), {
            toolbox: KHOIROBOT.bang(b.cap, b.bo),
            horizontalLayout: nhoMan,
            toolboxPosition: nhoMan ? 'end' : 'start',
            renderer: 'zelos',
            media: 'js/lib/blockly/media/',
            sounds: false,
            trashcan: true,
            zoom: {
              controls: true,
              wheel: false,
              startScale: nhoMan ? 0.68 : innerWidth < 1200 ? 0.7 : innerWidth < 1800 ? 0.76 : 0.86 * co,
              minScale: 0.4,
              maxScale: 2,
            },
            move: { scrollbars: true, drag: true, wheel: true },
            theme: chuDe(),
          }));
        const d = giu || n.khoi || mauKhoi();
        if (d)
          try {
            Blockly.serialization.workspaces.load(d, w);
          } catch (e) {
            console.error(e);
          }
        w.addChangeListener(e => {
          if (e.isUiEvent) return;
          n.khoi = Blockly.serialization.workspaces.save(w);
          hoan();
        });
      }
      const lamLai = nut(
        'Làm lại',
        () => {
          if (lamLai.dataset.hoi) {
            delete lamLai.dataset.hoi;
            lamLai.textContent = 'Làm lại';
            dungLai();
            if (kieu == 'khoi' && ws) {
              ws.clear();
              const d = mauKhoi();
              d && Blockly.serialization.workspaces.load(d, ws);
            } else py.dat(b.ma || '');
            n.ma = undefined;
            delete n.khoi;
            luu();
            return;
          }
          lamLai.dataset.hoi = 1;
          lamLai.textContent = 'Xóa hết?';
          setTimeout(() => {
            delete lamLai.dataset.hoi;
            lamLai.textContent = 'Làm lại';
          }, 3500);
        },
        'phu',
      );
      lamLai.title = 'Xóa bài làm và quay về chương trình mẫu';
      const nutChay = nut('Chạy', () => (ct ? dungLai() : batDau()), 'lt-nut');
      nutChay.disabled = true;
      let g = 0;
      const goi = nut(
        'Gợi ý',
        () => {
          if (g < b.goi.length) ghi(`Gợi ý ${g + 1}: ${b.goi[g++]}\n`, 'goi');
          if (g >= b.goi.length) goi.disabled = true;
        },
        'phu',
      );
      $('.lt-chay').append(
        nutChay,
        nut(
          'Đặt lại',
          () => {
            dungLai();
            san?.S.datLai();
          },
          'phu',
        ),
        goi,
        lamLai,
      );
      function dungLai() {
        ct?.dung();
        ct = null;
        chay = null;
        nutChay.textContent = 'Chạy';
        nutChay.classList.remove('dang');
        ws?.highlightBlock(null);
      }
      async function batDau() {
        if (!san) return;
        const ma =
          kieu == 'khoi' ? ws && KHOIROBOT.python(ws, true) : b.kieu == 'khoi' ? ws && KHOIROBOT.python(ws) : py.lay();
        if (!ma) return;
        man.textContent = '';
        bao.hidden = true;
        cuonLen();
        py.loi(0);
        san.datCanh(b.canh || 'phang');
        san.dung = false;
        X = chay = null;
        dat = b.kiem.map(k => !!k.giu);
        veKiem();
        nutChay.textContent = 'Dừng';
        nutChay.classList.add('dang');
        const { ChuongTrinh, napPython } = await import('../mophong/python.js').catch(() => ({}));
        if (l != luot) return;
        const c = (ct = new ChuongTrinh(san, {
          la: !!b.soan,
          in: t => ghi(t),
          khoi: id => {
            if (ws && kieu == 'khoi') ws.highlightBlock(id);
          },
        }));
        ghi('Đang mở Python…\n', 'mo');
        try {
          await napPython();
        } catch (e) {
          ghi('Không tải được Python. Hãy kiểm tra mạng rồi bấm "Chạy" lại.\n', 'loi');
          console.error(e);
          return dungLai();
        }
        if (ct != c || l != luot) return;
        man.textContent = '';
        san.S.datLai();
        X = { ma, xoay: 0, xoayDau: 0, yaw: 0, zMin: 9, zMax: 0, xMax: 0, zSau: 0, sk: 0 };
        chay = c;
        n.chay = (n.chay || 0) + 1;
        hoan(); // chỉ bắt đầu chấm khi Python đã sẵn sàng
        const loi = await c.chay(ma);
        if (l != luot || ct != c) return;
        if (loi) {
          ghi(`${loi[0] ? `Dòng ${loi[0]}. ` : ''}${loi[1]}: ${loi[2]}\n${loi[3] ? loi[3] + '\n' : ''}`, 'loi');
          if (kieu == 'py') py.loi(loi[0]);
        } else {
          cham(san.S);
          ghi('Chương trình đã chạy xong.\n', 'mo');
        }
        ct = null;
        nutChay.textContent = 'Chạy';
        nutChay.classList.remove('dang');
        ws?.highlightBlock(null);
        hen2 = 120;
      }
      let hen2 = 0; // chấm thêm một lúc sau khi chương trình kết thúc
      function cham(S) {
        if (!X || !chay || X.xong) return;
        const t = S.t;
        let d = S.imu.yaw - X.yaw;
        d -= Math.PI * 2 * Math.round(d / Math.PI / 2);
        if (t > 0.05) {
          X.xoay += Math.abs(d);
          X.xoayDau += d;
        }
        X.yaw = S.imu.yaw;
        X.zMin = Math.min(X.zMin, S.viTri[2]);
        X.zMax = Math.max(X.zMax, S.viTri[2]);
        X.xMax = Math.max(X.xMax, S.viTri[0]);
        if (S.viTri[2] < X.zMin + 0.002) X.zSau = 0;
        else X.zSau = Math.max(X.zSau, S.viTri[2] - X.zMin);
        if (b.suKien && t > (b.luc || 2) && !X.sk) {
          X.sk = 1;
          X.tsk = t;
          b.suKien(S);
        }
        kt.theo?.(S, X);
        let doi = false;
        b.kiem.forEach((k, j) => {
          const r = !!k.f(S, chay.nhat, X);
          if (k.giu ? dat[j] && !r : !dat[j] && r) {
            dat[j] = r;
            doi = true;
          }
        });
        if (doi) veKiem();
        if (dat.every(Boolean)) {
          X.xong = 1;
          n.qua = 1;
          n.luc = Date.now();
          n.luc1 ??= n.luc;
          const d = kt.do?.(S, chay.nhat, X);
          if (d != null && isFinite(d)) n.do = +(+d).toFixed(3);
          luu();
          $$('.kt-buoc a')[1].classList.add('roi');
          hien(`<b>Đạt rồi!</b> <span>${b.khen || ''}</span>`, [
            'Đúc kết',
            () => (location.hash = `#/lap-trinh/${id}/duc-ket`),
          ]);
        }
      }
      const hien = (h, [t, f]) => {
        bao.innerHTML = `<div>${h}</div>`;
        bao.append(nut(t, f));
        bao.hidden = false;
      };
      $('.lt-tab').onclick = e => {
        const x = e.target.closest('[data-k]');
        if (!x || x.dataset.k == kieu) return;
        dungLai();
        if (x.dataset.k == 'py' && b.kieu == 'ca' && n.ma == null && ws) py.dat(KHOIROBOT.python(ws));
        kieu = n.kieu = x.dataset.k;
        veSoan();
      };
      await veSoan();
      if (l != luot) return;
      try {
        const m = await import('../mophong/san.js');
        if (l != luot) return;
        const s = await m.taoSan(host, {
          canh: b.canh || 'phang',
          moiKhung(S) {
            if (ct || hen2 > 0) {
              hen2--;
              cham(S);
            }
          },
        });
        if (l != luot) return s?.huy();
        if (!s) return;
        san = s;
        $('.sc-tai', host)?.remove();
        s.S.nghe.add(t => {
          if (t == 'nga') {
            if (X && !X.xong && !b.nga)
              hien('<b>Robot ngã rồi.</b>', [
                'Đặt lại',
                () => {
                  dungLai();
                  s.S.datLai();
                },
              ]);
          }
          if (t == 'lai') bao.hidden = true;
        });
        if (b.lai)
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
        nutChay.disabled = false;
        window.SAN = s;
        window.LTX = {
          get dat() {
            return dat;
          },
          get X() {
            return X;
          },
          get chay() {
            return chay;
          },
          py,
          get ws() {
            return ws;
          },
        };
      } catch (e) {
        console.error(e);
        if (l == luot) $('.sc-tai', host).textContent = 'Không mở được mô phỏng. Hãy kiểm tra mạng rồi tải lại trang.';
      }
    }
    const chuDe = () => {
      const c = getComputedStyle(document.documentElement),
        v = n => c.getPropertyValue(n).trim();
      return Blockly.Theme.defineTheme('mybipedal' + (document.documentElement.dataset.nen || ''), {
        base: Blockly.Themes.Zelos,
        componentStyles: {
          workspaceBackgroundColour: v('--mat'),
          toolboxBackgroundColour: v('--nen'),
          toolboxForegroundColour: v('--chu'),
          flyoutBackgroundColour: v('--nen'),
          flyoutForegroundColour: v('--chu'),
          flyoutOpacity: 1,
          scrollbarColour: v('--mo'),
          insertionMarkerColour: v('--chu'),
        },
        fontStyle: { family: "'Be Vietnam Pro','Segoe UI',sans-serif", weight: '600', size: 12 },
      });
    };
    window.chuDeKhoi = chuDe;
    addEventListener('tien-do-nap', dong);
    new MutationObserver(() => ws?.setTheme(chuDe())).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-nen'],
    });
    return { mo, dong };
  };
})();
