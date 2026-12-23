# Phụ lục C. Bảng phần thưởng đầy đủ

Mọi thành phần được nhân với `step_dt = 0,02`. Giải thích chi tiết ở 5.7.

| # | Tên | Hàm | w | Tham số chính |
|---|---|---|---|---|
| 1 | `track_lin_vel_x_exp` | `track_lin_vel_x_yaw_frame_exp` | +1,0 | std² = 0,30 |
| 2 | `track_lin_vel_y_exp` | `track_lin_vel_y_yaw_frame_exp` | +1,0 | std² = 0,30 |
| 3 | `track_ang_vel_z_exp` | `track_ang_vel_z_exp` | +0,8 | std² = 0,25 |
| 4 | `base_height_exp` | `base_height_exp` | +0,6 | std² = 0,005, cao 0,35 m |
| 5 | `keep_balance` | `stay_alive` | +1,0 | |
| 6 | `gait_reward` | `GaitReward` | +0,5 | lực σ = 25, vận tốc σ = 0,25, độ cao tắt, κ = 0,05 |
| 7 | `ang_vel_xy_l2` | `ang_vel_xy_l2` | −0,15 | |
| 8 | `lin_vel_z_l2` | `lin_vel_z_l2` | −0,5 | |
| 9 | `body_lin_acc` | `body_lin_acc_l2` | −0,002 | `base_link` |
| 10 | `flat_orientation_l2` | `flat_orientation_l2` | −1,0 | |
| 11 | `action_rate_l2` | `action_rate_l2` | −0,02 | |
| 12 | `action_smoothness` | `ActionSmoothnessPenalty` | −0,004 | Sai phân bậc 2 |
| 13 | `undesired_contacts` | `undesired_contacts` | −1,0 | Ngưỡng 10 N, mọi link trừ chân |
| 14 | `feet_distance` | `distance_aligned` | +0,4 | 0,18 / 0,26 / 0,38 m, std² = 0,01 |
| 15 | `feet_air_time` | `feet_air_time_positive_biped` | +0,5 | |
| 16 | `feet_slide` | `feet_slide_penalty` | −0,05 | |
| 17 | `feet_ang_slide_penalty` | `feet_angle_slide` | −0,1 | |
| 18 | `dof_torques_l2` | `joint_torques_l2` | −4e−7 | |
| 19 | `dof_vel_l2` | `joint_vel_l2` | −5e−5 | |
| 20 | `dof_acc_l2` | `joint_acc_l2` | −5e−7 | |
| 21 | `dof_pos_limits` | `joint_pos_limits` | −0,2 | |
| 22 | `dof_vel_limits` | `joint_vel_limits` | −0,025 | `soft_ratio` = 0,92 |
| 23 | `applied_torque_limits` | `applied_torque_limits` | −0,01 | |
| 24 | `dof_power_l1` | `weighted_joint_power_l1` | −2,5e−7 | Trọng số yaw 0,1; còn lại 0,01 |
| 25 | `joint_deviation_l1` | `weighted_joint_deviation_l1` | −1,0 | roll, yaw 0,05; còn lại 0,005 |
| 26 | `knee_joint_orientation` | `joint_orientation_l1` | −1,0 | Chỉ phạt khi gối duỗi hơn mặc định |
| 27 | `foot_joint_orientation` | `joint_orientation_l1_symmetric` | −0,1 | |
| 28 | `orientation_exp_knee` | `body_orientation_yaw_exp` | +0,1 | yaw đích 0 |
| 29 | `torques_smoothness_penalty` | `torques_smoothness_penalty` | −1,5e−7 | |
| 30 | `foot_contact_force` | `contact_forces` (bản trong kho) | −0,002 | Vượt trọng lượng robot |
| 31 | `hip_roll_common_mode` | `hip_roll_common_mode_l2` | −2,0 | |

Tổng trọng số dương tối đa mỗi bước (không tính phạt): 1 + 1 + 0,8 + 0,6 + 1 + 0,5 + 0,4 + 0,1 = 5,4, cộng thêm `feet_air_time` (không có trần cố định).

Nguồn: `mybipedal_base_env_cfg.py` dòng 409–631; `mdp/rewards.py`.
