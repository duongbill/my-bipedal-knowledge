---
name: kiem-giao-dien
description: Quy trình kiểm giao diện và responsive bắt buộc của web My Bipedal (7 cỡ màn hình, nền tối, ảnh chụp tự xem, bản in). Dùng sau mỗi lần sửa CSS, bố cục hay HTML do JS sinh ra, trước khi báo xong.
---

# Kiểm giao diện

Luật gốc ở `CLAUDE.md` mục 5. Skill này là cách làm cụ thể, kèm hai công cụ trong thư mục này.

## 1. Chạy server

`python -m http.server 8123` trong thư mục dự án, chạy nền. Xong việc thì dừng đúng tiến trình mình mở.

## 2. Quét tràn ngang

```
python tools/kiem-responsive.py vao-lop giao-vien        # lọc theo chữ có trong route
python tools/kiem-responsive.py --anh <scratchpad>/anh vao-lop
```

Chỉ quét route có trong danh sách `TRANG` của script. Route khác (ví dụ `#/vao-lop/tk`, trang một lớp) dùng `chup.py`:

```
python .claude/skills/kiem-giao-dien/chup.py <scratchpad>/anh "#/vao-lop/tk" --co 360x740,768x1024,1366x768,1920x1080
```

Trong Git Bash, chuỗi bắt đầu bằng `/` như `"#/vao-lop/tk"` bị tự đổi thành đường dẫn Windows. Viết route không có `#/` (`vao-lop/tk`), `chup.py` tự thêm vào. Script cũng tự sửa lại chuỗi đã bị Git Bash đổi.

Không tự sửa `tools/kiem-responsive.py` chỉ để thêm route: người dùng có thể đang sửa file đó.

Kết quả phải là `0 lượt có vấn đề`, hoặc giải thích được từng dòng.

## 3. Tự xem ảnh

Mở ảnh bằng công cụ đọc ảnh, ít nhất ở **360, 768, 1366, 1920**, và nền tối ở một cỡ hẹp, một cỡ rộng. Những gì cần soi:

- Thứ tự thao tác trên điện thoại: nút chính có đứng **sau** các tùy chọn của nó không (dùng `order` trong `@media(max-width:…)`).
- Chữ bị ngắt giữa từ (`word-break:break-all` cắt cả chữ tiếng Việt, nên dùng `overflow-wrap:anywhere`).
- Ô nhập cạnh nhau có cao bằng nhau không.
- Khoảng trống thừa, nút dính nhau, chữ nhỏ hơn 16px trên điện thoại.

Ảnh trống, chỉ thấy chân trang và nút tài khoản rỗng: thường do chụp trước khi module nạp xong. Chụp lại riêng cỡ đó trước khi kết luận là lỗi.

Edge headless không cho cửa sổ hẹp hơn khoảng 492px: cỡ 360/390 luôn phải chụp qua khung (`tools/kiem-khung.html?u=<hash>&w=360&h=740`). Hai công cụ ở trên đã làm việc này.

## 4. Trang cần đăng nhập: dựng trang mẫu

CMS giáo viên, trang lớp, màn sau khi đăng nhập không chụp được bằng headless vì phải đăng nhập Firebase. Cách làm:

1. Trong scratchpad, tạo `mau/mau.html`: nạp các file `http://localhost:8123/css/*.css` theo số thứ tự như trong `index.html`, chép **đúng markup** mà JS sinh ra, điền dữ liệu giả. Đọc `?nen=toi` để đặt `document.documentElement.dataset.nen = 'toi'`.
2. Chép `khung-mau.html` của skill này vào cùng thư mục, đổi tên thành `khung.html`.
3. Chạy server thứ hai trong thư mục đó: `python -m http.server 8124`.
4. `python .claude/skills/kiem-giao-dien/chup.py <anh> "" "?nen=toi" --khung http://localhost:8124/khung.html`

Báo rõ với người dùng: trang mẫu chỉ kiểm được **CSS và bố cục**, chưa kiểm JS và Firebase thật.

## 5. Bản in (khi có `@media print`)

```
msedge --headless=new --disable-gpu --no-pdf-header-footer --user-data-dir=<scratchpad>/edge --virtual-time-budget=6000 --print-to-pdf=<scratchpad>/in.pdf <url>
```

Rồi mở PDF để xem: nền trắng, chữ đen, không lộ thanh menu hay nút, không cắt ngang thẻ (`break-inside:avoid`).

## 6. Báo kết quả

Ghi rõ: số lượt quét và số lỗi, những cỡ đã xem ảnh, phần nào kiểm bằng trang mẫu, phần nào chưa kiểm được. Ảnh và trang mẫu để trong scratchpad, không để trong dự án.
