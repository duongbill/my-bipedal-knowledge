// Khung web: trang chủ, lộ trình, bài học, kiểm tra, phản hồi, sổ tay, trang giáo viên.
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const app = $('#app'), DAT = 7; // số câu đúng tối thiểu trên 10 để qua bài
const vn = (x, n = 1) => (+x.toFixed(n)).toString().replace('.', ',').replace('-', '−');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').trim();
const tron = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a };
const el = (html, cls = '') => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; return d };
const nut = (t, f, c = '') => { const b = document.createElement('button'); b.type = 'button'; b.className = 'nut ' + c; b.innerHTML = t; b.onclick = f; return b };
const chu = s => s.replace(/\[\[([^|\]]+)\|([^\]]+)\]\]/g, (_, id, t) => `<button type="button" class="tn" data-tn="${id}">${t}</button>`);

/* ---------- lưu tiến độ trên máy ---------- */
const KEY = 'my-bipedal-hoc-lieu', RONG = () => ({ qua: {}, xong: {}, buoc: {}, lan: [], du: {}, ph: [], sao: [], mo: '', gv: false });
let st = RONG();
try { st = Object.assign(RONG(), JSON.parse(localStorage.getItem(KEY) || '{}')) } catch (e) {}
const luu = () => { try { localStorage.setItem(KEY, JSON.stringify(st)) } catch (e) {} dispatchEvent(new Event('tien-do-doi')) };
// Sau khi đăng nhập, tai-khoan.js gộp tiến độ từ tài khoản vào localStorage: đọc lại rồi vẽ lại trang
addEventListener('tien-do-nap', () => { try { const m = JSON.parse(localStorage.getItem(KEY) || '{}'); for (const k in st) delete st[k]; Object.assign(st, RONG(), m) } catch (e) {} di() });

/* ---------- danh sách bài ---------- */
const DS = {};
for (const b in LOTRINH) { let i = 0; DS[b] = []; LOTRINH[b].chang.forEach((c, ci) => c.bai.forEach((x, k) => { const g = x.ma && BAI[x.ma]; DS[b].push({ ...(g || x), ma: x.ma, tiet: x.tiet, id: x.ma || b + '-' + (i + 1), so: `${ci + 1}.${k + 1}`, b, ci, i: i++ }) })) }
const TATCA = Object.values(DS).flat(), tim1 = id => TATCA.find(l => l.id == id);
const mau = b => DS[b].find(l => l.ma);
// qua: đã đạt | hoc: học được | moi: vừa mở khóa | xem: chỉ có trang giới thiệu | khoa: chưa mở
function tt(l) {
 if (st.qua[l.id]) return 'qua'; if (l.di) return st.lt?.[l.di.split('/')[2]]?.qua ? 'qua' : 'hoc'; if (l.ma) return 'hoc'; const m = mau(l.b);
 if (l.i < m.i || st.gv) return 'xem'; return l.i == m.i + 1 && st.qua[m.id] ? 'moi' : 'khoa' }
