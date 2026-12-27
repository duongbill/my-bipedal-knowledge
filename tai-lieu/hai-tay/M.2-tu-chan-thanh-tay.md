# M.2 Từ chân thành tay

Bốn khớp đầu của mỗi tay là bốn khớp đầu của một chân MyBipedal. Xem từng bước đổi ở [trang cấu tạo robot](#/san-choi/kham-pha), hoặc làm bài [Chân biến thành tay](#/lap-trinh/chan-thanh-tay).

## Bộ phận đi đâu

| Bộ phận của chân | Trên tay | Cách lắp |
|---|---|---|
| Thân, pin | Thân, pin | Giữ nguyên |
| Khung hông pitch, khung hông roll | Vai, cùng bên | Giữ nguyên |
| Đùi | Bắp tay, cùng bên | Xoay 180° quanh trục đứng |
| Cẳng chân phải | Cẳng tay **trái** | Đổi bên |
| Cẳng chân trái | Cẳng tay **phải** | Đổi bên |
| Bàn chân | Không dùng | Tháo ra |
| | Cổ tay và tay kẹp | Lắp thêm, mỗi bên 3 động cơ |

Bảng này có được bằng cách so lưới 3D của hai robot: đặt lưới của chân vào đúng vị trí trên tay thì hai lưới trùng nhau.

Nhờ xoay đùi và đổi bên cẳng chân, khuỷu gập ra **phía trước**, ngược với gối gập ra phía sau.

## Bảy khớp và tay kẹp

Tên khớp trong mã vẫn giữ tên của chân: `hip` là vai, `knee` là khuỷu. Giới hạn dưới đây là của tay trái.

| Khớp | Tên trong mã | Động cơ | Tầm quay (rad) | Moment lớn nhất |
|---|---|---|---|---|
| Vai, đưa trước sau | `left_hip_pitch_joint` | RS02 | −3,14 … 2,61 | 17 N·m |
| Vai, dang ngang | `left_hip_roll_joint` | RS02 | −3,10 … 0,30 | 17 N·m |
| Xoay bắp tay | `left_hip_yaw_joint` | RS05 | −3,00 … 3,00 | 5,5 N·m |
| Khuỷu | `left_knee_joint` | RS00 | −2,30 … 0,25 | 14 N·m |
| Cổ tay, gập | `left_wrist_pitch_joint` | RS00 | −1,77 … 1,46 | 14 N·m |
| Cổ tay, nghiêng | `left_wrist_roll` | RS05 | −1,66 … 1,66 | 5,5 N·m |
| Cổ tay, xoay | `left_wrist_yaw` | RS05 | −1,66 … 1,66 | 5,5 N·m |
| Tay kẹp | `left_gripper` | RS05 | 0 … 1,82 | xem [M.3](M.3-dong-co-tay-kep.md) |

Tay phải là hình đối xứng: các khớp dang ngang, xoay và nghiêng đổi dấu.

> [!WARNING]
> Khuỷu gập tới −2,30 rad, còn gối chỉ tới −1,57 rad. Sau khi lắp thành tay, hãy quay khuỷu bằng tay hết tầm và nhìn dây điện trước khi cho động cơ chạy.

## Kích thước

| Đoạn | Dài |
|---|---|
| Trục vai tới trục khuỷu | 188 mm |
| Trục khuỷu tới trục cổ tay | 154 mm |
| Trục cổ tay tới điểm kẹp | 269 mm |
| Tổng khi duỗi thẳng | 611 mm |
