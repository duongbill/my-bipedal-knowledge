# P.8 Lắp robot trên mô hình 3D

Trang [Lắp robot](#/lap-rap) cho lắp 21 bộ phận vào thân robot ngay trên trình duyệt. Hình dạng, vị trí và khối lượng lấy từ mô hình `mjmodel.xml` mà robot dùng trong mô phỏng.

## Cách dùng

| Việc | Cách làm |
|---|---|
| Lắp | Kéo bộ phận từ khay, thả vào chỗ sáng màu cam. Hoặc bấm chọn bộ phận rồi bấm vào chỗ sáng |
| Xem thông tin | Bấm vào bộ phận đã lắp để đọc nhiệm vụ, khối lượng, kích thước |
| Tháo | Bấm vào bộ phận, chọn "Tháo ra". Chỉ tháo được khi không còn gì gắn vào nó |
| Xem bên trong | Kéo thanh "Tách rời", hoặc bật "Nhìn xuyên vỏ" |
| Xoay, phóng to | Kéo trên nền để xoay. Lăn chuột hoặc chụm hai ngón để phóng |

## Bảng bộ phận

Mỗi chân có mười bộ phận, hai chân đối xứng nhau.

| Thứ tự | Bộ phận | Tên trong mô hình (chân trái) | Khối lượng (kg) | Gắn vào |
|---|---|---|---|---|
| 1 | Động cơ hông pitch, RS02 | `RS02_1_1` | 0,384 | Thân |
| 2 | Khung hông pitch | `left_hip_pitch_link` | 0,094 | Động cơ hông pitch |
| 3 | Động cơ hông roll, RS02 | `RS02_4_1` | 0,384 | Khung hông pitch |
| 4 | Khung hông roll | `left_hip_roll_link` | 0,214 | Động cơ hông roll |
| 5 | Đùi | `left_hip_yaw_link` | 0,234 | Khung hông roll |
| 6 | Động cơ hông yaw, RS05 | `RS05_1_1` | 0,222 | Đùi |
| 7 | Cẳng chân | `left_knee_link` | 0,248 | Đùi |
| 8 | Động cơ gối, RS00 | `RS00_1_1` | 0,325 | Cẳng chân |
| 9 | Động cơ cổ chân, RS00 | `RS00_2_1` | 0,325 | Cẳng chân |
| 10 | Bàn chân | `left_ankle_pitch_link` | 0,151 | Động cơ cổ chân |

Cộng thêm thân 1,286 kg và pin 0,680 kg, cả robot trong mô hình nặng 7,13 kg.

> [!WARNING]
> Đây là mô hình để hiểu cấu tạo, chưa phải hướng dẫn lắp robot thật. Thứ tự trên suy ra từ cách các bộ phận nối với nhau trong mô hình. Vít, ổ bi, dây điện và mạch chưa có trong mô hình (K26, [Phụ lục K](../phu-luc/K-can-kiem-chung.md)).

## Câu hỏi khi lắp

1. Vì sao động cơ hông yaw nhỏ hơn động cơ hông pitch? Xem [P.3](P.3-dong-co-qdd.md).
2. Bộ phận nào nằm xa hông nhất mà vẫn nặng? Điều đó ảnh hưởng gì khi robot vung chân? Xem [P.4](P.4-thiet-ke-chan.md).
3. Nếu thêm khớp nghiêng cổ chân, động cơ thứ sáu sẽ đặt ở đâu? Xem [P.2](P.2-muoi-bac-tu-do.md).
