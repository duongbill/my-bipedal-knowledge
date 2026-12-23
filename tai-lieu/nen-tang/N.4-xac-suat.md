# N.4 Xác suất cho học tăng cường

`[Cơ bản]` → `[Nâng cao]` · Dùng ở: 5.1, 5.9, 6.1, 6.4

### N.4.1 Mục đích

Đủ xác suất để hiểu bốn thứ xuất hiện trong mã và trong TensorBoard: phân phối Gauss của hành động, log-xác suất, entropy và độ lệch KL. Thêm phân phối đều, dùng cho nhiễu và ngẫu nhiên hóa.

### N.4.2 Trực giác

Khi tập đi, robot không làm y hệt nhau mỗi lần. Nó **thử** quanh một cách làm mà nó tin là tốt nhất. Phân phối Gauss mô tả chính điều đó:

- Tâm μ là "cách làm tốt nhất hiện tại".
- Độ rộng σ là "mức độ dám thử".

Học xong thì σ nhỏ lại.

### N.4.3 Phân phối đều U(a, b)

Mọi giá trị trong [a, b] có khả năng như nhau. Dự án dùng nó ở nhiều chỗ:

| Chỗ dùng | Ví dụ |
|---|---|
| Nhiễu quan sát (`Unoise`) | vận tốc góc + U(−0,2; 0,2) rad/s |
| Ngẫu nhiên hóa | hệ số ma sát tĩnh ∈ U(0,4; 1,2), Kp × U(0,8; 1,2) |
| Lệnh | vx ∈ U(−1; 1) m/s |
| Trễ | số nguyên đều trong {0, 1, 2, 3, 4} bước vật lý |

### N.4.4 Phân phối chuẩn (Gauss) cho hành động

Actor xuất ra **μ** (10 số). Hành động khi huấn luyện được rút ngẫu nhiên:

```
aᵢ ~ N(μᵢ, σᵢ²)          σᵢ = exp(logstdᵢ)        i = 1…10, các chiều độc lập
```

Trong mã `actor_critic.py`, `logstd` là **một tham số học được cho mỗi khớp**, không phụ thuộc trạng thái, và được khởi tạo bằng 0 (σ = 1).

📌 σ = 1 ban đầu nghĩa là gì? Hành động a = 1 ứng với 0,25 rad (5.3). Lúc mới học, mỗi khớp được "lắc" ngẫu nhiên khoảng ±0,25 rad, tức ±14°, quanh μ. Đó là mức khám phá khá mạnh.

### N.4.5 Log-xác suất

PPO cần biết một hành động "có khả năng" tới đâu dưới chính sách hiện tại:

```
log π(a | s) = Σᵢ [ −(aᵢ − μᵢ)² / (2σᵢ²) − log σᵢ − ½·log(2π) ]
```

Tỉ số giữa chính sách mới và cũ được tính qua hiệu log:

```
ratio = π_mới(a) / π_cũ(a) = exp( log π_mới(a) − log π_cũ(a) )
```

Đây đúng là dòng `ratio = torch.exp(actions_log_prob_batch - old_actions_log_prob_batch)` trong `ppo.py`.

### N.4.6 Entropy: độ "dám thử"

```
H = Σᵢ ½·log(2πe·σᵢ²)
```

Với σ = 1, mỗi chiều đóng góp 1,419, nên 10 chiều cho H ≈ 14,19. σ giảm thì H giảm, và H có thể âm khi σ < 0,242. PPO cộng thêm `entropy_coef × H` (0,01 × H) vào mục tiêu để chính sách **không thu hẹp σ quá sớm**.

Trên TensorBoard, đường `Policy/mean_noise_std` (σ trung bình) thường giảm dần theo quá trình học. Nếu nó tụt quá nhanh về gần 0 trong vài trăm vòng đầu, chính sách đã ngừng khám phá quá sớm.

### N.4.7 Độ lệch KL: hai chính sách khác nhau bao nhiêu

Với hai phân phối Gauss trên cùng một chiều:

```
KL( N(μ₀, σ₀²) ‖ N(μ₁, σ₁²) ) = log(σ₁/σ₀) + (σ₀² + (μ₀ − μ₁)²) / (2σ₁²) − ½
```

Cộng qua 10 chiều. Đây đúng là công thức trong `ppo.py`, dòng 223–232. KL = 0 khi hai phân phối trùng nhau.

PPO của dự án dùng KL để **tự chỉnh tốc độ học**, mục tiêu KL = 0,01:

| KL đo được | Hành động |
|---|---|
| > 0,02 (gấp đôi mục tiêu) | chia tốc độ học cho 1,5 (không dưới 1e−5) |
| < 0,005 (một nửa mục tiêu) | nhân tốc độ học với 1,5 (không quá 1e−2) |

Việc chỉnh này diễn ra **sau mỗi mini-batch**, tức 20 lần mỗi vòng lặp.

Ví dụ: σ giữ nguyên bằng 1, μ dịch 0,1 ở cả 10 chiều thì KL = 10 × 0,1² / 2 = 0,05, gấp 5 lần mục tiêu. Tốc độ học sẽ bị giảm.

### N.4.8 Kỳ vọng và ước lượng bằng mẫu

Học tăng cường tối đa hóa một **kỳ vọng**: phần thưởng trung bình trên mọi diễn biến ngẫu nhiên. Không tính được chính xác, nên ta ước lượng bằng trung bình của rất nhiều mẫu. Mỗi vòng lặp của Mybipedal có 4096 × 24 = 98.304 mẫu. Mẫu càng nhiều thì ước lượng gradient càng ít nhiễu. Đó là lý do chạy hàng nghìn môi trường song song.

### N.4.9 Hiểu lầm thường gặp

| Hiểu lầm | Thực tế |
|---|---|
| "Khi chạy thật robot cũng rút ngẫu nhiên hành động" | Không. Khi deploy chỉ dùng μ (`act_inference`). Phần ngẫu nhiên chỉ có lúc huấn luyện |
| "Entropy âm là lỗi" | Entropy vi phân của Gauss có thể âm khi σ nhỏ. Không phải lỗi |
| "σ do môi trường quyết định" | σ là tham số của chính sách, được học cùng mạng |

### N.4.10 Câu hỏi tự kiểm tra

1. Sau khi học, σ trung bình còn 0,2. Mỗi khớp còn "lắc" khoảng bao nhiêu độ?
2. Vì sao dùng log-xác suất thay cho xác suất?
3. KL đo được là 0,03. Tốc độ học thay đổi thế nào?

<details><summary>Đáp án</summary>

1. 0,2 × 0,25 rad = 0,05 rad ≈ 2,9°.
2. Xác suất của 10 chiều là tích của 10 số nhỏ, dễ tràn số về 0. Log biến tích thành tổng, ổn định hơn về số học, và việc lấy đạo hàm cũng gọn hơn.
3. 0,03 > 0,02 nên tốc độ học bị chia cho 1,5.

</details>

### N.4.11 Mã nguồn liên quan

- `Mybipedal_rl_lab/rsl_rl/rsl_rl/modules/actor_critic.py` dòng 117–157: `logstd`, `Normal`, `entropy`.
- `Mybipedal_rl_lab/rsl_rl/rsl_rl/algorithm/ppo.py` dòng 221–260: KL, tốc độ học thích nghi, ratio.
