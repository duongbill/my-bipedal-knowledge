// Chạy Python của học sinh cùng mô phỏng. Python chạy bằng Pyodide (tải từ jsDelivr khi cần, khoảng 6 MB), thư viện robot ở sdk/myrobot_sdk.py.
// Nhịp chạy khóa vào thời gian mô phỏng: wait(0.02) là đúng 20 bước vật lý, máy nhanh hay chậm đều cho cùng kết quả.
const PY = 'https://cdn.jsdelivr.net/pyodide/v314.0.8/full/',
  goc = new URL('../../', import.meta.url);
let tai = null;
const cau = {};
export function napPython() {
  return (tai =
    tai ||
    (async () => {
      const { loadPyodide } = await import(PY + 'pyodide.mjs'),
        py = await loadPyodide({ indexURL: PY });
      py.registerJsModule('_cau', cau);
      for (const f of ['myrobot_sdk.py', '_chay.py']) {
        const r = await fetch(new URL('sdk/' + f, goc));
        if (!r.ok) throw Error('Không tải được ' + f);
        py.FS.writeFile('/home/pyodide/' + f, await r.text());
      }
      return { py, chay: py.pyimport('_chay').chay };
    })().catch(e => {
      tai = null;
      throw e;
    }));
}
const Nhat = () => ({ goi: {}, in: '', t0: 0 }); // nhật ký để chấm bài: đã gọi lệnh nào, đã in gì

export class ChuongTrinh {
  // o.in(chữ), o.khoi(id khối đang chạy), o.la: code có phần do người khác viết (bài thầy cô soạn) nên chỉ cho dùng lệnh an toàn
  constructor(san, o = {}) {
    this.san = san;
    this.o = o;
    this.dang = false;
    this.nhat = Nhat();
  }
  noi() {
    const { S, tay } = this.san,
      me = this,
      ghi =
        (t, f) =>
        (...a) => {
          me.nhat.goi[t] = (me.nhat.goi[t] || 0) + 1;
          return f(...a);
        };
    Object.assign(cau, {
      cho: s => me.ngu(s),
      nghi: () => me.ngu(0),
      thoi_gian: () => S.t,
      khoi: id => me.o.khoi?.(id),
      imu: ghi('imu', () => {
        const i = S.imu;
        return [i.roll, i.pitch, i.yaw, ...i.gyro, ...i.acc];
      }),
      goc: ghi('goc', i => S.goc[i]),
      toc_do: ghi('toc_do', i => S.tocDo[i]),
      momen: ghi('momen', i => S.momen[i]),
      tay_cam: ghi('tay_cam', () => [...tay.lenh]),
      nut: ghi('nut', n => !!tay.nut[n]),
      trang_thai: () => S.trangThai,
      doi_trang_thai: ghi('doi', t => S.doi(t)),
      da_nga: ghi('nga', () => S.nga),
      di: ghi('di', (x, y, z) => S.datLenh(x, y, z)),
      dat_khop: ghi('khop', (i, p, kp, kd, v, t) => S.datKhop(i, p, kp, kd, v, t)),
      tat_dong_co: () => {
        for (let i = 0; i < 10; i++) S.datKhop(i, S.goc[i], 0, 0);
      },
      dat_lai: () => S.datLai(),
      day: ghi('day', (x, y, s) => S.dayRobot(x, y, s)),
      ha: ghi('ha', () => S.ha()),
      khoang_cach: ghi('khoang_cach', g => S.khoangCach(g)),
      vi_tri: () => [S.viTri[0], S.viTri[1]],
    });
  }
  // Chương trình xin ngủ s giây: báo cho vòng mô phỏng biết là đã nhường, rồi đợi tới giờ
  ngu(s) {
    if (this.huy) return Promise.reject(Error('__DUNG__'));
    this.den = this.san.S.t + s;
    const p = new Promise((ok, hong) => {
      this.day = ok;
      this.hong = hong;
    });
    this.nhuong?.();
    this.nhuong = null;
    return p;
  }
  async truoc() {
    while (this.dang && this.day && this.san.S.t >= this.den - 1e-7) {
      const f = this.day,
        p = new Promise(r => (this.nhuong = r));
      this.day = null;
      f();
      await p;
      if (this.den <= this.san.S.t + 1e-7) break;
    }
  }
  async chay(ma) {
    if (this.dang) return;
    const P = await napPython();
    if (this.huy) return;
    this.noi();
    this.nhat = Nhat();
    this.nhat.t0 = this.san.S.t;
    const giai = new TextDecoder();
    P.py.setStdout({
      write: b => {
        const t = giai.decode(b, { stream: true });
        this.nhat.in += t;
        this.o.in?.(t);
        return b.length;
      },
    });
    this.dang = true;
    this.day = null;
    let kq;
    const xong = (async () => {
      await this.ngu(0);
      return P.chay(ma, !!this.o.la);
    })();
    this.san.chuongTrinh = this;
    try {
      kq = await xong;
      kq = kq?.toJs ? kq.toJs() : kq;
    } catch (e) {
      kq = /__DUNG__/.test(e.message) ? null : [0, 'Lỗi', e.message.slice(-300), ''];
    }
    this.dang = false;
    this.nhuong?.();
    this.nhuong = null;
    if (this.san.chuongTrinh == this) this.san.chuongTrinh = null;
    return kq || null;
  }
  dung() {
    this.huy = true;
    const h = this.hong;
    this.day = null;
    h?.(Error('__DUNG__'));
  }
}