const TT = { qua: 'Đã đạt', hoc: 'Học được', moi: 'Vừa mở khóa', xem: 'Đang soạn', khoa: 'Chưa mở' };
const IC = { qua: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', hoc: '<path d="M8 5.5l10 6.5-10 6.5z" fill="currentColor"/>', moi: '<path d="M8 5.5l10 6.5-10 6.5z"/>', xem: '<path d="M6 7h12M6 12h12M6 17h7"/>', khoa: '<rect x="6" y="11" width="12" height="8" rx="1.5"/><path d="M8.5 11V8a3.5 3.5 0 017 0v3"/>' };
const icon = t => `<svg class="ic ic-${t}" viewBox="0 0 24 24" aria-hidden="true">${IC[t]}</svg>`;
const lau = l => l.tiet ? l.tiet.length + ' tiết' : phut(l.phut);
const phut = m => m < 60 ? m + ' phút' : `${Math.floor(m / 60)} giờ ${m % 60 ? m % 60 + ' phút' : ''}`.trim();

/* ---------- 3D: mỗi lúc chỉ có một cảnh ---------- */
let canh3 = null;
const huy = () => { if (canh3) canh3.destroy(); canh3 = null };
function san(kind, say = '') { const d = el(`<p class="say" role="status">${say}</p>`, 'san'); d.gan = () => { huy(); canh3 = window.R3 ? R3.mount(d, kind) : null; if (!canh3) d.append(el('Chưa tải được mô hình 3D.', 'nogl')); return canh3 || { set() {} } }; return d }
function keo(ten, min, max, step, f, val, cb) {
 const d = document.createElement('label'); d.className = 'keo'; d.innerHTML = `<span>${ten}</span><output></output><input type="range" min="${min}" max="${max}" step="${step}" value="${val}">`;
 const i = $('input', d), o = $('output', d), go = () => { o.textContent = f(+i.value) }; i.oninput = () => { go(); cb(+i.value) }; go(); return d }

/* ---------- câu hỏi nhanh, gợi ý theo nấc ---------- */
const docSo = s => { s = s.trim().replace(/[−–]/g, '-').replace(/\s/g, '').replace(',', '.'); return /^-?\d*\.?\d+$/.test(s) ? +s : NaN };
const dungSo = (x, y) => Math.abs(x - y) <= Math.max(.006, Math.abs(y) * .01);
function goiY(goi) { let n = 0; const box = el('', 'goi'), b = nut('Xem gợi ý', () => { if (n < goi.length) { box.insertBefore(el(`<b>Gợi ý ${n + 1}.</b> ${goi[n++]}`), b); b.textContent = 'Xem thêm gợi ý'; b.hidden = n >= goi.length } }, 'phu nhonho'); box.append(b); return box }
function goiSo(q, input) {
 const dap = +q.so, buoc = Math.max(Math.abs(dap) * .5, 1), dau = dap < 0 ? -1 : 1;
 const giaTri = [dap, dap * 2, dap / 2, dap + dau * buoc, dap - dau * buoc, dap + dau * buoc * 2, dap - dau * buoc * 2, 0]
  .map(x => +x.toFixed(4)).reduce((a, x) => a.some(y => y === x) || (x !== +dap.toFixed(4) && dungSo(x, dap)) ? a : [...a, x], []).slice(0, 4);
 const d = el('<b>Đáp án gợi ý (demo)</b><span> — chọn để điền:</span>', 'chon chon-so'), bs = [];
 tron(giaTri).forEach(x => { const b = nut(vn(x, 4) + ' ' + q.dv, () => { input.value = vn(x, 4); bs.forEach(y => y.setAttribute('aria-pressed', y === b)) }, 'da'); b.setAttribute('aria-pressed', 'false'); bs.push(b); d.append(b) });
 input.addEventListener('input', () => bs.forEach(b => b.setAttribute('aria-pressed', 'false')));
 return d
}
function hoiNhanh(q, xong, tieude = 'Câu hỏi nhanh') {
 const d = el(`<h3>${tieude}</h3><p class="cau">${q.q}</p>`, 'hoi'), kq = el('', 'kq'); kq.setAttribute('role', 'status');
 const bao = ok => { kq.className = 'kq ' + (ok ? 'dung' : 'sai'); kq.innerHTML = ok ? '<b>Đúng.</b> ' + q.g : '<b>Chưa đúng.</b> ' + (q.goi ? 'Em mở gợi ý rồi thử lại nhé.' : 'Em thử lại nhé.'); if (ok) { $('.goi', d)?.remove(); xong() } };
 if ('so' in q) { const f = document.createElement('form'); f.className = 'dien'; f.innerHTML = `<input type="text" inputmode="decimal" autocomplete="off" aria-label="Đáp số"><span>${q.dv}</span>`; const input = $('input', f); f.append(Object.assign(nut('Trả lời', null), { type: 'submit' }));
  f.onsubmit = e => { e.preventDefault(); const x = docSo(input.value); if (isNaN(x)) { kq.className = 'kq sai'; kq.textContent = 'Em nhập một con số, ví dụ 12,5.'; return } bao(dungSo(x, q.so)) }; d.append(f, goiSo(q, input)) }
 else { const o = el('', 'chon'); tron(q.a.map((t, i) => [t, i])).forEach(([t, i]) => { const b = nut(t, () => { b.classList.add(i ? 'sai' : 'dung'); if (!i) $$('button', o).forEach(x => x.disabled = true); bao(!i) }, 'da'); o.append(b) }); d.append(o) }
 d.append(kq); if (q.goi) d.append(goiY(q.goi)); return d }

/* ---------- các khối nội dung của một phần ---------- */
// mỗi hàm nhận (khối, bài, việc) và trả về phần tử; việc() tạo một điều kiện phải xong mới sang phần tiếp
const KHOI = {
 h: k => el(chu(k.h), 'van'),
 luu: k => el(chu(k.luu), 'luuy'),
 sau: k => { const d = document.createElement('details'); d.className = 'sau'; d.innerHTML = `<summary>${k.sau}</summary><div class="van">${chu(k.h)}</div>`; return d },
 mt: (k, l) => el(`<h3>Sau bài này em có thể</h3><ul class="mt">${l.muctieu.map(m => `<li><b>${m[0]}</b><span>${m[1]}</span></li>`).join('')}</ul><p class="nho">Cần biết trước: ${l.can}. Liên hệ môn học: ${l.mon}.</p>`, 'the'),
 on: (k, l) => { const d = el('<h3>Khởi động: ôn lại 2 câu</h3>', 'the'); l.onlai.forEach((q, i) => d.append(hoiNhanh(q, () => {}, 'Câu ' + (i + 1)))); return d },
 hoi: (k, l, viec) => hoiNhanh(k.hoi, viec('Trả lời đúng câu hỏi nhanh để sang phần tiếp')),
 du(k, l, viec) {
  const truoc = k.du == 1, luuDu = st.du[l.id] || [], xong = viec(truoc ? 'Chọn dự đoán của em để bắt đầu' : 'Trả lời lại câu dự đoán để tiếp tục'), q = l.dudoan;
  const d = el(`<h3>${truoc ? 'Em dự đoán thế nào?' : 'Trở lại câu dự đoán đầu bài'}</h3><p class="cau">${q.q}</p>`, 'hoi'), o = el('', 'chon'), kq = el('', 'kq'); kq.setAttribute('role', 'status');
  const ve = () => { const v = (st.du[l.id] || [])[truoc ? 0 : 1]; if (v == null) return; $$('button', o).forEach((b, i) => { b.classList.toggle('chonroi', i == v); b.setAttribute('aria-pressed', i == v) });
   const a = st.du[l.id][0]; kq.className = 'kq'; kq.innerHTML = truoc ? 'Đã ghi lại. Cuối bài em sẽ trả lời câu này lần nữa để so sánh.' : (v == q.d ? '<b>Đúng.</b> ' : `<b>Chưa đúng.</b> Đáp án là "${q.a[q.d]}". `) + (a == null ? '' : a == v ? 'Em giữ nguyên lựa chọn ban đầu.' : `Lúc đầu em chọn "${q.a[a]}".`); xong() };
  q.a.forEach((t, i) => o.append(nut(t, () => { const v = st.du[l.id] = st.du[l.id] || [null, null]; v[truoc ? 0 : 1] = i; luu(); ve() }, 'da'))); d.append(o, kq); ve(); return d },
 mau(k) { const d = el(`<h3>Đề bài</h3><p>${k.mau.de}</p><ol class="buocgiai"></ol>`, 'the'); let n = 0; const o = $('ol', d), b = nut('', () => { const [t, x] = k.mau.b[n++]; const li = document.createElement('li'); li.innerHTML = `<b>${t}</b><span>${x}</span>`; o.append(li); ten() }, 'phu'), ten = () => { b.hidden = n >= k.mau.b.length; b.textContent = n ? 'Bước tiếp theo' : 'Xem bước đầu tiên' }; ten(); d.append(b); return d },
 canh(k) {
  const d = el('', 'thinghiem'), s = san(k.canh, k.say), bang = el('', 'bang'); d.append(s, bang); let c;
  if (k.keo) { const v = {}; k.keo.forEach(([key, ten, a, b, st, f, val]) => { v[key] = val; bang.append(keo(ten, a, b, st, f, val, x => { v[key] = x; c.set({ [key]: x }) })) }); if (k.nut) bang.append(nut(k.nut, () => c.set({ push: 1 }))); d.sau = () => { c = s.gan(); c.set(v) } }
  else if (k.lai) { // học sinh tự làm bộ não
   let S = 0, W = 0, n = 0, T = 0, het = false; const K = { v: 1, b: .7, e: .2 }, info = el('', 'so4'), nk = el('', 'nho');
   const ve = () => { info.innerHTML = `<div><span>Tốc độ</span><b>${S} / 4</b></div><div class="${W > 3 ? 'nong' : ''}"><span>Chao đảo</span><b>${W} / 6</b></div><div><span>Bước</span><b>${n} / 20</b></div><div><span>Tổng điểm</span><b>${vn(T, 2)}</b></div>` };
   const lam = a => { const r = RL.step(S, W, a), p = RL.reward(r[0], r[1], r[2], K); S = r[0]; W = r[1]; n++; T += p; c.set({ s: S, w: W, fall: r[2] }); nk.textContent = `Bước này ${p < 0 ? 'bị trừ ' + vn(-p, 2) : 'được cộng ' + vn(p, 2)} điểm.` + (r[2] ? ' Robot ngã, lượt chơi kết thúc.' : n >= 20 ? ' Hết 20 bước.' : ''); het = r[2] || n >= 20; bs.forEach(b => b.disabled = het); if (r[2]) W = 6; ve() };
   const bs = ['Chậm lại', 'Giữ nguyên', 'Nhanh lên'].map((t, a) => nut(t, () => lam(a), 'phu')), lai = nut('Chơi lại', () => { S = W = n = T = 0; bs.forEach(b => b.disabled = false); nk.textContent = ''; c.set({ s: 0, w: 0 }); ve() }), h = el('', 'hang'); h.append(...bs, lai); bang.append(info, h, nk); ve(); d.sau = () => { c = s.gan() } }
  else if (k.hoc) { const o = el('<p class="nho">Chưa huấn luyện lần nào.</p>', 'cuon'), h = el('', 'hang'), ds = []; [50, 500, 20000].forEach(e => h.append(nut('Tập ' + e.toLocaleString('vi-VN').replace(/\./g, ' ') + ' lần', () => { const r = RL.train({ v: 1, b: .7, e: .2 }, e), t = RL.test(r.Q); c.set({ Q: r.Q }); ds.unshift([e, t]); o.innerHTML = `<table><thead><tr><th>Số lần tập</th><th>Tốc độ</th><th>Tỉ lệ ngã</th></tr></thead><tbody>${ds.slice(0, 5).map(x => `<tr><td>${x[0]}</td><td>${vn(x[1].speed * 100, 0)} %</td><td>${vn(x[1].fall * 100, 0)} %</td></tr>`).join('')}</tbody></table>` }, 'phu'))); bang.append(h, o); d.sau = () => { c = s.gan() } }
  return d },
 cham() { // so điểm của ba cách làm khi đổi trọng số
  const TEN = ['Đứng yên', 'Đi vừa phải', 'Chạy hết sức'], K = { v: 1, b: .7, e: .2 }, d = el('', 'the cham');
  const tk = [0, 2, 4].map(m => { let v = 0, c = 0, e = 0, f = 0, n = 0; for (let i = 0; i < 600; i++) { let s = 0, w = 0; for (let t = 0; t < 60; t++) { const r = RL.step(s, w, s < m ? 2 : 1); s = r[0]; w = r[1]; n++; v += s / 4; c += w / 12; e += s * s / 16; if (r[2]) { f++; break } } } return [v / n, c / n + 14 * f / n, e / n] });
  const o = el('', 'thanh'); o.setAttribute('role', 'status'); const ve = () => { const p = tk.map(x => K.v * x[0] - K.b * x[1] - K.e * x[2]), M = Math.max(.3, ...p.map(Math.abs)), b = p.indexOf(Math.max(...p)); o.innerHTML = p.map((x, i) => `<div class="${i == b ? 'nhat' : ''}"><span>${TEN[i]}</span><i><em class="${x < 0 ? 'am' : ''}" style="width:${Math.abs(x) / M * 50}%"></em></i><b>${vn(x, 2)}</b></div>`).join('') + `<p class="nho">Điểm trung bình mỗi bước. Đang có điểm cao nhất: <b>${TEN[b]}</b>.</p>` };
  [['v', 'w₁ · tốc độ'], ['b', 'w₂ · chao đảo và ngã'], ['e', 'w₃ · năng lượng']].forEach(([k, t]) => d.append(keo(t, 0, 2, .1, vn, K[k], x => { K[k] = x; ve() }))); d.append(o); ve(); return d },
 lab(k, l, viec) { const n = viec('Hoàn thành ít nhất 1 thử thách để sang phần tiếp'); return LAB[k.lab](k.thu, n, 'Ghi số liệu') }
};

/* ---------- phòng thí nghiệm: dùng cho cả bài học lẫn nhiệm vụ kiểm tra ---------- */
function khungLab(kind, thu, xong, cot, doc, vao) {
 const d = el('', 'thinghiem lab'), s = san(kind), bang = el('', 'bang'), ds = el(`<ol class="thu">${thu.map(t => `<li><span>${t.t}</span></li>`).join('')}</ol>`), bg = el('', 'cuon'), rows = [], dat = new Set();
 thu.forEach((t, i) => { if (t.goi) $$('.thu li', ds)[i].append(goiY(t.goi)) });
 const ghi = r => { rows.unshift(r); bg.innerHTML = `<table><thead><tr>${cot.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.slice(0, 6).map(r => `<tr>${doc(r).map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  let moi = 0; thu.forEach((t, i) => { if (!dat.has(i) && t.ok(r)) { dat.add(i); moi = 1; const li = $$('.thu li', ds)[i]; li.classList.add('xong'); $('.goi', li)?.remove(); xong(i) } }); tb.className = 'kq ' + (moi ? 'dung' : ''); tb.textContent = moi ? 'Đạt yêu cầu. Số liệu đã ghi vào bảng.' : dat.size == thu.length ? 'Đã ghi số liệu.' : 'Đã ghi số liệu, chưa đạt thêm yêu cầu nào.' };
 const tb = el('', 'kq'); tb.setAttribute('role', 'status'); d.append(s, bang, ds, bg); vao(bang, ghi, s, d); bang.append(tb); return d }
const LAB = {
 moment(thu, xong, tenNut) { return khungLab('moment', thu, xong, ['Khối lượng', 'Đùi', 'Góc chùng', 'Moment M'], r => [vn(r.m) + ' kg', vn(r.L, 2) + ' m', r.th + '°', `<b class="${r.M > 11.2 ? 'do' : ''}">${vn(r.M)} N·m</b>`], (bang, ghi, s, d) => {
   const v = { m: 8.4, L: .2, th: 20 }; let c; const up = k => x => { v[k] = x; c.set(v) };
   bang.append(keo('Khối lượng phải đỡ', 4, 14, .2, x => vn(x) + ' kg', v.m, up('m')), keo('Chiều dài đùi', .1, .3, .01, x => vn(x, 2) + ' m', v.L, up('L')), keo('Góc chùng của đùi', 0, 75, 1, x => x + '°', v.th, up('th')), nut(tenNut, () => ghi({ ...v, M: 10 * v.m * v.L * Math.sin(v.th * Math.PI / 180) }))); d.sau = () => { c = s.gan(); c.set(v) } }) },
 thuong(thu, xong, tenNut) { return khungLab('thuong', thu, xong, ['w₁', 'w₂', 'w₃', 'Tốc độ', 'Tỉ lệ ngã'], r => [vn(r.w[0]), vn(r.w[1]), vn(r.w[2]), vn(r.v, 0) + ' %', `<b class="${r.f > 10 ? 'do' : ''}">${vn(r.f, 0)} %</b>`], (bang, ghi, s, d) => {
   const v = [0, 0, 0]; let c; const g = el('', 'dothi');
   ['w₁ · tốc độ', 'w₂ · chao đảo và ngã', 'w₃ · năng lượng'].forEach((t, i) => bang.append(keo(t, 0, 2, .1, vn, v[i], x => v[i] = x)));
   bang.append(nut(tenNut == 'Ghi số liệu' ? 'Huấn luyện và ghi số liệu' : 'Huấn luyện và ' + tenNut.toLowerCase(), () => { const r = RL.train({ v: v[0], b: v[1], e: v[2] }), t = RL.test(r.Q); c.set({ Q: r.Q }); const a = Math.min(...r.hist), b = Math.max(...r.hist), y = x => 56 - (b - a < 1e-9 ? .5 : (x - a) / (b - a)) * 52;
    g.innerHTML = `<p class="nho">Điểm trung bình qua 20 000 lần tập, từ ${vn(r.hist[0])} đến ${vn(r.hist[49])}</p><svg viewBox="0 0 196 60" preserveAspectRatio="none" role="img" aria-label="Đường học của robot"><polyline points="${r.hist.map((x, i) => i * 4 + ',' + y(x).toFixed(1)).join(' ')}"/></svg>`; ghi({ w: [...v], v: t.speed * 100, f: t.fall * 100 }) }), g); d.sau = () => { c = s.gan() } }) }
};

/* ---------- bài kiểm tra ---------- */
const daHoi = {}; // câu đã gặp ở lần trước, ưu tiên đổi câu khác
function layDe(l) {
 const cu = daHoi[l.id] = daHoi[l.id] || new Set(), ra = [];
 l.kt.so.forEach((n, m) => { const kho = l.kt.cau.filter(c => c.m == m), moi = tron(kho.filter(c => !cu.has(c))), lai = tron(kho.filter(c => cu.has(c))); const lay = [...moi, ...lai].slice(0, n); kho.forEach(c => cu.delete(c)); lay.forEach(c => { cu.add(c); ra.push(c.sinh ? { ...c.sinh(), m } : c) }) });
 return ra }
function kiemTra(l, xongKT) {
 const w = el('', 'kt'), lan = st.lan.filter(x => x.id == l.id), dqua = st.qua[l.id];
 const gt = () => { w.innerHTML = `<div class="the"><h3>Bài kiểm tra để qua bài</h3><ul><li>10 câu: 9 câu hỏi và 1 nhiệm vụ trên mô hình 3D.</li><li>Đạt từ <b>${DAT}/10</b> và hoàn thành nhiệm vụ 3D thì bài tiếp theo mở khóa.</li><li>Chưa đạt thì được làm lại, câu hỏi sẽ đổi.</li></ul>${lan.length ? `<p class="nho">Các lần trước: ${lan.slice(-5).map(x => x.diem + '/10').join(', ')}.</p>` : ''}${dqua ? `<p class="nho">Em đã đạt bài này với ${dqua}/10.</p>` : ''}</div>`; w.append(nut(lan.length ? 'Làm lại với đề mới' : 'Bắt đầu làm bài', lam)); };
 function lam() {
  const de = layDe(l).map(q => q.a ? { ...q, td: tron(q.a.map((_, i) => i)) } : q), nv = l.kt.nv[lan.length % l.kt.nv.length]; let nvXong = false; w.innerHTML = '';
  const f = document.createElement('form'); f.noValidate = true; f.innerHTML = de.map((q, i) => `<fieldset id="cau${i}"><legend>Câu ${i + 1}</legend><p class="cau">${q.q}</p>${q.a ? q.td.map(j => `<label class="lc"><input type="radio" name="c${i}" value="${j}"><span>${q.a[j]}</span></label>`).join('') : `<div class="dien"><input type="text" inputmode="decimal" autocomplete="off" name="c${i}" aria-label="Đáp số câu ${i + 1}"><span>${q.dv}</span></div>`}</fieldset>`).join('') + '<fieldset id="cau9"><legend>Câu 10: nhiệm vụ trên mô hình 3D</legend></fieldset>';
  de.forEach((q, i) => { if (!q.a) $("#cau" + i, f).append(goiSo(q, f.elements['c' + i])) });
  const lab = LAB[l.ma == 'moment' ? 'moment' : 'thuong']([{ t: nv.t, ok: nv.ok }], () => { nvXong = true }, 'Kiểm tra mô hình'); $("#cau9", f).append(lab);
  const bao = el('', 'kq'); bao.setAttribute('role', 'status'); f.append(bao, Object.assign(nut('Nộp bài', null), { type: 'submit' })); w.append(f); lab.sau(); w.scrollIntoView({ block: 'start' });
  f.onsubmit = e => { e.preventDefault(); const tl = de.map((q, i) => q.a ? (f.elements['c' + i].value === '' ? null : +f.elements['c' + i].value) : isNaN(docSo(f.elements['c' + i].value)) ? null : docSo(f.elements['c' + i].value)), thieu = tl.findIndex(x => x == null);
   if (thieu >= 0) { bao.className = 'kq sai'; bao.textContent = `Câu ${thieu + 1} chưa có câu trả lời hợp lệ.`; $("#cau" + thieu, f).scrollIntoView({ block: 'center' }); f.elements['c' + thieu].focus?.(); return }
   if (!nvXong && !bao.dataset.hoi) { bao.dataset.hoi = 1; bao.className = 'kq sai'; bao.textContent = 'Nhiệm vụ 3D chưa hoàn thành nên bài sẽ không đạt. Em làm tiếp nhiệm vụ, hoặc bấm "Nộp bài" lần nữa để nộp luôn.'; return }
   cham(de, tl, nvXong) } }
 function cham(de, tl, nv) {
  huy(); const ok = de.map((q, i) => q.a ? tl[i] === 0 : dungSo(tl[i], q.so)), diem = ok.filter(Boolean).length + (nv ? 1 : 0), dat = diem >= DAT && nv, muc = !dat ? 'Chưa đạt' : diem == 7 ? 'Đạt' : diem == 8 ? 'Khá' : 'Tốt';
  const theo = l.muctieu.map((_, m) => { const x = ok.filter((_, i) => de[i].m == m); return x.filter(Boolean).length / x.length });
  const ban = { id: l.id, diem, muc, t: Date.now(), mt: theo.map(x => Math.round(x * 100)) }; st.lan.push(ban); lan.push(ban); if (dat) st.qua[l.id] = Math.max(st.qua[l.id] || 0, diem); luu();
  const ke = DS[l.b][l.i + 1]; w.innerHTML = `<div class="the ketqua ${dat ? 'dat' : 'chua'}" tabindex="-1"><p class="diem">${diem}<small>/10</small></p><div><h3>${muc}</h3><p>${dat ? `Em đã chinh phục bài này. Bài "${ke.ten}" vừa mở khóa.<br><a href="#/lo-trinh/${l.b}">Robot của em có thêm ${LOTRINH[l.b].lap[l.ci][1]}</a>` : diem >= DAT ? 'Em đủ điểm câu hỏi nhưng chưa hoàn thành nhiệm vụ 3D.' : `Cần ít nhất ${DAT} câu đúng. Em xem lại các phần dưới đây rồi làm đề mới nhé.`}</p></div>${dat ? anhTG('b', '') : ''}</div>
   <h3>Kết quả theo mục tiêu</h3><ul class="theo">${l.muctieu.map((m, i) => `<li><span>${m[2]}</span><i><em style="width:${theo[i] * 100}%"></em></i><b>${Math.round(theo[i] * 100)} %</b>${theo[i] < .99 ? `<a href="#/bai/${l.id}/${m[3] + 1}">Xem lại: ${l.phan[m[3]].ten}</a>` : '<span class="vung">Đã vững</span>'}</li>`).join('')}</ul>
   <h3>Từng câu</h3><ol class="chitiet">${de.map((q, i) => `<li class="${ok[i] ? 'dung' : 'sai'}"><p>${q.q}</p><p class="nho"><b>${ok[i] ? 'Đúng.' : 'Chưa đúng.'}</b> Em trả lời: ${q.a ? q.a[tl[i]] : vn(tl[i], 4) + ' ' + q.dv}.${dat ? ' ' + q.g : ''}</p></li>`).join('')}<li class="${nv ? 'dung' : 'sai'}"><p>Nhiệm vụ trên mô hình 3D</p><p class="nho"><b>${nv ? 'Hoàn thành.' : 'Chưa hoàn thành.'}</b></p></li></ol>${dat ? '' : '<p class="nho">Lời giải chi tiết hiện ra khi em đạt, để lần làm lại vẫn là tự em nghĩ.</p>'}`;
  const h = el('', 'hang'); if (!dat) h.append(nut('Làm lại với đề mới', lam)); w.append(h); if (dat) xongKT(); veBen(l); $('.ketqua', w).focus({ preventScroll: true }); w.scrollIntoView({ block: 'start' }) }
 gt(); return w }

/* ---------- phản hồi theo thang 1–5 ---------- */
function phanHoi(l) {
 const f = document.createElement('form'); f.className = 'ph'; f.innerHTML = `<div class="the"><p>Phần này <b>không tính điểm</b> và không ghi tên. Em chọn đúng cảm nhận của mình nhé.</p><p class="nho">1 = ${THANGDO[0].toLowerCase()}, 5 = ${THANGDO[4].toLowerCase()}</p></div>` + PHANHOI.map(([k, t], i) => `<fieldset><legend>${i + 1}. ${t}</legend><div class="thang">${THANGDO.map((x, j) => `<label title="${x}"><input type="radio" name="${k}" value="${j + 1}" aria-label="${j + 1}: ${x}"><span>${j + 1}</span></label>`).join('')}</div></fieldset>`).join('') + '<label class="ykien"><b>Điều em còn thắc mắc hoặc muốn góp ý</b> (không bắt buộc)<textarea name="yk" rows="3" maxlength="500"></textarea></label>';
 const bao = el('', 'kq'); bao.setAttribute('role', 'status'); f.append(bao, Object.assign(nut('Gửi phản hồi', null), { type: 'submit' }));
 f.onsubmit = e => { e.preventDefault(); const v = PHANHOI.map(([k]) => +f.elements[k].value); const t = v.indexOf(0); if (t >= 0) { bao.className = 'kq sai'; bao.textContent = `Em chưa chọn câu ${t + 1}.`; return }
  st.ph.push({ id: l.id, v, yk: f.elements.yk.value.trim(), t: Date.now() }); luu(); const yeu = v[0] <= 2 || v[1] <= 2, ke = DS[l.b][l.i + 1], d = el(`<h3>Cảm ơn em đã phản hồi</h3><p>${yeu ? `Em cho biết mình chưa thật vững. Nên xem lại <a href="#/bai/${l.id}/5">Ví dụ giải mẫu</a> và hỏi thầy cô phần còn vướng.` : 'Ý kiến này giúp bài học tốt hơn cho các bạn sau.'}</p>`, 'the');
  if (st.qua[l.id] || st.gv) d.append(Object.assign(document.createElement('a'), { className: 'nut', href: `#/bai/${ke.id}`, textContent: 'Sang bài tiếp theo' })); f.replaceWith(d) };
 return f }

/* ---------- trang bài học ---------- */
const tenPhan = l => [...l.phan.map(p => p.ten), 'Kiểm tra', 'Phản hồi'];
const dsBai = (b, cur) => LOTRINH[b].chang.map((c, ci) => { const x = DS[b].filter(l => l.ci == ci); return `<section><h2>${cur ? '' : `<img src="anh/chang/${c.anh}.webp" alt="" width="960" height="540" loading="lazy">`}<span>${ci + 1}. ${c.ten}</span><small>${x.filter(l => st.qua[l.id]).length}/${x.length} bài đạt</small></h2>${cur ? '' : `<p class="ht-tt">${c.robot || '<b>Robot lúc này:</b> ' + HANHTRINH[ci].robot}</p>`}${x.map(l => { const t = tt(l), noi = `${icon(t)}<span>${l.so} ${l.ten}<small>${l.loai}, ${lau(l)}${t == 'hoc' ? '' : '. ' + TT[t]}</small>${l.di && !cur ? `<small class="kt-nho">Kiến thức: ${KIENTHUC.KT[l.di.split('/')[2]].ten}</small>` : ''}</span>`, me = cur && cur.id == l.id; return (t == 'khoa' ? `<div class="bai khoa">${noi}</div>` : `<a class="bai ${me ? 'dang' : ''}" ${me ? 'aria-current="page"' : ''} href="#/bai/${l.id}">${noi}</a>`) + (me && l.ma ? `<ol class="phan">${tenPhan(l).map((p, i) => { const mo = moPhan(l, i), cls = `${i == cur.p ? 'dang' : ''} ${(st.xong[l.id] || []).includes(i) ? 'roi' : ''}`; return `<li class="${cls}">${mo ? `<a href="#/bai/${l.id}/${i + 1}" ${i == cur.p ? 'aria-current="step"' : ''}>${p}</a>` : `<span>${p}</span>`}</li>` }).join('')}</ol>` : '') }).join('')}${cur ? '' : (THUCHANH[b][ci] || []).map(id => { const x = BAILT.find(y => y.id == id), r = st.lt?.[id]?.qua; return `<a class="bai" href="#/lap-trinh/${id}">${icon(r ? 'qua' : 'hoc')}<span>Bài thêm: ${x.ten}<small>Lập trình${r ? '. Đã đạt' : ''}</small><small class="kt-nho">Kiến thức: ${KIENTHUC.KT[id].ten}</small></span></a>` }).join('')}</section>` }).join('');
const moPhan = (l, i) => st.gv || !!st.qua[l.id] || i == 0 || (st.xong[l.id] || []).includes(i - 1);
const anhChang = l => LOTRINH[l.b].chang[l.ci].anh, anhBai = l => el(`<img src="anh/chang/${anhChang(l)}.webp" alt="" width="960" height="540">`, 'bia');
// hai nhân vật tác giả: a giơ ngón cái (dẫn bài THCS), b giơ hai ngón (dẫn bài THPT)
const TG = { a: ['tac-gia-a.webp', 648, 'Nhân vật tác giả đeo kính, giơ ngón tay cái'], b: ['tac-gia-b.webp', 777, 'Nhân vật tác giả tóc xoăn, giơ hai ngón tay'] };
const anhTG = (n, alt = TG[n][2]) => `<img src="anh/${TG[n][0]}" alt="${alt}" width="${TG[n][1]}" height="1000">`;
// trang truyện tranh mở bài: ba khung kể chuyện, khung thứ tư là câu dự đoán
function truyen(l, viec) {
 const t = l.truyen, c = t.canh, bong = x => `<p class="bong">${x}</p>`, d = el(`<section class="k k1"><h2>${t.ten}</h2>${bong(t.mo[1])}${anhTG(t.mo[0])}</section>
  <section class="k k2"><p class="ke">${c.ke}</p><img class="${c.kieu}" src="anh/${c.anh}" alt="${c.alt}"><b class="am">${c.am}</b></section>
  <section class="k k3">${bong(t.sau[1])}${anhTG(t.sau[0])}</section>
  <section class="k k4"><img src="anh/chang/${anhChang(l)}.webp" alt="" width="960" height="540"></section>`, 'trang'); $('.k4', d).append(KHOI.du({ du: 1 }, l, viec));
 const w = el('', 'truyen'); w.append(d); return w }
let dangO = 0;
const veBen = l => { const a = $('.ben nav'); if (a) a.innerHTML = dsBai(l.b, { ...l, p: dangO }) };
function trangBai(id, p) {
 const l = tim1(id); if (!l) return trangChu(); const lt = LOTRINH[l.b], t = tt(l);
 if (t == 'khoa') { const m = mau(l.b); app.innerHTML = `<div class="hep"><h1>${l.ten}</h1><div class="the"><p>Bài này chưa mở. Em cần đạt bài kiểm tra của bài trước.</p><a class="nut" href="#/bai/${m.id}">Đến bài "${m.ten}"</a></div></div>`; return }
 const co = !!l.ma, P = co ? tenPhan(l) : []; p = co ? Math.max(0, Math.min(P.length - 1, p)) : 0; if (co && !moPhan(l, p)) { p = (st.xong[l.id] || []).length ? Math.max(...st.xong[l.id]) + 1 : 0; history.replaceState(null, '', `#/bai/${id}/${p + 1}`) }
 dangO = p; if (co) { st.mo = `#/bai/${id}/${p + 1}`; luu() }
 app.innerHTML = `<div class="lop"><article class="noi"><p class="duong"><a href="#/lo-trinh/${l.b}">${lt.bac}: ${lt.ten}</a> / Bài ${l.so}${l.buoc ? ` / <a href="#/hoc/${l.id}">Học từng bước</a>` : ''}</p><h1>${co ? P[p] : l.ten}</h1>${co ? `<p class="phu1">${l.ten}. Phần ${p + 1} trên ${P.length}</p><div class="tien" aria-hidden="true">${P.map((_, i) => `<i class="${i < p ? 'a' : i == p ? 'b' : ''}"></i>`).join('')}</div>` : ''}<div class="than"></div></article><aside class="ben" id="ben"><header><b>Nội dung lộ trình</b><button type="button" class="nut phu nhonho dong">Đóng</button></header><nav aria-label="Các bài trong lộ trình">${dsBai(l.b, { ...l, p })}</nav></aside></div>
 <footer class="day"><button type="button" class="nut phu moben">Mục lục</button><p class="nhac" role="status"></p><a class="nut phu lui">Phần trước</a><button type="button" class="nut tiep">Phần tiếp</button></footer>`;
 const than = $('.than'), tiep = $('.tiep'), nhac = $('.nhac'), lui = $('.lui'), ben = $('.ben');
 $('.moben').onclick = () => ben.classList.toggle('mo'); $('.dong').onclick = () => { ben.classList.remove('mo'); $('.moben').focus() };
 $('.bai.dang', ben)?.scrollIntoView({ block: 'nearest' }); scrollTo(0, 0);
 if (!co) { // bài chưa soạn: chỉ có trang giới thiệu, kèm 2 câu ôn bài trước nếu có
  const tr = DS[l.b][l.i - 1]; than.append(anhBai(l), el(`<h3>Mục tiêu</h3><p>${l.mt}</p><p class="nho">Thời lượng dự kiến ${lau(l)}. Hình thức: ${l.loai}. Cần biết trước: ${l.can}.</p>`, 'the'), l.di ? el(`<h3>Học kiến thức rồi lập trình robot</h3><p>Bài gồm ba bước: học kiến thức "${KIENTHUC.KT[l.di.split('/')[2]].ten}", viết chương trình, rồi đúc kết bằng số robot đo được.</p><a class="nut" href="${l.di}">${t == 'qua' ? 'Đã đạt. Mở lại bài' : 'Mở bài lập trình'}</a>`, 'the') : el(`Bài này đang được soạn.${l.tl ? ` Trong lúc chờ, em có thể đọc <a href="#/tai-lieu/${l.tl}">mục ${l.tl.split('-')[0]} của giáo trình</a>.` : ''}`, 'luuy')); if (l.tiet) than.append(el(`<h3>Từng tiết học gì</h3>${dsTiet(l.tiet)}`, 'the'));
  if (tr?.ma) { const d = el(`<h3>Khởi động: ôn lại bài "${tr.ten}"</h3>`, 'the'); tron(tr.kt.cau.filter(c => c.a)).slice(0, 2).forEach((q, i) => d.append(hoiNhanh(q, () => {}, 'Câu ' + (i + 1)))); than.append(d) }
  lui.href = `#/lo-trinh/${l.b}`; lui.textContent = 'Về lộ trình'; tiep.textContent = l.di ? 'Mở bài lập trình' : `Đến bài mẫu ${mau(l.b).so}`; tiep.onclick = () => location.hash = l.di || `#/bai/${mau(l.b).id}`; return }
 if (p) lui.href = `#/bai/${id}/${p}`; else { lui.href = `#/lo-trinh/${l.b}`; lui.textContent = 'Về lộ trình' }
 const cho = new Set(), viec = ten => { const o = { ten }; cho.add(o); return () => { cho.delete(o); cap() } };
 const ghi = () => { const x = st.xong[id] = st.xong[id] || []; if (!x.includes(p)) { x.push(p); luu(); veBen(l) } };
 const cap = () => { const xong = !cho.size, duoc = xong || st.gv || (st.xong[id] || []).includes(p); if (xong) ghi(); tiep.disabled = !duoc; nhac.textContent = duoc ? '' : [...cho][0].ten };
 tiep.onclick = () => location.hash = `#/bai/${id}/${p + 2}`;
 if (!p) than.append(truyen(l, viec)); if (p < l.phan.length) { l.phan[p].nd.forEach(k => { const x = KHOI[Object.keys(k).find(a => KHOI[a])](k, l, viec); than.append(x); if (x.sau) x.sau() }); cap() }
 else if (p == l.phan.length) { const v = viec(`Cần đạt ${DAT}/10 và xong nhiệm vụ 3D để qua bài`); than.append(kiemTra(l, v)); tiep.textContent = 'Gửi phản hồi'; if (st.qua[id]) v(); else cap() }
 else { than.append(phanHoi(l)); const ke = DS[l.b][l.i + 1]; tiep.textContent = 'Bài tiếp theo'; tiep.disabled = tt(ke) == 'khoa'; tiep.onclick = () => location.hash = `#/bai/${ke.id}` } }

/* ---------- trang chủ, trang lộ trình ---------- */
function sanThu() {
 const s = san('day'), g = $('#gap'), loi = $('.binh p'); $('.hero').prepend(s); const c = s.gan();
 g.oninput = () => { const u = g.value / 100; c.set({ u }); $('.thu-tay output').textContent = u < .15 ? 'đứng thẳng' : u < .6 ? 'hơi chùng' : 'chùng sâu'; $('.gang i').style.transform = `scaleX(${.06 + .9 * Math.sin(.08 + u * .85) / Math.sin(.93)})` }; g.oninput();
 [['Đẩy nhẹ', 3], ['Đẩy vừa', 4.1], ['Đẩy mạnh', 6.5]].forEach(([t, J]) => $('.cu-day').append(nut(t, () => { const u = g.value / 100;
  c.set({ J, xong: vung => { loi.innerHTML = vung ? (J < 4 ? 'Nhẹ quá, robot chưa hề gì. Đẩy mạnh hơn xem!' : 'Đứng vững rồi! Nhưng gối phải gắng hơn hẳn. <a href="#/bai/moment">Tìm hiểu vì sao</a>') : J > 5 ? 'Mạnh thế này thì robot phải bước chân ra đỡ mới kịp!' : u > .5 ? 'Suýt được! Chùng sâu thêm chút nữa xem.' : 'Ngã mất rồi! Cho robot chùng gối xuống rồi đẩy lại xem.' } }) }))) }
const manHep = matchMedia('(max-width:720px) and (min-height:501px),(max-width:720px) and (orientation:portrait)'); manHep.addEventListener('change', () => { if (document.body.dataset.trang == 'lo-trinh') di() });
// trạng thái một chặng: qua khi mọi bài đã soạn trong chặng đều đạt
function ttChang(b, ci) { const x = DS[b].filter(l => l.ci == ci), co = x.filter(l => l.ma || l.di); if (co.length && co.every(l => tt(l) == 'qua')) return 'qua'; const t = x.map(tt); return ['hoc', 'moi', 'xem'].find(k => t.includes(k)) || 'khoa' }
function banDo(b) {
 const L = LOTRINH[b], dg = L.chang.slice(0, HANHTRINH.length), n = dg.length, hep = manHep.matches, [W, H] = hep ? [360, 860] : [1200, 690], T = dg.map((_, i) => ttChang(b, i)); // phần mở rộng không vẽ trên bản đồ
 const D = hep ? 'M-10,190 C120,145 300,135 285,275 S75,310 85,450 S300,515 275,630 S120,710 150,870' : 'M-20,560 C110,600 190,560 230,450 S330,190 500,210 S640,500 800,490 S960,250 1110,190 S1200,170 1230,160';
 let nay = T.findIndex(t => t == 'hoc' || t == 'moi'); if (nay < 0) nay = Math.max(0, T.lastIndexOf('qua'));
 const d = el(`<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><path fill="#fdd26b" d="M0,0H${W}V${H * .3}C${W * .75},${H * .42} ${W * .6},${H * .08} ${W * .36},${H * .2}S${W * .1},${H * .3} 0,${H * .42}Z"/><path fill="#f7a41f" d="M0,${H}V${H * .9}C${W * .2},${H * .98} ${W * .35},${H * .66} ${W * .55},${H * .84}S${W * .85},${H * .6} ${W},${H * .68}V${H}Z"/><path fill="#e05f1c" d="M${W * .6},${H}C${W * .75},${H * .86} ${W * .9},${H * .84} ${W},${H * .86}V${H}Z"/>
 <g fill="none"><path d="${D}" stroke="#d9861a" stroke-width="${hep ? 44 : 66}" transform="translate(0,9)"/><path class="mat" d="${D}" stroke="#12304b" stroke-width="${hep ? 40 : 62}"/><path d="${D}" stroke="#fdf6e6" stroke-width="${hep ? 3 : 4}" stroke-dasharray="20 18"/></g></svg>`, 'bando');
 const p = $('.mat', d), dai = p.getTotalLength(), f = i => hep ? .15 + .74 * i / (n - 1) : .17 + .7 * i / (n - 1), dat = (e, t) => { const q = p.getPointAtLength(dai * t); e.style.left = q.x / W * 100 + '%'; e.style.top = q.y / H * 100 + '%' };
 dg.forEach((c, i) => { const k = document.createElement('button'); k.type = 'button'; k.className = `tram tram-${T[i]}${i == nay ? ' nay' : ''}`; k.innerHTML = `<span><img src="anh/chang/${c.anh}.webp" alt="" width="960" height="540"></span><b>${icon(T[i])}${c.ten}</b>`; k.setAttribute('aria-label', `Chặng ${i + 1}: ${c.ten}. ${TT[T[i]]}`); if (i == nay) k.setAttribute('aria-current', 'step');
  k.onclick = () => $$('.ds section')[i].scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block: 'start' }); dat(k, f(i)); d.append(k) });
 const bot = el('', 'bot'); bot.innerHTML = '<img src="anh/robot-that.webp" alt="" width="551" height="952">'; d.append(bot);
 // robot đi từ đầu đường tới chặng đang học
 let t0 = 0; const ms = 700 + nay * 500, di1 = t => { t0 = t0 || t; const k = matchMedia('(prefers-reduced-motion:reduce)').matches ? 1 : Math.min(1, (t - t0) / ms), e = k * k * (3 - 2 * k); dat(bot, .02 + (f(nay) - .02) * e); bot.style.transform = `translate(-50%,${-165 + (1 - e) * 72}%) rotate(${k < 1 ? Math.sin(t / 45) * 4 : 0}deg)`; if (k < 1 && d.isConnected) requestAnimationFrame(di1) };
 dat(bot, .02); requestAnimationFrame(di1); return { d, T } }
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
 sanThu() }
