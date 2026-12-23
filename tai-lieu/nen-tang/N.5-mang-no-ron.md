# N.5 Mạng nơ-ron: MLP, hàm kích hoạt và tối ưu

`[Cơ bản]` → `[Nâng cao]` · Dùng ở: 5.5, 5.6, 6.1, 6.6

### N.5.1 Mục đích

- Đọc được kiến trúc "48 → [512, 256, 128] → 10" và tự đếm số tham số.
- Hiểu mạng học bằng gradient và Adam.
- Biết vì sao dự án dùng ELU, và chuẩn hóa thủ công thay vì chuẩn hóa tự động.

### N.5.2 Trực giác

Một mạng MLP là một **hàm số có rất nhiều núm vặn**. Đưa vào 48 con số (quan sát), nhận ra 10 con số (hành động). Học là vặn các núm sao cho đầu ra "tốt hơn" theo một thước đo (hàm mất mát). Gradient chỉ cho biết **vặn núm nào, theo chiều nào** để mất mát giảm nhanh nhất.

### N.5.3 Một lớp tuyến tính

```
y = W·x + b          x ∈ ℝⁿ, W ∈ ℝ^{m×n}, b ∈ ℝᵐ        số tham số = m·n + m
```

Xếp chồng nhiều lớp, mỗi lớp (trừ lớp cuối) có hàm kích hoạt phi tuyến σ(·):

```
h₁ = σ(W₁x + b₁),  h₂ = σ(W₂h₁ + b₂),  h₃ = σ(W₃h₂ + b₃),  y = W₄h₃ + b₄
```

Không có σ thì cả chồng chỉ là **một** phép nhân ma trận, vì tích của các ma trận vẫn là ma trận. Khi đó mạng không biểu diễn được hành vi phức tạp.

### N.5.4 ELU

```
ELU(x) = x               nếu x > 0
       = eˣ − 1          nếu x ≤ 0           (α = 1)
```

So sánh với ReLU = max(0, x):

| | ReLU | ELU |
|---|---|---|
| Đạo hàm khi x < 0 | 0: nơ-ron có thể "chết" vĩnh viễn | eˣ > 0: vẫn còn gradient |
| Đầu ra | ≥ 0 | > −1, trung bình gần 0 hơn |
| Độ trơn tại 0 | gãy khúc | đạo hàm liên tục (với α = 1) |

Cả actor, critic và bộ mã hóa đều dùng `activation="elu"`. Đây là lựa chọn quen thuộc trong các dự án vận động chân (legged_gym, rsl_rl). Đầu ra mượt giúp hành động ít "giật" theo quan sát.

### N.5.5 Đếm tham số của Mybipedal

| Lớp | Phép tính | Tham số |
|---|---|---|
| Actor 48 → 512 | 48 × 512 + 512 | 25.088 |
| 512 → 256 | 512 × 256 + 256 | 131.328 |
| 256 → 128 | 256 × 128 + 128 | 32.896 |
| 128 → 10 | 128 × 10 + 10 | 1.290 |
| **Tổng actor** | | **190.602** |
| logstd | 10 | 10 |
| Bộ mã hóa 420 → 256 → 128 → 3 | 107.776 + 32.896 + 387 | **141.059** |

Actor và bộ mã hóa cộng lại khoảng 330 nghìn số thực, tức khoảng 1,3 MB ở dạng float32. Với cỡ này, chạy trên CPU mỗi 20 ms là rất nhẹ.

Đầu vào 48 của actor = 42 (quan sát hiện tại) + 3 (vận tốc thân do bộ mã hóa ước lượng) + 3 (lệnh). Đầu vào 420 của bộ mã hóa = 42 × 10 khung lịch sử (5.5, 5.6).

### N.5.6 Hàm mất mát và gradient

**Bộ mã hóa** là học có giám sát thuần túy. Nó đoán vận tốc thân (3 số) và so với vận tốc thật mà trình mô phỏng biết:

```
L_enc = (1/3) · Σⱼ (v̂ⱼ − vⱼ)²          (MSE, sai số bình phương trung bình)
```

**Gradient** ∂L/∂θ cho biết L thay đổi bao nhiêu khi tham số θ nhích một chút. Lan truyền ngược (backpropagation) tính gradient cho mọi tham số trong một lần đi ngược qua mạng, nhờ quy tắc đạo hàm hàm hợp.

**Bước gradient đơn giản nhất:**

```
θ ← θ − lr · ∂L/∂θ
```

### N.5.7 Adam

Adam cải tiến bước trên bằng hai "bộ nhớ" chạy theo thời gian: trung bình gradient (quán tính, β₁ = 0,9) và trung bình bình phương gradient (thang đo, β₂ = 0,999):

