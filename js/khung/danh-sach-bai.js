// Danh sách bài lý thuyết ghép từ LOTRINH và BAI, trạng thái khóa/mở của từng bài.
(() => {
  const { st } = KHUNG;

  const DS = {};
  for (const b in LOTRINH) {
    let i = 0;
    DS[b] = [];
    LOTRINH[b].chang.forEach((c, ci) =>
      c.bai.forEach((x, k) => {
        const g = x.ma && BAI[x.ma];
        DS[b].push({
          ...(g || x),
          ma: x.ma,
          tiet: x.tiet,
          id: x.ma || b + '-' + (i + 1),
          so: `${ci + 1}.${k + 1}`,
          b,
          ci,
          i: i++,
        });
      }),
    );
  }
  const TATCA = Object.values(DS).flat(),
    tim1 = id => TATCA.find(l => l.id == id);
  const mau = b => DS[b].find(l => l.ma);
  // qua: đã đạt | hoc: học được | moi: vừa mở khóa | xem: chỉ có trang giới thiệu | khoa: chưa mở
  function tt(l) {
    if (st.qua[l.id]) return 'qua';
    if (l.di) return st.lt?.[l.di.split('/')[2]]?.qua ? 'qua' : 'hoc';
    if (l.ma) return 'hoc';
    const m = mau(l.b);
    if (l.i < m.i || st.gv) return 'xem';
    return l.i == m.i + 1 && st.qua[m.id] ? 'moi' : 'khoa';
  }
  const TT = { qua: 'Đã đạt', hoc: 'Học được', moi: 'Vừa mở khóa', xem: 'Đang soạn', khoa: 'Chưa mở' };
  const IC = {
    qua: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    hoc: '<path d="M8 5.5l10 6.5-10 6.5z" fill="currentColor"/>',
    moi: '<path d="M8 5.5l10 6.5-10 6.5z"/>',
    xem: '<path d="M6 7h12M6 12h12M6 17h7"/>',
    khoa: '<rect x="6" y="11" width="12" height="8" rx="1.5"/><path d="M8.5 11V8a3.5 3.5 0 017 0v3"/>',
  };
  const icon = t => `<svg class="ic ic-${t}" viewBox="0 0 24 24" aria-hidden="true">${IC[t]}</svg>`;
  const lau = l => (l.tiet ? l.tiet.length + ' tiết' : phut(l.phut));
  const phut = m => (m < 60 ? m + ' phút' : `${Math.floor(m / 60)} giờ ${m % 60 ? (m % 60) + ' phút' : ''}`.trim());

  Object.assign(KHUNG, { DS, TATCA, tim1, mau, tt, TT, icon, lau });
})();
