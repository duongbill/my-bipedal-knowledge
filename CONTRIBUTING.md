# Vào làm cùng

Web tĩnh, JavaScript thuần: không framework, không bước đóng gói. Sửa file, tải lại trang là thấy.

## Chạy trên máy

```bash
git clone https://github.com/duongbill/my-bipedal-knowledge.git
cd my-bipedal-knowledge
npm install
npm start            # rồi mở http://localhost:8123
```

`npm start` dùng Python có sẵn trên máy. Muốn dùng cổng khác: `python -m http.server <cổng>`.

## Muốn sửa gì thì mở đâu

| Việc | Chỗ sửa |
|---|---|
| Thêm trang, đổi địa chỉ `#/…` | `di()` trong `js/khung/dieu-huong.js` |
| Menu, chân trang | `index.html`, `js/khung/menu.js` |
| Mục lục bên trái khi học, thứ tự bài, "Bài tiếp theo" | `js/khung/muc-luc.js`, `css/13-muc-luc.css` |
| Trang chủ, Dự án, sổ tay | `js/trang/` |
| Màn hình học, câu hỏi, bài kiểm tra | `js/bai-hoc/` |
| Khung bài lập trình, khối kéo thả, ô Python | `js/lap-trinh/` |
| Lời văn, đề bài, lời giải, lộ trình, thuật ngữ | `js/noi-dung/` |
| Sân chơi mô phỏng, lắp robot | `js/san-choi/` (giao diện), `js/mophong/` (vật lý và hình 3D) |
| Đăng nhập, vào lớp, đồng bộ tiến độ | `js/tai-khoan/` |
| Lớp học, giao bài, nhận xét, soạn bài | `js/giao-vien/` |
| Tài liệu kỹ thuật | file `.md` trong `tai-lieu/`, rồi chạy `npm run build` |
| Màu, bố cục | `css/`, nạp theo số thứ tự, file sau ghi đè file trước |

Dòng đầu mỗi file nói file đó làm gì.

## Các file nối với nhau thế nào

Có hai kiểu script, thứ tự nạp nằm ở cuối `index.html`:

1. **Script thường**, chạy lần lượt từ trên xuống. Mỗi file bọc trong `(() => { … })()` và chia sẻ qua một biến chung:
   - `KHUNG`: các file trong `khung/`, `bai-hoc/`, `trang/` tách ra từ khung web
   - `THCS`, `THPT`, `KTCHUNG`: nội dung bài lập trình từng cấp

   Đầu file lấy thứ cần dùng (`const { $, el } = KHUNG`), cuối file góp thứ mình có (`Object.assign(KHUNG, { … })`). File nạp trước cần gọi hàm của file nạp sau thì viết `KHUNG.di()` bên trong một hàm.
2. **ES module** cho phần cần Firebase (`tai-khoan/`, `giao-vien/`), dùng `import`/`export` bình thường.

Phần `js/tai-lieu/` và `js/giao-vien/` không nằm trong `index.html`: `js/khung/dieu-huong.js` tải chúng khi người dùng mở trang (`taiTaiLieu`, `taiGiaoVien`).

Thêm file script thường mới thì nhớ thêm thẻ `<script>` vào `index.html`, đúng chỗ.

## Quy ước

- Tên biến và hàm: tiếng Việt không dấu, ngắn (`luu`, `trangBai`, `moLop`). Ghi chú: tiếng Việt có dấu, nói vì sao.
- Dữ liệu người dùng nhập phải qua `esc()` trước khi đưa vào `innerHTML`.
- Màu dùng biến có sẵn (`--chu`, `--mat`, `--cam`…) để nền tối tự đúng.
- Không sửa tay `js/tai-lieu/data.js` (do `npm run build` tạo ra) và `js/lib/` (thư viện ngoài).

## Trước khi gửi

```bash
npm run dinh-dang    # định dạng lại code
npm run kiem-tra     # kiểm lõi mô phỏng
```

Làm trên nhánh riêng rồi mở Pull Request. Sửa giao diện thì xem thử ở bề rộng 360, 768 và 1366 px.

## Không đưa lên GitHub

Kho này công khai. Không commit email, mật khẩu, tên thật của học sinh. `firestore.rules` có email quản trị nên đã nằm trong `.gitignore`; cần file này thì hỏi trực tiếp người giữ dự án.
