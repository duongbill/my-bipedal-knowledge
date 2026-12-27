# P.3 Động cơ QDD

## QDD là gì

QDD viết tắt của *quasi-direct drive*, nghĩa là truyền động gần như trực tiếp. Đó là cụm gồm động cơ không chổi than mô-men lớn và hộp số tỉ số thấp, thường dưới 10:1, kèm mạch điều khiển và bộ đo góc trong cùng một vỏ.

Mười khớp của Mybipedal đều dùng loại này, thuộc dòng Robstride.

## So sánh ba kiểu truyền động

| | Servo hộp số lớn | QDD | Truyền động trực tiếp |
|---|---|---|---|
| Tỉ số truyền | 100:1 trở lên | Khoảng 6:1 đến 10:1 | 1:1 |
| Mô-men trên khối lượng | Cao | Khá | Thấp |
| Quay ngược từ phía tải | Khó hoặc không được | Dễ | Rất dễ |
| Khi bàn chân va đất | Lực dồn vào bánh răng | Khớp lùi lại, giảm sốc | Khớp lùi lại |
| Ước lượng mô-men từ dòng điện | Sai số lớn do ma sát | Khá tốt | Tốt |

Robot đi bộ va chạm với mặt đất ở mỗi bước, nên khả năng **quay ngược** quan trọng hơn mô-men lớn khi đứng yên.

## Vì sao tỉ số truyền thấp lại mềm

Quán tính của rô-to nhìn từ phía khớp bị nhân với bình phương tỉ số truyền N:

<p class="ct">I<sub>khớp</sub> = N² · I<sub>rô-to</sub></p>

Với cùng một rô-to, hộp số 100:1 làm khớp nặng nề hơn hộp số 7,75:1 khoảng (100/7,75)² ≈ 166 lần. Quán tính lớn này là thứ bàn chân phải thắng mỗi khi va đất.

## Ba loại động cơ trên robot

| Loại | Vị trí | Số lượng | Mô-men đỉnh trong cấu hình | Khối lượng trong mô hình |
|---|---|---|---|---|
| RS02 | Hông pitch, hông roll | 4 | 17 N·m | 0,384 kg |
| RS00 | Gối, cổ chân | 4 | 14 N·m | 0,325 kg |
| RS05 | Hông yaw | 2 | 6 N·m | 0,222 kg |

> [!IMPORTANT]
> Mã nguồn ghi `RS05`, nhưng động cơ thật ở hông yaw là **EduLite 05**. RobStride 05 là một loại khác, đừng mua nhầm khi thay thế.

Theo [trang sản phẩm RS02](https://www.seeedstudio.com/Robostride-02-Actuator-p-6665.html), động cơ này có tỉ số truyền 7,75:1 và mô-men đỉnh 17 N·m.

> [!WARNING]
> 17 N·m là mô-men **đỉnh**, chỉ dùng được trong thời gian ngắn. Các nguồn công bố mô-men định mức không thống nhất (6 hoặc 7 N·m), nên hãy đọc datasheet đi kèm động cơ trước khi tính tải lâu dài.

## Chế độ lệnh của động cơ

Mỗi động cơ nhận năm số qua CAN: góc đặt, tốc độ đặt, mô-men cộng thêm, Kp và Kd. Mạch trong động cơ tự tính:

<p class="ct">τ = Kp · (góc đặt − góc) + Kd · (tốc độ đặt − tốc độ) + τ<sub>cộng thêm</sub></p>

Đây là chế độ thường gọi là *MIT mode*. Trong `myrobot_sdk`, hàm tương ứng là `set_joint_command()`:

```python
import math
import myrobot_sdk as robot

# Gối trái gập 40 độ, giữ mềm hơn mặc định
robot.set_joint_command("left_knee_joint", math.radians(-40), kp=40, kd=1.5)
robot.wait(1)
print(robot.get_joint_position("left_knee_joint"))
print(robot.get_joint_torque("left_knee_joint"))
```

| Muốn khớp | Kp | Kd | Ví dụ |
|---|---|---|---|
| Giữ chặt một góc | Lớn | Vừa | Đứng |
| Mềm, đẩy vào thì lùi | Nhỏ | Nhỏ | Tiếp đất |
| Chỉ cản chuyển động | 0 | Lớn hơn 0 | Hạ robot xuống từ từ |
| Thả lỏng | 0 | 0 | `idle` |

## Thực hành

- [Đọc góc của khớp](#/lap-trinh/doc-goc-khop) (THCS)
- [Ngồi xổm rồi đứng lên](#/lap-trinh/ngoi-xuom) (THCS)
- [Kp quyết định độ lún](#/lap-trinh/kp-kd) (THPT)

Lý thuyết bộ điều khiển PD: [4.1](../04-dung-vung-bang-pd/4.1-bo-dieu-khien-pd.md). Mô hình động cơ có trễ: [3.4](../03-dua-robot-vao-mo-phong/3.4-mo-hinh-dong-co.md).
