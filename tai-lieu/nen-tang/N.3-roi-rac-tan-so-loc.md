# N.3 Thời gian rời rạc, tần số và bộ lọc

`[Cơ bản]` → `[Nâng cao]` · Dùng ở: 3.4, 3.5, 8.3

### N.3.1 Mục đích

- Hiểu máy tính điều khiển robot theo từng "nhịp" rời rạc.
- Biết các tần số có mặt trong dự án.
- Hiểu trễ làm hại điều khiển thế nào, và bộ lọc thông thấp ở deploy làm gì.

### N.3.2 Trực giác

Chính sách giống một người lái xe **chỉ được mở mắt 50 lần mỗi giây**, và mỗi lần mở mắt thì giữ nguyên tay lái cho tới lần sau. Nếu đường cong chậm (bước chân khoảng 1 Hz), 50 lần là quá đủ. Nhưng nếu mỗi lần mở mắt lại thấy hình ảnh của **20 ms trước** (trễ), người lái phải đoán trước, nếu không sẽ luôn chậm một nhịp.

### N.3.3 Các nhịp trong dự án

| Thành phần | Tần số | Chu kỳ | Ở đâu |
|---|---|---|---|
| Bộ giải vật lý Isaac (PhysX) | 200 Hz | 5 ms | `sim.dt = 0.005` |
| Chính sách RL | 50 Hz | 20 ms | Isaac: `decimation = 4`; deploy: `decimation = 20` |
| Vòng điều khiển deploy, MuJoCo | 1000 Hz | 1 ms | `control_frequecy: 1000`, `timestep 0.001` |
| Tay cầm | 20 Hz | 50 ms | `joy_mybipedal.yaml`, `freq` |
| Vẽ cửa sổ MuJoCo | 50 Hz | 20 ms | `render_frequecy` |
| Bước chân | 0,8–1,0 Hz | 1–1,25 s | lệnh dáng đi (5.2) |

**Decimation** nghĩa là "cứ N nhịp nhanh thì làm một việc chậm". Ở cả hai bên, chính sách đều chạy đúng 20 ms một lần, dù nhịp nền khác nhau (5 ms và 1 ms).

### N.3.4 Lấy mẫu và giữ bậc thang

Mỗi 20 ms chính sách ra một hành động, rồi hành động đó được **giữ nguyên** cho tới lần sau (*zero-order hold*). Góc đích vì vậy có dạng bậc thang. Định lý lấy mẫu (Nyquist) nói rằng lấy mẫu ở 50 Hz thì biểu diễn được chuyển động chậm hơn 25 Hz. Bước chân chỉ khoảng 1 Hz, nên mỗi chu kỳ bước có khoảng 50 lần ra quyết định: rất dư.

Cái giá của bậc thang là những "cú giật" nhỏ mỗi 20 ms. Isaac Lab chấp nhận chúng, có phạt `action_rate_l2` và `action_smoothness` để chính sách tự làm mượt (5.7). Deploy làm mượt thêm bằng bộ lọc thông thấp.

### N.3.5 Trễ và độ lệch pha

Trễ τ làm tín hiệu ở tần số f bị lệch pha:

```
độ lệch pha = 360° × f × τ
```

| Trễ | Ở 1 Hz (bước chân) | Ở 5 Hz | Ở 10 Hz |
|---|---|---|---|
| 5 ms | 1,8° | 9° | 18° |
| 20 ms | 7,2° | 36° | 72° |

Với chuyển động chậm như bước chân, 20 ms trễ gần như vô hại. Nhưng cú vấp hay mất thăng bằng diễn ra ở 5–10 Hz, và ở đó 20 ms đã làm lệch pha 36–72°. Vì vậy chính sách **phải được tập với trễ** (3.4: trễ ngẫu nhiên 0–4 bước vật lý, tức 0–20 ms, chọn lại mỗi lần reset). Nếu không, nó sẽ quen phản xạ "tức thì" và hỏng khi chạy thật.

