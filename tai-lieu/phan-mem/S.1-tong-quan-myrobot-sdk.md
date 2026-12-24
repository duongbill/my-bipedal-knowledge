# S.1 Tổng quan myrobot_sdk

`myrobot_sdk` là bộ hàm Python để đọc cảm biến và ra lệnh cho robot. Phiên bản hiện tại (0.1.0) chạy trong trình duyệt, nối với robot trong mô phỏng MuJoCo.

> [!IMPORTANT]
> Thư viện này **chưa** điều khiển được robot thật. Tên hàm, đơn vị và luật chuyển trạng thái bám theo phần mềm C++ của kho `Mybipedal-deploy`, để kiến thức học ở đây dùng lại được khi đọc mã của robot thật.

## Hai mức điều khiển

| Mức | Hàm chính | Ai giữ thăng bằng | Dùng khi |
|---|---|---|---|
| Đi bộ | `walk()`, `stop()`, `walk_for()`, `turn()` | Chính sách đã huấn luyện | Lái robot, tránh vật cản, làm nhiệm vụ |
| Từng khớp | `set_joint_command()`, `set_pose()` | Chương trình của bạn | Học điều khiển khớp, tự viết dáng đi |

Lần đầu gọi hàm ở mức khớp, robot chuyển sang trạng thái `manual` và chính sách ngừng chạy.

## Cấu trúc một chương trình

```python
import myrobot_sdk as robot

while True:
    lenh = robot.get_joystick_command()      # 1. đọc
    robot.walk(lenh.vx, lenh.vy, lenh.wz)    # 2. tính và ra lệnh
    robot.wait(0.05)                         # 3. chờ tới nhịp sau
```

Vòng lặp đọc, tính, ra lệnh, chờ là khung của mọi chương trình điều khiển. Với `wait(0.05)`, vòng lặp chạy khoảng 20 lần mỗi giây.

> [!NOTE]
> Luôn có `wait()` trong vòng lặp `while True`. Robot chỉ chuyển động trong lúc chương trình chờ.

## Quy ước

| Đại lượng | Đơn vị | Chiều dương |
|---|---|---|
| Góc | rad | Theo quy tắc bàn tay phải quanh trục khớp |
| Tốc độ thẳng | m/s | x ra trước, y sang trái |
| Tốc độ xoay | rad/s | Ngược chiều kim đồng hồ khi nhìn từ trên |
| Mô-men | N·m | Cùng chiều với góc |
| Thời gian | s | |

## Trạng thái của robot

![Sơ đồ chuyển trạng thái idle, zero, stand, walk](../hinh/may-trang-thai.svg)

| Trạng thái | Robot làm gì |
|---|---|
| `idle` | Động cơ không sinh lực, robot sụp |
| `zero` | Mọi khớp về góc 0 trong 2 giây |
| `stand` | Đứng, gối hơi chùng |
| `walk` | Chính sách điều khiển, nhận lệnh tốc độ |
| `manual` | Chương trình ra lệnh từng khớp. Chỉ có trong `myrobot_sdk` |

## Đối chiếu với phần mềm robot thật

| `myrobot_sdk` | Mybipedal-deploy (C++) |
|---|---|
| `get_joystick_command()` | Topic `/cmd_vel` của `JoyStickModule` |
| `get_imu()` | Topic `/imu/data` của `ImuModule` |
| `get_joint_position()` | `XyberController::GetPosition` |
| `set_joint_command()` | `XyberController::SetMitCmd` |
| `set_mode()` | `StateMachine::OnEvent` |
| `walk()` | Đầu vào `/cmd_vel_limiter` của `RLController` |

## Xem thêm

- [S.2 Danh sách hàm](S.2-danh-sach-ham.md)
- [S.3 Đọc cảm biến](S.3-doc-cam-bien.md)
- [S.5 Dáng đi bằng if/else](S.5-dang-di-if-else.md)