```
m ← β₁m + (1−β₁)g        v ← β₂v + (1−β₂)g²
θ ← θ − lr · m̂ / (√v̂ + ε)        (m̂, v̂ là m, v đã hiệu chỉnh độ lệch khởi đầu)
```

Nhờ chia cho √v, mỗi tham số có "bước" gần như cùng cỡ, bất kể gradient của nó lớn hay nhỏ. Dự án dùng hai bộ Adam riêng:

| Bộ tối ưu | Tối ưu cái gì | Tốc độ học |
|---|---|---|
| Adam của PPO | actor, critic, logstd | khởi đầu 1e−3, **tự chỉnh theo KL** (N.4) |
| Adam của bộ mã hóa (`extra_optimizer`) | bộ mã hóa, theo MSE | 1e−3, cố định |

Đầu ra của bộ mã hóa được **cắt gradient** (`detach`) trước khi đưa vào actor. Vì vậy mất mát PPO không chảy ngược vào bộ mã hóa: bộ mã hóa chỉ học đoán vận tốc cho đúng.

### N.5.8 Cắt chuẩn gradient

```
nếu ‖g‖ > 1,0 thì  g ← g · (1,0 / ‖g‖)          (max_grad_norm = 1.0)
```

Một mini-batch xấu có thể cho gradient rất lớn và làm hỏng chính sách trong một bước. Cắt chuẩn giữ nguyên **hướng** gradient nhưng giới hạn **độ dài** của bước.

### N.5.9 Chuẩn hóa đầu vào

Mạng học tốt nhất khi các đầu vào có cỡ tương đương nhau, khoảng ±1. Có hai cách:

| Cách | Dự án dùng? | Ghi chú |
|---|---|---|
| Chuẩn hóa tự động (đếm trung bình và độ lệch chuẩn khi chạy) | **Không** (`empirical_normalization = False`) | Phải xuất kèm thống kê sang deploy, dễ lệch |
| **Nhân hệ số cố định** | **Có** | ω × 0,25; vận tốc khớp × 0,05; góc khớp × 1. Deploy chỉ cần dùng đúng các hệ số trong YAML |

Ví dụ: vận tốc khớp 20 rad/s × 0,05 = 1. Nếu quên nhân 0,05 ở deploy, mạng sẽ thấy "20" thay vì "1", và hành động trở nên vô nghĩa. Đây là lỗi Sim2Sim thường gặp (8.6).

### N.5.10 Hiểu lầm thường gặp

| Hiểu lầm | Thực tế |
|---|---|
| "Mạng càng to robot càng đi giỏi" | Mạng to học chậm hơn và dễ quá khớp với trình mô phỏng. Cỡ khoảng 200 nghìn tham số đã đủ cho bài toán đi bộ |
| "ONNX là một mô hình khác" | ONNX chỉ là định dạng lưu cùng các trọng số đó. Kết quả phải trùng với PyTorch tới khoảng 1e−6 |
| "Bộ mã hóa học từ phần thưởng" | Không. Nó học theo MSE với vận tốc thật, độc lập với PPO |

### N.5.11 Câu hỏi tự kiểm tra

1. Nếu thêm vận tốc thân vào quan sát (thành 45), số tham số lớp đầu của bộ mã hóa thay đổi thế nào?
2. Vì sao lớp cuối của actor không có hàm kích hoạt?
3. Chính sách trên deploy cho hành động rất lớn ngay từ đầu, dù đã kiểm tra ONNX. Nên kiểm tra điều gì trước?

<details><summary>Đáp án</summary>

1. Đầu vào thành 450, nên lớp đầu có 450 × 256 + 256 = 115.456 tham số (tăng 7.680).
2. Hành động cần nhận mọi giá trị thực, kể cả âm và lớn. Kích hoạt ELU sẽ chặn dưới ở −1, làm méo phân phối.
3. Các hệ số nhân của quan sát, thứ tự khớp, và việc trừ tư thế mặc định khỏi góc khớp (5.4, 8.6).

</details>

### N.5.12 Mã nguồn liên quan

- `Mybipedal_rl_lab/.../agents/mybipedal_rsl_rl_ppo_cfg.py`: kích thước lớp, `activation`, `learning_rate`.
- `Mybipedal_rl_lab/rsl_rl/rsl_rl/modules/mlp_encoder.py`, `actor_critic.py`.
- `Mybipedal_rl_lab/rsl_rl/rsl_rl/algorithm/ppo.py`: hai bộ Adam, `clip_grad_norm_`, `detach`.