function trangLT(b) {
 const L = LOTRINH[b]; if (!L) return trangChu(); const d = DS[b], q = d.filter(l => tt(l) == 'qua').length, co1 = d.filter(l => l.ma || l.di), ke = co1.find(l => tt(l) != 'qua'), con = d.length - co1.length;
 app.innerHTML = `<div class="dau-lt"><p class="duong"><a href="#/lo-trinh">Chương trình học</a> / ${L.bac}</p><h1>${L.bac}: ${L.ten}</h1><p class="phu1">${L.mota}</p><div class="doi"><section class="xuong" aria-label="Robot của em"><div><h2></h2><p>${!ke ? 'Em đã đạt mọi bài của cấp này.' : L.lap[ke.ci] ? `Đạt hết các bài trong chặng "${L.chang[ke.ci].ten}" để lắp ${L.lap[ke.ci][1]}.` : 'Robot đã lắp xong. Em học tiếp phần mở rộng.'}</p><i class="vach"><em style="width:${q / d.length * 100}%"></em></i><p>Đã đạt ${q}/${d.length} bài</p><a class="nut" href="${ke ? ke.di || '#/bai/' + ke.ma : '#/san-choi'}">${ke ? `Học bài ${ke.so}` : 'Lái robot ở sân chơi'}</a></div></section></div></div>
 <div class="khoa2"><div><h2>Nội dung</h2><p class="nho">${HANHTRINH.length} chặng${L.chang.length > HANHTRINH.length ? ' và phần mở rộng' : ''}, ${d.length} bài. Năm chặng dạy trong ${KEHOACH[b].tong} tiết. <a href="#/ke-hoach/${b}">Xem kế hoạch từng tiết</a></p><nav class="ds" aria-label="Các bài trong lộ trình">${dsBai(b)}</nav></div>
 <aside class="the"><h2>Sau lộ trình này em có thể</h2><ul class="dat">${L.dat.map(x => `<li>${x}</li>`).join('')}</ul><p class="nho">${L.trinhdo}. Liên hệ: ${L.mon}. ${con ? `Có ${co1.length} bài học được trên web, ${con} bài đang soạn.` : `Cả ${d.length} bài đều học được trên web.`}</p></aside></div>`;
 const bd = banDo(b), co = L.lap.filter((_, i) => bd.T[i] == 'qua'), s = san('lap'); $('.doi').prepend(bd.d); $('.xuong h2').textContent = `Robot của em: ${co.length}/${L.lap.length} phần`; $('.xuong').prepend(s); s.gan().set({ co: co.flatMap(x => x[0]) }); scrollTo(0, 0) }

