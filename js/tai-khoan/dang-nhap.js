// Các cách đăng nhập, vào lớp, đổi mật khẩu và kết thúc buổi học. Không vẽ giao diện.
import {
  GoogleAuthProvider,
  EmailAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  signInWithEmailAndPassword,
  signInAnonymously,
  linkWithPopup,
  reauthenticateWithCredential,
  updatePassword,
  deleteUser,
  signOut,
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  serverTimestamp,
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';
import { auth, db } from './firebase.js';
import { xoaMay, maHopLe, emailLop, soTK } from './tien-ich.js';
import { phien, baoDoi, datCap } from './phien.js';
import { dayLen, napTienDo, napVe } from './dong-bo.js';
import { ve } from './nut-tai-khoan.js';

const nhaCungCap = () => {
  const p = new GoogleAuthProvider();
  p.setCustomParameters({ prompt: 'select_account' });
  return p;
};
export async function dangNhapGoogle() {
  try {
    await signInWithPopup(auth, nhaCungCap());
  } catch (e) {
    if (e.code == 'auth/popup-blocked') return signInWithRedirect(auth, nhaCungCap());
    if (!['auth/popup-closed-by-user', 'auth/cancelled-popup-request'].includes(e.code)) throw e;
  }
}

// Giáo viên đăng nhập bằng tên và mật khẩu. Tài khoản do quản trị tạo trong Firebase console (Authentication), tên "abc" ứng với email abc@my-bipedal.firebaseapp.com
export async function dangNhapTen(ten, mk) {
  ten = String(ten).trim().toLowerCase();
  try {
    await signInWithEmailAndPassword(auth, ten.includes('@') ? ten : ten + '@my-bipedal.firebaseapp.com', mk);
  } catch (e) {
    throw new Error(
      {
        'auth/operation-not-allowed':
          'Web chưa bật cách đăng nhập này. Quản trị cần bật Email/Password trong Firebase.',
        'auth/too-many-requests': 'Đã thử sai quá nhiều lần. Hãy đợi ít phút rồi thử lại.',
        'auth/network-request-failed': 'Không có mạng. Hãy kiểm tra rồi thử lại.',
      }[e.code] ||
        (/credential|password|user-not-found|invalid-email/.test(e.code)
          ? 'Sai tên đăng nhập hoặc mật khẩu.'
          : e.code || e.message),
    );
  }
}

export const LOI_LOP = {
  'khong-co': 'Không có lớp nào với mã này. Kiểm tra lại 6 chữ số.',
  dong: 'Lớp này đã đóng. Hỏi thầy cô mã của buổi học hôm nay.',
  ten: 'Hãy nhập tên của em (tối đa 60 ký tự).',
  ma: 'Mã lớp gồm đúng 6 chữ số.',
  'an-danh-tat': 'Web chưa cho phép vào lớp bằng mã. Báo thầy cô bật đăng nhập ẩn danh trong Firebase.',
  'tk-ten': 'Tên đăng nhập có dạng hs và số, ví dụ hs12.',
  'tk-sai': 'Sai mã lớp, tên đăng nhập hoặc mật khẩu. Em xem lại thẻ đăng nhập nhé.',
  'tk-nap': 'Đăng nhập được nhưng chưa tải được tài khoản. Em thử lại nhé.',
  'tk-nhieu': 'Em đã thử sai nhiều lần. Đợi vài phút rồi thử lại, hoặc nhờ thầy cô.',
  mang: 'Không có mạng. Kiểm tra mạng rồi thử lại.',
  'mk-trong': 'Em chưa nhập mật khẩu.',
  'chua-dang-nhap': 'Chưa tải được tài khoản. Tải lại trang rồi thử lại.',
  'mk-ngan': 'Mật khẩu mới cần từ 6 đến 32 ký tự.',
  'mk-cu-sai': 'Mật khẩu đang dùng chưa đúng.',
  'mk-khac': 'Hai lần nhập mật khẩu mới chưa giống nhau.',
};
async function docLop(ma) {
  const s = await getDoc(doc(db, 'lop', ma));
  if (!s.exists()) throw new Error('khong-co');
  const L = s.data();
  if (!L.mo) throw new Error('dong');
  datCap(L);
  return L;
}
const truongLop = (ma, L) => ({ lop: ma, gvLop: L.giaoVien, truong: L.truong || '', tenLop: L.ten || '' });

// Học sinh chưa đăng nhập: tạo tài khoản ẩn danh rồi vào lớp
export async function vaoLopAnDanh(ma, ten, mangTienDo) {
  ma = String(ma).replace(/\D/g, '');
  ten = String(ten || '')
    .trim()
    .replace(/\s+/g, ' ');
  if (!maHopLe(ma)) throw new Error('ma');
  if (!ten || ten.length > 60) throw new Error('ten');
  phien.dangVaoLop = true;
  let cred = null;
  try {
    try {
      cred = await signInAnonymously(auth);
    } catch (e) {
      throw new Error(
        e.code == 'auth/admin-restricted-operation' || e.code == 'auth/operation-not-allowed'
          ? 'an-danh-tat'
          : e.code || e.message,
      );
    }
    let L;
    try {
      L = await docLop(ma);
    } catch (e) {
      await deleteUser(cred.user).catch(() => signOut(auth));
      throw e;
    }
    if (!mangTienDo) {
      xoaMay();
      dispatchEvent(new Event('tien-do-nap'));
    }
    phien.hoSo = {
      ten,
      email: '',
      anh: '',
      vaiTro: 'hoc_vien',
      ...truongLop(ma, L),
      anDanh: true,
      xinGV: false,
      lanCuoi: serverTimestamp(),
      taoLuc: serverTimestamp(),
    };
    await setDoc(doc(db, 'users', cred.user.uid), phien.hoSo);
    phien.nguoi = cred.user;
    phien.dangNap = true;
    await napTienDo(cred.user);
    phien.dangNap = false;
    await dayLen();
    baoDoi();
    return L;
  } finally {
    phien.dangVaoLop = false;
    phien.dangNap = false;
  }
}

// Người đã đăng nhập (Google hoặc ẩn danh) đổi lớp / vào lớp
export async function vaoLop(ma, ten) {
  if (!phien.nguoi || !phien.hoSo) throw new Error('chua-dang-nhap');
  ma = String(ma).replace(/\D/g, '');
  if (!maHopLe(ma)) throw new Error('ma');
  const L = await docLop(ma),
    moi = { ...truongLop(ma, L) };
  if (ten && ten.trim()) moi.ten = ten.trim().replace(/\s+/g, ' ').slice(0, 60);
  await updateDoc(doc(db, 'users', phien.nguoi.uid), moi);
  Object.assign(phien.hoSo, moi);
  await dayLen();
  baoDoi();
  return L;
}
export async function roiLop() {
  if (!phien.nguoi || !phien.hoSo) return;
  const moi = { lop: '', gvLop: '', truong: '', tenLop: '' };
  await updateDoc(doc(db, 'users', phien.nguoi.uid), moi);
  Object.assign(phien.hoSo, moi);
  await dayLen();
  baoDoi();
}
// Tài khoản lớp giáo viên tạo sẵn: mã lớp + hs12 + mật khẩu. Xóa tiến độ máy này trước để không lẫn với bạn dùng máy trước.
export async function dangNhapLop(ma, ten, mk) {
  ma = String(ma).replace(/\D/g, '');
  if (!maHopLe(ma)) throw new Error('ma');
  const so = soTK(ten);
  if (!so) throw new Error('tk-ten');
  phien.dangVaoLop = true;
  try {
    let cred;
    try {
      cred = await signInWithEmailAndPassword(auth, emailLop(ma, so), String(mk || ''));
    } catch (e) {
      throw new Error(
        { 'auth/too-many-requests': 'tk-nhieu', 'auth/network-request-failed': 'mang' }[e.code] ||
          (/credential|password|user-not-found|invalid-email/.test(e.code || '') ? 'tk-sai' : e.code || e.message),
      );
    }
    xoaMay();
    dispatchEvent(new Event('tien-do-nap'));
    phien.nguoi = cred.user;
    await napVe(cred.user);
    if (!phien.hoSo?.so) {
      await signOut(auth);
      throw new Error(phien.hoSo ? 'tk-sai' : 'tk-nap');
    }
  } finally {
    phien.dangVaoLop = false;
  }
}
// Lần đầu vào tài khoản lớp: em tự điền tên gọi
export async function datTen(ten) {
  ten = String(ten || '')
    .trim()
    .replace(/\s+/g, ' ');
  if (!ten || ten.length > 40) throw new Error('ten');
  await updateDoc(doc(db, 'users', phien.nguoi.uid), { ten, moi: false });
  Object.assign(phien.hoSo, { ten, moi: false });
  await dayLen();
  baoDoi();
}
// Học sinh có tài khoản lớp tự đổi mật khẩu. Ghi mật khẩu mới lên lớp để thầy cô còn đặt lại được khi em quên.
export async function doiMatKhauHS(cu, moi) {
  if (!phien.nguoi || !phien.hoSo?.so) throw new Error('chua-dang-nhap');
  if (String(moi).length < 6 || String(moi).length > 32) throw new Error('mk-ngan');
  try {
    await reauthenticateWithCredential(phien.nguoi, EmailAuthProvider.credential(phien.nguoi.email, String(cu)));
  } catch (e) {
    throw new Error(e.code == 'auth/too-many-requests' ? 'tk-nhieu' : 'mk-cu-sai');
  }
  await updatePassword(phien.nguoi, String(moi));
  try {
    await updateDoc(doc(db, 'lop', phien.hoSo.lop, 'tk', phien.hoSo.so), {
      mk: String(moi),
      tuDoi: true,
      luc: serverTimestamp(),
    });
  } catch (e) {
    console.error(e);
    return 'chua-bao-lop';
  }
  return 'xong';
}
// Tài khoản ẩn danh gắn thêm Google: giữ nguyên uid và dữ liệu
export async function lienKetGoogle() {
  try {
    const cred = await linkWithPopup(phien.nguoi, nhaCungCap());
    await cred.user.getIdToken(true);
    const moi = { email: cred.user.email || '', anh: cred.user.photoURL || '', anDanh: false };
    await updateDoc(doc(db, 'users', phien.nguoi.uid), moi);
    Object.assign(phien.hoSo, moi);
    await dayLen();
    baoDoi();
    ve();
  } catch (e) {
    if (e.code == 'auth/credential-already-in-use' || e.code == 'auth/email-already-in-use')
      throw new Error(
        'Tài khoản Google này đã được dùng trên web. Hãy kết thúc buổi học, đăng nhập bằng Google rồi nhập lại mã lớp.',
      );
    if (!['auth/popup-closed-by-user', 'auth/cancelled-popup-request'].includes(e.code)) throw e;
  }
}
// Kết thúc buổi học / đăng xuất. xoa = xóa tiến độ trên máy (máy dùng chung)
export async function ketThuc(xoa) {
  clearTimeout(phien.hen);
  try {
    await dayLen();
  } catch (e) {}
  await signOut(auth);
  if (xoa) {
    xoaMay();
    dispatchEvent(new Event('tien-do-nap'));
  }
}
export async function xinLamGV() {
  // Thử nâng quyền quản trị trước: luật Firestore chỉ cho tài khoản quản trị làm được
  try {
    await updateDoc(doc(db, 'users', phien.nguoi.uid), { vaiTro: 'quan_tri', xinGV: false });
    phien.hoSo.vaiTro = 'quan_tri';
    phien.hoSo.xinGV = false;
    baoDoi();
    return 'quan_tri';
  } catch (e) {}
  await updateDoc(doc(db, 'users', phien.nguoi.uid), { xinGV: true });
  phien.hoSo.xinGV = true;
  baoDoi();
  return 'cho';
}
