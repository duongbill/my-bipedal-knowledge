// Trang #/giao-vien và #/giao-vien/may-nay. Lớp học và bài tự soạn cần Firebase nên nằm ở js/giao-vien/.
(() => {
  const { $, app, vn, esc, nut, RONG, st, luu, tim1 } = KHUNG;

  const navGV = (window.navGV = nay =>
    `<nav class="cms-nav" aria-label="Trang giáo viên">${[
      ['', 'Lớp học'],
      ['soan', 'Bài tôi soạn'],
      ['may-nay', 'Máy này'],
    ]
      .map(([k, t]) => `<a href="#/giao-vien${k ? '/' + k : ''}" ${k == nay ? 'aria-current="page"' : ''}>${t}</a>`)
      .join('')}</nav>`);
  function trangGV() {
    app.innerHTML = `<div class="cms">${navGV('')}<h1>Dành cho giáo viên</h1><section id="gv-lop" class="gv-lop"></section><div class="cms-hai"><section><h2>Dạy trên lớp</h2><label class="gat"><input type="checkbox" ${st.gv ? 'checked' : ''}><span><b>Chế độ giáo viên</b><br>Mở mọi bài và mọi phần để xem trước hoặc dạy trên lớp, không cần qua bài kiểm tra.</span></label></section><section><h2>Kế hoạch dạy học từng tiết</h2><p>Mỗi tiết ghi sẵn nội dung, hoạt động chính và sản phẩm của học sinh.</p><div class="hang"><a class="nut phu" href="#/ke-hoach/tieu-hoc">Tiểu học</a><a class="nut phu" href="#/ke-hoach/thcs">THCS</a><a class="nut phu" href="#/ke-hoach/thpt">THPT</a></div></section></div></div>`;
    $('.gat input').onchange = e => {
      st.gv = e.target.checked;
      luu();
      KHUNG.dau();
    };
    if (window.veLopGV) veLopGV($('#gv-lop'));
  }
  // Trang của từng lớp và trang soạn bài: js/giao-vien/ (tải sau vì cần Firebase)
  function trangCMS() {
    app.innerHTML = '<div class="cms" id="cms"><p class="nho" role="status">Đang tải…</p></div>';
    window.veCMS?.();
  }
  function trangMayNay() {
    const ngay = t => new Date(t).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' }),
      ten = id => tim1(id)?.ten || id,
      tb = PHANHOI.map((_, i) => (st.ph.length ? st.ph.reduce((a, x) => a + x.v[i], 0) / st.ph.length : 0));
    const bang = (h, r, trong) =>
      r.length
        ? `<div class="cuon"><table><thead><tr>${h.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${r.map(x => `<tr>${x.map(y => `<td>${y}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`
        : `<p class="nho">${trong}</p>`;
    app.innerHTML = `<div class="cms">${navGV('may-nay')}<h1>Dữ liệu trên máy này</h1><p class="phu1">Các bảng dưới đây chỉ lấy từ trình duyệt đang dùng. Kết quả của cả lớp nằm trong từng lớp ở mục <a href="#/giao-vien">Lớp học</a>.</p>
 <h2>Các lần làm bài</h2>${bang(
   ['Bài', 'Điểm', 'Mức', ...['MT 1', 'MT 2', 'MT 3', 'MT 4'], 'Lúc'],
   st.lan
     .slice(-20)
     .reverse()
     .map(x => [ten(x.id), x.diem + '/10', x.muc, ...x.mt.map(y => y + ' %'), ngay(x.t)]),
   'Chưa có lần làm bài nào trên máy này.',
 )}<p class="nho">MT 1 đến MT 4 là bốn mục tiêu của bài, theo thứ tự ghi ở phần Mở đầu.</p>
 <h2>Câu dự đoán trước và sau bài học</h2>${bang(
   ['Bài', 'Trước khi học', 'Sau khi học'],
   Object.entries(st.du)
     .filter(x => tim1(x[0]))
     .map(([id, v]) => {
       const q = tim1(id).dudoan;
       return [ten(id), ...v.map(x => (x == null ? 'Chưa trả lời' : q.a[x] + (x == q.d ? ' (đúng)' : ' (chưa đúng)')))];
     }),
   'Chưa có dữ liệu.',
 )}
 <h2>Phản hồi của học sinh</h2>${
   st.ph.length
     ? `<p class="nho">${st.ph.length} phản hồi, điểm trung bình trên thang 5.</p><ul class="theo">${PHANHOI.map((x, i) => `<li><span>${x[1]}</span><i><em style="width:${tb[i] * 20}%"></em></i><b>${vn(tb[i])}</b></li>`).join('')}</ul>${st.ph
         .filter(x => x.yk)
         .slice(-10)
         .map(x => `<blockquote>${esc(x.yk)}<small>${ten(x.id)}</small></blockquote>`)
         .join('')}`
     : '<p class="nho">Chưa có phản hồi nào.</p>'
 }
 ${
   Object.values(BAICHOI).some(b => st[b.khoa])
     ? `<h2>Bài Tiểu học</h2>${Object.values(BAICHOI)
         .filter(b => st[b.khoa])
         .map(b => {
           const c = st[b.khoa];
           return `<p>"${b.ten}": đã xong ${Math.min(b.so, c.man)}/${b.so} màn. Thử tài: ${c.diem == null ? 'chưa làm' : c.diem + '/5 câu đúng'}. Cảm nhận của em: ${['chưa chọn', 'chưa thích', 'bình thường', 'rất vui'][c.mat || 0]}.</p>`;
         })
         .join('')}`
     : ''
 }
 <h2>Tải về hoặc xóa</h2><div class="hang"></div></div>`;
    const o = x => {
      x = String(x);
      if (/^[=+\-@\t\r]/.test(x)) x = "'" + x;
      return '"' + x.replace(/"/g, '""') + '"';
    };
    let cho = 0;
    const xoa = nut(
      'Xóa dữ liệu trên máy này',
      () => {
        if (!cho) {
          cho = 1;
          xoa.textContent = 'Bấm lần nữa để xóa hẳn';
          setTimeout(() => {
            cho = 0;
            xoa.textContent = 'Xóa dữ liệu trên máy này';
          }, 4000);
          return;
        }
        const g = st.gv;
        for (const k in st) delete st[k];
        Object.assign(st, RONG());
        st.gv = g;
        luu();
        trangMayNay();
      },
      'phu',
    );
    $('.hang').append(
      nut('Tải kết quả (CSV)', () => {
        const r = [
            ['Loại', 'Bài', 'Thời gian', 'Điểm hoặc trung bình', 'Chi tiết', 'Ý kiến'],
            ...st.lan.map(x => ['Kiểm tra', ten(x.id), ngay(x.t), x.diem, x.mt.join(' | '), '']),
            ...st.ph.map(x => [
              'Phản hồi',
              ten(x.id),
              ngay(x.t),
              vn(x.v.reduce((a, b) => a + b) / 5),
              x.v.join(' | '),
              x.yk,
            ]),
          ],
          a = document.createElement('a');
        a.href = URL.createObjectURL(
          new Blob(['\ufeff' + r.map(x => x.map(o).join(';')).join('\r\n')], { type: 'text/csv' }),
        );
        a.download = 'ket-qua-mybirobot.csv';
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      }),
      xoa,
    );
  }

  Object.assign(KHUNG, { trangGV, trangCMS, trangMayNay });
})();
