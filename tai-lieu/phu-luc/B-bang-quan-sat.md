# Phụ lục B. Bảng quan sát và đầu vào mạng

## B.1 Khung quan sát của chính sách (42 số)

| Chỉ số | Nội dung | Hệ số | Nhiễu khi train (đơn vị gốc) | Tên cột log trong deploy |
|---|---|---|---|---|
| 0–2 | Vận tốc góc thân x, y, z | 0,25 | ±0,2 rad/s | `obs_gyro_x/y/z` |
| 3–5 | Trọng lực chiếu x, y, z | 1,0 | ±0,05 | `obs_grav_x/y/z` |
| 6–15 | Góc khớp − mặc định (khớp 0–9) | 1,0 | ±0,01 rad | `obs_dq_pos_0..9` |
| 16–25 | Vận tốc khớp (khớp 0–9) | 0,05 | ±1,5 rad/s | `obs_dq_vel_0..9` |
| 26–35 | Hành động trước (thô) | | | `obs_last_act_0..9` |
| 36 | sin(2π·pha) | | | `obs_sin` |
| 37 | cos(2π·pha) | | | `obs_cos` |
| 38 | Tần số bước (Hz) | | | `obs_gait_freq` |
| 39 | Lệch pha giữa hai chân | | | `obs_gait_offset` |
| 40 | Tỉ lệ chạm đất | | | `obs_gait_duration` |
| 41 | Độ cao nhấc chân (m) | | | `obs_gait_swing` |

Tên cột lấy từ `RLController::Init()`, phần chuẩn bị ghi `obs.csv`. Hàm ghi file này hiện không được gọi (5.4.8).

## B.2 Đầu vào và đầu ra các mạng

| Mạng | Đầu vào | Kích thước | Đầu ra |
|---|---|---|---|
| Encoder | 10 khung B.1, cũ → mới | 420 | 3: ước lượng vận tốc thân (vx, vy, vz), hệ trục thân |
| Actor | `[est(3), obs(42), cmd(3)]` | 48 | 10 hành động |
| Critic | `[critic_obs(77 + B), cmd(3)]` | 80 + B | 1 giá trị V |

Lệnh `cmd` = (vx, vy, ωz).

## B.3 Quan sát của critic

| Thành phần | Số chiều | Hệ số |
|---|---|---|
| `base_lin_vel` | 3 | 1,0 |
| `base_ang_vel` | 3 | 0,25 |
| `proj_gravity` | 3 | 1,0 |
| `joint_pos` | 10 | 1,0 |
| `joint_vel` | 10 | 0,05 |
| `last_action` | 10 | |
| `gait_phase` | 2 | |
| `gait_command` | 4 | |
| `robot_joint_torque` | 10 | 0,05 |
| `robot_joint_acc` | 10 | 0,0025 |
| `feet_lin_vel` | 6 | |
| `robot_mass` | B | |
| `feet_contact_force` | 6 | 0,01 |

Không có nhiễu. B = số thân của articulation sau khi nhập URDF.
