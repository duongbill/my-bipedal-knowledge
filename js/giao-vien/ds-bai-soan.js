// Trang #/giao-vien/soan: danh sách bài giáo viên tự soạn.
import {
  collection,
  doc,
  setDoc,
  deleteDoc,
  getDocs,
  query,
  where,
  onSnapshot,
  serverTimestamp,
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';
import { db } from '../tai-khoan/firebase.js';
import { TK } from '../tai-khoan/phien.js';
import { esc } from '../tai-khoan/tien-ich.js';
import { truoc } from './lop-hoc.js';
import { BS, CAP, $, $$, bao, don } from './chung.js';

async function taoBai(nd) {
  const id = doc(collection(db, 'bai_soan')).id;
  await setDoc(doc(db, 'bai_soan', id), {
    gv: TK.nguoi.uid,
    ten: nd.ten.slice(0, 120),
    cap: nd.cap,
    nd: JSON.stringify(nd),
    capNhat: serverTimestamp(),
  });
  location.hash = '#/giao-vien/soan/' + id;
}
const xemThu = nd => {
  try {
    localStorage.setItem('my-bipedal-xem-thu', JSON.stringify(nd));
  } catch (e) {
    alert('Trình duyệt không cho lưu bản xem thử.');
    return;
  }
  window.open('#/lap-trinh/xem-thu/kien-thuc', 'xem-thu');
};
function trangSoan(k) {
  const u = TK.nguoi.uid;
  k.innerHTML = `${navGV('soan')}<h1>Bài tôi soạn</h1><p class="phu1">Bài soạn ở đây có đủ ba bước Kiến thức, Lập trình, Đúc kết như các bài có sẵn. Chỉ học sinh ở lớp được chọn mới thấy.</p><div class="cms-hai cms-tao"><section class="cms-hop"><h2>Sửa từ bài có sẵn</h2><p>Lấy nguyên một bài của web rồi đổi lời giảng, câu hỏi hoặc điều kiện. Cách nhanh nhất để bắt đầu.</p><form class="cms-form"><label>Bài gốc<select name="goc">${Object.entries(
    CAP,
  )
    .map(
      ([c, t]) =>
        `<optgroup label="${t}">${BAILT.filter(b => b.cap == c && !b.soan)
          .map((b, i) => `<option value="${b.id}">${i + 1}. ${b.ten}</option>`)
          .join('')}</optgroup>`,
    )
    .join(
      '',
    )}</select></label><button class="nut">Nhân bản bài này</button></form></section><section class="cms-hop"><h2>Soạn bài mới</h2><p>Bắt đầu từ biểu mẫu trống.</p><form class="cms-form"><label>Cấp học<select name="cap">${Object.entries(
    CAP,
  )
    .map(([c, t]) => `<option value="${c}">${t}</option>`)
    .join(
      '',
    )}</select></label><button class="nut phu">Tạo bài trống</button></form></section></div><h2>Các bài của tôi</h2><div class="cms-ds"><p class="nho">Đang tải…</p></div>`;
  const [f1, f2] = $$('form', k),
    chay = (f, lay) =>
      (f.onsubmit = async e => {
        e.preventDefault();
        const b = $('button', f);
        b.disabled = true;
        try {
          await taoBai(await lay());
        } catch (er) {
          bao(er);
        }
        b.disabled = false;
      });
  chay(f1, () => BS.tuBai(f1.elements.goc.value));
  chay(f2, () => BS.RONG(f2.elements.cap.value));
  let nhap = null,
    xb = {},
    lop = {};
  const ds = $('.cms-ds', k),
    cua = (t, w = 'gv') => query(collection(db, t), where(w, '==', u)),
    ve2 = () => {
      if (!nhap || !ds.isConnected) return;
      ds.innerHTML = nhap.length
        ? `<ul class="cms-the">${nhap
            .map(b => {
              const x = xb[b.id],
                co = x?.lop?.length;
              return `<li data-id="${esc(b.id)}"><h3><a href="#/giao-vien/soan/${esc(b.id)}">${esc(b.ten || 'Bài chưa đặt tên')}</a></h3><p>${CAP[b.cap]} · sửa ${truoc(b.capNhat)}</p><p>${co ? `<span class="tt tt-qua">Đang dùng</span> ${x.lop.map(m => esc(lop[m] || m)).join(', ')}${x.nd != b.nd ? '. Bản nháp có thay đổi chưa cập nhật cho lớp.' : ''}` : '<span class="tt tt-chua">Bản nháp</span> chưa lớp nào thấy bài này'}</p><div class="hang"><a class="nut nhonho" href="#/giao-vien/soan/${esc(b.id)}">Sửa</a><button type="button" class="nut phu nhonho" data-x="xem">Xem thử</button><button type="button" class="nut phu nhonho" data-x="chep">Nhân bản</button><button type="button" class="nut phu nhonho lh-xoa" data-x="xoa">Xóa</button></div></li>`;
            })
            .join('')}</ul>`
        : '<p class="nho">Chưa có bài nào.</p>';
    },
    hong = e => {
      console.error(e);
      ds.innerHTML = `<p class="vl-loi">Không đọc được bài đã soạn: ${esc(e.code || e.message)}${/permission/.test(e.code) ? '. Có thể luật Firestore mới chưa được Publish.' : ''}</p>`;
    };
  don.push(
    onSnapshot(
      cua('bai_soan'),
      s => {
        nhap = s.docs
          .map(d => ({ id: d.id, ...d.data({ serverTimestamps: 'estimate' }) }))
          .sort((a, b) => (b.capNhat?.seconds || 0) - (a.capNhat?.seconds || 0));
        ve2();
      },
      hong,
    ),
    onSnapshot(
      cua('bai_xb'),
      s => {
        xb = Object.fromEntries(s.docs.map(d => [d.id, d.data()]));
        ve2();
      },
      hong,
    ),
    onSnapshot(
      cua('lop', 'giaoVien'),
      s => {
        lop = Object.fromEntries(s.docs.map(d => [d.id, d.data().ten]));
        ve2();
      },
      hong,
    ),
  );
  ds.onclick = async e => {
    const x = e.target.closest('[data-x]')?.dataset.x,
      b = x && nhap.find(b => b.id == e.target.closest('[data-id]').dataset.id);
    if (!b) return;
    const nd = BS.doc(b.nd);
    try {
      if (x == 'xem') xemThu(nd);
      if (x == 'chep') await taoBai({ ...nd, ten: (nd.ten + ' (bản sao)').slice(0, 120) });
      if (
        x == 'xoa' &&
        confirm(
          `Xóa hẳn bài "${b.ten || 'chưa đặt tên'}"?${xb[b.id]?.lop?.length ? ' Các lớp đang dùng cũng không mở được bài này nữa.' : ''}`,
        )
      ) {
        if (xb[b.id]) {
          const g = await getDocs(
            query(collection(db, 'giao_bai'), where('gv', '==', u), where('bai', '==', 's-' + b.id)),
          );
          await Promise.all(g.docs.map(d => deleteDoc(d.ref)));
          await deleteDoc(doc(db, 'bai_xb', b.id));
        }
        await deleteDoc(doc(db, 'bai_soan', b.id));
      }
    } catch (er) {
      bao(er);
    }
  };
}

export { xemThu, trangSoan };
