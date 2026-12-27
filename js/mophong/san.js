// Sân mô phỏng dùng chung cho trang Sân chơi và các bài lập trình: nạp MuJoCo, chạy theo thời gian thực, nhận bàn phím, tay cầm, cần ảo.
//   const san = await taoSan(host, { canh: 'phang' });  san.S là MoPhong;  san.huy() khi rời trang
import { MoPhong, CANH, DUNG, KHOP, TRUOC } from './mo-phong.js';
import { Ve, docLuoi } from './ve.js';
import { docThan, tinhTuThe } from './tu-the.js';
export { CANH, KHOP, TRUOC };
const goc = new URL('../../', import.meta.url);
let tai = null;
// Tiến độ tải, tính theo dung lượng đã nén: [byte khi giải nén, trọng số]. Số byte chỉ để vẽ thanh phần trăm, lệch một chút cũng không sao.
const CO = {
    'mujoco.wasm': [6143410, 1340],
    'policy.bin': [1326644, 1220],
    'robot.bin': [785808, 300],
    'hai-tay.bin': [429436, 165],
  },
  da = {},
  ngheTai = new Set(),
  kho = {};
const phanTram = () => {
    let a = 0,
      b = 0;
    for (const k in da) {
      a += da[k] * CO[k][1];
      b += CO[k][1];
    }
    return b ? a / b : 0;
  },
  baoTai = () => ngheTai.forEach(f => f(phanTram()));
// Đọc một bản sao để đếm byte, trả lại bản gốc nguyên vẹn (trình duyệt cần bản gốc để nhớ sẵn mã WASM đã dịch)
async function tep(url, ten) {
  const r = await fetch(url, { priority: ten == 'robot.bin' ? 'high' : ten == 'policy.bin' ? 'low' : 'auto' });
  if (!r.ok) throw Error('Không tải được ' + ten);
  if (CO[ten] && r.body) {
    da[ten] = da[ten] || 0;
    (async () => {
      const d = r.clone().body.getReader();
      let n = 0;
      for (;;) {
        const { done, value } = await d.read();
        if (done) break;
        n += value.length;
        da[ten] = Math.min(0.99, n / CO[ten][0]);
        baoTai();
      }
      da[ten] = 1;
      baoTai();
    })().catch(() => {});
  }
  return r;
}
// Mỗi file chỉ tải một lần trong cả lượt mở web
export const lay = t =>
  (kho[t] =
    kho[t] ||
    (CO[t] && (da[t] = 0),
    tep(new URL('mo-hinh/' + t, goc), t)
      .then(r => r.arrayBuffer())
      .catch(e => {
        delete kho[t];
        delete da[t];
        throw e;
      })));
const chu = t => lay(t).then(b => new TextDecoder().decode(b));
const mujoco = () =>
  new Promise((duoc, hong) => {
    da['mujoco.wasm'] = 0;
    const u = new URL('js/lib/mujoco/mujoco.wasm', goc),
      sai = e => {
        delete da['mujoco.wasm'];
        hong(e);
      };
    const nap = async nhap => {
      const r = await tep(u, 'mujoco.wasm');
      if (WebAssembly.instantiateStreaming && /wasm/.test(r.headers.get('content-type')))
        return WebAssembly.instantiateStreaming(r, nhap);
      return WebAssembly.instantiate(await r.arrayBuffer(), nhap);
    };
    import('../lib/mujoco/mujoco.js')
      .then(m =>
        m.default({
          locateFile: () => u.href,
          instantiateWasm: (nhap, xong) => {
            nap(nhap)
              .then(k => xong(k.instance, k.module))
              .catch(sai);
            return {};
          },
        }),
      )
      .then(duoc, sai);
  });
export const napHet = () =>
  (tai =
    tai ||
    Promise.all([mujoco(), chu('robot.json').then(JSON.parse), lay('robot.bin')])
      .then(([M, mo, bin]) => ({ M, mo, bin }))
      .catch(e => {
        tai = null;
        throw e;
      }));
