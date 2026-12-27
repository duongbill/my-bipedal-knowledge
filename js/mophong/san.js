// Sân mô phỏng dùng chung cho trang Sân chơi và các bài lập trình: nạp MuJoCo, chạy theo thời gian thực, nhận bàn phím, tay cầm, cần ảo.
//   const san = await taoSan(host, { canh: 'phang' });  san.S là MoPhong;  san.huy() khi rời trang
import { MoPhong, CANH, KHOP, TRUOC } from './mo-phong.js'; import { Ve, docLuoi } from './ve.js';
export { CANH, KHOP, TRUOC };
const goc = new URL('../../', import.meta.url); let tai = null;
export const lay = t => fetch(new URL('mo-hinh/' + t, goc)).then(r => { if (!r.ok) throw Error('Không tải được ' + t); return r.arrayBuffer() });
export const napHet = () => tai = tai || Promise.all([import('../lib/mujoco/mujoco.js').then(m => m.default({ locateFile: f => new URL('js/lib/mujoco/' + f, goc).href })), lay('robot.json').then(b => JSON.parse(new TextDecoder().decode(b))), lay('robot.bin')]).then(([M, mo, bin]) => ({ M, mo, bin })).catch(e => { tai = null; throw e });
const PHIM = { KeyW: [0, 1], ArrowUp: [0, 1], KeyS: [0, -1], ArrowDown: [0, -1], KeyQ: [1, 1], KeyE: [1, -1], KeyA: [2, 1], ArrowLeft: [2, 1], KeyD: [2, -1], ArrowRight: [2, -1] };
export const TOCDO = [.5, .3, .8]; // tốc độ khi giữ phím: tiến (m/s), ngang (m/s), xoay (rad/s)

export async function taoSan(host, o = {}) {
 const { M, mo, bin } = await napHet(); if (!host.isConnected) return null; // người học đã rời trang trong lúc tải
 const S = await MoPhong.nap(M, lay); if (!host.isConnected) { S.huy(); return null }
 const V = new Ve(host, docLuoi(mo, bin), { xanh: o.xanh }); let song = true, dung = false, no = 0, truoc = 0, cham = 0, ct = null, ban = false;
 const phim = new Set(), can = [0, 0, 0], tay = { lenh: [0, 0, 0], nut: {} };
 const dat = c => { S.datCanh(c); V.datCanh(S.canh) }; dat(o.canh || 'phang');
 const dangGo = e => e.target.closest?.('input,textarea,select,[contenteditable=true],.blocklyWidgetDiv,.blocklySvg');
 function xuong(e) { if (e.ctrlKey || e.metaKey || e.altKey || dangGo(e) || !host.isConnected) return; if (PHIM[e.code]) { phim.add(e.code); e.preventDefault() } else if (!e.repeat && o.phim?.(e.code)) e.preventDefault() }
 const len = e => phim.delete(e.code), tha = () => phim.clear(); addEventListener('keydown', xuong); addEventListener('keyup', len); addEventListener('blur', tha);
 function docTay() { const l = [...can]; for (const p of phim) { const [i, d] = PHIM[p]; l[i] += d } tay.nut = {};
  // Tay cầm: giữ LB rồi đẩy cần, như trên robot thật. A đứng, B zero, X đi, nút 7 thả lỏng (joy_mybipedal.yaml)
  const g = navigator.getGamepads && [...navigator.getGamepads()].find(Boolean); if (g) { const b = i => !!g.buttons[i]?.pressed, c = i => Math.abs(g.axes[i] || 0) > .12 ? -g.axes[i] : 0; tay.nut = { A: b(0), B: b(1), X: b(2), LB: b(4), START: b(7) }; if (b(4)) { l[0] += c(1); l[1] += c(0); l[2] += c(2) } if (!ct) { b(0) && S.doi('stand'); b(1) && S.doi('zero'); b(2) && S.doi('walk'); b(7) && S.doi('idle') } }
  tay.lenh = l.map((x, i) => Math.max(-1, Math.min(1, x)) * TOCDO[i]); if (!ct) { if (tay.lenh.some(Boolean) && S.trangThai == 'stand' && S.pt > .3 && !S.nga) S.doi('walk'); S.datLenh(...tay.lenh) } }
 // Vòng chạy: mỗi khung hình đi đúng số bước 1 ms đã trôi qua. ct là chương trình của học sinh, được gọi trước từng bước nên kết quả không phụ thuộc tốc độ máy.
 async function khung(t) { if (!song) return; requestAnimationFrame(khung); if (ban) return; ban = true; const dt = Math.min(.1, (t - truoc) / 1000 || 0); truoc = t;
  if (!dung && !document.hidden) { docTay(); no = Math.min(no + dt, .1); const han = performance.now() + 28; let n = 0; while (no >= .001 && song) { if (ct) { try { await ct.truoc() } catch (e) {} if (!song || dung) break } S.buoc(); no -= .001; if (++n % 8 == 0 && performance.now() > han) break } cham += ((no > .02 ? 1 : 0) - cham) * .05; if (no > .05) no = 0 }
  if (song) { V.ve(S); o.moiKhung?.(S, { cham: cham > .5, tay }) } ban = false }
 S.bao('lai'); requestAnimationFrame(khung);
 return { S, V, tay, can, phim, datCanh: dat, get dung() { return dung }, set dung(x) { dung = x }, set chuongTrinh(x) { ct = x; if (!x) S.datLenh(0, 0, 0) }, get chuongTrinh() { return ct },
  huy() { if (!song) return; song = false; removeEventListener('keydown', xuong); removeEventListener('keyup', len); removeEventListener('blur', tha); V.huy(); const cho = () => ban ? setTimeout(cho, 30) : S.huy(); cho() } }
}
// Cần ảo cho màn hình cảm ứng. f(x, y) nhận giá trị -1..1
export function canAo(nhan, f, ngang) { const d = document.createElement('div'); d.className = 'sc-can' + (ngang ? ' ngang' : ''); d.innerHTML = `<i></i><span>${nhan}</span>`; const n = d.firstChild; let id = null;
 const di = e => { const r = d.getBoundingClientRect(), R = r.width / 2; let x = (e.clientX - r.left - R) / (R * .7), y = ngang ? 0 : (e.clientY - r.top - r.height / 2) / (R * .7); const l = Math.max(1, Math.hypot(x, y)); x /= l; y /= l; n.style.transform = `translate(${x * R * .6}px,${y * R * .6}px)`; f(Math.abs(x) < .15 ? 0 : x, Math.abs(y) < .15 ? 0 : y) }, het = () => { id = null; n.style.transform = ''; f(0, 0) };
 d.addEventListener('pointerdown', e => { if (id != null) return; id = e.pointerId; d.setPointerCapture(id); di(e); e.preventDefault() }); d.addEventListener('pointermove', e => { if (e.pointerId == id) di(e) }); d.addEventListener('pointerup', het); d.addEventListener('pointercancel', het); return d }
