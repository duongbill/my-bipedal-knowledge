# Luật làm việc cho Claude trong dự án My Bipedal (web học liệu)

Đọc hết file này trước khi sửa bất cứ thứ gì. Luật ghi "PHẢI" là bắt buộc, không có ngoại lệ trừ khi người dùng nói rõ.

## 1. Bối cảnh

- Web tĩnh, JavaScript thuần (không framework, không bundler), định tuyến bằng hash: `di()` trong `js/khung/dieu-huong.js`.
- Kho `duongbill/my-bipedal-knowledge` là **công khai** và chạy trên GitHub Pages: mọi thứ commit lên là ai cũng đọc được.
- Người dùng nói tiếng Việt. Trả lời, ghi chú code, nội dung web: tiếng Việt có dấu. Tên biến/hàm theo kiểu sẵn có (tiếng Việt không dấu, ngắn: `trangSo`, `veDsSo`, `luu`).
- Đối tượng đọc web: học sinh THCS/THPT, giáo viên. Câu ngắn, rõ, không thuật ngữ thừa.

## 2. Git và dữ liệu riêng tư

- PHẢI hỏi và được đồng ý rõ ràng trước mỗi lần `git commit`, `git push`, tạo nhánh, đổi lịch sử. Đồng ý một lần không áp dụng cho lần sau.
- KHÔNG đưa email, tên thật, khóa bí mật vào code chạy phía trình duyệt hay file được commit.
- `firestore.rules` chứa email quản trị nên nằm trong `.gitignore`: chỉ sửa ở máy, người dùng tự dán vào Firebase console. Không bỏ nó khỏi `.gitignore`, không chép email đó sang file khác.
- Cấu hình Firebase web (`apiKey`…) là công khai theo thiết kế; bảo mật nằm ở luật Firestore. Mọi thay đổi cấu trúc dữ liệu `lop/`, `users/`, `tien_do/` PHẢI sửa luật tương ứng và báo người dùng cần Publish lại.
- Không xóa, không ghi đè file người dùng tự sửa mà mình không viết. Nếu file đổi ngoài ý (ví dụ `js/tai-lieu/tai-lieu.js` có tính năng tự đánh dấu đã đọc), giữ nguyên và làm việc quanh nó.

## 3. Cấu trúc và build

- Sơ đồ thư mục và cách các file nối với nhau: `CONTRIBUTING.md`. Khung web `js/khung/`, trang `js/trang/`, bài học `js/bai-hoc/`, nội dung `js/noi-dung/`, CSS `css/01…12-*.css` (thứ tự nạp là thứ tự ghi đè).
- Tài liệu: sửa file `.md` trong `tai-lieu/`, rồi PHẢI chạy `npm run build` để tạo lại `js/tai-lieu/data.js` (không sửa tay file này). Mục mới PHẢI có link trong `tai-lieu/README.md`.
- Chú thích từ khó: thêm/bớt trong `tools/tu-dien.json` rồi build. Tránh mẫu mơ hồ dễ bắt nhầm (đã bỏ: roll, pitch, yaw, ratio, phản hồi).
- Tài khoản: `js/tai-khoan/`; lớp học và soạn bài: `js/giao-vien/` (ES module, Firebase SDK qua CDN gstatic).
- Không thêm thư viện, framework hay bước build mới nếu người dùng chưa đồng ý.

## 4. Nội dung kỹ thuật

- Số liệu trong tài liệu PHẢI lấy từ mã nguồn hai kho Mybipedal-deploy / Mybipedal_rl_lab hoặc tính lại được. Không đoán. Chưa kiểm chứng thì ghi vào `tai-lieu/phu-luc/K-can-kiem-chung.md`.
- Tham chiếu chéo (ví dụ "xem 5.5") PHẢI trỏ tới mục có thật; sau build kiểm tra không có link gãy.

## 5. Giao diện và responsive (bắt buộc kiểm trước khi báo xong)

Mỗi thay đổi về CSS/bố cục PHẢI kiểm ở các cỡ sau, không chỉ màn hình đang dùng:

| Thiết bị | Cỡ (px) |
|---|---|
| Điện thoại nhỏ (Android phổ thông) | 360 × 740 |
| iPhone | 390 × 844 |
| Điện thoại xoay ngang | 844 × 390 |
| Máy tính bảng dọc | 768 × 1024 |
| Máy tính bảng ngang / laptop nhỏ | 1024 × 768 |
| Laptop | 1366 × 768 |
| Màn lớn | 1920 × 1080 |

