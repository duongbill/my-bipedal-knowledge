# My Bipedal: học liệu robot hai chân

Web học tương tác về robot hai chân My Bipedal, có mô hình 3D dựng bằng three.js. Có hai lộ trình THCS và THPT, sổ tay thuật ngữ và bài kiểm tra cuối bài.

**Mở web:** https://duongbill.github.io/my-bipedal-knowledge/

Bản demo có hai bài đầy đủ:
- THCS, bài 2.2: Moment lực tại khớp gối
- THPT, bài 3.2: Thiết kế hàm thưởng trong học tăng cường

## Tài liệu "Từ ngã đến đi"

Mục **Tài liệu** trên web (`#/tai-lieu`) là giáo trình chi tiết 65 mục, đưa robot từ lúc chưa đứng được tới lúc đi được trên MuJoCo. Nội dung gốc là các file Markdown trong `tai-lieu/`; web đọc bản đã gói sẵn trong `js/tai-lieu-data.js`.

Sau khi sửa hoặc thêm file `.md` (nhớ thêm link vào `tai-lieu/README.md` để mục mới có trong mục lục), chạy:

```bash
npm install      # lần đầu
npm run build    # tạo lại js/tai-lieu-data.js
```

Rồi commit cả file `.md` lẫn `js/tai-lieu-data.js`.

Hình ảnh trong tài liệu nằm ở `tai-lieu/hinh/`:

- `*.svg`: sơ đồ vẽ tay theo đúng số liệu trong mã, được nhúng thẳng vào trang.
- `*.webp`: ảnh và gif lấy từ hai kho mã, nén bằng `python tools/chuyen-anh.py`.
- `ai/`: chỗ chờ ảnh minh họa tạo bằng AI. Prompt và cách thêm ảnh xem trong `tai-lieu/hinh/ai/README.md`.

Hình tương tác ("Thử tay": PD, tư thế chân, pha dáng đi, máy trạng thái, hàm thưởng, robot 3D) nằm trong `js/tai-lieu-tuongtac.js`. Muốn chèn vào file `.md`, viết `<div class="tuongtac" data-tt="pd"></div>`. Vị trí các hình đang được chèn ghi trong `tools/chen-hinh.py`.

## Chạy trên máy

Tải về rồi mở `index.html` bằng Chrome hoặc Edge, không cần cài đặt.

## Cấu trúc

- `js/bai-*.js`: nội dung từng bài
- `js/lo-trinh.js`: danh sách chặng và bài
- `js/so-tay*.js`: thuật ngữ
- `js/robot3d.js`: mô hình 3D và mô phỏng
- `js/app.js`, `css/style.css`: giao diện
- `js/du-an.js`: trang Dự án, trang Chương trình học, trang Tiểu học
- `js/menu.js`: thanh menu
- `js/choi.js`: bài mẫu Tiểu học "Ra lệnh cho robot" (`#/choi/ra-lenh`), sửa lời nói và bản đồ ở `MAN`
- `js/khoi.js`: khối lệnh kéo thả kiểu Scratch, dùng trong `js/choi.js`
- `js/hoc.js`: màn hình học từng bước (`#/hoc/<bài>`); nội dung các bước ở `js/hoc-moment.js`
- `js/tai-lieu.js`: trang tài liệu (mục lục, tìm kiếm, đánh dấu đã đọc)
- `tools/build-tai-lieu.mjs`: gói `tai-lieu/*.md` thành `js/tai-lieu-data.js`

Tiến độ học chỉ lưu trong trình duyệt của từng máy.
