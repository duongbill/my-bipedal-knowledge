# Phụ lục A. Bảng mười khớp

![Vị trí động cơ trên chân robot (ảnh trong kho deploy)](../hinh/dong-co-can-id.webp)

| # | Tên khớp | Cha → con | Trục URDF | Giới hạn URDF (rad) | Giới hạn MJCF (rad) | Động cơ | Mô-men max (N·m) | Vận tốc max Isaac (rad/s) | Kp | Kd | Mặc định (rad) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 0 | `left_hip_pitch_joint` | base_link → left_hip_pitch_link | +y | −3,14 … 2,61 | −3,14 … 2,61 | RS02 | 17 | 12,57 | 80 | 2,3 | −0,2 |
| 1 | `left_hip_roll_joint` | left_hip_pitch_link → left_hip_roll_link | −x | −3,1 … 0,3 | −3,1 … 0,3 | RS02 | 17 | 12,57 | 80 | 2,3 | 0 |
| 2 | `left_hip_yaw_joint` | left_hip_roll_link → left_hip_yaw_link | +z | −3 … 3 | −3 … 3 | RS05 | 6 | 14 | 30 | 1,5 | 0 |
| 3 | `left_knee_joint` | left_hip_yaw_link → left_knee_link | −y | −2,3 … 0,25 | −1,57 … 0,25 | RS00 | 14 | 12,57 | 80 | 2,3 | −0,5 |
| 4 | `left_ankle_pitch_joint` | left_knee_link → left_ankle_pitch_link | +y | −1,6 … 1,46 | −1,6 … 1,46 | RS00 | 14 | 14 | 50 | 1,8 | −0,3 |
| 5 | `right_hip_pitch_joint` | base_link → right_hip_pitch_link | +y | −3,14 … 2,61 | −3,14 … 2,61 | RS02 | 17 | 12,57 | 80 | 2,3 | −0,2 |
| 6 | `right_hip_roll_joint` | right_hip_pitch_link → right_hip_roll_link | −x | −0,3 … 3,1 | −0,3 … 3,1 | RS02 | 17 | 12,57 | 80 | 2,3 | 0 |
| 7 | `right_hip_yaw_joint` | right_hip_roll_link → right_hip_yaw_link | +z | −3 … 3 | −3 … 3 | RS05 | 6 | 14 | 30 | 1,5 | 0 |
| 8 | `right_knee_joint` | right_hip_yaw_link → right_knee_link | −y | −2,3 … 0,25 | −1,57 … 0,25 | RS00 | 14 | 12,57 | 80 | 2,3 | −0,5 |
| 9 | `right_ankle_pitch_joint` | right_knee_link → right_ankle_pitch_link | +y | −1,6 … 1,46 | −1,6 … 1,46 | RS00 | 14 | 14 | 50 | 1,8 | −0,3 |

Chung cho mọi khớp: armature 0,00625 kg·m² trong Isaac (0,01 trong MJCF); trễ 0–4 bước vật lý (0–20 ms); giới hạn mềm = 90% khoảng.

Nguồn: `mybipedal_real_normalized_rev.urdf`, `mjmodel.xml`, `solefoot_mybipedal_cfg.py`, `rl_mybipedal_sim.yaml`.