// Tải trước mọi thứ của robot hai chân, cùng một lúc
export const napTruoc = () => {
  for (const t of ['policy.bin', 'policy.json', 'mybipedal.xml']) lay(t).catch(() => {});
  const h = napHet();
  h.catch(() => {});
  return h;
};
// Gắn thanh phần trăm vào dòng "Đang tải…" (.sc-tai) của trang. Tự thôi khi dòng đó bị gỡ.
export function theoTai(host) {
  const e = host.querySelector('.sc-tai');
  if (!e) return;
  let t = e.querySelector('i');
  if (!t) {
    e.insertAdjacentHTML('beforeend', '<b aria-hidden="true"></b><i aria-hidden="true"></i>');
    t = e.querySelector('i');
  }
  const so = e.querySelector('b');
  const ve = p => {
    if (!e.isConnected || !t.isConnected) return ngheTai.delete(ve);
    so.textContent = Math.round(p * 100) + '%';
    t.style.setProperty('--r', p);
  };
  ngheTai.add(ve);
  ve(phanTram());
}
const PHIM = {
  KeyW: [0, 1],
  ArrowUp: [0, 1],
  KeyS: [0, -1],
  ArrowDown: [0, -1],
  KeyQ: [1, 1],
  KeyE: [1, -1],
  KeyA: [2, 1],
  ArrowLeft: [2, 1],
  KeyD: [2, -1],
  ArrowRight: [2, -1],
};
export const TOCDO = [0.5, 0.3, 0.8]; // tốc độ khi giữ phím: tiến (m/s), ngang (m/s), xoay (rad/s)

