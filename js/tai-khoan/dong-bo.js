// Đồng bộ tiến độ lên Firestore và nạp về khi đăng nhập.
import { signOut, onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  serverTimestamp,
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';
import { auth, db } from './firebase.js';
import { K_HOC, K_TL, doc_, ghi_ } from './tien-ich.js';
import { gopHoc, par } from './gop-tien-do.js';
import { phien, baoDoi, datCap } from './phien.js';
import { dat, ve, dongBang } from './nut-tai-khoan.js';

async function dayLen(lanLai = false) {
  if (!phien.nguoi || !phien.hoSo || phien.dangNap) return;
  dat('dong');
  const hl = doc_(K_HOC),
    tl = doc_(K_TL);
  try {
    await setDoc(doc(db, 'tien_do', phien.nguoi.uid), {
      hocLieu: JSON.stringify(hl),
      taiLieu: JSON.stringify(tl),
      soMucDaDoc: Object.keys(tl).length,
      soBaiQua: Object.keys(hl.qua || {}).length + Object.values(hl.lt || {}).filter(x => x.qua).length,
      ten: phien.hoSo.ten || '',
      lop: phien.hoSo.lop || '',
      gvLop: phien.hoSo.gvLop || '',
      anDanh: !!phien.nguoi.isAnonymous,
      capNhat: serverTimestamp(),
    });
    dat('xong');
  } catch (e) {
    // Thầy cô vừa sửa tên hoặc lớp trên hồ sơ (tài khoản lớp): luật đòi tên/lớp khớp hồ sơ, nên đọc lại hồ sơ rồi thử lại một lần
    if (e.code == 'permission-denied' && !lanLai) {
      try {
        const s = await getDoc(doc(db, 'users', phien.nguoi.uid));
        if (s.exists()) {
          phien.hoSo = s.data();
          baoDoi();
          return dayLen(true);
        }
      } catch (e2) {}
    }
    console.error('Đồng bộ lỗi', e);
    dat('loi');
    clearTimeout(phien.hen);
    phien.hen = setTimeout(dayLen, 30000);
  }
}
export const dongBo = dayLen;
addEventListener('tien-do-doi', () => {
  if (!phien.nguoi) return;
  clearTimeout(phien.hen);
  phien.hen = setTimeout(dayLen, 1500);
});
addEventListener('online', () => {
  if (phien.nguoi && phien.trangThai == 'loi') dayLen();
});

// Gộp tiến độ trên mây vào máy, báo các trang vẽ lại, rồi đẩy bản đã gộp lên
async function napTienDo(u) {
  const s = await getDoc(doc(db, 'tien_do', u.uid)),
    m = s.exists() ? s.data() : {};
  ghi_(K_HOC, gopHoc(par(m.hocLieu), doc_(K_HOC)));
  ghi_(K_TL, { ...par(m.taiLieu), ...doc_(K_TL) });
  dispatchEvent(new Event('tien-do-nap'));
}
const tenGoogle = u => (u.displayName || (u.email || '').split('@')[0] || 'Người học').slice(0, 60);

async function napVe(u) {
  phien.dangNap = true;
  dat('dong');
  try {
    const ru = doc(db, 'users', u.uid),
      su = await getDoc(ru);
    if (su.exists()) {
      phien.hoSo = su.data();
      if (!u.isAnonymous) {
        const ho = { email: u.email || '', anh: u.photoURL || '', lanCuoi: serverTimestamp() };
        await updateDoc(ru, ho);
        Object.assign(phien.hoSo, ho);
      }
    } else if (!u.isAnonymous) {
      phien.hoSo = {
        ten: tenGoogle(u),
        email: u.email || '',
        anh: u.photoURL || '',
        vaiTro: 'hoc_vien',
        lop: '',
        gvLop: '',
        truong: '',
        tenLop: '',
        anDanh: false,
        xinGV: false,
        lanCuoi: serverTimestamp(),
        taoLuc: serverTimestamp(),
      };
      await setDoc(ru, phien.hoSo);
    } else {
      phien.hoSo = null;
      phien.dangNap = false;
      await signOut(auth);
      return;
    } // ẩn danh mà chưa có hồ sơ: phiên vào lớp bị dở dang
    datCap(null);
    if (phien.hoSo.lop)
      await getDoc(doc(db, 'lop', phien.hoSo.lop))
        .then(s => datCap(s.data()))
        .catch(() => {});
    await napTienDo(u);
    phien.dangNap = false;
    baoDoi();
    await dayLen();
  } catch (e) {
    phien.dangNap = false;
    console.error('Nạp tài khoản lỗi', e);
    dat('loi');
    baoDoi();
  }
}

onAuthStateChanged(auth, u => {
  phien.nguoi = u;
  clearTimeout(phien.hen);
  dongBang();
  if (!u) {
    phien.hoSo = null;
    dat('tat');
    baoDoi();
    return;
  }
  if (!phien.dangVaoLop) {
    napVe(u);
    dispatchEvent(new Event('tk-dang-nap'));
  } else ve();
});

export { dayLen, napTienDo, napVe };
