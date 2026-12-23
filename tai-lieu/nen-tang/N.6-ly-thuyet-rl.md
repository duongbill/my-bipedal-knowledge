# N.6 Lý thuyết học tăng cường: từ MDP tới PPO

`[Nâng cao]` · Dùng ở: 5.1, 5.7, 5.9, 6.1, 6.4

### N.6.1 Mục đích

Nắm đủ lý thuyết để đọc hiểu `ppo.py` và `rollout_storage.py` từng dòng:

- quá trình quyết định Markov (MDP);
- lợi tức chiết khấu;
- hàm giá trị và lợi thế;
- gradient chính sách;
- GAE;
- PPO.

### N.6.2 Trực giác

Hãy hình dung việc huấn luyện chó bằng phần thưởng.

- Chó không hiểu luật, chỉ biết rằng **làm thế này thì sau đó được thưởng nhiều hơn**.
- Phần thưởng tới sau hành động, nên chó phải đoán xem hành động nào **đáng công**.
- Học tăng cường làm đúng điều đó, chỉ khác là làm bằng toán và với 4096 "con chó" cùng lúc.

### N.6.3 MDP

| Thành phần | Ký hiệu | Ở Mybipedal |
|---|---|---|
| Trạng thái | sₜ | Trạng thái vật lý đầy đủ. Chính sách chỉ thấy một phần: quan sát oₜ |
| Hành động | aₜ | 10 số; góc đích = mặc định + 0,25·a |
| Chuyển trạng thái | P(sₜ₊₁ \| sₜ, aₜ) | PhysX chạy 4 bước 5 ms |
| Phần thưởng | rₜ | Tổng có trọng số của các số hạng ở 5.7, nhân với dt = 0,02 |
| Chiết khấu | γ | 0,99 |

Chính sách chỉ thấy quan sát chứ không thấy toàn bộ trạng thái, nên bài toán thực chất là **POMDP** (MDP quan sát một phần). Lịch sử 10 khung và bộ mã hóa vận tốc (5.5) là cách bù lại phần bị che.

### N.6.4 Lợi tức chiết khấu

```
Gₜ = rₜ + γ·rₜ₊₁ + γ²·rₜ₊₂ + …
```

γ = 0,99 nghĩa là một phần thưởng ở k bước sau được tính với trọng số 0,99ᵏ.

| Đại lượng | Giá trị | Ý nghĩa |
|---|---|---|
| "Tầm nhìn" hiệu dụng 1/(1−γ) | 100 bước = **2 giây** | Khoảng 2 chu kỳ bước chân |
| Bán kỳ (0,99ᵏ = 0,5) | 69 bước ≈ 1,4 s | Phần thưởng sau 1,4 s chỉ còn được tính một nửa |

Tầm nhìn 2 s đủ để chính sách "thấy" rằng một bước đặt chân xấu sẽ dẫn tới ngã trong vài trăm mili-giây sau. Nhưng nó không đủ để lập kế hoạch đường đi dài. Đó cũng không phải nhiệm vụ của chính sách này.

### N.6.5 Hàm giá trị và lợi thế

```
V(s)   = E[ Gₜ | sₜ = s ]                       ("trạng thái này tốt cỡ nào")
Q(s,a) = E[ Gₜ | sₜ = s, aₜ = a ]               ("làm a ở đây tốt cỡ nào")
A(s,a) = Q(s,a) − V(s)                          ("a tốt hơn mức trung bình bao nhiêu")
```

**Critic** là mạng xấp xỉ V(s). Critic của Mybipedal được thấy **nhiều thông tin hơn** actor: vận tốc thân thật, ma sát, khối lượng… Cách này gọi là *asymmetric actor-critic* (5.6, 6.2). Critic chỉ dùng khi huấn luyện, nên được phép "nhìn trộm".

### N.6.6 Gradient chính sách

Mục tiêu là tối đa J(θ) = E[G₀]. Định lý gradient chính sách cho:

```
∇θ J = E[ ∇θ log πθ(aₜ | sₜ) · Aₜ ]
```

Cách đọc công thức:

- Khi Aₜ > 0 (hành động tốt hơn kỳ vọng), tăng log-xác suất của nó.
- Khi Aₜ < 0, giảm log-xác suất.

Trừ đi V (dùng A thay cho G) không làm lệch kỳ vọng, nhưng giảm phương sai rất nhiều.

### N.6.7 GAE: ước lượng lợi thế

Sai số thời gian (TD) một bước:

```
δₜ = rₜ + γ·(1 − doneₜ)·V(sₜ₊₁) − V(sₜ)
```

GAE trộn các ước lượng nhiều bước bằng hệ số λ:

```
Âₜ = δₜ + γλ·(1 − doneₜ)·Âₜ₊₁          (tính ngược từ cuối rollout)
returnₜ = Âₜ + V(sₜ)                    (mục tiêu để huấn luyện critic)
```

Đây đúng là vòng lặp ngược trong `rollout_storage.py`, `compute_returns`.

