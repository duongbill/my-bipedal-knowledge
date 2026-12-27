// Mục Theo dõi: bảng học sinh x bài.
import { esc } from '../tai-khoan/tien-ich.js';
import { ngayHan } from '../tai-khoan/lop-cua-em.js';
import { $ } from './chung.js';
import { D, hien, tenBai, tt, chip, daLam, canXem, taiCSV, chuThuong } from './du-lieu-lop.js';

function mucTheoDoi(than, goc) {
  let tuHoc = false;
  than.innerHTML = '<div class="cms-cho"></div><div class="cms-bang"></div>';
  const f = () => {
    const hs = hien(),
      giao = D.giao.map(g => g.bai),
      khac = [...new Set(hs.flatMap(daLam))].filter(x => !giao.includes(x)),
      cot = tuHoc || !giao.length ? [...giao, ...khac] : giao,
      cho = hs.flatMap(h => canXem(h).map(id => [h, id]));
    $('.cms-cho', than).innerHTML = cho.length
      ? `<section class="cms-hop"><h2>Chờ thầy cô xem <small>${cho.length} bài</small></h2><p>Đây là các phiếu có câu tự viết và các bài học sinh vừa nộp lại.</p><ul class="cms-hang">${cho
          .slice(0, 12)
          .map(
            ([h, id]) =>
              `<li><a href="${goc}/hs/${esc(h.id)}/${esc(id)}"><b>${esc(h.ten)}</b><span>${tenBai(id)}</span></a></li>`,
          )
          .join(
            '',
          )}</ul>${cho.length > 12 ? `<p class="nho">Còn ${cho.length - 12} bài nữa, sẽ hiện dần khi thầy cô chấm.</p>` : ''}</section>`
      : '';
    const b = $('.cms-bang', than),
      cu = $('.cuon', b)?.scrollLeft || 0;
    b.innerHTML = !hs.length
      ? '<p>Lớp chưa có học sinh. Bấm <b>Chiếu mã</b> để các em vào lớp.</p>'
      : `<div class="cms-dong"><p>${giao.length ? `Đã giao ${giao.length} bài.` : `Lớp chưa được giao bài nào. <a href="${goc}/giao">Giao bài đầu tiên</a>`}</p>${giao.length && khac.length ? `<label class="cms-chon"><input type="checkbox" ${tuHoc ? 'checked' : ''}> Hiện cả bài các em tự học (${khac.length})</label>` : ''}${cot.length ? '<button type="button" class="nut phu cms-csv">Tải CSV</button>' : ''}</div>${
          cot.length
            ? `<div class="cuon" tabindex="0" role="region" aria-label="Bảng theo dõi"><table class="cms-luoi"><thead><tr><th>Học sinh</th>${cot
                .map(id => {
                  const x = D.giao.find(g => g.bai == id),
                    n = hs.filter(h => ['qua', 'duyet', 'tre', 'nop'].includes(tt(h, id)[0])).length;
                  return `<th><b>${tenBai(id)}</b><small>${n}/${hs.length} em đạt${x?.han ? '<br>Hạn ' + ngayHan(x.han) : ''}</small></th>`;
                })
                .join(
                  '',
                )}</tr></thead><tbody>${hs.map(h => `<tr><th><a href="${goc}/hs/${esc(h.id)}">${esc(h.ten || '(chưa có tên)')}</a></th>${cot.map(id => `<td><a href="${goc}/hs/${esc(h.id)}/${esc(id)}">${chip(tt(h, id))}</a></td>`).join('')}</tr>`).join('')}</tbody></table></div>`
            : '<p class="nho">Chưa có em nào bắt đầu làm bài.</p>'
        }`;
    if ($('.cuon', b)) $('.cuon', b).scrollLeft = cu;
    const c = $('.cms-chon input', b);
    if (c)
      c.onchange = () => {
        tuHoc = c.checked;
        f();
      };
    const v = $('.cms-csv', b);
    if (v)
      v.onclick = () =>
        taiCSV(`theo-doi-${D.L.ten.replace(/[\s\\/:*?"<>|]+/g, '-')}.csv`, [
          ['Học sinh', ...cot.map(id => chuThuong(tenBai(id))), 'Số bài đạt'],
          ...hs.map(h => {
            const t = cot.map(id => tt(h, id));
            return [h.ten, ...t.map(x => x[1]), t.filter(x => ['qua', 'duyet', 'tre', 'nop'].includes(x[0])).length];
          }),
        ]);
  };
  f();
  return f;
}

export { mucTheoDoi };
