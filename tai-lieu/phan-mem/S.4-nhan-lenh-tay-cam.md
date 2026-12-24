# S.4 Nhận lệnh tay cầm

## Đường đi của lệnh trên robot thật

1. `JoyStickModule` đọc tay cầm 20 lần mỗi giây.
2. Khi giữ LB, vị trí hai cần được đổi thành tốc độ và gửi lên topic `/cmd_vel`.
3. Bộ giới hạn cho lệnh tăng dần, gửi tiếp `/cmd_vel_limiter`.
4. `RLController` đưa lệnh vào chính sách.

Phải giữ LB mới lái được. Đây là **nút xác nhận**: tay cầm rơi hoặc cần bị chạm nhầm thì robot không nhận lệnh mới.

## Viết lại bằng Python

```python
import myrobot_sdk as robot

while True:
    lenh = robot.get_joystick_command()
    robot.walk(lenh.vx, lenh.vy, lenh.wz)
    robot.wait(0.05)
```

Trên web, `get_joystick_command()` gộp cả tay cầm, bàn phím và cần ảo trên màn hình.

## Vùng chết

Cần gạt hiếm khi trả về đúng 0 khi thả tay. Bỏ qua các giá trị nhỏ để robot không tự trôi:

```python
def vung_chet(x, nguong=0.05):
    if abs(x) < nguong:
        return 0
    return x
```

Trang web đã bỏ qua 12 % đầu của cần gạt.

## Giới hạn tốc độ và gia tốc

Giới hạn tốc độ thôi chưa đủ. Lệnh nhảy từ 0 lên tối đa trong một nhịp vẫn làm robot mất thăng bằng. Cách thường dùng là giới hạn độ thay đổi mỗi nhịp:

```python
def tang_dan(cu, moi, toi_da_moi_nhip):
    doi = moi - cu
    if doi > toi_da_moi_nhip:
        doi = toi_da_moi_nhip
    elif doi < -toi_da_moi_nhip:
        doi = -toi_da_moi_nhip
    return cu + doi
```

Phần mềm mô phỏng dùng mức 0,5 m/s mỗi giây cho tiến lùi, 0,3 m/s mỗi giây cho sang ngang và 0,5 rad/s mỗi giây cho xoay, theo cấu hình của kho deploy.

## Thực hành

- [Nối tay cầm với robot](#/lap-trinh/tay-cam)
- [Tự tránh vật cản](#/lap-trinh/tranh-vat-can)

Cấu hình tay cầm của kho deploy: [1.5](../01-chuan-bi-moi-truong/1.5-mujoco-glfw-tay-cam.md) và [8.5](../08-sim2sim-mujoco/8.5-chay-run-sim.md).