| λ | Đặc tính |
|---|---|
| 0 | Chỉ dùng δ một bước: ít phương sai, nhưng lệch nếu V sai |
| 1 | Dùng gần như toàn bộ lợi tức thật: không lệch, nhưng nhiều phương sai |
| **0,95** (dự án) | Tầm hiệu dụng 1/(1 − γλ) ≈ **16,8 bước** (0,34 s) |

Thêm hai chi tiết trong mã:

- **Bootstrap khi hết giờ:** khi lượt chơi bị cắt vì đủ 20 s (time-out) chứ không phải vì ngã, mã cộng thêm γ·V(s) vào phần thưởng (`rewards += gamma * values * time_outs`). Nhờ vậy robot không bị "phạt oan" vì hết giờ.
- **Chuẩn hóa lợi thế:** toàn bộ Â trong rollout được trừ trung bình và chia độ lệch chuẩn trước khi cập nhật.

### N.6.8 PPO

Gradient chính sách thuần chỉ dùng được mỗi mẫu một lần. PPO cho phép dùng lại mẫu **nhiều lần** (5 epoch × 4 mini-batch = 20 bước gradient mỗi vòng), mà vẫn không đi quá xa khỏi chính sách cũ:

```
rₜ(θ) = πθ(aₜ|sₜ) / πθ_cũ(aₜ|sₜ)

L_clip = E[ max( −Âₜ·rₜ ,  −Âₜ·clip(rₜ, 1−ε, 1+ε) ) ]          ε = 0,2
L_V    = E[ max( (V − R)², (V_cũ + clip(V − V_cũ, −ε, ε) − R)² ) ]
L      = L_clip + 1,0·L_V − 0,01·H
```

(Viết dưới dạng **cực tiểu hóa**, giống `ppo.py`.)

Clip có tác dụng như sau:

- Khi Â > 0, tăng xác suất hành động tốt **nhưng không quá 1,2 lần**. Vượt ngưỡng đó thì gradient bằng 0.
- Khi Â < 0, giảm xác suất hành động xấu **nhưng không dưới 0,8 lần**.

Cùng với điều chỉnh tốc độ học theo KL (N.4), đây là hai "phanh" giữ cho việc học ổn định.

### N.6.9 Số liệu một vòng lặp của Mybipedal

| Đại lượng | Giá trị |
|---|---|
| Môi trường × bước mỗi môi trường | 4096 × 24 = **98.304 mẫu** (0,48 s mô phỏng mỗi môi trường) |
| Mini-batch | 98.304 / 4 = 24.576 |
| Bước gradient mỗi vòng | 5 × 4 = 20 |
| 15.000 vòng | 1,47 tỷ mẫu ≈ 0,94 **năm** thời gian mô phỏng |

### N.6.10 Hiểu lầm thường gặp

| Hiểu lầm | Thực tế |
|---|---|
| "Mean reward cao là robot đi tốt" | Có thể chính sách "hack" một số hạng thưởng. Luôn xem video và từng số hạng (6.4) |
| "Critic được dùng lúc deploy" | Chỉ actor (và bộ mã hóa) được xuất ra ONNX. Critic bị bỏ đi |
| "γ càng gần 1 càng tốt" | γ cao làm ước lượng nhiễu hơn và học chậm hơn. 0,99 là mức cân bằng phổ biến cho bài toán ở 50 Hz |
| "PPO đảm bảo không bao giờ tệ đi" | Clip chỉ giảm rủi ro. Phần thưởng vẫn có thể sụt nếu tốc độ học hoặc thiết kế thưởng không hợp lý |

### N.6.11 Câu hỏi tự kiểm tra

1. Nếu tăng tần số chính sách lên 100 Hz mà giữ γ = 0,99, tầm nhìn tính bằng giây thay đổi thế nào? Muốn giữ 2 s thì γ phải bằng bao nhiêu?
2. Vì sao không bootstrap khi robot ngã?
3. Â = +2, ratio = 1,35. Gradient của L_clip theo θ bằng bao nhiêu?

<details><summary>Đáp án</summary>

1. 100 bước × 10 ms = 1 s, tức giảm một nửa. Muốn giữ 2 s (200 bước) thì γ = 1 − 1/200 = 0,995.
2. Ngã là kết thúc thật: sau đó không còn phần thưởng nào, nên giá trị tương lai bằng 0. Bootstrap ở đây là "tưởng tượng" ra phần thưởng không có.
3. Bằng 0. Ratio > 1,2 và Â > 0, nên nhánh clip đang hoạt động và hằng số theo θ.

</details>

### N.6.12 Đọc thêm

- Sutton & Barto, *Reinforcement Learning: An Introduction*, 2nd ed., 2018: chương 3 (MDP), 13 (gradient chính sách).
- Schulman et al., *High-Dimensional Continuous Control Using Generalized Advantage Estimation*, 2015.
- Schulman et al., *Proximal Policy Optimization Algorithms*, 2017.
- OpenAI *Spinning Up in Deep RL*, phần "Key Concepts" và "PPO".

### N.6.13 Mã nguồn liên quan

- `Mybipedal_rl_lab/rsl_rl/rsl_rl/algorithm/ppo.py`: `process_env_step`, `update`.
- `Mybipedal_rl_lab/rsl_rl/rsl_rl/storage/rollout_storage.py`: `compute_returns`.
