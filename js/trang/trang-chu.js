// Trang chủ và trang lộ trình #/lo-trinh/<cấp>.
(() => {
  const { $, $$, app, el, nut, st, DS, tt, TT, icon, san, dsBai, anhTG } = KHUNG;

  function sanThu() {
    const s = san('day'),
      g = $('#gap'),
      loi = $('.binh p');
    $('.hero').prepend(s);
    const c = s.gan();
    g.oninput = () => {
      const u = g.value / 100;
      c.set({ u });
      $('.thu-tay output').textContent = u < 0.15 ? 'đứng thẳng' : u < 0.6 ? 'hơi chùng' : 'chùng sâu';
      $('.gang i').style.transform = `scaleX(${0.06 + (0.9 * Math.sin(0.08 + u * 0.85)) / Math.sin(0.93)})`;
    };
    g.oninput();
    [
      ['Đẩy nhẹ', 3],
      ['Đẩy vừa', 4.1],
      ['Đẩy mạnh', 6.5],
    ].forEach(([t, J]) =>
      $('.cu-day').append(
        nut(t, () => {
          const u = g.value / 100;
          c.set({
            J,
            xong: vung => {
              loi.innerHTML = vung
                ? J < 4
                  ? 'Nhẹ quá, robot chưa hề gì. Đẩy mạnh hơn xem!'
                  : 'Đứng vững rồi! Nhưng gối phải gắng hơn hẳn. <a href="#/bai/moment">Tìm hiểu vì sao</a>'
                : J > 5
                  ? 'Mạnh thế này thì robot phải bước chân ra đỡ mới kịp!'
                  : u > 0.5
                    ? 'Suýt được! Chùng sâu thêm chút nữa xem.'
                    : 'Ngã mất rồi! Cho robot chùng gối xuống rồi đẩy lại xem.';
            },
          });
        }),
      ),
    );
  }
  const manHep = matchMedia('(max-width:720px) and (min-height:501px),(max-width:720px) and (orientation:portrait)');
  manHep.addEventListener('change', () => {
    if (document.body.dataset.trang == 'lo-trinh') KHUNG.di();
  });
  // trạng thái một chặng: qua khi mọi bài đã soạn trong chặng đều đạt
  function ttChang(b, ci) {
    const x = DS[b].filter(l => l.ci == ci),
      co = x.filter(l => l.ma || l.di);
    if (co.length && co.every(l => tt(l) == 'qua')) return 'qua';
    const t = x.map(tt);
    return ['hoc', 'moi', 'xem'].find(k => t.includes(k)) || 'khoa';
  }
  function banDo(b) {
    const L = LOTRINH[b],
      dg = L.chang.slice(0, HANHTRINH.length),
      n = dg.length,
      hep = manHep.matches,
      [W, H] = hep ? [360, 860] : [1200, 690],
      T = dg.map((_, i) => ttChang(b, i)); // phần mở rộng không vẽ trên bản đồ
    const D = hep
      ? 'M-10,190 C120,145 300,135 285,275 S75,310 85,450 S300,515 275,630 S120,710 150,870'
      : 'M-20,560 C110,600 190,560 230,450 S330,190 500,210 S640,500 800,490 S960,250 1110,190 S1200,170 1230,160';
    let nay = T.findIndex(t => t == 'hoc' || t == 'moi');
    if (nay < 0) nay = Math.max(0, T.lastIndexOf('qua'));
    const d = el(
      `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><path fill="#fdd26b" d="M0,0H${W}V${H * 0.3}C${W * 0.75},${H * 0.42} ${W * 0.6},${H * 0.08} ${W * 0.36},${H * 0.2}S${W * 0.1},${H * 0.3} 0,${H * 0.42}Z"/><path fill="#f7a41f" d="M0,${H}V${H * 0.9}C${W * 0.2},${H * 0.98} ${W * 0.35},${H * 0.66} ${W * 0.55},${H * 0.84}S${W * 0.85},${H * 0.6} ${W},${H * 0.68}V${H}Z"/><path fill="#e05f1c" d="M${W * 0.6},${H}C${W * 0.75},${H * 0.86} ${W * 0.9},${H * 0.84} ${W},${H * 0.86}V${H}Z"/>
 <g fill="none"><path d="${D}" stroke="#d9861a" stroke-width="${hep ? 44 : 66}" transform="translate(0,9)"/><path class="mat" d="${D}" stroke="#12304b" stroke-width="${hep ? 40 : 62}"/><path d="${D}" stroke="#fdf6e6" stroke-width="${hep ? 3 : 4}" stroke-dasharray="20 18"/></g></svg>`,
      'bando',
    );
    const p = $('.mat', d),
      dai = p.getTotalLength(),
      f = i => (hep ? 0.15 + (0.74 * i) / (n - 1) : 0.17 + (0.7 * i) / (n - 1)),
      dat = (e, t) => {
        const q = p.getPointAtLength(dai * t);
        e.style.left = (q.x / W) * 100 + '%';
        e.style.top = (q.y / H) * 100 + '%';
      };
    dg.forEach((c, i) => {
      const k = document.createElement('button');
      k.type = 'button';
      k.className = `tram tram-${T[i]}${i == nay ? ' nay' : ''}`;
      k.innerHTML = `<span><img src="anh/chang/${c.anh}.webp" alt="" width="960" height="540"></span><b>${icon(T[i])}${c.ten}</b>`;
      k.setAttribute('aria-label', `Chặng ${i + 1}: ${c.ten}. ${TT[T[i]]}`);
      if (i == nay) k.setAttribute('aria-current', 'step');
      k.onclick = () =>
        $$('.ds section')[i].scrollIntoView({
          behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth',
          block: 'start',
        });
      dat(k, f(i));
      d.append(k);
    });
    const bot = el('', 'bot');
    bot.innerHTML = '<img src="anh/robot-that.webp" alt="" width="551" height="952">';
    d.append(bot);
    // robot đi từ đầu đường tới chặng đang học
    let t0 = 0;
    const ms = 700 + nay * 500,
      di1 = t => {
        t0 = t0 || t;
        const k = matchMedia('(prefers-reduced-motion:reduce)').matches ? 1 : Math.min(1, (t - t0) / ms),
          e = k * k * (3 - 2 * k);
        dat(bot, 0.02 + (f(nay) - 0.02) * e);
        bot.style.transform = `translate(-50%,${-165 + (1 - e) * 72}%) rotate(${k < 1 ? Math.sin(t / 45) * 4 : 0}deg)`;
        if (k < 1 && d.isConnected) requestAnimationFrame(di1);
      };
    dat(bot, 0.02);
    requestAnimationFrame(di1);
    return { d, T };
  }
  const dem = () => Object.fromEntries(Object.keys(DS).map(b => [b, DS[b].length]));
  function trangChu() {
    app.innerHTML = `<section class="hero"><div class="loi"><h1>Một bộ kit, hai&nbsp;robot: học&nbsp;đi và cầm&nbsp;nắm</h1><p>MyBiRobot là kit robot in 3D do học sinh chế tạo, đổi được chân thành tay. Ở đây, em học cách robot tập đi trên mô hình 3D.</p><div class="hang"><a class="nut" href="${st.mo || '#/lo-trinh'}">${st.mo ? 'Học tiếp bài đang dở' : 'Chọn cấp học'}</a><a class="nut phu" href="#/du-an">Tìm hiểu dự án</a></div></div>
 <div class="thu-tay"><h2>Đẩy thử xem robot có ngã không?</h2><label for="gap">Độ chùng gối <output></output></label><input id="gap" type="range" min="0" max="100" value="0"><div class="cu-day"></div><p>Sức gối phải gắng</p><div class="gang"><i></i></div><div class="binh"><p role="status">Để robot đứng thẳng rồi bấm "Đẩy vừa".</p></div></div></section>
 <dl class="so-lieu"><div><dt>Tốc độ đi ổn định</dt><dd>0,2–0,3 m/s</dd></div><div><dt>Khối lượng bản hai chân</dt><dd>8,4 kg</dd></div><div><dt>Khớp ở bản chân, bản tay</dt><dd>10 và 14</dd></div><div><dt>Chi phí vật tư bản hai chân</dt><dd>dưới 30 triệu</dd></div></dl>
 <section class="khoi"><h2>Cùng thân máy, đổi chân thành tay</h2>${haiRobot()}<p class="kit-nut"><a class="nut" href="#/san-choi/kham-pha">Xem đổi chân thành tay</a> <a class="nut phu" href="#/san-choi/hai-tay">Thử gắp khối</a></p></section>
 <section class="khoi gt"><img src="tai-lieu/hinh/that-di-thang.webp" alt="Robot thật đang đi trong hành lang" width="480" height="316"><div><h2>Học đi trên máy tính, rồi đi ngoài đời thật</h2><p>4096 robot ảo cùng tập đi trong mô phỏng. Khi đã qua 6 bước kiểm tra, chương trình điều khiển mới được nạp vào robot thật.</p><p>Sai số tốc độ ngoài đời cao hơn trong mô phỏng trung bình 16,9 %, đạt mục tiêu dưới 20 % của nhóm.</p><a class="nut phu" href="#/du-an">Đọc về dự án</a></div></section>
 <div class="em-giao em-nha"></div><section class="khoi"><h2>Chương trình học theo cấp</h2>${theBac(dem())}</section>
 <section class="tacgia">${anhTG('a')}<div><h2>Chào em, chúng mình là nhóm MyBiRobot!</h2><p>Chúng mình in 3D, lắp ráp rồi dạy robot này tập đi. Hai bài dưới đây em học thử được ngay:</p><ul><li><b>THCS:</b> <a href="#/bai/moment">Vì sao robot chùng gối thì chóng mỏi?</a></li><li><b>THPT:</b> <a href="#/bai/ham-thuong">Viết luật thưởng để robot tự học đi</a></li></ul></div>${anhTG('b')}</section>
 <section class="khoi kho"><h2>Tài liệu tra cứu</h2><div><a href="#/tai-lieu"><b>Giáo trình kỹ thuật</b><span>Từng bước cài đặt, huấn luyện và chạy robot trong mô phỏng.</span></a><a href="#/so-tay"><b>Sổ tay thuật ngữ</b><span>${THUATNGU.length} thuật ngữ, có cách giải thích riêng cho THCS và THPT.</span></a><a href="#/giao-vien"><b>Dành cho giáo viên</b><span>Tạo lớp, giao bài, xem bài làm của học sinh và tự soạn bài.</span></a></div></section>`;
    sanThu();
  }
  function trangLT(b) {
    const L = LOTRINH[b];
    if (!L) return trangChu();
    const d = DS[b],
      q = d.filter(l => tt(l) == 'qua').length,
      co1 = d.filter(l => l.ma || l.di),
      ke = co1.find(l => tt(l) != 'qua'),
      con = d.length - co1.length;
    app.innerHTML = `<div class="dau-lt"><p class="duong"><a href="#/lo-trinh">Chương trình học</a> / ${L.bac}</p><h1>${L.bac}: ${L.ten}</h1><p class="phu1">${L.mota}</p><div class="doi"><section class="xuong" aria-label="Robot của em"><div><h2></h2><p>${!ke ? 'Em đã đạt mọi bài của cấp này.' : L.lap[ke.ci] ? `Đạt hết các bài trong chặng "${L.chang[ke.ci].ten}" để lắp ${L.lap[ke.ci][1]}.` : 'Robot đã lắp xong. Em học tiếp phần mở rộng.'}</p><i class="vach"><em style="width:${(q / d.length) * 100}%"></em></i><p>Đã đạt ${q}/${d.length} bài</p><a class="nut" href="${ke ? ke.di || '#/bai/' + ke.ma : '#/san-choi'}">${ke ? `Học bài ${ke.so}` : 'Lái robot ở sân chơi'}</a></div></section></div></div>
 <div class="khoa2"><div><h2>Nội dung</h2><p class="nho">${HANHTRINH.length} chặng${L.chang.length > HANHTRINH.length ? ' và phần mở rộng' : ''}, ${d.length} bài. Năm chặng dạy trong ${KEHOACH[b].tong} tiết. <a href="#/ke-hoach/${b}">Xem kế hoạch từng tiết</a></p><nav class="ds" aria-label="Các bài trong lộ trình">${dsBai(b)}</nav></div>
 <aside class="the"><h2>Sau lộ trình này em có thể</h2><ul class="dat">${L.dat.map(x => `<li>${x}</li>`).join('')}</ul><p class="nho">${L.trinhdo}. Liên hệ: ${L.mon}. ${con ? `Có ${co1.length} bài học được trên web, ${con} bài đang soạn.` : `Cả ${d.length} bài đều học được trên web.`}</p></aside></div>`;
    const bd = banDo(b),
      co = L.lap.filter((_, i) => bd.T[i] == 'qua'),
      s = san('lap');
    $('.doi').prepend(bd.d);
    $('.xuong h2').textContent = `Robot của em: ${co.length}/${L.lap.length} phần`;
    $('.xuong').prepend(s);
    s.gan().set({ co: co.flatMap(x => x[0]) });
    scrollTo(0, 0);
  }

  Object.assign(KHUNG, { dem, trangChu, trangLT });
})();
