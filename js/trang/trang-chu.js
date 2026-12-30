// Trang chủ và trang lộ trình #/lo-trinh/<cấp>.
(() => {
  const { $, app, st, DS, tt, icon, san } = KHUNG;

  // trạng thái một chặng: qua khi mọi bài đã soạn trong chặng đều đạt
  function ttChang(b, ci) {
    const x = DS[b].filter(l => l.ci == ci),
      co = x.filter(l => l.ma || l.di);
    if (co.length && co.every(l => tt(l) == 'qua')) return 'qua';
    const t = x.map(tt);
    return ['hoc', 'moi', 'xem'].find(k => t.includes(k)) || 'khoa';
  }
  const dem = () => Object.fromEntries(Object.keys(DS).map(b => [b, DS[b].length]));
  function trangChu() {
    app.innerHTML = `<section class="hero"><div class="loi"><h1>Một bộ kit, hai&nbsp;robot: học&nbsp;đi và cầm&nbsp;nắm</h1><p>MyBiRobot là kit robot in 3D do học sinh chế tạo, đổi được chân thành tay. Ở đây, em học cách dạy robot tập đi.</p><div class="hang"><a class="nut" href="${st.mo || '#/lo-trinh'}">${st.mo ? 'Học tiếp bài đang dở' : 'Chọn cấp học'}</a></div></div><img src="anh/robot-that.webp" alt="Robot hai chân MyBipedal, vỏ in 3D màu đen" width="551" height="952" fetchpriority="high"></section>
 <div class="em-giao em-nha"></div><section class="khoi"><h2>Em học cấp nào?</h2>${theBac(dem())}</section>
 <section class="khoi gt"><img src="tai-lieu/hinh/that-di-thang.webp" alt="Robot thật đang đi trong hành lang" width="480" height="316" loading="lazy"><div><h2>Robot thật đã đi được</h2><p>Bản hai chân nặng 8,4 kg, đi ổn định ở tốc độ 0,2–0,3 m/s. Trước đó, 4096 robot ảo đã cùng tập đi trong mô phỏng và chương trình phải qua 6 bước kiểm tra.</p><p><a href="#/du-an">Đọc về dự án và kết quả thử nghiệm</a></p></div></section>`;
  }
  // Trang học: mỗi lần hiện một chặng, danh sách đầy đủ nằm ở mục lục bên trái
  function trangLT(b) {
    const { CAP, changCap, baiNay, noi } = KHUNG.mucLuc,
      { i, gt } = noi();
    if (gt) return trangGioiThieu(b);
    const C = changCap(b),
      c = C[i],
      nay = baiNay(b),
      dangDo = nay && (st.mo || '').split('/')[2] == nay.id;
    const dong = x => {
      const la = x.di == nay?.di;
      return `<a class="cg-bai${la ? ' nay' : ''}" href="${x.di}">${icon(x.qua ? 'qua' : 'hoc')}<b>${x.so ? x.so + (b == 'tieu-hoc' ? '. ' : ' ') : ''}${x.ten}</b>${la ? `<p>${x.mo}</p><span class="nut">${dangDo ? 'Học tiếp' : 'Học bài này'}</span>` : `<small>${x.qua ? 'Đã đạt' : x.phu}</small>`}</a>`;
    };
    const sang = (k, t, phu) =>
      C[k] ? `<a class="nut${phu ? ' phu' : ''}" href="#/lo-trinh/${b}/${k + 1}">${t}: ${C[k].ten}</a>` : '';
    app.innerHTML = `<div class="cg"><p class="duong"><a href="#/lo-trinh">Học</a> / ${CAP[b]}</p><div class="cg-dau"><div><h1>${i + 1}. ${c.ten}</h1><p class="phu1">${c.robot}</p></div><img src="anh/chang/${c.anh}.webp" alt="" width="960" height="540"></div>${c.bai.map(dong).join('')}
 ${!nay ? `<p>Em đã đạt mọi bài của cấp này. <a href="#/san-choi">Ra sân chơi lái robot</a></p>` : nay.i != i ? `<p class="tim-bai">Bài em đang học tới: <a href="${nay.di}">${nay.ten}</a></p>` : ''}
 <div class="cg-chuyen">${sang(i - 1, 'Chặng trước', 1)}${sang(i + 1, 'Chặng sau', 1)}</div></div>`;
    scrollTo(0, 0);
  }
  function trangGioiThieu(b) {
    const { CAP } = KHUNG.mucLuc,
      L = LOTRINH[b];
    if (!L) {
      app.innerHTML = `<div class="cg-gt"><p class="duong"><a href="#/lo-trinh/${b}">${CAP[b]}</a> / Giới thiệu</p>${gioiThieuTieuHoc()}</div>`;
      scrollTo(0, 0);
      return;
    }
    const co = L.lap.filter((_, i) => ttChang(b, i) == 'qua'),
      s = san('lap');
    app.innerHTML = `<div class="cg-gt"><p class="duong"><a href="#/lo-trinh/${b}">${CAP[b]}</a> / Giới thiệu</p><h1>${L.bac}: ${L.ten}</h1><p class="phu1">${L.mota}</p><div class="doi"><div><h2>Sau lộ trình này em có thể</h2><ul class="dat">${L.dat.map(x => `<li>${x}</li>`).join('')}</ul><p class="nho">${L.trinhdo}. Liên hệ: ${L.mon}. Năm chặng dạy trong ${KEHOACH[b].tong} tiết.</p></div><section class="xuong" aria-label="Robot của em"><div><h2>Robot của em: ${co.length}/${L.lap.length} phần</h2><p>Đạt hết các bài của một chặng thì robot có thêm một phần.</p></div></section></div></div>`;
    $('.xuong').prepend(s);
    s.gan().set({ co: co.flatMap(x => x[0]) });
    scrollTo(0, 0);
  }

  Object.assign(KHUNG, { dem, trangChu, trangLT });
})();
