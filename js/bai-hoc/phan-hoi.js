// Phiếu phản hồi theo thang 1 đến 5, không tính điểm.
(() => {
  const { el, nut, st, luu, DS } = KHUNG;

  function phanHoi(l) {
    const f = document.createElement('form');
    f.className = 'ph';
    f.innerHTML =
      `<div class="the"><p>Phần này <b>không tính điểm</b> và không ghi tên. Em chọn đúng cảm nhận của mình nhé.</p><p class="nho">1 = ${THANGDO[0].toLowerCase()}, 5 = ${THANGDO[4].toLowerCase()}</p></div>` +
      PHANHOI.map(
        ([k, t], i) =>
          `<fieldset><legend>${i + 1}. ${t}</legend><div class="thang">${THANGDO.map((x, j) => `<label title="${x}"><input type="radio" name="${k}" value="${j + 1}" aria-label="${j + 1}: ${x}"><span>${j + 1}</span></label>`).join('')}</div></fieldset>`,
      ).join('') +
      '<label class="ykien"><b>Điều em còn thắc mắc hoặc muốn góp ý</b> (không bắt buộc)<textarea name="yk" rows="3" maxlength="500"></textarea></label>';
    const bao = el('', 'kq');
    bao.setAttribute('role', 'status');
    f.append(bao, Object.assign(nut('Gửi phản hồi', null), { type: 'submit' }));
    f.onsubmit = e => {
      e.preventDefault();
      const v = PHANHOI.map(([k]) => +f.elements[k].value);
      const t = v.indexOf(0);
      if (t >= 0) {
        bao.className = 'kq sai';
        bao.textContent = `Em chưa chọn câu ${t + 1}.`;
        return;
      }
      st.ph.push({ id: l.id, v, yk: f.elements.yk.value.trim(), t: Date.now() });
      luu();
      const yeu = v[0] <= 2 || v[1] <= 2,
        ke = DS[l.b][l.i + 1],
        d = el(
          `<h3>Cảm ơn em đã phản hồi</h3><p>${yeu ? `Em cho biết mình chưa thật vững. Nên xem lại <a href="#/bai/${l.id}/5">Ví dụ giải mẫu</a> và hỏi thầy cô phần còn vướng.` : 'Ý kiến này giúp bài học tốt hơn cho các bạn sau.'}</p>`,
          'the',
        );
      if (st.qua[l.id] || st.gv)
        d.append(
          Object.assign(document.createElement('a'), {
            className: 'nut',
            href: `#/bai/${ke.id}`,
            textContent: 'Sang bài tiếp theo',
          }),
        );
      f.replaceWith(d);
    };
    return f;
  }

  Object.assign(KHUNG, { phanHoi });
})();
