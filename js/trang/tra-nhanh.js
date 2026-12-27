// Hộp tra nhanh: bấm hoặc bôi đen một thuật ngữ trong bài để xem nghĩa.
(() => {
  const { $, norm, tn1 } = KHUNG;

  const pop = $('#pop');
  let tuPop = null;
  function moPop(t, r) {
    pop.innerHTML = `<b>${t.vi}</b><small lang="en">${t.en}</small><p>${t.tom}</p><a href="#/so-tay/${t.id}">Xem đầy đủ trong sổ tay</a>`;
    pop.hidden = false;
    const w = pop.offsetWidth,
      h = pop.offsetHeight;
    pop.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left)) + 'px';
    pop.style.top = (r.bottom + h + 12 < innerHeight ? r.bottom + 8 : Math.max(8, r.top - h - 8)) + 'px';
  }
  const dongPop = () => {
    if (pop.hidden) return;
    pop.hidden = true;
    tuPop?.isConnected && pop.contains(document.activeElement) && tuPop.focus();
    tuPop = null;
  };
  document.addEventListener('click', e => {
    const b = e.target.closest('.tn');
    if (b) {
      const cu = tuPop;
      dongPop();
      if (cu != b) {
        tuPop = b;
        moPop(tn1(b.dataset.tn), b.getBoundingClientRect());
        b.after(pop);
      }
    } else if (!pop.contains(e.target) && String(getSelection()).trim() == '') dongPop();
  });
  document.addEventListener('keydown', e => {
    if (e.key == 'Escape') {
      dongPop();
      $('.ben')?.classList.remove('mo');
    }
  });
  document.addEventListener('pointerup', e => {
    if (!e.target.closest || !e.target.closest('.van,.the,.hoi') || e.target.closest('button,input,textarea')) return;
    setTimeout(() => {
      const s = getSelection(),
        q = String(s).trim();
      if (q.length < 2 || q.split(/\s+/).length > 5) return;
      const n = norm(q),
        t =
          THUATNGU.find(t => norm(t.vi) == n || norm(t.en) == n) ||
          THUATNGU.find(t => (norm(t.vi).includes(n) && n.length > 3) || n.includes(norm(t.vi)));
      if (t) moPop(t, s.getRangeAt(0).getBoundingClientRect());
    }, 10);
  });
  addEventListener(
    'scroll',
    () => {
      if (!pop.hidden) dongPop();
    },
    { passive: true },
  );

  Object.assign(KHUNG, { pop });
})();
