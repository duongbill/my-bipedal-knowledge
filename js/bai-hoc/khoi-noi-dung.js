// Các loại khối nội dung của một phần bài học (KHOI): chữ, hình, công thức, thí nghiệm…
(() => {
  const { $, $$, vn, el, nut, chu, st, luu, san, keo, hoiNhanh } = KHUNG;

  // mỗi hàm nhận (khối, bài, việc) và trả về phần tử; việc() tạo một điều kiện phải xong mới sang phần tiếp
  const KHOI = {
    h: k => el(chu(k.h), 'van'),
    luu: k => el(chu(k.luu), 'luuy'),
    sau: k => {
      const d = document.createElement('details');
      d.className = 'sau';
      d.innerHTML = `<summary>${k.sau}</summary><div class="van">${chu(k.h)}</div>`;
      return d;
    },
    mt: (k, l) =>
      el(
        `<h3>Sau bài này em có thể</h3><ul class="mt">${l.muctieu.map(m => `<li><b>${m[0]}</b><span>${m[1]}</span></li>`).join('')}</ul><p class="nho">Cần biết trước: ${l.can}. Liên hệ môn học: ${l.mon}.</p>`,
        'the',
      ),
    on: (k, l) => {
      const d = el('<h3>Khởi động: ôn lại 2 câu</h3>', 'the');
      l.onlai.forEach((q, i) => d.append(hoiNhanh(q, () => {}, 'Câu ' + (i + 1))));
      return d;
    },
    hoi: (k, l, viec) => hoiNhanh(k.hoi, viec('Trả lời đúng câu hỏi nhanh để sang phần tiếp')),
    du(k, l, viec) {
      const truoc = k.du == 1,
        luuDu = st.du[l.id] || [],
        xong = viec(truoc ? 'Chọn dự đoán của em để bắt đầu' : 'Trả lời lại câu dự đoán để tiếp tục'),
        q = l.dudoan;
      const d = el(
          `<h3>${truoc ? 'Em dự đoán thế nào?' : 'Trở lại câu dự đoán đầu bài'}</h3><p class="cau">${q.q}</p>`,
          'hoi',
        ),
        o = el('', 'chon'),
        kq = el('', 'kq');
      kq.setAttribute('role', 'status');
      const ve = () => {
        const v = (st.du[l.id] || [])[truoc ? 0 : 1];
        if (v == null) return;
        $$('button', o).forEach((b, i) => {
          b.classList.toggle('chonroi', i == v);
          b.setAttribute('aria-pressed', i == v);
        });
        const a = st.du[l.id][0];
        kq.className = 'kq';
        kq.innerHTML = truoc
          ? 'Đã ghi lại. Cuối bài em sẽ trả lời câu này lần nữa để so sánh.'
          : (v == q.d ? '<b>Đúng.</b> ' : `<b>Chưa đúng.</b> Đáp án là "${q.a[q.d]}". `) +
            (a == null ? '' : a == v ? 'Em giữ nguyên lựa chọn ban đầu.' : `Lúc đầu em chọn "${q.a[a]}".`);
        xong();
      };
      q.a.forEach((t, i) =>
        o.append(
          nut(
            t,
            () => {
              const v = (st.du[l.id] = st.du[l.id] || [null, null]);
              v[truoc ? 0 : 1] = i;
              luu();
              ve();
            },
            'da',
          ),
        ),
      );
      d.append(o, kq);
      ve();
      return d;
    },
    mau(k) {
      const d = el(`<h3>Đề bài</h3><p>${k.mau.de}</p><ol class="buocgiai"></ol>`, 'the');
      let n = 0;
      const o = $('ol', d),
        b = nut(
          '',
          () => {
            const [t, x] = k.mau.b[n++];
            const li = document.createElement('li');
            li.innerHTML = `<b>${t}</b><span>${x}</span>`;
            o.append(li);
            ten();
          },
          'phu',
        ),
        ten = () => {
          b.hidden = n >= k.mau.b.length;
          b.textContent = n ? 'Bước tiếp theo' : 'Xem bước đầu tiên';
        };
      ten();
      d.append(b);
      return d;
    },
    canh(k) {
      const d = el('', 'thinghiem'),
        s = san(k.canh, k.say),
        bang = el('', 'bang');
      d.append(s, bang);
      let c;
      if (k.keo) {
        const v = {};
        k.keo.forEach(([key, ten, a, b, st, f, val]) => {
          v[key] = val;
          bang.append(
            keo(ten, a, b, st, f, val, x => {
              v[key] = x;
              c.set({ [key]: x });
            }),
          );
        });
        if (k.nut) bang.append(nut(k.nut, () => c.set({ push: 1 })));
        d.sau = () => {
          c = s.gan();
          c.set(v);
        };
      } else if (k.lai) {
        // học sinh tự làm bộ não
        let S = 0,
          W = 0,
          n = 0,
          T = 0,
          het = false;
        const K = { v: 1, b: 0.7, e: 0.2 },
          info = el('', 'so4'),
          nk = el('', 'nho');
        const ve = () => {
          info.innerHTML = `<div><span>Tốc độ</span><b>${S} / 4</b></div><div class="${W > 3 ? 'nong' : ''}"><span>Chao đảo</span><b>${W} / 6</b></div><div><span>Bước</span><b>${n} / 20</b></div><div><span>Tổng điểm</span><b>${vn(T, 2)}</b></div>`;
        };
        const lam = a => {
          const r = RL.step(S, W, a),
            p = RL.reward(r[0], r[1], r[2], K);
          S = r[0];
          W = r[1];
          n++;
          T += p;
          c.set({ s: S, w: W, fall: r[2] });
          nk.textContent =
            `Bước này ${p < 0 ? 'bị trừ ' + vn(-p, 2) : 'được cộng ' + vn(p, 2)} điểm.` +
            (r[2] ? ' Robot ngã, lượt chơi kết thúc.' : n >= 20 ? ' Hết 20 bước.' : '');
          het = r[2] || n >= 20;
          bs.forEach(b => (b.disabled = het));
          if (r[2]) W = 6;
          ve();
        };
        const bs = ['Chậm lại', 'Giữ nguyên', 'Nhanh lên'].map((t, a) => nut(t, () => lam(a), 'phu')),
          lai = nut('Chơi lại', () => {
            S = W = n = T = 0;
            bs.forEach(b => (b.disabled = false));
            nk.textContent = '';
            c.set({ s: 0, w: 0 });
            ve();
          }),
          h = el('', 'hang');
        h.append(...bs, lai);
        bang.append(info, h, nk);
        ve();
        d.sau = () => {
          c = s.gan();
        };
      } else if (k.hoc) {
        const o = el('<p class="nho">Chưa huấn luyện lần nào.</p>', 'cuon'),
          h = el('', 'hang'),
          ds = [];
        [50, 500, 20000].forEach(e =>
          h.append(
            nut(
              'Tập ' + e.toLocaleString('vi-VN').replace(/\./g, ' ') + ' lần',
              () => {
                const r = RL.train({ v: 1, b: 0.7, e: 0.2 }, e),
                  t = RL.test(r.Q);
                c.set({ Q: r.Q });
                ds.unshift([e, t]);
                o.innerHTML = `<table><thead><tr><th>Số lần tập</th><th>Tốc độ</th><th>Tỉ lệ ngã</th></tr></thead><tbody>${ds
                  .slice(0, 5)
                  .map(
                    x =>
                      `<tr><td>${x[0]}</td><td>${vn(x[1].speed * 100, 0)} %</td><td>${vn(x[1].fall * 100, 0)} %</td></tr>`,
                  )
                  .join('')}</tbody></table>`;
              },
              'phu',
            ),
          ),
        );
        bang.append(h, o);
        d.sau = () => {
          c = s.gan();
        };
      }
      return d;
    },
    cham() {
      // so điểm của ba cách làm khi đổi trọng số
      const TEN = ['Đứng yên', 'Đi vừa phải', 'Chạy hết sức'],
        K = { v: 1, b: 0.7, e: 0.2 },
        d = el('', 'the cham');
      const tk = [0, 2, 4].map(m => {
        let v = 0,
          c = 0,
          e = 0,
          f = 0,
          n = 0;
        for (let i = 0; i < 600; i++) {
          let s = 0,
            w = 0;
          for (let t = 0; t < 60; t++) {
            const r = RL.step(s, w, s < m ? 2 : 1);
            s = r[0];
            w = r[1];
            n++;
            v += s / 4;
            c += w / 12;
            e += (s * s) / 16;
            if (r[2]) {
              f++;
              break;
            }
          }
        }
        return [v / n, c / n + (14 * f) / n, e / n];
      });
      const o = el('', 'thanh');
      o.setAttribute('role', 'status');
      const ve = () => {
        const p = tk.map(x => K.v * x[0] - K.b * x[1] - K.e * x[2]),
          M = Math.max(0.3, ...p.map(Math.abs)),
          b = p.indexOf(Math.max(...p));
        o.innerHTML =
          p
            .map(
              (x, i) =>
                `<div class="${i == b ? 'nhat' : ''}"><span>${TEN[i]}</span><i><em class="${x < 0 ? 'am' : ''}" style="width:${(Math.abs(x) / M) * 50}%"></em></i><b>${vn(x, 2)}</b></div>`,
            )
            .join('') + `<p class="nho">Điểm trung bình mỗi bước. Đang có điểm cao nhất: <b>${TEN[b]}</b>.</p>`;
      };
      [
        ['v', 'w₁ · tốc độ'],
        ['b', 'w₂ · chao đảo và ngã'],
        ['e', 'w₃ · năng lượng'],
      ].forEach(([k, t]) =>
        d.append(
          keo(t, 0, 2, 0.1, vn, K[k], x => {
            K[k] = x;
            ve();
          }),
        ),
      );
      d.append(o);
      ve();
      return d;
    },
    lab(k, l, viec) {
      const n = viec('Hoàn thành ít nhất 1 thử thách để sang phần tiếp');
      return KHUNG.LAB[k.lab](k.thu, n, 'Ghi số liệu');
    },
  };

  Object.assign(KHUNG, { KHOI });
})();
