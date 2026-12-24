# S.3 Đọc cảm biến

Robot có hai nguồn thông tin: **IMU** trên thân và **bộ đo góc** trong từng động cơ. Robot không có camera hay cảm biến khoảng cách.

## IMU: thân đang nghiêng thế nào

IMU đo tốc độ góc và gia tốc, rồi kết hợp hai thứ để tính góc nghiêng.

```python
import math
import myrobot_sdk as robot

while True:
    imu = robot.get_imu()
    print(f"chúi {math.degrees(imu.pitch):.1f}  nghiêng {math.degrees(imu.roll):.1f}")
    robot.wait(0.2)
```

| Số đo | Ưu điểm | Nhược điểm |
|---|---|---|
| Con quay (gyro) | Phản ứng nhanh, ít nhiễu | Cộng dồn lâu thì trôi |
| Gia tốc kế | Biết hướng trọng lực | Bị nhiễu khi robot va đất |

Vì yaw không dựa vào trọng lực được nên góc này trôi dần theo thời gian trên robot thật. Trong mô phỏng thì không.

## Bộ đo góc: khớp đang ở đâu

```python
goc = robot.get_joint_position("left_knee_joint")
print("Gối trái:", round(math.degrees(goc), 1), "độ")
```

Ở tư thế đứng, gối trái khoảng −29 độ (−0,5 rad). Dấu âm nghĩa là gập về phía sau.

## Góc đặt và góc thật

Góc đọc được luôn lệch một ít so với góc đặt, vì bộ PD cần có sai lệch mới sinh ra lực. Độ lệch gần đúng bằng:

<p class="ct">độ lệch ≈ mô-men tải / Kp</p>

Ví dụ tải 4 N·m, Kp = 80 thì lệch 0,05 rad, khoảng 2,9 độ.

## Lọc nhiễu

Trung bình trượt mũ là cách lọc đơn giản nhất:

```python
loc = 0.0
while True:
    loc = 0.9 * loc + 0.1 * robot.get_imu().pitch
    robot.wait(0.02)
```

Hệ số càng gần 1 thì tín hiệu càng mượt nhưng càng trễ. Trễ quá lớn làm robot mất thăng bằng, xem [N.3](../nen-tang/N.3-roi-rac-tan-so-loc.md).

## Thực hành

- [Đọc góc của khớp](#/lap-trinh/doc-goc-khop)
- [Báo động khi nghiêng](#/lap-trinh/cam-bien-nghieng)
