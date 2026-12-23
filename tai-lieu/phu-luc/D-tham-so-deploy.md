# Phụ lục D. Tham số cấu hình của deploy

## D.1 `control_module/cfg/rl_mybipedal_sim.yaml`

Xem bảng đầy đủ ở 8.4. Tóm tắt:

| Nhóm | Khóa | Giá trị |
|---|---|---|
| Chung | `control_frequecy` | 1000 |
| Chung | `use_sim_handles` | True (không đổi hành vi) |
| Topic | `sub_joy_vel_name` / `sub_imu_data_name` / `sub_joint_state_name` / `pub_joint_cmd_name` | `/cmd_vel_limiter` / `/imu/data` / `/joint_states` / `/joint_cmd` |
| `pd_idle` | Kp, Kd | 0 |
| `pd_zero` | `init_state` | 0 |
| `pd_stand`, `rl_walk` | `init_state` | `[-0.2, 0, 0, -0.5, -0.3] × 2` |
| `rl_walk.walk_step_conf` | `action_scale`, `decimation`, `loop_dt`, `sw_mode`, `cmd_threshold` | 0,25; 20; 0,001; False; 0,05 |
| `rl_walk.obs_scales` | `ang_vel`, `dof_pos`, `dof_vel` | 0,25; 1,0; 0,05 |
| `rl_walk.gait_command` | `freq`, `offset`, `duration`, `swing_height` | 0,8; 0,5; 0,5; 0,12 |
| `rl_walk.policy_onnx_conf` | file, `actions_size`, `observations_size`, `num_hist`, clip | `rl_walk_actor1.onnx`; 10; 42; 10; 100/100 |
| `rl_walk.encoder_onnx_conf` | file, `est_size` | `rl_walk_encoder1.onnx`; 3 |
| `rl_walk.lpf_conf` | `wc`, `ts` | 100; 0,001 |

## D.2 `joy_stick_module/cfg/joy_mybipedal.yaml`

| Khóa | Giá trị |
|---|---|
| `freq` | 20 Hz |
| `float_pubs` | `/idle_mode` ← nút 7; `/zero_mode` ← nút 1; `/stand_mode` ← nút 0; `/walk_mode` ← nút 2 |
| `twist_pubs[0].topic_name` | `/cmd_vel` (và `/cmd_vel_limiter` được tạo tự động) |
| `twist_pubs[0].buttons` | [4] (giữ LB) |
| `twist_pubs[0].axis` | `linear-x` ← trục 1; `linear-y` ← trục 0; `angular-z` ← trục 3 |
| `velocity_limit_lb` / `velocity_limit_ub` | [−0,5, −0,3, −0,5] / [0,5, 0,3, 0,5]: giới hạn **tốc độ thay đổi** (đơn vị/giây) |

## D.3 `sim_module/cfg/sim_mybipedal.yaml`

| Khóa | Giá trị |
|---|---|
| `model_file` | `cfg/sim_module/model/mjcf/minibot_flat.xml` |
| `render_frequecy` | 50 |
| `sub_reset_sim_topic` | `/reset_sim` (không được dùng) |
| `sub_joint_cmd_topic` / `pub_imu_data_topic` / `pub_joint_state_topic` | `/joint_cmd` / `/imu/data` / `/joint_states` |

## D.4 Biến môi trường

| Biến | Tác dụng |
|---|---|
| `MYBIPEDAL_LOG_DIR` | Bật ghi log và chọn thư mục ghi |
| `MYBIPEDAL_LOG_SECONDS` | Số giây giữ lại trong bộ đệm vòng (mặc định 300) |

## D.5 Hằng số viết cứng trong mã

| Hằng số | Giá trị | Vị trí |
|---|---|---|
| Thời gian chuyển tư thế PD | 2,0 s | `pd_controller.h`, `trans_mode_duration_s_` |
| Khoảng cách tối thiểu giữa hai lần chuyển trạng thái | 1000 ms | `control_module.cc`, `Throttler` |
| Kẹp vx | [−0,6; 0,9] | `rl_controller.cc` dòng 267 |
| Thời gian chờ đầu mô phỏng | 3000 ms | `sim_module.cc`, `CmdCallback` |
| Vùng chết tay cầm | 5% | `joy.cc` |
