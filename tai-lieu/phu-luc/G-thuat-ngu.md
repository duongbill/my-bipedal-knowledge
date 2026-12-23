# Phụ lục G. Thuật ngữ Anh–Việt

| Tiếng Anh | Tiếng Việt | Giải thích ngắn | Mục |
|---|---|---|---|
| Action | Hành động | Đầu ra của chính sách, 10 số | 5.3 |
| Action scale | Hệ số hành động | 0,25: đổi hành động sang độ lệch góc | 5.3 |
| Actor | Mạng chính sách | Mạng chọn hành động | 5.1 |
| Actor–critic (asymmetric) | Actor–critic bất đối xứng | Critic được xem nhiều thông tin hơn actor | 5.6 |
| Actuator | Bộ chấp hành, động cơ | | 3.4 |
| Advantage | Lợi thế | Hành động tốt hơn trung bình bao nhiêu | 5.1 |
| Armature | Quán tính phụ | Quán tính rotor quy đổi về khớp | 3.4 |
| Articulation | Hệ khớp nối | Robot nhiều khâu nối bằng khớp trong Isaac Lab | 3.2 |
| Bootstrapping | Ước lượng tiếp nối | Cộng V(s) khi episode bị cắt vì hết giờ | 5.8 |
| Checkpoint | Điểm lưu | File `model_*.pt` | 6.3 |
| Command | Lệnh | vx, vy, ωz và tham số dáng đi | 5.2 |
| Critic / value function | Mạng giá trị | Dự đoán tổng phần thưởng tương lai | 5.1 |
| Curriculum | Học tăng dần độ khó | | 5.10 |
| Decimation | Hệ số chia nhịp | Số bước vật lý cho mỗi bước chính sách | 3.5 |
| Default joint position | Tư thế mặc định | Góc khi hành động bằng 0 | 3.2 |
| Domain randomization | Ngẫu nhiên hóa miền | | 5.9 |
| DoF (degree of freedom) | Bậc tự do | | 2.1 |
| Encoder (estimator) | Bộ ước lượng | Mạng đoán vận tốc thân từ lịch sử quan sát | 5.5 |
| Entropy | Entropy (độ ngẫu nhiên) | | 5.1 |
| Episode | Lượt chơi | Tối đa 20 s | 5.1 |
| Floating base | Thân tự do | Thân không gắn cố định vào đất | 2.1 |
| GAE | Ước lượng lợi thế tổng quát | γ = 0,99, λ = 0,95 | 5.1 |
| Gait | Dáng đi | | 5.2 |
| Gait phase | Pha dáng đi | Biến ∈ [0, 1) lặp theo chu kỳ bước | 5.2 |
| Heading | Hướng | Góc yaw của thân | 5.2 |
| IMU | Cảm biến quán tính | Đo hướng, vận tốc góc, gia tốc | 0.1 |
| Implicit actuator | Actuator ẩn | PD được giải trong bộ giải vật lý | 3.4 |
| Joint | Khớp | | 2.1 |
| KL divergence | Độ lệch KL | Đo hai phân phối khác nhau bao nhiêu | 6.1 |
| Link | Khâu | | 2.2 |
| Lockstep | Chạy khóa nhịp | Mô phỏng tiến một bước mỗi lệnh | 8.2 |
| Low-pass filter (LPF) | Bộ lọc thông thấp | | 8.3 |
| Observation | Quan sát | | 5.4 |
| ONNX | | Định dạng trao đổi mạng nơ-ron | 7.3 |
| PD controller | Bộ điều khiển PD | Tỉ lệ – vi phân | 4.1 |
| Policy | Chính sách | | 5.1 |
| PPO | Tối ưu chính sách gần kề | Thuật toán RL dùng trong dự án | 5.1 |
| Privileged observation | Quan sát đặc quyền | Chỉ có trong mô phỏng | 5.6 |
| Projected gravity | Trọng lực chiếu | Vectơ trọng lực trong hệ trục thân | 5.4 |
| Reward | Phần thưởng | | 5.7 |
| Reward hacking | Lách luật phần thưởng | | 6.6 |
| Rollout | Lượt thu dữ liệu | 24 bước × 4096 môi trường | 5.1 |
| Sim2Real | Mô phỏng sang thực tế | | Phụ lục I |
| Sim2Sim | Mô phỏng sang mô phỏng | Isaac Lab → MuJoCo | 8 |
| Stance / swing | Pha trụ / pha bay | Chân chạm đất / chân nhấc lên | 5.7 |
| Stiffness / damping | Độ cứng / giảm chấn | Kp / Kd | 4.1 |
| Surrogate loss | Hàm mất mát thay thế | Mục tiêu có cắt của PPO | 5.1 |
| Termination | Điều kiện kết thúc | | 5.8 |
| URDF / MJCF / USD | | Định dạng mô tả robot cho ROS/Isaac, MuJoCo, Omniverse | 2.2–2.4 |
