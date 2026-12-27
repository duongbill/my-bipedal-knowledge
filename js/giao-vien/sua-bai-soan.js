// Trình soạn một bài #/giao-vien/soan/<id>, năm phần từ Giới thiệu đến Xuất bản.
import {
  collection,
  doc,
  setDoc,
  deleteDoc,
  getDoc,
  getDocs,
  query,
  where,
  serverTimestamp,
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';
import { db } from '../tai-khoan/firebase.js';
import { TK } from '../tai-khoan/phien.js';
import { esc } from '../tai-khoan/tien-ich.js';
import { BS, CAP, $, $$, don } from './chung.js';
import { xemThu } from './ds-bai-soan.js';

const BUOC = ['Giới thiệu', 'Kiến thức', 'Thực hành', 'Đúc kết', 'Xuất bản'];
async function trangSuaBai(k, id) {
  const u = TK.nguoi.uid;
  k.innerHTML = navGV('soan') + '<p class="nho" role="status">Đang mở bài…</p>';
  let s, x, lop;
  const cho = {};
  don.push(() => (cho.bo = 1));
  try {
    const lh = await getDocs(query(collection(db, 'lop'), where('giaoVien', '==', u)));
    lop = lh.docs.map(d => ({ ma: d.id, ...d.data() }));
    s = (await getDoc(doc(db, 'bai_soan', id))).data();
    const q = await getDocs(query(collection(db, 'bai_xb'), where('gv', '==', u)));
    x = q.docs.find(d => d.id == id)?.data();
  } catch (e) {
    console.error(e);
    if (!cho.bo)
      k.innerHTML =
        navGV('soan') +
        '<p class="vl-loi">Không mở được bài này. Có thể bài đã bị xóa hoặc thuộc về giáo viên khác.</p>';
    return;
  }
  if (cho.bo) return;
  if (!s) {
    k.innerHTML = navGV('soan') + '<p>Không tìm thấy bài này.</p>';
    return;
  }
  const nd = BS.doc(s.nd);
  let ban = false,
    hen = 0,
    ws = null,
    py = null,
    buoc = 0;
  const o = (p, nhan, { dai = 300, dong = 0, goi = '', giup = '', so = 0 } = {}) => {
    const v0 = p.split('.').reduce((a, i) => a?.[i], nd) ?? '',
      v = typeof v0 == 'number' ? String(v0).replace('.', ',') : v0,
      a = `data-p="${p}" maxlength="${dai}" placeholder="${esc(goi)}"${so ? ' inputmode="text" class="ngan"' : ''}`;
    return `<label class="cms-o"><span>${nhan}</span>${giup ? `<small>${giup}</small>` : ''}${dong ? `<textarea ${a} rows="${dong}">${esc(v)}</textarea>` : `<input type="text" ${a} value="${esc(v)}" autocomplete="off">`}</label>`;
  };
  // Ô viết dài có thanh trình bày và xem trước
  const van = (p, nhan, t = {}) =>
    `<div class="cms-van">${o(p, nhan, { dai: 12000, dong: 7, ...t })}<div class="cms-kh" role="group" aria-label="Trình bày: ${nhan}">${[
      ['dam', 'Đậm'],
      ['ds', 'Gạch đầu dòng'],
      ['ct', 'Công thức'],
      ['mu', 'Mũ'],
      ['chi', 'Chỉ số dưới'],
      ['ma', 'Code'],
      ['link', 'Link'],
    ]
      .map(([k, t]) => `<button type="button" data-kh="${k}">${t}</button>`)
      .join(
        '',
      )}<button type="button" data-xt aria-pressed="false">Xem trước</button></div><div class="cms-xt kt" hidden></div></div>`;
  const chon = (p, nhan, ds, giup = '') => {
    const v = p.split('.').reduce((a, i) => a?.[i], nd) ?? '';
    return `<label class="cms-o"><span>${nhan}</span>${giup ? `<small>${giup}</small>` : ''}<select data-p="${p}" data-ve>${ds.map(([a, b]) => `<option value="${esc(a)}" ${a == v ? 'selected' : ''}>${esc(b)}</option>`).join('')}</select></label>`;
  };
  const cauHoi = (p, phieu) =>
    `<ol class="cms-cau">${nd[p].map((h, i) => `<li><div class="cms-dong"><label class="cms-o"><span>Loại câu</span><select data-p="${p}.${i}.loai" data-ve>${[['ch', 'Chọn đáp án'], ['so', 'Điền số'], ...(phieu ? [['tu', 'Tự viết, thầy cô chấm']] : [])].map(([a, b]) => `<option value="${a}" ${a == h.loai ? 'selected' : ''}>${b}</option>`).join('')}</select></label><button type="button" class="nut phu nhonho" data-bot="${p}.${i}">Xóa câu</button></div>${o(`${p}.${i}.q`, 'Câu hỏi', { dai: 600, dong: 2 })}${h.loai == 'ch' ? `<fieldset class="cms-da"><legend>Các lựa chọn. Bấm vòng tròn ở đáp án đúng.</legend>${[0, 1, 2, 3].map(j => `<div><input type="radio" name="${p}${i}" value="${j}" data-d="${p}.${i}" ${h.d == j ? 'checked' : ''} aria-label="Lựa chọn ${j + 1} là đáp án đúng"><input type="text" data-p="${p}.${i}.ch.${j}" maxlength="200" value="${esc(h.ch?.[j] || '')}" aria-label="Lựa chọn ${j + 1}" placeholder="Lựa chọn ${j + 1}${j > 1 ? ' (có thể để trống)' : ''}"></div>`).join('')}</fieldset>` : ''}${h.loai == 'so' ? `<div class="cms-ba">${o(`${p}.${i}.so`, 'Đáp số', { so: 1 })}${o(`${p}.${i}.ss`, 'Cho phép lệch', { so: 1, goi: '0' })}${o(`${p}.${i}.dv`, 'Đơn vị', { dai: 30 })}</div>` : ''}${h.loai == 'tu' ? '' : o(`${p}.${i}.g`, 'Giải thích hiện khi trả lời đúng', { dai: 600, dong: 2 })}</li>`).join('')}</ol><button type="button" class="nut phu" data-them="${p}">Thêm câu hỏi</button>`;
  const dongDs = (p, nhan) =>
    `<div class="cms-o"><span>${nhan}</span>${nd[p].map((v, i) => `<div class="cms-mot"><textarea data-p="${p}.${i}" rows="1" maxlength="400" aria-label="${nhan} ${i + 1}">${esc(v)}</textarea><button type="button" class="nut phu nhonho" data-bot="${p}.${i}">Xóa</button></div>`).join('')}<button type="button" class="nut phu nhonho" data-them="${p}">Thêm</button></div>`;
  const goc = () => BS.laGoc(nd.goc),
    HM = Object.entries(KIENTHUC.KT)
      .filter(([i]) => BS.laGoc(i))
      .map(([i, k]) => [k.hinh, `${BS.laGoc(i).ten}`]);
  const VE = [
    () =>
      `<h2>Giới thiệu bài</h2>${o('ten', 'Tên bài', { dai: 120, goi: 'Ví dụ: Robot đo chiều dài lớp học' })}${chon('cap', 'Cấp học', Object.entries(CAP))}${o('mon', 'Môn học liên quan', { dai: 120, goi: 'Ví dụ: Toán, Tin học', giup: 'Cách nhau bằng dấu phẩy.' })}${o('tom', 'Tóm tắt một câu', { dai: 300, dong: 2, giup: 'Hiện trên thẻ bài trong danh sách.' })}${goc() ? `<p class="nho">Bài này nhân bản từ "${goc().ten}".</p>` : ''}`,
    () =>
      `<h2>Kiến thức</h2><p class="phu1">Kiến thức học sinh cần có trước khi lập trình robot.</p>${o('kt', 'Kiến thức chính', { dai: 160, goi: 'Ví dụ: Quãng đường bằng tốc độ nhân thời gian' })}${van('doan', 'Lời giảng', { dong: 10, giup: 'Để một dòng trống giữa hai đoạn.' })}${chon(
        'hinh.loai',
        'Hình minh họa',
        [
          ['', 'Không có'],
          ['mau', 'Hình tương tác có sẵn'],
          ['anh', 'Ảnh theo đường link'],
          ['video', 'Video YouTube'],
        ],
      )}${nd.hinh.loai == 'mau' ? chon('hinh.ten', 'Lấy hình tương tác của bài', [['', 'Chọn một hình'], ...HM]) + '<div class="cms-hinh kt"><div class="kt-hinh"></div></div>' : nd.hinh.loai ? o('hinh.url', nd.hinh.loai == 'anh' ? 'Đường link tới ảnh' : 'Đường link video', { dai: 600, goi: nd.hinh.loai == 'anh' ? 'https://…/anh.jpg' : 'https://www.youtube.com/watch?v=…', giup: nd.hinh.loai == 'anh' ? 'Link phải mở thẳng ra ảnh và ai cũng xem được. Chỉ dùng ảnh mình có quyền dùng.' : '' }) + o('hinh.mota', 'Mô tả hình', { giup: 'Hiện dưới hình và đọc cho học sinh khiếm thị.' }) + '<div class="cms-hinh kt"></div>' : ''}${o('thu', 'Việc cần thử với hình', { dai: 400, dong: 2, goi: 'Ví dụ: Kéo số giây để robot tới vùng xanh.' })}<h3>Câu hỏi kiểm tra hiểu bài</h3>${cauHoi('hoi')}<h3>Dự đoán trước khi chạy robot</h3><div class="cms-ba cms-ba2">${o('dudoan.q', 'Câu hỏi dự đoán (không bắt buộc)', { goi: 'Em đoán robot đi hết mấy giây?' })}${o('dudoan.dv', 'Đơn vị', { dai: 30, goi: 'giây' })}</div>${nd.kieu == 'phieu' ? '' : chon('doLa', 'Số robot đo được để so với dự đoán', [...Object.entries(BS.DO).map(([a, b]) => [a, b[0]]), ...(goc() ? [['goc', 'Như bài gốc']] : [])])}`,
    () =>
      `<h2>Thực hành</h2>${chon('kieu', 'Cách làm bài', Object.entries(BS.KIEU))}${van('de', 'Đề bài', { giup: 'Robot đang làm gì, em cần làm gì?' })}${
        nd.kieu == 'phieu'
          ? `${chon('mo', 'Nút mở trang thực hành', Object.entries(BS.MO))}<h3>Phiếu thực hành</h3>${cauHoi('phieu', 1)}`
          : `${o('nho', 'Câu nhắc lại kiến thức', { giup: 'Hiện ngay trên đề bài, viết tiếp sau chữ "Nhớ lại:".' })}${chon('canh', 'Sân mô phỏng', Object.entries(BS.CANH))}<h3>Web chấm bài đạt khi</h3>${
              goc()?.kiem
                ? `<fieldset class="cms-giu"><legend>Điều kiện của bài gốc</legend>${goc()
                    .kiem.map(
                      (q, i) =>
                        `<label class="cms-chon"><input type="checkbox" data-giu="${i}" ${nd.giu.includes(i) ? 'checked' : ''}> ${q.t}</label>`,
                    )
                    .join('')}</fieldset>`
                : ''
            }<ul class="cms-dk">${nd.dk
              .map((d, i) => {
                const q = BS.DK[d.k];
                return q
                  ? `<li>${
                      q.o.length
                        ? q.o
                            .map(
                              ([n, t, dv, md, lo]) =>
                                `<label>${t} ${
                                  typeof lo == 'object'
                                    ? `<select data-p="dk.${i}.${n}">${Object.entries(lo)
                                        .map(
                                          ([a, b]) =>
                                            `<option value="${a}" ${a == (d[n] ?? md) ? 'selected' : ''}>${b}</option>`,
                                        )
                                        .join('')}</select>`
                                    : `<input type="text" data-p="dk.${i}.${n}" value="${esc(String(d[n] ?? md).replace(typeof md == 'number' ? '.' : '\0', ','))}" ${typeof md == 'number' ? 'inputmode="text" class="ngan"' : 'maxlength="60"'}>`
                                } ${dv}</label>`,
                            )
                            .join('')
                        : ''
                    }<b>${q.ten}</b><button type="button" class="nut phu nhonho" data-bot="dk.${i}">Xóa</button></li>`
                  : '';
              })
              .join(
                '',
              )}</ul><label class="cms-o"><span>Thêm điều kiện</span><select data-dk><option value="">Chọn điều kiện</option>${Object.entries(
              BS.DK,
            )
              .filter(([a, q]) => q.o.length || !nd.dk.some(d => d.k == a))
              .map(([a, q]) => `<option value="${a}">${q.ten}</option>`)
              .join(
                '',
              )}</select></label><h3>Chương trình mẫu</h3><p class="nho">Phần viết sẵn khi học sinh mở bài. Đừng để lời giải ở đây.</p>${nd.kieu == 'py' ? '<div class="cms-py"></div>' : '<div class="cms-soan-khoi"></div>'}${dongDs('goi', 'Gợi ý, hiện lần lượt từng câu')}${o('khen', 'Lời khen khi đạt')}`
      }`,
    () =>
      `<h2>Đúc kết</h2><p class="phu1">Học sinh đọc phần này sau khi robot chạy đạt, cạnh số dự đoán và số đo.</p>${van('ket', 'Giải thích kết quả', { dong: 9 })}${dongDs('tiep', 'Thí nghiệm làm thêm')}`,
    () => {
      const t = BS.thieu(nd),
        co = x?.lop?.length;
      return `<h2>Xuất bản cho lớp</h2>${t.length ? `<div class="cms-thieu"><p><b>Còn thiếu ${t.length} việc:</b></p><ul>${t.map(([b, c]) => `<li>${esc(c)} <button type="button" data-toi="${b}">Tới phần ${BUOC[b]}</button></li>`).join('')}</ul></div>` : '<p>Bài đã đủ nội dung. Thầy cô nên bấm <b>Xem thử</b> và tự làm bài một lần trước khi đưa cho lớp.</p>'}<fieldset class="cms-lop"><legend>Lớp được dùng bài này</legend>${lop.length ? lop.map(L => `<label class="cms-chon"><input type="checkbox" value="${L.ma}" ${x?.lop?.includes(L.ma) ? 'checked' : ''}> ${esc(L.ten)} <small>${CAP[L.cap] ? CAP[L.cap] + ', ' : ''}${esc(L.truong)}</small></label>`).join('') : '<p>Bạn chưa có lớp nào. <a href="#/giao-vien">Tạo lớp trước</a>.</p>'}</fieldset><div class="hang"><button type="button" class="nut" data-xb ${t.length || !lop.length ? 'disabled' : ''}>${co ? 'Cập nhật cho lớp' : 'Xuất bản'}</button>${co ? '<button type="button" class="nut phu" data-thuhoi>Thu hồi khỏi mọi lớp</button>' : ''}</div><p class="cms-xbtt" role="status">${co ? `Đang dùng ở ${x.lop.length} lớp. ${x.nd == JSON.stringify(nd) ? 'Lớp đang thấy bản mới nhất.' : 'Lớp vẫn thấy bản cũ cho tới khi bấm Cập nhật.'} <a href="#/giao-vien/lop/${x.lop[0]}/giao">Giao bài và đặt hạn</a>` : 'Chưa lớp nào thấy bài này.'}</p>`;
    },
  ];
  k.innerHTML = `${navGV('soan')}<div class="cms-dau"><div><p class="duong"><a href="#/giao-vien/soan">Bài tôi soạn</a></p><h1></h1></div><div class="hang"><span class="cms-luu" role="status">Đã lưu</span><button type="button" class="nut phu">Xem thử</button></div></div><nav class="cms-tab cms-buoc" aria-label="Các phần của bài">${BUOC.map((t, i) => `<button type="button" data-toi="${i}">${t}</button>`).join('')}</nav><div class="cms-than cms-soan"></div><div class="cms-cuoi"><button type="button" class="nut phu" data-lui>Phần trước</button><button type="button" class="nut" data-tiep>Phần tiếp theo</button></div>`;
  const than = $('.cms-soan', k),
    tl = $('.cms-luu', k),
    ten = () => ($('h1', k).textContent = nd.ten || 'Bài chưa đặt tên'),
    donKhoi = () => {
      ws?.dispose();
      ws = null;
      huyHinh?.();
      huyHinh = null;
    };
  let huyHinh = null;
  ten();
  async function luu() {
    clearTimeout(hen);
    if (!ban) return;
    const j = JSON.stringify(nd);
    if (j.length > 190000) {
      tl.textContent = 'Bài quá dài, chưa lưu';
      return;
    }
    ban = false;
    tl.textContent = 'Đang lưu…';
    const cham = setTimeout(() => (tl.textContent = 'Mạng chậm, chưa lưu xong'), 8000);
    try {
      await setDoc(doc(db, 'bai_soan', id), {
        gv: u,
        ten: nd.ten.slice(0, 120),
        cap: nd.cap,
        nd: j,
        capNhat: serverTimestamp(),
      });
      if (!ban) tl.textContent = 'Đã lưu';
    } catch (e) {
      console.error(e);
      ban = true;
      tl.textContent = 'Chưa lưu được, sẽ thử lại';
      hen = setTimeout(luu, 10000);
    }
    clearTimeout(cham);
  }
  const doi = () => {
      ban = true;
      tl.textContent = 'Đang sửa';
      clearTimeout(hen);
      hen = setTimeout(luu, 1500);
    },
    dat = (p, v) => {
      const a = p.split('.'),
        c = a.pop();
      let t = nd;
      for (const i of a) t = t[i] ??= {};
      t[c] = v;
      doi();
    };
  const veHinh = () => {
    const h = $('.cms-hinh', than);
    if (!h) return;
    huyHinh?.();
    huyHinh = null;
    if (nd.hinh.loai == 'mau') {
      const c = $('.kt-hinh', h);
      c.innerHTML = '';
      if (Object.hasOwn(KIENTHUC.HINH, nd.hinh.ten)) huyHinh = KIENTHUC.veHinh(c, nd.hinh.ten);
    } else h.innerHTML = BS.minhHoa(nd.hinh);
  };
  function veBuoc(i, giu) {
    const y = scrollY;
    donKhoi();
    buoc = i;
    than.innerHTML = VE[i]();
    $$('.cms-buoc button', k).forEach((b, j) =>
      j == i ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'),
    );
    const nay = $('.cms-buoc', k),
      nut = nay.children[i];
    nay.scrollLeft = nut.offsetLeft - nay.offsetLeft - (nay.clientWidth - nut.offsetWidth) / 2;
    $('[data-lui]', k).hidden = !i;
    $('[data-tiep]', k).hidden = i == 4;
    if (i == 1) veHinh();
    if (i == 2 && nd.kieu != 'phieu') nd.kieu == 'py' ? moPy() : moKhoi();
    if (giu) scrollTo(0, y);
    else if ($('.cms-buoc', k).getBoundingClientRect().top < 0) scrollTo(0, 0);
  }
  function moPy() {
    py = soanPython(nd.ma || '', s => {
      nd.ma = s;
      doi();
    });
    $('.cms-py', than).append(py);
  }
  async function moKhoi() {
    const c = $('.cms-soan-khoi', than);
    c.innerHTML = '<p class="nho">Đang tải khối lệnh…</p>';
    try {
      await napKhoi();
    } catch (e) {
      c.innerHTML = '<p class="vl-loi">Không tải được bộ khối lệnh. Hãy kiểm tra mạng.</p>';
      return;
    }
    if (!c.isConnected) return;
    c.innerHTML = '';
    const hep = innerWidth < 700,
      w = (ws = Blockly.inject(c, {
        toolbox: KHOIROBOT.bang(nd.cap, goc()?.cap == nd.cap ? goc().bo : undefined),
        horizontalLayout: hep,
        toolboxPosition: hep ? 'end' : 'start',
        renderer: 'zelos',
        media: 'js/lib/blockly/media/',
        sounds: false,
        trashcan: true,
        zoom: { controls: true, wheel: false, startScale: 0.7, minScale: 0.4, maxScale: 2 },
        move: { scrollbars: true, drag: true, wheel: false },
        theme: chuDeKhoi(),
      }));
    if (nd.khoi)
      try {
        Blockly.serialization.workspaces.load(nd.khoi, w);
      } catch (e) {
        console.error(e);
      }
    w.scroll(w.getMetrics().absoluteLeft + 20, w.getMetrics().absoluteTop + 20);
    setTimeout(
      () =>
        w.addChangeListener(e => {
          if (e.isUiEvent || w != ws || e.type == 'finished_loading') return;
          const m = Blockly.serialization.workspaces.save(w);
          if (JSON.stringify(m) != JSON.stringify(nd.khoi)) {
            nd.khoi = m;
            doi();
          }
        }),
      0,
    );
  }
  const chen = (t, a, b = '', dau) => {
    t.focus();
    const s = t.selectionStart,
      e = t.selectionEnd,
      c = t.value.slice(s, e);
    if (dau) {
      const d = t.value.lastIndexOf('\n', s - 1) + 1,
        m = t.value
          .slice(d, e)
          .split('\n')
          .map(l => a + l)
          .join('\n');
      t.setRangeText(m, d, e, 'end');
    } else {
      t.setRangeText(a + (c || 'chữ') + b, s, e, 'end');
      if (!c) t.setSelectionRange(s + a.length, s + a.length + 3);
    }
    t.dispatchEvent(new Event('input', { bubbles: true }));
  };
  k.addEventListener('input', e => {
    const t = e.target;
    if (t.dataset.p && !t.matches('select')) {
      dat(t.dataset.p, t.value);
      if (t.dataset.p == 'ten') ten();
      const v = t.closest('.cms-van'),
        xt = v && $('.cms-xt', v);
      if (xt && !xt.hidden) xt.innerHTML = BS.khoi(t.value);
    }
  });
  k.addEventListener('change', e => {
    const t = e.target;
    if (/^hinh\.(url|mota)$/.test(t.dataset.p)) veHinh();
    if (t.matches('select[data-p]')) {
      if (t.dataset.p == 'cap' && !goc() && nd.kieu == BS.RONG(nd.cap).kieu) nd.kieu = BS.RONG(t.value).kieu;
      dat(t.dataset.p, t.value);
      if (t.dataset.p == 'hinh.ten') veHinh();
      else if ('ve' in t.dataset) {
        veBuoc(buoc, 1);
        $(`[data-p="${t.dataset.p}"]`, than)?.focus({ preventScroll: true });
      }
    } else if (t.dataset.d) dat(t.dataset.d + '.d', +t.value);
    else if (t.dataset.giu) {
      const i = +t.dataset.giu;
      nd.giu = nd.giu.filter(v => v != i);
      if (t.checked) nd.giu.push(i);
      nd.giu.sort((a, b) => a - b);
      doi();
    } else if ('dk' in t.dataset && t.value) {
      nd.dk.push({ k: t.value, ...Object.fromEntries(BS.DK[t.value].o.map(q => [q[0], q[3]])) });
      doi();
      veBuoc(buoc, 1);
      $('[data-dk]', than).focus({ preventScroll: true });
    }
  });
  k.addEventListener('click', async e => {
    const t = e.target.closest('button');
    if (!t || t.form) return;
    const d = t.dataset;
    if (d.toi) {
      luu();
      veBuoc(+d.toi);
    }
    if ('lui' in d) {
      luu();
      veBuoc(buoc - 1);
    }
    if ('tiep' in d) {
      luu();
      veBuoc(buoc + 1);
    }
    if (d.them) {
      nd[d.them].push(
        d.them == 'hoi' || d.them == 'phieu' ? { loai: 'ch', q: '', ch: ['', '', '', ''], d: 0, g: '' } : '',
      );
      doi();
      veBuoc(buoc, 1);
      $(`[data-p^="${d.them}.${nd[d.them].length - 1}"]:not(select)`, than)?.focus({ preventScroll: true });
    }
    if (d.bot) {
      const [p, i] = d.bot.split('.');
      nd[p].splice(+i, 1);
      doi();
      veBuoc(buoc, 1);
    }
    if (d.kh) {
      const o = $('textarea', t.closest('.cms-van')),
        K = {
          dam: ['**', '**'],
          ds: ['- ', '', 1],
          ct: ['= ', '', 1],
          mu: ['^{', '}'],
          chi: ['_{', '}'],
          ma: ['`', '`'],
          link: ['[', '](https://)'],
        }[d.kh];
      chen(o, ...K);
    }
    if ('xt' in d) {
      const v = t.closest('.cms-van'),
        b = $('.cms-xt', v);
      b.hidden = !b.hidden;
      t.setAttribute('aria-pressed', !b.hidden);
      b.innerHTML = b.hidden ? '' : BS.khoi($('textarea', v).value) || '<p class="nho">Chưa có gì để xem.</p>';
    }
    if ('xb' in d || 'thuhoi' in d) {
      const ch = 'xb' in d ? $$('.cms-lop input:checked', than).map(i => i.value) : [],
        tt = $('.cms-xbtt', than);
      if ('xb' in d && !ch.length && !x?.lop?.length) {
        tt.textContent = 'Hãy chọn ít nhất một lớp.';
        return;
      }
      const bo = (x?.lop || []).filter(m => !ch.includes(m));
      if (
        bo.length &&
        !confirm(
          `Gỡ bài khỏi ${bo.length} lớp? Học sinh các lớp đó không mở được bài này nữa. Bài làm đã có không bị xóa.`,
        )
      )
        return;
      t.disabled = true;
      tt.textContent = 'Đang gửi…';
      try {
        await luu();
        const m = {
          gv: u,
          tenGV: (TK.hoSo.ten || '').slice(0, 80),
          ten: nd.ten.slice(0, 120),
          cap: nd.cap,
          nd: JSON.stringify(nd),
          lop: ch,
          capNhat: serverTimestamp(),
        };
        await Promise.all(bo.map(l => deleteDoc(doc(db, 'giao_bai', l + '_s-' + id)).catch(() => {})));
        if (ch.length) await setDoc(doc(db, 'bai_xb', id), m);
        else await deleteDoc(doc(db, 'bai_xb', id));
        x = ch.length ? m : null;
        veBuoc(4, 1);
      } catch (er) {
        console.error(er);
        t.disabled = false;
        tt.textContent = 'Chưa xuất bản được: ' + (er.code || er.message);
      }
    }
  });
  $('.cms-dau .nut', k).onclick = () => {
    luu();
    xemThu(nd);
  };
  const giuLai = e => {
    if (ban) {
      luu();
      e.preventDefault();
    }
  };
  addEventListener('beforeunload', giuLai);
  don.push(() => {
    removeEventListener('beforeunload', giuLai);
    luu();
    donKhoi();
  });
  veBuoc(0);
}

export { trangSuaBai };