/* ---------- sổ tay ---------- */
let qSo = '', lvSo = -1;
function tim(q) { q = norm(q); if (!q) return [];
 return THUATNGU.map(t => { const a = norm(t.vi), b = norm(t.en); let s = 0; if (a == q || b == q) s = 9; else if (a.startsWith(q) || b.startsWith(q)) s = 7; else if (a.includes(q) || b.includes(q)) s = 6; else if (norm(t.tk).includes(q)) s = 4; else if (q.length > 2 && norm(t.tom).includes(q)) s = 2; return [s, t] }).filter(x => x[0]).sort((x, y) => y[0] - x[0]).map(x => x[1]) }
const tn1 = id => THUATNGU.find(t => t.id == id);
function trangSo(id) {
 // Giữ nguyên cột danh sách (vị trí cuộn, ô tìm kiếm) khi chuyển giữa các thuật ngữ; chỉ thay phần nội dung bên phải
 const t = tn1(id); let khung = $('.so', app);
 if (!khung) {
  app.innerHTML = `<div class="so"><aside><h1>Sổ tay thuật ngữ</h1><input type="search" id="qs" aria-label="Tìm thuật ngữ" placeholder="Tìm thuật ngữ Việt / Anh" autocomplete="off"><div class="loc" role="toolbar" aria-label="Lọc theo lĩnh vực">${['Tất cả', ...LINHVUC, 'Đã lưu'].map((x, i) => `<button type="button" data-lv="${i - 1}">${x}</button>`).join('')}</div><p class="so-dem nho" aria-live="polite"></p><nav aria-label="Danh sách thuật ngữ"></nav></aside><article tabindex="-1"></article></div>`;
  khung = $('.so', app);
  const i = $('#qs'); i.value = qSo;
  i.oninput = () => { qSo = i.value; veDsSo() };
  i.onkeydown = e => { if (e.key == 'Enter') { const a = $('.so nav a:not([hidden])'); if (a) location.hash = a.getAttribute('href') } };
  $('.loc').onclick = e => { const b = e.target.closest('[data-lv]'); if (!b) return; lvSo = +b.dataset.lv; veDsSo(); const l = b.parentElement; l.scrollLeft = b.offsetLeft - l.clientWidth / 2 + b.offsetWidth / 2 };
  veDsSo();
 }
 khung.classList.toggle('co', !!t);
 $$('.so nav a').forEach(a => { const on = a.dataset.id == id; a.classList.toggle('dang', on); on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current') });
 const a = $('.so article');
 if (!t) a.innerHTML = '<p class="trong"><img src="anh/chang/thcs-1.webp" alt="" width="960" height="540">Chọn một thuật ngữ để xem giải thích cho THCS, phần đào sâu cho THPT và ví dụ trên robot.</p>';
 else {
  const bai = TATCA.filter(l => l.ma && JSON.stringify(l.phan).includes(`[[${t.id}|`));
  a.innerHTML = `<a class="ve" href="#/so-tay">← Danh sách thuật ngữ</a><p class="nho">${LINHVUC[t.lv]}</p><h2>${t.vi}</h2><p class="en" lang="en">${t.en}</p><p class="tom">${t.tom}</p><section><h3>Giải thích dễ hiểu <small>THCS</small></h3><p>${t.cs}</p></section><section><h3>Đào sâu <small>THPT</small></h3><p>${t.pt}</p></section><section><h3>Trên robot của nhóm</h3><p>${t.vd}</p></section>${t.oa ? `<section><h3>Ở dự án OpenArm</h3><p>${t.oa} <a href="${t.ng}" target="_blank" rel="noopener">Xem trang nguồn (tiếng Anh)</a></p></section>` : ''}<section class="nham"><h3>Hiểu lầm hay gặp</h3><p>${t.nham}</p></section><section><h3>Liên quan</h3><p class="lq">${t.lq.map(x => `<a href="#/so-tay/${x}">${tn1(x).vi}</a>`).join('')}</p></section>${bai.length ? `<section><h3>Xuất hiện trong bài</h3><p>${bai.map(l => `<a href="#/bai/${l.id}">${l.ten}</a>`).join('<br>')}</p></section>` : ''}`;
  const s = nut('', () => { st.sao = st.sao.includes(t.id) ? st.sao.filter(x => x != t.id) : [...st.sao, t.id]; luu(); ten(); if (lvSo == LINHVUC.length) veDsSo() }, 'phu nhonho'), ten = () => { const o = st.sao.includes(t.id); s.textContent = o ? '★ Đã lưu' : '☆ Lưu'; s.setAttribute('aria-pressed', o) }; ten(); $('.en', a).after(s);
 }
 // Đưa phần nội dung vào tầm nhìn (chỉ cuộn khi đầu nội dung đang khuất), giữ mục đang chọn trong tầm mắt ở danh sách
 const dau_ = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--dau')) || 66, tren = a.getBoundingClientRect().top - dau_;
 if (tren < 0 || (innerWidth <= 720 && t)) scrollTo({ top: Math.max(0, scrollY + tren - 8), behavior: 'instant' });
 // Chỉ cuộn bên trong cột danh sách, không kéo cả trang
 const ben = $('.so nav'), chon = $('.so nav a.dang');
 if (chon && innerWidth > 720) { const r = chon.getBoundingClientRect(), k = ben.getBoundingClientRect(); if (r.top < k.top || r.bottom > k.bottom) ben.scrollTop += r.top - k.top - k.height / 3 }
}
// Vẽ danh sách một lần, lọc bằng cách ẩn/hiện để không giật
function veDsSo() {
 const n = $('.so nav'); if (!n) return;
 if (!n.dataset.ve) { n.innerHTML = [...THUATNGU].sort((a, b) => a.vi.localeCompare(b.vi, 'vi')).map(x => `<a href="#/so-tay/${x.id}" data-id="${x.id}">${x.vi}<small>${x.en}</small></a>`).join('') + '<p class="nho so-rong" hidden></p>'; n.dataset.ve = 1 }
 const kq = qSo.trim() ? tim(qSo).map(x => x.id) : null, dang = location.hash.split('/')[2], rong = $('.so-rong', n);
 const ds = $$('a', n); let dem = 0;
 ds.forEach(a => { const x = tn1(a.dataset.id), on = (!kq || kq.includes(x.id)) && (lvSo == LINHVUC.length ? st.sao.includes(x.id) : lvSo < 0 || x.lv == lvSo); a.hidden = !on; if (on) dem++; a.classList.toggle('dang', x.id == dang) });
 // Khi tìm: xếp theo độ khớp; không tìm: theo bảng chữ cái
 const xep = kq ? (p, q) => kq.indexOf(p.dataset.id) - kq.indexOf(q.dataset.id) : (p, q) => tn1(p.dataset.id).vi.localeCompare(tn1(q.dataset.id).vi, 'vi');
 ds.sort(xep).forEach(a => n.insertBefore(a, rong));
 rong.hidden = dem > 0; rong.textContent = lvSo == LINHVUC.length && !qSo ? 'Chưa lưu thuật ngữ nào. Mở một thuật ngữ rồi bấm "Lưu".' : 'Không tìm thấy. Thử từ ngắn hơn hoặc bỏ bộ lọc.';
 $('.so-dem').textContent = `${dem} thuật ngữ`;
 $$('.loc button').forEach(b => b.setAttribute('aria-pressed', b.dataset.lv == lvSo));
}

/* ---------- hộp tra nhanh trong bài ---------- */
const pop = $('#pop'); let tuPop = null;
function moPop(t, r) { pop.innerHTML = `<b>${t.vi}</b><small lang="en">${t.en}</small><p>${t.tom}</p><a href="#/so-tay/${t.id}">Xem đầy đủ trong sổ tay</a>`; pop.hidden = false; const w = pop.offsetWidth, h = pop.offsetHeight; pop.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left)) + 'px'; pop.style.top = (r.bottom + h + 12 < innerHeight ? r.bottom + 8 : Math.max(8, r.top - h - 8)) + 'px' }
const dongPop = () => { if (pop.hidden) return; pop.hidden = true; tuPop?.isConnected && pop.contains(document.activeElement) && tuPop.focus(); tuPop = null };
document.addEventListener('click', e => { const b = e.target.closest('.tn'); if (b) { const cu = tuPop; dongPop(); if (cu != b) { tuPop = b; moPop(tn1(b.dataset.tn), b.getBoundingClientRect()); b.after(pop) } } else if (!pop.contains(e.target) && String(getSelection()).trim() == '') dongPop() });
document.addEventListener('keydown', e => { if (e.key == 'Escape') { dongPop(); $('.ben')?.classList.remove('mo') } });
document.addEventListener('pointerup', e => { if (!e.target.closest || !e.target.closest('.van,.the,.hoi') || e.target.closest('button,input,textarea')) return; setTimeout(() => { const s = getSelection(), q = String(s).trim(); if (q.length < 2 || q.split(/\s+/).length > 5) return; const n = norm(q), t = THUATNGU.find(t => norm(t.vi) == n || norm(t.en) == n) || THUATNGU.find(t => norm(t.vi).includes(n) && n.length > 3 || n.includes(norm(t.vi))); if (t) moPop(t, s.getRangeAt(0).getBoundingClientRect()) }, 10) });
addEventListener('scroll', () => { if (!pop.hidden) dongPop() }, { passive: true });

