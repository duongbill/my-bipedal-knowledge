// Tài khoản lớp do giáo viên tạo sẵn: <mã lớp>.hs1, .hs2… mật khẩu chung do giáo viên đặt, học sinh đổi được sau.
//   Firebase Auth : email <mã>.hs<số>@my-bipedal.firebaseapp.com (học sinh chỉ cần gõ mã lớp + "hs12")
//   users/{uid}   : như học sinh thường, thêm so ('12') và moi (true: chưa tự điền tên)
//   lop/{ma}/tk/{so} : uid, mk, tuDoi (em đã tự đổi mật khẩu), luc    chỉ giáo viên của lớp đọc; học sinh chỉ được ghi lại mk của mình khi đổi mật khẩu
// Web không có máy chủ nên giáo viên thao tác trên tài khoản của em (đổi mật khẩu, đặt lại, xóa) bằng cách
// đăng nhập tài khoản đó trong một phiên Firebase phụ, dùng mật khẩu lưu ở lop/{ma}/tk. Phiên chính của giáo viên không bị đổi.
import { initializeApp, deleteApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import {
  initializeAuth,
  inMemoryPersistence,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updatePassword,
  deleteUser,
  signOut,
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import {
  getFirestore,
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';
import { app, db } from './firebase.js';
import { esc, emailLop } from './tien-ich.js';

export const TOI_DA = 60;
export const mkHopLe = m => typeof m == 'string' && m.length >= 6 && m.length <= 32;

// Mỗi việc mở một phiên phụ riêng rồi đóng lại, để không giữ đăng nhập của học sinh trên máy giáo viên
async function phienPhu(f) {
  const a = initializeApp(app.options, 'phu-' + Date.now() + Math.random().toString(36).slice(2, 6));
  const au = initializeAuth(a, { persistence: inMemoryPersistence }),
    d = getFirestore(a);
  try {
    return await f(au, d);
  } finally {
    await signOut(au).catch(() => {});
    await deleteApp(a).catch(() => {});
  }
}
const LOI = {
  'auth/email-already-in-use': 'Tài khoản này đã có.',
  'auth/too-many-requests':
    'Firebase tạm chặn vì tạo hoặc thử quá nhiều lần. Đợi ít phút rồi bấm làm tiếp, các tài khoản đã tạo vẫn giữ.',
  'auth/network-request-failed': 'Mất mạng. Kiểm tra mạng rồi bấm làm tiếp.',
  'auth/invalid-credential':
    'Mật khẩu đã lưu không còn đúng (có thể em đã đổi mà chưa báo lên lớp). Không thao tác được trên tài khoản này.',
  'auth/weak-password': 'Mật khẩu cần ít nhất 6 ký tự.',
  'permission-denied': 'Bị luật Firestore chặn. Có thể luật mới chưa được Publish.',
};
export const loiTK = e => LOI[e?.code] || e?.message || String(e);

const hoSoMoi = (ma, L, so) => ({
  ten: 'hs' + so,
  email: emailLop(ma, so),
  anh: '',
  vaiTro: 'hoc_vien',
  lop: ma,
  gvLop: L.giaoVien,
  truong: L.truong || '',
  tenLop: L.ten || '',
  anDanh: false,
  xinGV: false,
  so: String(so),
  moi: true,
  lanCuoi: serverTimestamp(),
  taoLuc: serverTimestamp(),
});

// Tạo các tài khoản số tu..den. Bỏ qua số đã có trong lop/{ma}/tk. bao(daXong, tong) để vẽ tiến trình.
export async function taoTaiKhoan(ma, L, tu, den, mk, bao = () => {}) {
  if (!mkHopLe(mk)) throw Object.assign(new Error(), { code: 'auth/weak-password' });
  const co = new Set((await getDocs(collection(db, 'lop', ma, 'tk'))).docs.map(d => d.id)),
    can = [];
  for (let i = tu; i <= den; i++) if (!co.has(String(i))) can.push(i);
  let xong = 0;
  bao(0, can.length);
  for (const so of can) {
    await phienPhu(async (au, d) => {
      let u;
      try {
        u = (await createUserWithEmailAndPassword(au, emailLop(ma, so), mk)).user;
      } catch (e) {
        // tạo dở lần trước (có tài khoản Auth mà chưa ghi lop/{ma}/tk): đăng nhập bằng mật khẩu này để nhận lại
        if (e.code != 'auth/email-already-in-use') throw e;
        u = (await signInWithEmailAndPassword(au, emailLop(ma, so), mk)).user;
      }
      const ru = doc(d, 'users', u.uid);
      if (!(await getDoc(ru)).exists()) await setDoc(ru, hoSoMoi(ma, L, so));
      await setDoc(doc(db, 'lop', ma, 'tk', String(so)), { uid: u.uid, mk, tuDoi: false, luc: serverTimestamp() });
    });
    bao(++xong, can.length);
  }
  return can.length;
}

// Làm việc trên tài khoản của một em (cần mật khẩu đang lưu)
const voiEm = (ma, so, mk, f) =>
  phienPhu(async (au, d) => {
    const u = (await signInWithEmailAndPassword(au, emailLop(ma, so), mk)).user;
    return f(u, d);
  });

export const doiMatKhau = (ma, so, mkCu, mkMoi) => {
  if (!mkHopLe(mkMoi)) return Promise.reject(Object.assign(new Error(), { code: 'auth/weak-password' }));
  return voiEm(ma, so, mkCu, async u => {
    await updatePassword(u, mkMoi);
    await updateDoc(doc(db, 'lop', ma, 'tk', String(so)), { mk: mkMoi, tuDoi: false, luc: serverTimestamp() });
  });
};

// Sửa tên em tự điền (gõ sai, tên đùa). Tên trong tiến độ cập nhật luôn để bảng theo dõi đổi ngay.
export const suaTen = (ma, so, mk, ten) =>
  voiEm(ma, so, mk, async (u, d) => {
    ten = String(ten || '')
      .trim()
      .replace(/\s+/g, ' ')
      .slice(0, 40);
    if (!ten) throw new Error('Tên không được để trống.');
    await updateDoc(doc(d, 'users', u.uid), { ten, moi: false });
    const td = doc(d, 'tien_do', u.uid);
    if ((await getDoc(td)).exists()) await updateDoc(td, { ten });
  });

// Đặt lại để phát cho em khác: xóa tên, xóa tiến độ, mật khẩu về mkMoi
export const datLai = (ma, so, mkCu, mkMoi) =>
  voiEm(ma, so, mkCu, async (u, d) => {
    await deleteDoc(doc(d, 'tien_do', u.uid)).catch(() => {});
    const ru = doc(d, 'users', u.uid),
      s = await getDoc(ru);
    if (s.exists()) await updateDoc(ru, { ten: 'hs' + so, moi: true });
    else throw new Error('Không thấy hồ sơ của tài khoản này.');
    if (mkMoi && mkMoi != mkCu) {
      await updatePassword(u, mkMoi);
      await updateDoc(doc(db, 'lop', ma, 'tk', String(so)), { mk: mkMoi, tuDoi: false, luc: serverTimestamp() });
    }
  });

// Xóa hẳn: tiến độ, hồ sơ, tài khoản đăng nhập, rồi chỗ trong lớp. Mật khẩu sai thì vẫn gỡ chỗ khỏi lớp nếu boQua.
export async function xoaTaiKhoan(ma, so, mk, boQua = false) {
  try {
    await voiEm(ma, so, mk, async (u, d) => {
      await deleteDoc(doc(d, 'tien_do', u.uid)).catch(() => {});
      await deleteDoc(doc(d, 'users', u.uid));
      await deleteUser(u);
    });
  } catch (e) {
    if (!boQua) throw e;
  }
  await deleteDoc(doc(db, 'lop', ma, 'tk', String(so)));
}

/* ---------- in thẻ đăng nhập ---------- */
const diaChi = () => location.origin + location.pathname.replace(/index\.html$/, '');
// ds: [{ so, mk, ten }]; mk rỗng thì in ô trống để em tự nhớ
export function inThe(ma, L, ds) {
  const d = document.createElement('div');
  d.className = 'in-the';
  d.setAttribute('role', 'dialog');
  d.setAttribute('aria-label', 'In thẻ đăng nhập');
  const ma2 = ma.slice(0, 3) + ' ' + ma.slice(3);
  d.innerHTML = `<div class="in-dau"><div><h2>Thẻ đăng nhập · ${esc(L.ten)}</h2><p>${ds.length} thẻ. Cắt theo đường kẻ và phát cho từng em. Em nào đã tự đổi mật khẩu thì ô mật khẩu để trống.</p></div><button type="button" class="nut in-in">In</button><button type="button" class="nut phu in-dong">Đóng (Esc)</button></div>
    <div class="in-luoi">${ds
      .map(
        x => `<article class="in-o"><p class="in-web">${esc(diaChi())} → <b>Đăng nhập</b> → <b>Học sinh</b> → <b>Tài khoản lớp</b></p>
      <dl><div><dt>Mã lớp</dt><dd>${ma2}</dd></div><div><dt>Tên đăng nhập</dt><dd>hs${esc(x.so)}</dd></div><div><dt>Mật khẩu</dt><dd>${x.mk ? esc(x.mk) : '<span class="in-trong"></span>'}</dd></div></dl>
      <p class="in-ten">${x.ten ? esc(x.ten) : 'Tên em: ..............................'}</p></article>`,
      )
      .join('')}</div>`;
  const dong = () => {
      d.remove();
      removeEventListener('keydown', k);
    },
    k = e => {
      if (e.key == 'Escape') dong();
    };
  d.querySelector('.in-dong').onclick = dong;
  d.querySelector('.in-in').onclick = () => print();
  addEventListener('keydown', k);
  document.body.append(d);
  d.querySelector('.in-in').focus();
}