### N.3.6 Bộ lọc thông thấp Butterworth bậc 2

Deploy cho mỗi góc đích q* đi qua một bộ lọc thông thấp trước khi gửi xuống động cơ (8.3). Hàm truyền liên tục:

```
H(s) = ωc² / (s² + √2·ωc·s + ωc²)          ωc = 100 rad/s  (≈ 15,9 Hz)
```

Mã rời rạc hóa bằng **phép biến đổi Tustin** (song tuyến tính) với ts = 1 ms. Hằng số 7071 trong `utilities.cc` chính là √2/2 × 10⁴. Kết quả tính từ đúng các hệ số trong mã:

| Tần số | Biên độ còn lại | Trễ |
|---|---|---|
| 0,8 Hz (bước chân) | 100 % | 14,2 ms |
| 5 Hz | 99,5 % | 14,6 ms |
| 10 Hz | 93 % | 15,5 ms |
| 16 Hz (≈ ωc) | 70 % (−3 dB) | 15,7 ms |
| 25 Hz | 37 % | 13,7 ms |
| 50 Hz (tần số "bậc thang") | 10 % (−20 dB) | |

Khi góc đích nhảy bậc, đầu ra bộ lọc đạt 90 % sau **28 ms** và vọt lố 4,3 % (đặc trưng của Butterworth bậc 2).

Bộ lọc làm hai việc:

- **Có lợi:** xóa gần hết các "cạnh bậc thang" 50 Hz, nên động cơ không bị giật.
- **Cái giá:** thêm khoảng **14 ms trễ** ở mọi tần số mà robot dùng. Con số này nằm trong khoảng trễ 0–20 ms đã tập khi huấn luyện, nên chính sách vẫn chịu được. Nhưng nếu cộng thêm trễ truyền thông trên robot thật thì tổng trễ có thể vượt 20 ms.

### N.3.7 Hiểu lầm thường gặp

| Hiểu lầm | Thực tế |
|---|---|
| "Chạy chính sách 1000 Hz sẽ tốt hơn 50 Hz" | Chính sách được huấn luyện ở 50 Hz. Lịch sử 10 khung, pha dáng đi và `last_action` đều gắn với nhịp 20 ms. Đổi nhịp là đổi bài toán |
| "Bộ lọc thông thấp không có tác dụng phụ" | Mọi bộ lọc nhân quả đều gây trễ. Ở đây khoảng 14 ms |
| "Trễ 10 ms thì không đáng kể" | Không đáng kể với bước chân, nhưng đáng kể với phản xạ giữ thăng bằng |

### N.3.8 Câu hỏi tự kiểm tra

1. Một chu kỳ bước ở 0,8 Hz chứa bao nhiêu lần chính sách ra quyết định?
2. Nếu đổi `wc` thành 50 rad/s thì trễ ở tần số thấp xấp xỉ bao nhiêu? Có còn nằm trong khoảng đã tập không?
3. Vì sao không bỏ hẳn bộ lọc ở deploy?

<details><summary>Đáp án</summary>

1. 1,25 s / 0,02 s = 62,5 lần.
2. Trễ nhóm ≈ √2 / ωc = √2 / 50 ≈ 28 ms. Con số này vượt khoảng 0–20 ms đã tập, nên rủi ro.
3. Không có bộ lọc, góc đích nhảy bậc mỗi 20 ms, gây giật và tốn mô-men. Bộ lọc là cách rẻ để làm mượt, đổi lại một ít trễ.

</details>

### N.3.9 Mã nguồn liên quan

- `Mybipedal-deploy/src/module/control_module/src/utilities.cc` dòng 16–45: `digital_lp_filter`.
- `Mybipedal_rl_lab/exts/bipedal_locomotion/bipedal_locomotion/actuators/actuator_pd.py`: `DelayedImplicitActuator`, trễ chọn lại mỗi lần reset.