/* ---------- trang giáo viên ---------- */
const navGV = window.navGV = nay => `<nav class="cms-nav" aria-label="Trang giáo viên">${[['', 'Lớp học'], ['soan', 'Bài tôi soạn'], ['may-nay', 'Máy này']].map(([k, t]) => `<a href="#/giao-vien${k ? '/' + k : ''}" ${k == nay ? 'aria-current="page"' : ''}>${t}</a>`).join('')}</nav>`;
function trangGV() { app.innerHTML = `<div class="cms">${navGV('')}<h1>Dành cho giáo viên</h1><section id="gv-lop" class="gv-lop"></section><div class="cms-hai"><section><h2>Dạy trên lớp</h2><label class="gat"><input type="checkbox" ${st.gv ? 'checked' : ''}><span><b>Chế độ giáo viên</b><br>Mở mọi bài và mọi phần để xem trước hoặc dạy trên lớp, không cần qua bài kiểm tra.</span></label></section><section><h2>Kế hoạch dạy học từng tiết</h2><p>Mỗi tiết ghi sẵn nội dung, hoạt động chính và sản phẩm của học sinh.</p><div class="hang"><a class="nut phu" href="#/ke-hoach/tieu-hoc">Tiểu học</a><a class="nut phu" href="#/ke-hoach/thcs">THCS</a><a class="nut phu" href="#/ke-hoach/thpt">THPT</a></div></section></div></div>`;
 $('.gat input').onchange = e => { st.gv = e.target.checked; luu(); dau() }; if (window.veLopGV) veLopGV($('#gv-lop')) }
