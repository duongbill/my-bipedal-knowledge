# P.1 Thông số kỹ thuật

<div class="tuongtac" data-tt="khop3d"></div>

## Tổng thể

| Hạng mục | Giá trị |
|---|---|
| Kiểu | Robot hai chân, thân nổi, bàn chân phẳng |
| Bậc tự do | 10, mỗi chân 5 |
| Chiều cao | 550 mm |
| Khối lượng robot thật | 8,4 kg |
| Khối lượng trong mô hình mô phỏng | 7,13 kg |
| Tốc độ đi ổn định | 0,2–0,3 m/s trên sàn phẳng |
| Vật liệu khung | Chi tiết in 3D, nhựa pha sợi carbon ([P.5](P.5-in-3d.md)) |
| Chi phí vật tư | Dưới 30 triệu đồng |

Khối lượng robot thật lớn hơn mô hình 1,27 kg. Phần chênh chưa được đo riêng từng chi tiết, xem K20 ở [Phụ lục K](../phu-luc/K-can-kiem-chung.md).

## Kích thước chân

Các số dưới đây tính từ vị trí khớp trong `mjmodel.xml`.

| Khoảng cách | Giá trị |
|---|---|
| Trục hông pitch tới trục gối (chân duỗi) | 188 mm |
| Trục gối tới trục cổ chân | 154 mm |
| Giữa hai trục hông roll | 223 mm |

## Khớp và động cơ

| Khớp | Trục quay | Động cơ | Mô-men đỉnh | Tầm quay (MJCF) |
|---|---|---|---|---|
| Hông pitch | Ngang (y) | RS02 | 17 N·m | −180° … 150° |
| Hông roll (chân trái) | Dọc hướng đi (x) | RS02 | 17 N·m | −178° … 17° |
| Hông yaw | Thẳng đứng (z) | RS05 (EduLite 05) | 6 N·m | −172° … 172° |
| Gối | Ngang (y) | RS00 | 14 N·m | −90° … 14° |
| Cổ chân pitch | Ngang (y) | RS00 | 14 N·m | −92° … 84° |

Bảng đầy đủ theo radian, kèm Kp và Kd: [Phụ lục A](../phu-luc/A-bang-khop.md).

## Phân bố khối lượng trong mô hình

| Phần | Khối lượng (kg) | Tỉ lệ |
|---|---|---|
| Thân (`base_link`) | 1,29 | 18 % |
| Pin | 0,68 | 10 % |
| Mười động cơ | 3,28 | 46 % |
| Khung hai chân | 1,88 | 26 % |

Gần một nửa khối lượng nằm ở động cơ. Vì vậy chỗ đặt động cơ quyết định chân nặng hay nhẹ, xem [P.4](P.4-thiet-ke-chan.md).

## Máy tính, cảm biến, nguồn

| Hạng mục | Giá trị |
|---|---|
| Máy tính | Radxa Rock 5B+ (ARM64) |
| Giao tiếp động cơ | USB2CAN bốn cổng, CAN 1 Mbit/s |
| IMU | DM-IMU-L1, cổng nối tiếp 921.600 baud |
| Nguồn | Pin 36 V, 5000 mAh |
| Tay cầm | S102, tương thích Xbox 360, đầu thu USB |

Sơ đồ đấu nối: [P.7 Điện và truyền thông](P.7-dien-va-truyen-thong.md).
