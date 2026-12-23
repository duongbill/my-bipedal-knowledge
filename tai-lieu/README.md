# Tài liệu Mybipedal: Từ ngã đến đi

Tài liệu này đi qua toàn bộ quy trình làm cho robot hai chân **Mybipedal** đi được trong mô phỏng. Điểm xuất phát là một mô hình chưa tự đứng nổi. Tiếp theo là huấn luyện bằng học tăng cường trong Isaac Lab. Cuối cùng, chính sách đã huấn luyện được chạy trong MuJoCo bằng chính phần mềm sẽ chạy trên robot thật.

Mọi con số, tên file và tên tham số đều lấy từ hai kho mã:

| Kho mã | Vai trò | Ngôn ngữ chính |
|---|---|---|
| [`Mybipedal_rl_lab`](https://github.com/long-vuhoang/Mybipedal_rl_lab) | Huấn luyện chính sách đi bằng PPO trên Isaac Lab | Python |
| [`Mybipedal-deploy`](https://github.com/long-vuhoang/Mybipedal-deploy) | Chạy chính sách trên MuJoCo hoặc robot thật, dùng middleware AimRT | C++20 |

Phiên bản mã dùng để đối chiếu: `Mybipedal_rl_lab@1dadd48` và `Mybipedal-deploy@6032fdf`. Đường dẫn trong tài liệu tính từ gốc của từng kho, ví dụ `Mybipedal_rl_lab/exts/...`.

---

<div class="tuongtac" data-tt="robot3d"></div>

![Tám giai đoạn của hành trình "từ ngã đến đi"](hinh/hanh-trinh.svg)

<!-- anh-ai: bia-tong-quan | Robot Mybipedal tập những bước đầu tiên -->

## Mục lục

### PHẦN I: MỞ ĐẦU

**0. Giới thiệu**
- [0.1 Mybipedal là gì](00-mo-dau/0.1-mybipedal-la-gi.md)
- [0.2 Bản đồ hành trình tám giai đoạn](00-mo-dau/0.2-ban-do-hanh-trinh.md)
- [0.3 Hai kho mã nối với nhau thế nào](00-mo-dau/0.3-hai-kho-ma.md)
- [0.4 Cách đọc tài liệu này](00-mo-dau/0.4-cach-doc-tai-lieu.md)
- [0.5 Kiến thức cần có trước](00-mo-dau/0.5-kien-thuc-can-co.md)

**N. Kiến thức nền**
- [N.1 Hệ trục, phép quay và trọng lực chiếu](nen-tang/N.1-he-truc-phep-quay.md)
- [N.2 Động lực học một khớp và hệ bậc hai](nen-tang/N.2-dong-luc-hoc-khop.md)
- [N.3 Thời gian rời rạc, tần số và bộ lọc](nen-tang/N.3-roi-rac-tan-so-loc.md)
- [N.4 Xác suất cho học tăng cường](nen-tang/N.4-xac-suat.md)
- [N.5 Mạng nơ-ron: MLP, hàm kích hoạt và tối ưu](nen-tang/N.5-mang-no-ron.md)
- [N.6 Lý thuyết học tăng cường: từ MDP tới PPO](nen-tang/N.6-ly-thuyet-rl.md)

### PHẦN II: HÀNH TRÌNH "TỪ NGÃ ĐẾN ĐI"

**1. Chuẩn bị môi trường**
- [1.1 Yêu cầu máy tính](01-chuan-bi-moi-truong/1.1-yeu-cau-may.md)
- [1.2 Cài Isaac Sim và Isaac Lab](01-chuan-bi-moi-truong/1.2-cai-isaac-sim-isaac-lab.md)
- [1.3 Cài Mybipedal_rl_lab](01-chuan-bi-moi-truong/1.3-cai-rl-lab.md)
- [1.4 Cài Mybipedal-deploy](01-chuan-bi-moi-truong/1.4-cai-deploy.md)
- [1.5 MuJoCo, giao diện đồ họa và tay cầm](01-chuan-bi-moi-truong/1.5-mujoco-glfw-tay-cam.md)
- [1.6 Kiểm tra cài đặt](01-chuan-bi-moi-truong/1.6-kiem-tra-cai-dat.md)

**2. Mô hình hóa robot**
- [2.1 Cơ thể và mười khớp](02-mo-hinh-hoa-robot/2.1-co-the-va-muoi-khop.md)
- [2.2 URDF: mô tả robot cho Isaac Lab](02-mo-hinh-hoa-robot/2.2-urdf.md)
- [2.3 MJCF: mô tả robot cho MuJoCo](02-mo-hinh-hoa-robot/2.3-mjcf.md)
- [2.4 Từ URDF sang USD](02-mo-hinh-hoa-robot/2.4-usd.md)
- [2.5 Giới hạn khớp, khối lượng và quán tính](02-mo-hinh-hoa-robot/2.5-gioi-han-khoi-luong-quan-tinh.md)
- [2.6 Kiểm tra mô hình](02-mo-hinh-hoa-robot/2.6-kiem-tra-mo-hinh.md)
- [2.7 Ôn tập chương 2](02-mo-hinh-hoa-robot/2.7-on-tap.md)

**3. Đưa robot vào mô phỏng: robot chưa đứng được**
- [3.1 Dựng cảnh mô phỏng](03-dua-robot-vao-mo-phong/3.1-dung-canh.md)
- [3.2 Cấu hình articulation và tư thế ban đầu](03-dua-robot-vao-mo-phong/3.2-articulation-tu-the-ban-dau.md)
- [3.3 Thí nghiệm: thả robot không điều khiển](03-dua-robot-vao-mo-phong/3.3-tha-robot-khong-dieu-khien.md)
- [3.4 Mô hình động cơ có trễ](03-dua-robot-vao-mo-phong/3.4-mo-hinh-dong-co.md)
- [3.5 Thời gian trong mô phỏng](03-dua-robot-vao-mo-phong/3.5-thoi-gian-mo-phong.md)
- [3.6 Ôn tập chương 3](03-dua-robot-vao-mo-phong/3.6-on-tap.md)

**4. Đứng vững bằng bộ điều khiển PD**
- [4.1 Bộ điều khiển PD](04-dung-vung-bang-pd/4.1-bo-dieu-khien-pd.md)
- [4.2 Hệ số Kp, Kd của từng khớp](04-dung-vung-bang-pd/4.2-he-so-kp-kd.md)
- [4.3 Giới hạn mô-men và vận tốc](04-dung-vung-bang-pd/4.3-gioi-han-mo-men-van-toc.md)
- [4.4 Tư thế zero và tư thế stand](04-dung-vung-bang-pd/4.4-tu-the-zero-stand.md)
- [4.5 Máy trạng thái idle, zero, stand, walk](04-dung-vung-bang-pd/4.5-may-trang-thai.md)
- [4.6 Lỗi thường gặp khi đứng](04-dung-vung-bang-pd/4.6-loi-thuong-gap.md)
- [4.7 Ôn tập chương 4](04-dung-vung-bang-pd/4.7-on-tap.md)

**5. Thiết kế bài toán học tăng cường**
- [5.1 Học tăng cường và PPO nhập môn](05-thiet-ke-bai-toan-rl/5.1-rl-va-ppo.md)
- [5.2 Lệnh điều khiển: vận tốc và dáng đi](05-thiet-ke-bai-toan-rl/5.2-lenh-dieu-khien.md)
- [5.3 Hành động: mười vị trí khớp](05-thiet-ke-bai-toan-rl/5.3-hanh-dong.md)
- [5.4 Quan sát của chính sách: 42 giá trị](05-thiet-ke-bai-toan-rl/5.4-quan-sat-chinh-sach.md)
- [5.5 Lịch sử mười bước và bộ ước lượng vận tốc](05-thiet-ke-bai-toan-rl/5.5-lich-su-va-bo-uoc-luong.md)
- [5.6 Quan sát của critic](05-thiet-ke-bai-toan-rl/5.6-quan-sat-critic.md)
- [5.7 Phần thưởng: 31 thành phần](05-thiet-ke-bai-toan-rl/5.7-phan-thuong.md)
- [5.8 Điều kiện kết thúc](05-thiet-ke-bai-toan-rl/5.8-dieu-kien-ket-thuc.md)
- [5.9 Ngẫu nhiên hóa miền](05-thiet-ke-bai-toan-rl/5.9-ngau-nhien-hoa.md)
- [5.10 Curriculum](05-thiet-ke-bai-toan-rl/5.10-curriculum.md)
- [5.11 Ôn tập chương 5](05-thiet-ke-bai-toan-rl/5.11-on-tap.md)

**6. Huấn luyện**
- [6.1 Cấu hình PPO](06-huan-luyen/6.1-cau-hinh-ppo.md)
- [6.2 Mạng actor, critic và encoder](06-huan-luyen/6.2-kien-truc-mang.md)
- [6.3 Chạy huấn luyện](06-huan-luyen/6.3-chay-train.md)
- [6.4 Đọc log và TensorBoard](06-huan-luyen/6.4-doc-log-tensorboard.md)
- [6.5 Các mốc trong quá trình học](06-huan-luyen/6.5-cac-moc-hoc.md)
- [6.6 Sự cố khi huấn luyện](06-huan-luyen/6.6-su-co-huan-luyen.md)
- [6.7 Ôn tập chương 6](06-huan-luyen/6.7-on-tap.md)

**7. Đánh giá và xuất mô hình**
- [7.1 Chạy thử chính sách](07-danh-gia-va-xuat-mo-hinh/7.1-play.md)
- [7.2 Lái robot bằng bàn phím](07-danh-gia-va-xuat-mo-hinh/7.2-play-control.md)
- [7.3 Xuất chính sách và encoder](07-danh-gia-va-xuat-mo-hinh/7.3-xuat-onnx.md)
- [7.4 Kiểm tra file ONNX](07-danh-gia-va-xuat-mo-hinh/7.4-kiem-tra-onnx.md)
- [7.5 Ôn tập chương 7](07-danh-gia-va-xuat-mo-hinh/7.5-on-tap.md)

**8. Sim2Sim: robot đi được trên MuJoCo**
- [8.1 Kiến trúc phần mềm deploy](08-sim2sim-mujoco/8.1-kien-truc-deploy.md)
- [8.2 Module mô phỏng MuJoCo](08-sim2sim-mujoco/8.2-sim-module.md)
- [8.3 Bộ điều khiển RL trong C++](08-sim2sim-mujoco/8.3-rl-controller.md)
- [8.4 File cấu hình của control module](08-sim2sim-mujoco/8.4-cau-hinh-yaml.md)
- [8.5 Chạy mô phỏng và lái bằng tay cầm](08-sim2sim-mujoco/8.5-chay-run-sim.md)
- [8.6 Checklist khớp nối Isaac Lab và MuJoCo](08-sim2sim-mujoco/8.6-checklist-sim2sim.md)
- [8.7 Robot đi được](08-sim2sim-mujoco/8.7-robot-di-duoc.md)
- [8.8 Ôn tập chương 8](08-sim2sim-mujoco/8.8-on-tap.md)

### PHẦN III: PHỤ LỤC TRA CỨU

- [A. Bảng mười khớp](phu-luc/A-bang-khop.md)
- [B. Bảng quan sát và đầu vào mạng](phu-luc/B-bang-quan-sat.md)
- [C. Bảng phần thưởng đầy đủ](phu-luc/C-bang-phan-thuong.md)
- [D. Tham số cấu hình của deploy](phu-luc/D-tham-so-deploy.md)
- [E. Cây thư mục hai kho mã](phu-luc/E-cay-thu-muc.md)
- [F. Lệnh nhanh](phu-luc/F-lenh-nhanh.md)
- [G. Thuật ngữ Anh–Việt](phu-luc/G-thuat-ngu.md)
- [H. Bảng sự cố và cách xử lý](phu-luc/H-su-co.md)
- [I. Hướng tới robot thật](phu-luc/I-huong-toi-robot-that.md)
- [J. Nguồn tham khảo và giấy phép](phu-luc/J-tham-khao-giay-phep.md)
- [K. Danh sách cần kiểm chứng](phu-luc/K-can-kiem-chung.md)

---

## Khuôn của mỗi mục

Mọi mục trong Phần II dùng chung một khuôn, nên người đọc luôn biết phần nào nằm ở đâu. Mục thuần lý thuyết có thể lược bớt vài phần.

| Phần | Nội dung |
|---|---|
| **.1 Mục đích** | Đọc xong mục này thì làm được gì |
| **.2 Bối cảnh** | Lý thuyết, hoặc lý do cần bước này |
| **.3 Đầu vào** | Cần chuẩn bị gì trước |
| **.4 Nội dung chính** | Các bước, lệnh, bảng |
| **.5 Mã nguồn liên quan** | Đường dẫn file và số dòng |
| **.6 Đầu ra** | Kết quả mong đợi |
| **.7 Kiểm tra** | Danh sách tự kiểm tra |
| **.8 Sự cố thường gặp** | Lỗi hay gặp và cách xử lý |

Mỗi giai đoạn mở đầu bằng **Trạng thái robot** và kết thúc bằng **Cổng hoàn thành**.

Các mục lý thuyết quan trọng có thêm khối **Đào sâu** (Trực giác → Toán → Ví dụ tính trên Mybipedal → Vì sao thiết kế như vậy → Hiểu lầm thường gặp → Câu hỏi thảo luận), đặt trước "Mã nguồn liên quan". Mỗi chương kết thúc bằng mục **Ôn tập**. Xem [0.4](00-mo-dau/0.4-cach-doc-tai-lieu.md).

Vì tài liệu dùng làm nền cho bài giảng, mọi con số trong khối Đào sâu và chương N đều tính lại được từ mã nguồn. Những chỗ còn là suy luận được gom trong [Phụ lục K](phu-luc/K-can-kiem-chung.md).
