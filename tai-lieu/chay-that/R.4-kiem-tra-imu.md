# R.4 Kiểm tra IMU

IMU cho robot biết thân đang nghiêng về đâu. Chỉ cần sai một dấu, robot sẽ "đỡ" nhầm hướng và ngã ngay khi vào `walk`.

| Mục | Giá trị |
|---|---|
| Loại | DM-IMU-L1 |
| Cổng | `/dev/ttyACM0`, 921.600 baud |
| Topic | `/imu/data`, 1000 Hz |
| Hệ trục cần có | x ra trước, y sang trái, z lên trên |
| File cấu hình | `src/module/imu_module/cfg/imu.yaml` |

## Cấu hình IMU mới

IMU mới mua cần được bật đầu ra gia tốc, con quay và quaternion.

1. Đặt `do_config: true` trong `imu.yaml`, rồi build lại.
2. Chạy `./run.sh` một lần. Chương trình in `[dm_imu] Config done.` sau khi đã lưu vào IMU.
3. Trả về `do_config: false`, rồi build lại.

## Bốn phép thử

Treo robot, bật xem topic theo cách ở [R.5](R.5-chay-lan-dau.md), chạy `./run.sh` và không bấm nút nào. Mở thêm một cửa sổ:

```bash
source /opt/ros/humble/setup.bash
ros2 topic echo /imu/data
```

Nghiêng thân robot bằng tay, rồi dán phần `orientation` vào ô dưới đây.

<div class="tuongtac" data-tt="imu"></div>

| Thao tác | Phải thấy |
|---|---|
| Đứng thẳng, đứng yên | Trọng lực gần (0; 0; −1) |
| Chúi ra trước | `g_x` dương |
| Nghiêng sang trái | `g_y` dương |
| Xoay thân sang trái | `angular_velocity.z` dương trong lúc xoay |

Làm đủ bốn dòng, kể cả khi chỉ vừa tháo IMU ra rồi lắp lại. Ý nghĩa của trọng lực chiếu nằm ở [N.1](../nen-tang/N.1-he-truc-phep-quay.md).

## Khi IMU gắn ngược

Thêm khối `imu_frame` vào `imu.yaml`. Ví dụ cho IMU lật úp quanh trục x:

```yaml
imu_frame:
  body_signs: [1, -1, -1]   # mỗi số là 1 hoặc -1, tích phải bằng 1
  world_z_down: false       # true nếu IMU dùng hệ có z hướng xuống
  quat_inverse: false       # true nếu quaternion đổi từ thế giới sang thân
```

Sửa xong phải làm lại bốn phép thử. Cách này chỉ xử lí được góc xoay 180°. IMU gắn xoay 90° thì phải tháo ra gắn lại. Nguồn: `imu_frame.h`.
