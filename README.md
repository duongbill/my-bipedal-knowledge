# MyBiRobot: học liệu kit robot đổi chân thành tay

Đề tài: *Kit robot mô-đun chi phí thấp hoán đổi chân – tay, học đi và thao tác bằng học tăng cường từ mô phỏng ra thực tế phục vụ giáo dục STEM*.

Web học tương tác về bộ kit MyBiRobot, hiện dạy trên bản hai chân MyBipedal, có mô hình 3D dựng bằng three.js. Ba bậc Tiểu học, THCS, THPT cùng đi một hành trình năm chặng, từ lúc robot còn ngã đến khi đi được trong mô phỏng. Có sổ tay thuật ngữ và bài kiểm tra cuối bài.

**Mở web:** https://my-birobot.web.app/

Học được ngay trên web:
- **Sân chơi mô phỏng** (`#/san-choi`): robot thật trong MuJoCo, đi bằng chính sách đã huấn luyện, lái bằng bàn phím, tay cầm hoặc cần ảo. Trang con `#/san-choi/hai-tay`: robot hai tay gắp khối (điều khiển lập trình sẵn, không phải policy). `#/san-choi/kham-pha`: quay khớp, tháo rời, đổi chân thành tay.
- **Bài lập trình** (`#/lap-trinh`): 52 bài cho ba cấp, kéo thả khối hoặc gõ Python với `myrobot_sdk`, chấm tự động.
- Hai bài lý thuyết đầy đủ: Moment lực tại khớp gối (THCS), Thiết kế hàm thưởng (THPT).

## Tài liệu

Mục **Tài liệu** trên web (`#/tai-lieu`) gồm: bắt đầu nhanh, phần cứng, `myrobot_sdk`, giáo trình học tăng cường "từ ngã đến đi" và phần tra cứu. Nội dung gốc là các file Markdown trong `tai-lieu/`; web đọc bản đã gói sẵn trong `js/tai-lieu/data.js`.

Sau khi sửa hoặc thêm file `.md` (nhớ thêm link vào `tai-lieu/README.md` để mục mới có trong mục lục), chạy:

```bash
npm install      # lần đầu
npm run build    # tạo lại js/tai-lieu/data.js
```

Rồi commit cả file `.md` lẫn `js/tai-lieu/data.js`.

Hình ảnh trong tài liệu nằm ở `tai-lieu/hinh/`:

- `*.svg`: sơ đồ vẽ tay theo đúng số liệu trong mã, được nhúng thẳng vào trang.
- `*.webp`: ảnh và gif lấy từ hai kho mã, nén bằng `python tools/chuyen-anh.py`.

Hình tương tác ("Thử tay": PD, tư thế chân, pha dáng đi, máy trạng thái, hàm thưởng, robot 3D) nằm trong `js/tai-lieu/tuong-tac.js`. Muốn chèn vào file `.md`, viết `<div class="tuongtac" data-tt="pd"></div>`. Vị trí các hình đang được chèn ghi trong `tools/chen-hinh.py`.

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

```
index.html          khung trang và thứ tự nạp script
css/                01 đến 12, nạp theo số thứ tự
js/khung/           tiện ích, tiến độ trên máy, điều hướng, menu
js/trang/           trang chủ, Dự án, sổ tay, trang giáo viên
js/bai-hoc/         màn hình học, câu hỏi, kiểm tra, trò chơi Tiểu học
js/lap-trinh/       khung bài lập trình, khối kéo thả, ô soạn Python
js/noi-dung/        toàn bộ nội dung: lộ trình, bài, đề, lời giải, thuật ngữ
js/san-choi/        giao diện Sân chơi, robot hai tay, lắp robot
js/mophong/         lõi vật lý MuJoCo, dựng hình 3D, chạy Python
js/tai-lieu/        trang tài liệu; data.js do npm run build tạo ra
js/tai-khoan/       đăng nhập, vào lớp, đồng bộ tiến độ (Firebase)
js/giao-vien/       lớp học, giao bài, nhận xét, soạn bài (Firebase)
js/lib/             thư viện ngoài: three.js, Blockly, MuJoCo
tai-lieu/           nội dung tài liệu, file Markdown
sdk/                thư viện Python myrobot_sdk
mo-hinh/            mô hình robot và chính sách, tạo bằng tools/build-*.mjs
mau/                môi trường học tăng cường mẫu chạy bằng CPU
tools/              script đóng gói và kiểm tra
```

Người mới vào làm đọc [CONTRIBUTING.md](CONTRIBUTING.md): cách chạy, muốn sửa gì thì mở file nào, quy ước code.

Chưa đăng nhập thì tiến độ học chỉ lưu trong trình duyệt của máy đó; vào lớp hoặc đăng nhập thì được lưu lên tài khoản.