Cách kiểm:

1. Chạy server: `python -m http.server 8123` trong thư mục dự án.
2. Quét tràn ngang tự động: `python tools/kiem-responsive.py [lọc-route]` (dùng `tools/kiem-khung.html`). Kết quả PHẢI là 0 lượt có vấn đề, hoặc giải thích được từng dòng.
3. Chụp ảnh và **tự xem ảnh** ít nhất ở 360, 768, 1366, 1920 cho các trang đã sửa. Edge headless không cho cửa sổ hẹp hơn ~492px: với 360/390 phải chụp qua khung `tools/kiem-khung.html?u=<hash>&w=360&h=740`.

Quy tắc CSS rút ra từ lỗi đã gặp:

- Không để thanh đầu trang tràn ở 360px. Thêm nút mới vào `.top` thì tính lại tổng chiều rộng.
- Không dùng `@media(pointer:coarse)` để **hiện** thứ chỉ dành cho điện thoại: laptop cảm ứng cũng là `coarse`. Ẩn/hiện theo bề rộng (`max-width`).
- Bố cục toàn màn hình trên màn rộng PHẢI canh theo `--rong` như thanh menu, không dính lề trái để trống nửa phải.
- Cột bên có cuộn riêng: phần đầu (tiêu đề, tìm kiếm, bộ lọc) đứng yên, chỉ danh sách cuộn. Dùng `scrollTop` của chính cột đó; KHÔNG dùng `scrollIntoView` (kéo cả trang theo).
- Không dựng lại toàn bộ trang khi chỉ một phần đổi (chuyển mục, lọc, tìm): cập nhật phần đổi để giữ vị trí cuộn và con trỏ trong ô nhập.
- Hàng nút lọc nhiều mục: một hàng cuộn ngang, không xuống 3 to 4 dòng.
- Vùng bấm trên điện thoại ≥ 44px. Chữ nội dung ≥ 16px trên điện thoại.
- Kiểm cả nền tối (`#nen`) cho thành phần mới; dùng biến màu (`--chu`, `--mo`, `--mat`, `--ke`, `--cam`…), không mã màu cứng.
- Hiệu ứng chuyển động PHẢI tắt được với `prefers-reduced-motion: reduce`.

## 6. Kiểm tra trước khi báo "xong"

- `node --check` cho mọi file JS đã sửa; `npm run build` nếu đụng tài liệu.
- Responsive theo mục 5.
- Báo đúng sự thật: cái gì đã kiểm (bằng cách nào), cái gì chưa kiểm. Không nói "đã sửa" khi chưa nhìn ảnh kết quả.
- File tạm (ảnh chụp, script thử) để ở thư mục scratchpad, không để rác trong dự án.

## 7. Lệnh shell

- Không dùng heredoc phức tạp chứa `$` hay dấu backtick; viết script ra file bằng công cụ ghi file rồi chạy.
- Chỉ dừng tiến trình do chính mình mở.

## 8. Skill của dự án (`.claude/skills/`)

Cách làm chi tiết và công cụ kiểm nằm trong skill, đi cùng repo nên máy nào cũng dùng được. Nạp skill tương ứng trước khi làm:

| Skill | Khi nào | Công cụ kèm |
|---|---|---|
| `quy-uoc-code` | Sửa bất kỳ file `.js`, `.css`, `index.html` | |
| `kiem-giao-dien` | Sau mỗi thay đổi giao diện, trước khi báo xong | `chup.py` (chụp route bất kỳ), `khung-mau.html` (trang mẫu cho phần cần đăng nhập) |
| `firebase-lop-hoc` | Đụng tài khoản, lớp, tiến độ, CMS, luật Firestore | `thu-tai-khoan.py` (thử Email/Password, tự xóa; hỏi trước khi chạy) |
| `viet-tai-lieu` | Sửa `tai-lieu/`, ảnh tài liệu, `tools/tu-dien.json` | `kiem-link.mjs` (link gãy, neo, "xem 5.5", mục lục) |

Rút ra bài học mới khi làm việc (lỗi đã gặp, cách kiểm mới) thì ghi vào skill liên quan, không để trong bộ nhớ riêng của máy. Skill được commit lên kho công khai: không ghi email, mật khẩu, khóa bí mật.
