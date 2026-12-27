# MyBiRobot: học liệu kit robot đổi chân thành tay

Đề tài: *Kit robot mô-đun chi phí thấp hoán đổi chân – tay, học đi và thao tác bằng học tăng cường từ mô phỏng ra thực tế phục vụ giáo dục STEM*.

Web học tương tác về bộ kit MyBiRobot, hiện dạy trên bản hai chân MyBipedal, có mô hình 3D dựng bằng three.js. Ba bậc Tiểu học, THCS, THPT cùng đi một hành trình năm chặng, từ lúc robot còn ngã đến khi đi được trong mô phỏng. Có sổ tay thuật ngữ và bài kiểm tra cuối bài.

**Mở web:** https://duongbill.github.io/my-bipedal-knowledge/

Học được ngay trên web:
- **Sân chơi mô phỏng** (`#/san-choi`): robot thật trong MuJoCo, đi bằng chính sách đã huấn luyện, lái bằng bàn phím, tay cầm hoặc cần ảo. Trang con `#/san-choi/hai-tay`: robot hai tay gắp khối (điều khiển lập trình sẵn, không phải policy). `#/san-choi/kham-pha`: quay khớp, tháo rời, đổi chân thành tay.
- **Bài lập trình** (`#/lap-trinh`): 52 bài cho ba cấp, kéo thả khối hoặc gõ Python với `myrobot_sdk`, chấm tự động.
- Hai bài lý thuyết đầy đủ: Moment lực tại khớp gối (THCS), Thiết kế hàm thưởng (THPT).

## Tài liệu

Mục **Tài liệu** trên web (`#/tai-lieu`) gồm: bắt đầu nhanh, phần cứng, `myrobot_sdk`, giáo trình học tăng cường "từ ngã đến đi" và phần tra cứu. Nội dung gốc là các file Markdown trong `tai-lieu/`; web đọc bản đã gói sẵn trong `js/tai-lieu-data.js`.

Sau khi sửa hoặc thêm file `.md` (nhớ thêm link vào `tai-lieu/README.md` để mục mới có trong mục lục), chạy:

```bash
npm install      # lần đầu
npm run build    # tạo lại js/tai-lieu-data.js
```

Rồi commit cả file `.md` lẫn `js/tai-lieu-data.js`.

Hình ảnh trong tài liệu nằm ở `tai-lieu/hinh/`:

- `*.svg`: sơ đồ vẽ tay theo đúng số liệu trong mã, được nhúng thẳng vào trang.
- `*.webp`: ảnh và gif lấy từ hai kho mã, nén bằng `python tools/chuyen-anh.py`.

Hình tương tác ("Thử tay": PD, tư thế chân, pha dáng đi, máy trạng thái, hàm thưởng, robot 3D) nằm trong `js/tai-lieu-tuongtac.js`. Muốn chèn vào file `.md`, viết `<div class="tuongtac" data-tt="pd"></div>`. Vị trí các hình đang được chèn ghi trong `tools/chen-hinh.py`.

## Chạy trên máy

Mở `index.html` bằng Chrome hoặc Edge là đọc được bài học và tài liệu. Sân chơi mô phỏng và bài lập trình cần chạy qua máy chủ:

```bash
python -m http.server 8123     # rồi mở http://localhost:8123
```

Phần gõ Python tải Pyodide từ CDN jsDelivr nên cần mạng.

## Kiểm tra

```bash
node tools/kiem-mo-phong.mjs       # lõi mô phỏng: đứng, đi, dốc, bậc, bị đẩy
python tools/kiem-responsive.py    # tràn ngang ở bảy cỡ màn hình
```

## Cấu trúc

- `js/bai-*.js`: nội dung từng bài
- `js/mophong/`: lõi mô phỏng (`mo-phong.js`), dựng hình (`ve.js`), sân dùng chung (`san.js`), chạy Python (`python.js`)
- `js/san-tay.js`, `js/mophong/hai-tay.js`, `js/mophong/kham-pha.js`: hai trang con của Sân chơi. Mô hình hai tay tạo bằng `tools/build-hai-tay.mjs`, kiểm bằng `node tools/kiem-hai-tay.mjs`
- `js/san-choi.js`: trang Sân chơi; `js/lap-trinh.js`: trang bài lập trình; `js/bai-lap-trinh.js`: nội dung, tiêu chí chấm và lời giải
- `js/khoi-robot.js`: khối lệnh robot cho Blockly; `js/soan-python.js`: ô soạn Python
- `sdk/`: thư viện `myrobot_sdk` và bộ chạy
- `mo-hinh/`: mô hình robot và chính sách, tạo bằng `tools/build-mo-hinh.mjs` từ kho Mybipedal-deploy
- `mau/moi-truong-rl/`: môi trường RL mẫu chạy bằng CPU
- `js/choi-nga.js`: bài Tiểu học "Vì sao robot ngã?", dùng khung chơi trong `js/choi.js`
- `js/ke-hoach.js`: kế hoạch từng tiết (Tiểu học 18, THCS 35, THPT 50 tiết), hiện ở `#/ke-hoach/<cấp>`
- `js/lo-trinh.js`: hành trình chung (HANHTRINH), danh sách chặng và bài của ba bậc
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
