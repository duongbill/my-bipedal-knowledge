# K. Danh sách cần kiểm chứng

`[Nâng cao]`

Tài liệu này được dùng làm nền cho bài giảng, nên mọi chỗ **chưa** đối chiếu trực tiếp với mã hoặc với robot thật đều được gom về đây. Khi kiểm chứng xong một mục, hãy:

1. Sửa nhãn trong mục gốc thành **[Đã kiểm chứng]**, hoặc sửa lại nội dung nếu sai.
2. Chuyển dòng tương ứng ở đây sang bảng K.2.

Mốc đối chiếu: `Mybipedal_rl_lab@1dadd48`, `Mybipedal-deploy@6032fdf`, `mybimanual_isaac_lab@b0840e6`.

### K.1 Còn mở

| # | Nhận định | Ở mục | Cách kiểm chứng |
|---|---|---|---|
| K1 | Isaac Sim 5.x dùng Python 3.11, khác README rl_lab ghi 3.10 | 1.1 | Đọc ghi chú phát hành Isaac Sim 5.1. Chạy `./isaaclab.sh -p -c "import sys; print(sys.version)"` |
| K2 | Hai file MJCF cũ (minibot, mrbombastic) không còn đúng trục khớp | 2.3 | Mở bằng MuJoCo `simulate`, so trục và dấu từng khớp với `mjmodel.xml` |
| K3 | Giới hạn hông roll lệch về một phía để hai chân không đá nhau | 2.5 | Hỏi tác giả, hoặc thử nới giới hạn rồi xem va chạm hai chân trong Isaac |
| K4 | Kp được chọn theo quy tắc Kp ≈ τ_max / 0,2 | 4.2 | Hỏi tác giả. Về số học thì quy tắc này khớp cả năm khớp (sai lệch bão hòa 0,175–0,28 rad) |
| K5 | Hông yaw chỉ cần xoay nhẹ khi rẽ | 4.2 | Ghi `joint_pos` hông yaw khi Play với ωz = ±1 rad/s, xem biên độ |
| K6 | 17 N·m là mô-men đỉnh, mô-men liên tục thấp hơn nhiều | 4.3 | Datasheet Robstride RS02, RS00, RS05 |
| K7 | Thời gian chuyển tư thế phụ thuộc `control_frequecy`, vì công thức `1/duration/1000` | 4.4 | Đổi `control_frequecy` thành 500 trong sim, đo thời gian chuyển zero → stand |
| K8 | Thả cần ở deploy thì robot bước tại chỗ chứ không đứng im | 5.2 | Chạy Sim2Sim, giữ LB với cần ở giữa, quan sát chân |
| K9 | Tốc độ bám tối đa khoảng 0,5–0,65 m/s do sải chân | 5.2 (Đào sâu) | Play với vx = 0,3; 0,5; 0,7; 0,9. Ghi vận tốc thân thật và `track_lin_vel_x_exp` |
| K10 | Lý do chọn `scale = 0.25` | 5.3 (Đào sâu) | Thí nghiệm: huấn luyện với 0,1 và 0,5, so tốc độ học |
| K11 | Cách lấp bộ đệm lịch sử ở deploy giống Isaac Lab sau reset | 5.5 | So `CircularBuffer` của Isaac Lab với mã đệm trong `rl_controller.cc` |
| K12 | `hip_roll_common_mode` có trọng số lớn vì tác giả gặp lắc ngang | 5.7 | Hỏi tác giả, hoặc huấn luyện với trọng số 0 rồi so |
| K13 | `torques_smoothness_penalty` phạt "oan" bước đầu sau reset | 5.7 | Đọc `TorquesSmoothnessPenaltyWrapper.reset`, in giá trị ở bước 0 |
| K14 | Đích `base_height` 0,35 m có đạt được không? Mã ghi "was 0.33 cant reach this" | 5.7 (Đào sâu) | Play rồi ghi `root_pos_w[:, 2]` khi đứng và khi đi. So với 0,35 |
| K15 | Hai sự kiện khối lượng cộng dồn, nên lệch vượt ±20 % | 5.9 | In khối lượng link chân của vài môi trường sau startup |
| K16 | Hình dạng đầu vào ONNX là vectơ 1 chiều, không có chiều batch | 7.3 | `onnx.load(...).graph.input[0].type` |
| K17 | Bật backend `ros2` thì topic hiện trong `ros2 topic list` | 8.1 | Thử trực tiếp |
| K18 | Hai dòng chính sách lập lịch thời gian thực cần quyền đặc biệt trên PC | 8.1 | Chạy sim bằng user thường, đọc log |
| K19 | Trễ hệ thống trên robot thật (CAN, driver) cộng với 14,2 ms của bộ lọc vẫn dưới 20 ms | 8.6 | Đo trên robot thật: gửi bậc góc đích, ghi thời điểm encoder bắt đầu đổi |
| K20 | Robot thật nặng 8,4 kg, mô hình mô phỏng nặng 7,13 kg. Chưa rõ 1,27 kg chênh lệch nằm ở đâu (dây, vít, mạch, vỏ) | P.1 | Cân từng cụm rồi so với khối lượng trong `mjmodel.xml` |
| K21 | Lí do nhóm chọn 5 khớp mỗi chân, bỏ khớp nghiêng cổ chân | P.2 | Hỏi người thiết kế |
| K22 | Vật liệu của bản lắp cuối: mô tả dự án ghi ABS-CF, thiết lập in ghi PETG-CF và PLA-CF | P.5 | Hỏi nhóm in, xem cuộn nhựa đã dùng |
| K23 | Mô-men định mức của RS02 (các nguồn ghi 6 hoặc 7 N·m), tỉ số truyền của RS00 và RS05 | P.3 | Datasheet đi kèm động cơ |
| K24 | Bản mẫu RL trên CPU huấn luyện đủ lâu thì robot đi được | 9.2 | Chạy `huan_luyen.py` nhiều triệu bước, xem bằng `xem.py` |
| K25 | Dáng đi viết bằng if/else giữ được trên robot thật | S.5 | Chưa nên thử. Cần thêm trễ và nhiễu vào mô phỏng trước |
| K26 | Thứ tự lắp trên mô hình 3D trùng với thứ tự lắp robot thật | P.8 | Hỏi người lắp, hoặc quay lại một lần lắp thật |
| K27 | Tỉ lệ thành công bốn bài của MyBimanual (99,9 %; 128/128; 100 %; 956/1024) | M.4 | Lấy từ tài liệu phần cứng của nhóm. Cần huấn luyện lại hoặc xin checkpoint rồi chạy `play` |
| K28 | MyBimanual nặng 9,82 kg, riêng cổ tay và tay kẹp 1,494 kg mỗi bên | M.1, M.3 | Tính từ URDF. Cân robot thật sau khi lắp |
| K29 | Tham số `CAN_TIMEOUT` của động cơ RobStride cho động cơ tự ngắt khi mất CAN (20000 ứng với 1 giây) | R.5 | Theo tài liệu RS02 của hãng. Thử trên một động cơ để rời: đặt tham số, rút dây CAN, xem động cơ có ngắt lực không |
| K30 | Điểm 0 đặt bằng khung loại 6 vẫn còn sau khi tắt nguồn, trên cả ba loại động cơ | R.3 | Đặt điểm 0, tắt bật nguồn, gửi khung stop và đọc lại góc |
| K31 | Các nguyên nhân lỗi khi robot chuyển động (rung, lệch một bên, yếu dần) | R.6 | Lấy từ tài liệu phần cứng của nhóm. Ghi lại từng lần gặp lỗi thật kèm log |
| K32 | Số liệu sáu cổng kiểm tra và độ lệch khớp giữa hai phiên bản | 0.6 | Lấy từ báo cáo dự án. Đối chiếu với log huấn luyện, log MuJoCo và số đo động cơ của nhóm |