// Trang của từng lớp và trang soạn bài: js/cms.js (tải sau vì cần Firebase)
function trangCMS() { app.innerHTML = '<div class="cms" id="cms"><p class="nho" role="status">Đang tải…</p></div>'; window.veCMS?.() }
function trangMayNay() {
 const ngay = t => new Date(t).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' }), ten = id => tim1(id)?.ten || id, tb = PHANHOI.map((_, i) => st.ph.length ? st.ph.reduce((a, x) => a + x.v[i], 0) / st.ph.length : 0);
 const bang = (h, r, trong) => r.length ? `<div class="cuon"><table><thead><tr>${h.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${r.map(x => `<tr>${x.map(y => `<td>${y}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : `<p class="nho">${trong}</p>`;
 app.innerHTML = `<div class="cms">${navGV('may-nay')}<h1>Dữ liệu trên máy này</h1><p class="phu1">Các bảng dưới đây chỉ lấy từ trình duyệt đang dùng. Kết quả của cả lớp nằm trong từng lớp ở mục <a href="#/giao-vien">Lớp học</a>.</p>
 <h2>Các lần làm bài</h2>${bang(['Bài', 'Điểm', 'Mức', ...['MT 1', 'MT 2', 'MT 3', 'MT 4'], 'Lúc'], st.lan.slice(-20).reverse().map(x => [ten(x.id), x.diem + '/10', x.muc, ...x.mt.map(y => y + ' %'), ngay(x.t)]), 'Chưa có lần làm bài nào trên máy này.')}<p class="nho">MT 1 đến MT 4 là bốn mục tiêu của bài, theo thứ tự ghi ở phần Mở đầu.</p>
 <h2>Câu dự đoán trước và sau bài học</h2>${bang(['Bài', 'Trước khi học', 'Sau khi học'], Object.entries(st.du).filter(x => tim1(x[0])).map(([id, v]) => { const q = tim1(id).dudoan; return [ten(id), ...v.map(x => x == null ? 'Chưa trả lời' : q.a[x] + (x == q.d ? ' (đúng)' : ' (chưa đúng)'))] }), 'Chưa có dữ liệu.')}
 <h2>Phản hồi của học sinh</h2>${st.ph.length ? `<p class="nho">${st.ph.length} phản hồi, điểm trung bình trên thang 5.</p><ul class="theo">${PHANHOI.map((x, i) => `<li><span>${x[1]}</span><i><em style="width:${tb[i] * 20}%"></em></i><b>${vn(tb[i])}</b></li>`).join('')}</ul>${st.ph.filter(x => x.yk).slice(-10).map(x => `<blockquote>${esc(x.yk)}<small>${ten(x.id)}</small></blockquote>`).join('')}` : '<p class="nho">Chưa có phản hồi nào.</p>'}
 ${Object.values(BAICHOI).some(b => st[b.khoa]) ? `<h2>Bài Tiểu học</h2>${Object.values(BAICHOI).filter(b => st[b.khoa]).map(b => { const c = st[b.khoa]; return `<p>"${b.ten}": đã xong ${Math.min(b.so, c.man)}/${b.so} màn. Thử tài: ${c.diem == null ? 'chưa làm' : c.diem + '/5 câu đúng'}. Cảm nhận của em: ${['chưa chọn', 'chưa thích', 'bình thường', 'rất vui'][c.mat || 0]}.</p>` }).join('')}` : ''}
 <h2>Tải về hoặc xóa</h2><div class="hang"></div></div>`;
 const o = x => { x = String(x); if (/^[=+\-@\t\r]/.test(x)) x = "'" + x; return '"' + x.replace(/"/g, '""') + '"' };
 let cho = 0; const xoa = nut('Xóa dữ liệu trên máy này', () => { if (!cho) { cho = 1; xoa.textContent = 'Bấm lần nữa để xóa hẳn'; setTimeout(() => { cho = 0; xoa.textContent = 'Xóa dữ liệu trên máy này' }, 4000); return } const g = st.gv; for (const k in st) delete st[k]; Object.assign(st, RONG()); st.gv = g; luu(); trangMayNay() }, 'phu');
 $('.hang').append(nut('Tải kết quả (CSV)', () => { const r = [['Loại', 'Bài', 'Thời gian', 'Điểm hoặc trung bình', 'Chi tiết', 'Ý kiến'], ...st.lan.map(x => ['Kiểm tra', ten(x.id), ngay(x.t), x.diem, x.mt.join(' | '), '']), ...st.ph.map(x => ['Phản hồi', ten(x.id), ngay(x.t), vn(x.v.reduce((a, b) => a + b) / 5), x.v.join(' | '), x.yk])], a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + r.map(x => x.map(o).join(';')).join('\r\n')], { type: 'text/csv' })); a.download = 'ket-qua-my-bipedal.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000) }), xoa) }

/* ---------- điều hướng ---------- */
const dau = () => { document.body.classList.toggle('gv', st.gv); const hoc = $('#hoc'); hoc.href = st.mo || '#/lo-trinh' + (window.capHoc?.() ? '/' + capHoc() : ''); hoc.textContent = st.mo ? 'Học tiếp' : 'Vào học'; $$('.top nav a').forEach(a => { const h = a.getAttribute('href'), on = location.hash.startsWith(h) || (/^#\/bai\//.test(location.hash) && h.endsWith('/' + (tim1(location.hash.split('/')[2]) || {}).b)); a.toggleAttribute('data-on', on) }); $$('.top .nhom').forEach(g => g.toggleAttribute('data-on', !!$('a[data-on]', g) || (location.hash == '#/lo-trinh' && !!$('[href="#/lo-trinh/thcs"]', g)))); dongMenu() };
const hoc = window.HOC({ app, $, $$, el, nut, keo, chu, tron, docSo, dungSo, st, luu, goiY, anhTG, tim1 });
const choi = window.CHOI({ app, $, $$, el, nut, tron, st, luu, anhTG, keu: hoc.keu, nutAm: hoc.nutAm });
const lapTrinh = window.LAPTRINH({ app, $, $$, el, nut, st, luu });
function di() { let [, a, b, c] = location.hash.split('/'); pop.hidden = true; window.dongSanChoi?.(); window.dongLapRap?.(); lapTrinh.dong(); document.body.append(pop);
 if (a == 'bai' && !c && hoc.co(b)) { a = 'hoc'; history.replaceState(null, '', '#/hoc/' + b) }
 if (a == 'hoc' && hoc.co(b)) { choi.dong(); huy(); document.body.dataset.trang = 'hoc'; hoc.mo(b, parseInt(c) || 0); document.title = $('h1', app).textContent + ' | MyBiRobot'; dau(); return }
 hoc.dong(); if (a == 'choi') { huy(); document.body.dataset.trang = 'choi'; choi.mo(b, parseInt(c) || 0); document.title = $('h1', app).textContent + ' | MyBiRobot'; dau(); return }
 choi.dong(); huy(); document.body.dataset.trang = a || 'chu'; if (a == 'lo-trinh') b == 'tieu-hoc' ? trangTieuHoc(app, st) : LOTRINH[b] ? trangLT(b) : trangChuongTrinh(app, dem()); else if (a == 'ke-hoach') trangKeHoach(app, b); else if (a == 'du-an') trangDuAn(app, b); else if (a == 'bai') trangBai(b, (parseInt(c) || 1) - 1); else if (a == 'so-tay') trangSo(b); else if (a == 'giao-vien') b == 'may-nay' ? trangMayNay() : b == 'lop' || b == 'soan' ? trangCMS() : trangGV(); else if (a == 'lap-trinh') lapTrinh.mo(b, c); else if (a == 'san-choi' && window.trangSanChoi) trangSanChoi(app, b, c); else if (a == 'lap-rap' && window.trangLapRap) trangLapRap(app); else if (a == 'vao-lop') { if (window.trangVaoLop) trangVaoLop(app, b || ''); else app.innerHTML = '<div class="hep"><p class="nho">Đang tải…</p></div>' } else if (a == 'tai-lieu' && window.trangTaiLieu) trangTaiLieu(app, b, c); else trangChu(); const h = $('h1', app); document.title = (a && h ? h.textContent + ' | ' : '') + 'MyBiRobot'; dau(); window.veEmGiao?.() }
const nen = $('#nen'), datNen = t => { document.documentElement.dataset.nen = t; nen.title = t == 'toi' ? 'Chuyển sang nền sáng' : 'Chuyển sang nền tối'; nen.setAttribute('aria-label', nen.title); nen.innerHTML = `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">${t == 'toi' ? '<circle cx="12" cy="12" r="4.5"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M5 5l1.7 1.7M17.3 17.3 19 19M19 5l-1.7 1.7M6.7 17.3 5 19"/>' : '<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a6.6 6.6 0 0 0 10.5 10.5z"/>'}</svg>` }; let nenLuu; try { nenLuu = localStorage.getItem(KEY + '-nen') } catch (e) {}
datNen(nenLuu || 'sang'); nen.onclick = () => { const t = document.documentElement.dataset.nen == 'toi' ? 'sang' : 'toi'; datNen(t); try { localStorage.setItem(KEY + '-nen', t) } catch (e) {} };
addEventListener('hashchange', di); di();
addEventListener('tk-doi', () => { dau(); if (location.hash == '#/lap-trinh') di() }); // cấp học của lớp có thể vừa đổi
})();
