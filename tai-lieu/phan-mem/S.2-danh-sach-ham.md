# S.2 Danh sách hàm

Tra cứu đầy đủ các hàm của `myrobot_sdk` 0.1.0. Mã nguồn: `sdk/myrobot_sdk.py`.

## Thời gian

| Hàm | Tác dụng |
|---|---|
| `wait(seconds)` | Chờ. Robot tiếp tục làm lệnh gần nhất |
| `get_time()` | Thời gian mô phỏng từ lúc đặt robot vào sân (s) |

## Cảm biến

### get_imu()

Trả về đối tượng `Imu` gồm các trường:

| Trường | Ý nghĩa | Đơn vị |
|---|---|---|
| `roll` | Nghiêng sang bên | rad |
| `pitch` | Chúi trước là dương, ngả sau là âm | rad |
| `yaw` | Hướng mặt | rad |
| `gyro_x`, `gyro_y`, `gyro_z` | Tốc độ góc quanh ba trục | rad/s |
| `acc_x`, `acc_y`, `acc_z` | Gia tốc đo được theo ba trục | m/s² |

### Cảm biến khớp

| Hàm | Trả về |
|---|---|
| `get_joint_position(joint)` | Góc khớp (rad) |
| `get_joint_velocity(joint)` | Tốc độ khớp (rad/s) |
| `get_joint_torque(joint)` | Mô-men động cơ đang tạo ra (N·m) |

`joint` là một trong mười tên trong `JOINT_NAMES`:

```
left_hip_pitch_joint    right_hip_pitch_joint
left_hip_roll_joint     right_hip_roll_joint
left_hip_yaw_joint      right_hip_yaw_joint
left_knee_joint         right_knee_joint
left_ankle_pitch_joint  right_ankle_pitch_joint
```

## Tay cầm

| Hàm | Trả về |
|---|---|
| `get_joystick_command()` | Đối tượng có `vx`, `vy` (m/s) và `wz` (rad/s) |
| `get_button(name)` | `True` khi nút `"A"`, `"B"`, `"X"`, `"LB"` hoặc `"START"` đang được bấm |

## Trạng thái

| Hàm | Tác dụng |
|---|---|
| `get_mode()` | Trả về `"idle"`, `"zero"`, `"stand"`, `"walk"` hoặc `"manual"` |
| `set_mode(mode)` | Xin đổi trạng thái. Trả về `False` nếu không có đường chuyển trực tiếp |
| `is_fallen()` | `True` khi robot đã ngã |

## Đi bộ

| Hàm | Tác dụng |
|---|---|
| `walk(vx, vy=0, wz=0)` | Ra lệnh tốc độ, có hiệu lực tới khi có lệnh mới |
| `stop()` | Tốc độ về 0, robot bước tại chỗ |
| `walk_for(seconds, vx=0.3, vy=0, wz=0)` | Đi trong một khoảng thời gian rồi dừng |
| `turn(degrees, speed=0.8)` | Xoay tại chỗ một góc tính bằng **độ**, dương là sang trái. Trong mô phỏng lệch từ −3 tới +9 độ so với góc yêu cầu |

Lệnh tốc độ được tăng dần như trên robot thật, nên robot không đạt tốc độ ngay lập tức.

## Từng khớp

### set_joint_command()

```python
set_joint_command(joint, position, kp=None, kd=None, velocity=0, torque=0)
```

Ra lệnh cho một khớp. Động cơ tính:

<p class="ct">τ = kp · (position − góc) + kd · (velocity − tốc độ) + torque</p>

| Tham số | Mặc định | Ghi chú |
|---|---|---|
| `position` | Bắt buộc | Góc đặt, rad |
| `kp` | `DEFAULT_KP[joint]` | 80, riêng hông yaw 30, cổ chân 50 |
| `kd` | `DEFAULT_KD[joint]` | 2,3, riêng hông yaw 1,5, cổ chân 1,8 |
| `velocity` | 0 | Tốc độ đặt, rad/s |
| `torque` | 0 | Mô-men cộng thêm, N·m |

| Hàm khác | Tác dụng |
|---|---|
| `set_pose(pose)` | Đặt nhiều khớp một lúc, `pose` là `{tên khớp: góc}` |
| `disable_motors()` | Tắt lực mọi khớp. Robot sẽ sụp |

## Chỉ có trong mô phỏng

Các hàm này nằm trong `robot.sim`. Robot thật không có.

| Hàm | Tác dụng |
|---|---|
| `sim.reset()` | Đặt robot về vạch xuất phát |
| `sim.push(fx, fy, seconds=0.2)` | Đẩy vào thân bằng lực (N) |
| `sim.lower()` | Hạ robot đang treo trên giá xuống sàn (chỉ có trong các bài Tiểu học dùng giá treo) |
| `sim.get_distance(angle_deg=0)` | Khoảng cách tới vật cản theo một hướng, xa nhất 3 m |
| `sim.get_position()` | Vị trí `(x, y)` trên sân (m) |

## Hằng số

| Tên | Nội dung |
|---|---|
| `JOINT_NAMES` | Danh sách mười tên khớp, đúng thứ tự dùng trong phần mềm robot |
| `STAND_POSE` | Góc các khớp khi đứng |
| `DEFAULT_KP`, `DEFAULT_KD` | Hệ số mặc định của từng khớp |
| `TORQUE_LIMIT` | Giới hạn mô-men của từng khớp |

## Lỗi

Lệnh sai kiểu hoặc không làm được sẽ báo `RobotError` kèm lời giải thích.

| Thông báo | Cách sửa |
|---|---|
| Không có khớp tên … | Kiểm tra chính tả, so với `JOINT_NAMES` |
| Robot đang ở "idle" nên chưa đi được | Gọi `set_mode("stand")` trước, chờ robot đứng xong |
| … phải là một số | Đổi chuỗi thành số bằng `float()` |