export async function taoSan(host, o = {}) {
  const cho = napTruoc(),
    roi = () => !host.isConnected;
  theoTai(host); // roi: người học đã rời trang trong lúc tải
  // Lưới 3D nhẹ nên về trước: vẽ ngay robot ở tư thế đứng, không cần bộ vật lý. Vật lý về sau thì thay vào đúng chỗ đó.
  const [mo, bin, xml] = await Promise.all([
    chu('robot.json').then(JSON.parse),
    lay('robot.bin'),
    chu('mybipedal.xml'),
  ]);
  if (roi()) return null;
  const V = new Ve(host, docLuoi(mo, bin), { xanh: o.xanh }),
    C0 = CANH[o.canh] ? o.canh : 'phang',
    cao = CANH[C0].treo || 0.359,
    ds = docThan(xml),
    S0 = { than: Object.fromEntries(ds.map((b, i) => [b.ten, i])), viTri: [0, 0, cao], d: tinhTuThe(ds, DUNG, cao) };
  let doiVL = true;
  V.datCanh(C0);
  o.nhin?.(V);
  host.querySelector('.sc-tai')?.classList.add('co-hinh');
  (function anh() {
    if (!doiVL || roi()) return;
    V.ve(S0);
    requestAnimationFrame(anh);
  })();
  let S;
  try {
    const { M } = await cho;
    if (!roi()) S = await MoPhong.nap(M, lay);
  } catch (e) {
    doiVL = false;
    V.huy();
    host.querySelector('.sc-tai')?.classList.remove('co-hinh');
    throw e;
  }
  doiVL = false;
  if (roi()) {
    V.huy();
    S?.huy();
    return null;
  }
  let song = true,
    dung = false,
    no = 0,
    truoc = 0,
    cham = 0,
    ct = null,
    ban = false;
  const phim = new Set(),
    can = [0, 0, 0],
    tay = { lenh: [0, 0, 0], nut: {} };
  const dat = c => {
    S.datCanh(c);
    V.datCanh(S.canh);
  };
  dat(o.canh || 'phang');
  const dangGo = e => e.target.closest?.('input,textarea,select,[contenteditable=true],.blocklyWidgetDiv,.blocklySvg');
  function xuong(e) {
    if (e.ctrlKey || e.metaKey || e.altKey || dangGo(e) || !host.isConnected) return;
    if (PHIM[e.code]) {
      phim.add(e.code);
      e.preventDefault();
    } else if (!e.repeat && o.phim?.(e.code)) e.preventDefault();
  }
  const len = e => phim.delete(e.code),
    tha = () => phim.clear();
  addEventListener('keydown', xuong);
  addEventListener('keyup', len);
  addEventListener('blur', tha);
  function docTay() {
    const l = [...can];
    for (const p of phim) {
      const [i, d] = PHIM[p];
      l[i] += d;
    }
    tay.nut = {};
    // Tay cầm: giữ LB rồi đẩy cần, như trên robot thật. A đứng, B zero, X đi, nút 7 thả lỏng (joy_mybipedal.yaml)
    const g = navigator.getGamepads && [...navigator.getGamepads()].find(Boolean);
    if (g) {
      const b = i => !!g.buttons[i]?.pressed,
        c = i => (Math.abs(g.axes[i] || 0) > 0.12 ? -g.axes[i] : 0);
      tay.nut = { A: b(0), B: b(1), X: b(2), LB: b(4), START: b(7) };
      if (b(4)) {
        l[0] += c(1);
        l[1] += c(0);
        l[2] += c(2);
      }
      if (!ct) {
        b(0) && S.doi('stand');
        b(1) && S.doi('zero');
        b(2) && S.doi('walk');
        b(7) && S.doi('idle');
      }
    }
    tay.lenh = l.map((x, i) => Math.max(-1, Math.min(1, x)) * TOCDO[i]);
    if (!ct) {
      if (tay.lenh.some(Boolean) && S.trangThai == 'stand' && S.pt > 0.3 && !S.nga) S.doi('walk');
      S.datLenh(...tay.lenh);
    }
  }
  // Vòng chạy: mỗi khung hình đi đúng số bước 1 ms đã trôi qua. ct là chương trình của học sinh, được gọi trước từng bước nên kết quả không phụ thuộc tốc độ máy.
  async function khung(t) {
    if (!song) return;
    requestAnimationFrame(khung);
    if (ban) return;
    ban = true;
    const dt = Math.min(0.1, (t - truoc) / 1000 || 0);
    truoc = t;
    if (!dung && !document.hidden) {
      docTay();
      no = Math.min(no + dt, 0.1);
      const han = performance.now() + 28;
      let n = 0;
      while (no >= 0.001 && song) {
        if (ct) {
          try {
            await ct.truoc();
          } catch (e) {}
          if (!song || dung) break;
        }
        S.buoc();
        no -= 0.001;
        if (++n % 8 == 0 && performance.now() > han) break;
      }
      cham += ((no > 0.02 ? 1 : 0) - cham) * 0.05;
      if (no > 0.05) no = 0;
    }
    if (song) {
      V.ve(S);
      o.moiKhung?.(S, { cham: cham > 0.5, tay });
    }
    ban = false;
  }
  S.bao('lai');
  requestAnimationFrame(khung);
  return {
    S,
    V,
    tay,
    can,
    phim,
    datCanh: dat,
    get dung() {
      return dung;
    },
    set dung(x) {
      dung = x;
    },
    set chuongTrinh(x) {
      ct = x;
      if (!x) S.datLenh(0, 0, 0);
    },
    get chuongTrinh() {
      return ct;
    },
    huy() {
      if (!song) return;
      song = false;
      removeEventListener('keydown', xuong);
      removeEventListener('keyup', len);
      removeEventListener('blur', tha);
      V.huy();
      const cho = () => (ban ? setTimeout(cho, 30) : S.huy());
      cho();
    },
  };
}
// Cần ảo cho màn hình cảm ứng. f(x, y) nhận giá trị -1..1
export function canAo(nhan, f, ngang) {
  const d = document.createElement('div');
  d.className = 'sc-can' + (ngang ? ' ngang' : '');
  d.innerHTML = `<i></i><span>${nhan}</span>`;
  const n = d.firstChild;
  let id = null;
  const di = e => {
      const r = d.getBoundingClientRect(),
        R = r.width / 2;
      let x = (e.clientX - r.left - R) / (R * 0.7),
        y = ngang ? 0 : (e.clientY - r.top - r.height / 2) / (R * 0.7);
      const l = Math.max(1, Math.hypot(x, y));
      x /= l;
      y /= l;
      n.style.transform = `translate(${x * R * 0.6}px,${y * R * 0.6}px)`;
      f(Math.abs(x) < 0.15 ? 0 : x, Math.abs(y) < 0.15 ? 0 : y);
    },
    het = () => {
      id = null;
      n.style.transform = '';
      f(0, 0);
    };
  d.addEventListener('pointerdown', e => {
    if (id != null) return;
    id = e.pointerId;
    d.setPointerCapture(id);
    di(e);
    e.preventDefault();
  });
  d.addEventListener('pointermove', e => {
    if (e.pointerId == id) di(e);
  });
  d.addEventListener('pointerup', het);
  d.addEventListener('pointercancel', het);
  return d;
}
