// Trạng thái đăng nhập hiện tại. phien: dùng trong thư mục này (ghi được). TK: cho phần còn lại của web (chỉ đọc).

let capLop = '';
export const phien = { nguoi: null, hoSo: null, trangThai: 'tat', hen: null, dangNap: false, dangVaoLop: false };
const nut = document.getElementById('tk');
const baoDoi = () => dispatchEvent(new Event('tk-doi'));
export const TK = {
  get nguoi() {
    return phien.nguoi;
  },
  get hoSo() {
    return phien.hoSo;
  },
  get trangThai() {
    return phien.trangThai;
  },
  get laGV() {
    return !!phien.hoSo && ['giao_vien', 'quan_tri'].includes(phien.hoSo.vaiTro);
  },
  get laQT() {
    return phien.hoSo?.vaiTro == 'quan_tri';
  },
  get laTKLop() {
    return !!phien.hoSo?.so;
  },
};
window.TK = TK;
// Cấp học của lớp em đang vào; '' nếu chưa vào lớp hoặc lớp tạo trước khi có mục chọn cấp
window.capHoc = () => (phien.hoSo?.lop ? capLop : '');
const CAPHOC = ['tieu-hoc', 'thcs', 'thpt'],
  datCap = L => {
    capLop = CAPHOC.includes(L?.cap) ? L.cap : '';
  };

export { nut, baoDoi, datCap };