### K.2 Đã kiểm chứng

| Nhận định | Ở mục | Bằng chứng |
|---|---|---|
| Tay cầm chỉ phát lệnh khi giữ LB. Thả LB thì ControlModule giữ lệnh cuối | 8.5 | `joy_stick_module.cc` dòng 116–175 |
| Bàn phím chỉ ghi lệnh khi nhấn phím. Isaac Lab vẫn lấy mẫu lại lệnh mỗi 10 s khi Play | 7.2 | `keyboard.py`: `advance()` rỗng. `solefoot_mybipedal_env_cfg.py`: bản Play không ghi đè `resampling_time_range` |
| Trễ nhóm của bộ lọc thông thấp khoảng 14 ms | 8.3, 8.6 | Tính từ hệ số `digital_lp_filter`: 14,2 ms ở 0,8–1,6 Hz |
| Tầm nhìn của γ = 0,99 khoảng 2 s | 5.1 | 1/(1 − γ) = 100 bước × 20 ms (N.6) |
| Trễ động cơ được chọn lại ở mỗi lần reset, không phải một lần lúc khởi động | 3.4 | `actuator_pd.py`, `DelayedImplicitActuator.reset` |
| Kích thước file ONNX khớp số tham số | 6.2 | 790.609 B ≈ 190.602 × 4 B; 588.638 B ≈ 141.059 × 4 B |
| Bộ mã hóa có bộ tối ưu riêng (lr 1e−3), không nhận gradient từ PPO | 6.2 | `ppo.py` dòng 85–92, `output_detach` |

### K.3 Số liệu tự tính trong tài liệu

Các con số sau không có sẵn trong mã mà được **tính** từ mã và URDF, bằng script trong quá trình viết tài liệu. Muốn dạy bằng các số này, nên tính lại khi kho mã đổi phiên bản.

| Số liệu | Nguồn tính | Dùng ở |
|---|---|---|
| Quán tính sau từng khớp (0,097; 0,096; 0,0012; 0,0157; 0,00037 kg·m²) | URDF, tư thế zero | N.2, 4.1 |
| ωn, ζ của từng khớp khi chân bay | Từ quán tính cộng armature 0,00625 | N.2, 4.1 |
| Sai lệch bão hòa τ_max/Kp | Cấu hình actuator | N.2, 4.2 |
| Gối trước mắt cá 4,5 cm ở tư thế stand; mô-men gối khoảng 1,6 N·m | Động học thuận URDF | N.2, 4.1 |
| Trọng tâm chân dưới hông pitch 0,16 m | URDF | 4.3 |
| Hệ số, trễ và đáp ứng bậc của bộ lọc thông thấp | `utilities.cc` với wc = 100, ts = 0,001 | N.3, 8.3 |
| Số tham số actor và bộ mã hóa | Cấu hình mạng | N.5, 6.2 |

📌 **Giới hạn của các số tính tay.** ωn, ζ chỉ đúng cho **chân đang bay** và tư thế zero. Mô-men gối là cận trên. Đừng dùng chúng để chỉnh PD trên robot thật mà không đo lại.
