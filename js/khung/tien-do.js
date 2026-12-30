// Tiến độ học lưu trên máy (localStorage). Gọi luu() sau khi đổi st; tài khoản sẽ tự đồng bộ nhờ sự kiện tien-do-doi.
(() => {
  const KEY = 'my-bipedal-hoc-lieu',
    RONG = () => ({ qua: {}, xong: {}, buoc: {}, lan: [], du: {}, ph: [], sao: [], mo: '', gv: false });
  let st = RONG();
  try {
    st = Object.assign(RONG(), JSON.parse(localStorage.getItem(KEY) || '{}'));
  } catch (e) {}
  const luu = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(st));
    } catch (e) {}
    dispatchEvent(new Event('tien-do-doi'));
  };
  // Sau khi đăng nhập, tai-khoan.js gộp tiến độ từ tài khoản vào localStorage: đọc lại rồi vẽ lại trang
  addEventListener('tien-do-nap', () => {
    try {
      const m = JSON.parse(localStorage.getItem(KEY) || '{}');
      for (const k in st) delete st[k];
      Object.assign(st, RONG(), m);
    } catch (e) {}
    // Vẽ lại chứ không phải em mở bài: không ghi "bài đang học", kẻo máy chung vừa dọn lại nhớ bài của em trước
    KHUNG.dangNap = true;
    KHUNG.di();
    KHUNG.dangNap = false;
  });

  Object.assign(KHUNG, { KEY, RONG, st, luu });
})();
