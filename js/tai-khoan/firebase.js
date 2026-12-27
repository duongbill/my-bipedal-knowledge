// Tài khoản, lớp học và đồng bộ tiến độ qua Firebase.
//  - Chưa đăng nhập: web chạy như cũ, tiến độ chỉ nằm trong localStorage.
//  - Vào lớp bằng mã 6 số (tài khoản ẩn danh): nhanh cho một tiết học, không cần email.
//  - Đăng nhập Google: giữ tiến độ trên mọi máy; nhập mã để vào lớp.
//
// Dữ liệu Firestore:
//   lop/{ma}       : ten, truong, cap ('tieu-hoc'|'thcs'|'thpt', lớp cũ không có), giaoVien (uid), tenGV, mo, an[], taoLuc
//   users/{uid}    : ten, email, anh, vaiTro ('hoc_vien'|'giao_vien'|'quan_tri'), lop, gvLop, truong, tenLop, anDanh, xinGV, lanCuoi, taoLuc
//                    so, moi: chỉ có ở tài khoản lớp giáo viên tạo sẵn (<mã>.hs<so>), xem js/tai-khoan/tk-lop.js
//   giao_bai/{ma_bai}, nhan_xet/{ma_hs_bai}, bai_soan/{id}, bai_xb/{id}: xem js/giao-vien/
//   tien_do/{uid}  : hocLieu (JSON), taiLieu (JSON), soMucDaDoc, soBaiQua, ten, lop, gvLop, anDanh, capNhat
// Luật bảo mật: firestore.rules (dán vào Firebase console, không đưa lên GitHub).
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import { getAuth } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import { getFirestore } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

export const app = initializeApp({
  apiKey: 'AIzaSyD3bTLFJcRrJ08CZEx5jLbDhvaCrGYcFpI',
  authDomain: 'my-bipedal.firebaseapp.com',
  projectId: 'my-bipedal',
  storageBucket: 'my-bipedal.firebasestorage.app',
  messagingSenderId: '653014056167',
  appId: '1:653014056167:web:ff82aa4afc36f3d37ef642',
});
export const auth = getAuth(app),
  db = getFirestore(app);
auth.languageCode = 'vi';
