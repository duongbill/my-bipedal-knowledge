# Chèn khối "### Đào sâu" vào trước tiểu mục "Mã nguồn liên quan" của các mục lý thuyết.
# Idempotent: bỏ qua file đã có "### Đào sâu". Chạy: PYTHONIOENCODING=utf-8 python tools/dao-sau.py
import io, re, glob, os

GOC = os.path.join(os.path.dirname(__file__), '..', 'tai-lieu')
D = {}

D['03-dua-robot-vao-mo-phong/3.4-'] = r'''
#### Trực giác

Trễ giống như lái xe mà màn hình camera lùi chậm hơn thực tế một nhịp. Nếu đã quen với độ chậm đó, bạn lái ổn. Nếu tập với màn hình tức thì rồi bỗng gặp màn hình chậm, bạn sẽ đánh lái quá tay và xe lắc qua lắc lại.

#### Toán

Gọi k là số bước trễ, h = 5 ms là bước vật lý. Lệnh áp vào khớp ở bước n là lệnh đã gửi ở bước n − k:

```
q*_áp(n) = q*_gửi(n − k)          k ~ đều{0, 1, 2, 3, 4}, chọn lại mỗi lần reset
```

Trễ thuần τ = k·h không làm đổi biên độ, chỉ làm lệch pha 360°·f·τ (N.3). Với vòng PD của hông pitch (ωn ≈ 28 rad/s, tức 4,4 Hz), trễ 20 ms gây lệch pha khoảng 32° ngay tại tần số riêng. Đủ để làm vòng điều khiển kém tắt dần hơn rõ rệt.

#### Ví dụ tính trên Mybipedal:

| Nguồn trễ | Giá trị | Ghi chú |
|---|---|---|
| Khi huấn luyện | 0–20 ms, đều | Mỗi môi trường một giá trị, đổi khi reset |
| Bộ lọc thông thấp ở deploy | khoảng 14 ms | Tính từ hệ số trong `utilities.cc` (N.3) |
| Chính sách giữ hành động (zero-order hold) | trung bình 10 ms | Hiện diện ở cả hai phía nên không phải "lệch" |

Trễ của bộ lọc ở deploy rơi vào giữa khoảng đã tập. Đây là lý do chính sách chạy được trên MuJoCo dù Isaac Lab không có bộ lọc này.

#### Vì sao thiết kế như vậy

| Phương án | Ưu | Nhược |
|---|---|---|
| Không trễ | Học nhanh nhất | Dễ hỏng khi gặp trễ thật |
| Trễ cố định, ví dụ 10 ms | Đơn giản | Chính sách "nghiện" đúng một giá trị trễ |
| **Trễ ngẫu nhiên mỗi lần reset** (dự án) | Chịu được một dải trễ | Chính sách thận trọng hơn một chút |
| Trễ ngẫu nhiên **mỗi bước** | Sát với nhiễu truyền thông | Lệnh có thể đảo thứ tự, khó mô hình đúng |

Trễ áp lên **cả ba** đại lượng gửi xuống (vị trí, vận tốc, mô-men) qua ba `DelayBuffer`, nên các thành phần của một lệnh luôn đi cùng nhau.

#### Hiểu lầm thường gặp

- "Trễ chỉ làm robot phản ứng chậm hơn." Thực tế trễ còn làm giảm độ tắt dần, có thể biến một vòng ổn định thành dao động.
- "Trễ được chọn một lần khi khởi động." Không phải: `DelayedImplicitActuator.reset()` chọn lại ở **mỗi lần reset** môi trường.

#### Câu hỏi thảo luận

1. Nếu robot thật có tổng trễ 35 ms, nên sửa ở đâu?
2. Vì sao không cho trễ tới 100 ms để "chắc ăn"?

<details><summary>Gợi ý đáp án</summary>

1. Tăng `max_delay` lên khoảng 7–8 bước rồi huấn luyện lại, hoặc giảm trễ phía deploy, ví dụ tăng `wc` của bộ lọc hoặc rút ngắn đường truyền.
2. Trễ quá lớn biến bài toán thành gần như không điều khiển được. Chính sách sẽ học dáng đi rất dè dặt, chậm, và kém ở trường hợp trễ nhỏ.

</details>

Xem thêm: [N.3 Thời gian rời rạc, tần số và bộ lọc](../nen-tang/N.3-roi-rac-tan-so-loc.md).
'''

D['03-dua-robot-vao-mo-phong/3.5-'] = r'''
#### Vì sao vật lý 200 Hz mà chính sách chỉ 50 Hz?

- **Vật lý cần bước nhỏ** vì va chạm chân và sàn diễn ra trong vài mili-giây. Bước quá lớn khiến chân "lún" vào sàn hoặc nảy lên.
- **Chính sách không cần nhanh hơn** vì bước chân chỉ khoảng 1 Hz, và tầng PD bên dưới đã lo phần nhanh (N.2: tần số riêng 4–14 Hz).
- **Chính sách chậm thì học dễ hơn.** Cùng 2 giây tầm nhìn, ở 50 Hz chỉ cần γ = 0,99. Ở 200 Hz phải dùng γ ≈ 0,9975, và việc quy công cho hành động khó hơn nhiều.

#### Ví dụ tính

| | Isaac Lab | Deploy |
|---|---|---|
| Bước nền | 5 ms | 1 ms |
| decimation | 4 | 20 |
| Chu kỳ chính sách | 4 × 5 = 20 ms | 20 × 1 = 20 ms |
| Số lần PD chạy giữa hai lần chính sách | 4 | 20 |

#### Hiểu lầm thường gặp

"Chỉ cần chu kỳ chính sách giống nhau là đủ." Thực tế cách tính PD (ẩn hay tường minh) và bước nền khác nhau cũng tạo sai khác nhỏ. Sai khác đó cộng dồn với lệch ma sát và tiếp xúc, gọi chung là khoảng cách Sim2Sim (chương 8).

Xem thêm: [N.3](../nen-tang/N.3-roi-rac-tan-so-loc.md).
'''

D['04-dung-vung-bang-pd/4.1-'] = r'''
#### Trực giác

PD biến mỗi khớp thành một hệ "lò xo, giảm chấn, quả nặng". Vì vậy hành vi của khớp được mô tả trọn vẹn bằng hai con số: **tần số riêng** ωn (khớp phản ứng nhanh cỡ nào) và **hệ số tắt dần** ζ (có vọt lố hay không).

#### Toán

```
I·q̈ + Kd·q̇ + Kp·q = Kp·q* + τ_ngoài        ⇒        ωn = √(Kp/I),   ζ = Kd / (2√(Kp·I))
```

Trong đó I là quán tính của phần nằm sau khớp **cộng armature** (N.2).

#### Ví dụ tính trên Mybipedal (chân đang bay)

| Khớp | I (kg·m²) | ωn | ζ | Vọt lố khi đổi bậc |
|---|---|---|---|---|
| Hông pitch, roll | 0,103 | 4,4 Hz | 0,40 | khoảng 25 % |
| Hông yaw | 0,0075 | 10 Hz | 1,58 | 0 |
| Gối | 0,022 | 9,6 Hz | 0,87 | dưới 1 % |
| Cổ chân | 0,0066 | 13,8 Hz | 1,56 | 0 |

Hình tương tác ở trên dùng đúng thông số của **gối** (I = 0,022 kg·m², Kp = 80, Kd = 2,3).

Sai số tĩnh của gối khi đứng: theo động học thuận từ URDF, ở tư thế stand gối nằm trước mắt cá 4,5 cm. Mỗi chân đỡ khoảng 35 N, nên mô-men gối ≈ 1,6 N·m và sai số ≈ 1,6/80 = 0,02 rad (1,1°).

#### Vì sao thiết kế như vậy

- **Vì sao PD mà không phải PID?** Thành phần I (tích phân) xóa sai số tĩnh nhưng tích lũy khi khớp bị chặn (chạm đất, bão hòa) và gây vọt lố lớn. Chính sách RL đã tự bù sai số tĩnh bằng cách đặt q* lệch đi một chút, nên không cần I.
- **Vì sao vận tốc đích bằng 0?** Chính sách chỉ xuất vị trí. Đặt q̇* = 0 biến Kd thành giảm chấn thuần, cản mọi chuyển động. Một số dự án khác xuất cả vận tốc đích hoặc mô-men bù trước.
- **Vì sao chính sách xuất góc mà không xuất mô-men?** Xem 5.3. Tóm tắt: PD là một "lớp đệm" ổn định, giúp học nhanh hơn và bền hơn với trễ.

#### Hiểu lầm thường gặp

- "ζ của hông pitch thấp nghĩa là robot đi rung." Bảng trên chỉ đúng khi chân đang bay. Khi chân trụ, lực sàn và quán tính của cả thân thay đổi hoàn toàn động lực học.
- "Kp lớn thì robot đứng thẳng hơn." Sai số tĩnh đã chỉ khoảng 1° với Kp = 80. Tăng Kp chủ yếu làm khớp cứng và dễ bão hòa hơn.

#### Câu hỏi thảo luận

1. Trong hình tương tác, kéo Kd về 0 rồi tăng dần. Ở Kd bao nhiêu thì gối hết vọt lố?
2. Vì sao armature làm cổ chân **ổn định hơn**?

<details><summary>Gợi ý đáp án</summary>

1. Tắt dần tới hạn khi Kd = 2√(Kp·I) = 2√(80 × 0,022) ≈ 2,65. Với Kd = 2,3, gối gần tới hạn, nên vọt lố rất nhỏ.
2. Armature tăng I, nên ωn giảm (khớp chậm lại). Với cùng bước thời gian, ωn·dt nhỏ hơn thì tích phân số ổn định hơn, và Kd = 1,8 trở thành quá tắt dần.

</details>

Xem thêm: [N.2 Động lực học một khớp](../nen-tang/N.2-dong-luc-hoc-khop.md).
'''

D['04-dung-vung-bang-pd/4.2-'] = r'''
#### Trực giác

Kp cho biết "lò xo" của khớp cứng cỡ nào. Nhưng lò xo này có **giới hạn lực**: động cơ chỉ đẩy được tối đa τ_max. Vượt ngưỡng đó, khớp không còn cư xử như lò xo nữa mà chỉ đẩy hết sức về một phía.

#### Toán

```
bão hòa khi  Kp · |q* − q| ≥ τ_max          ⇔        |q* − q| ≥ e_bh = τ_max / Kp
```

#### Ví dụ tính trên Mybipedal

| Khớp | τ_max (N·m) | Kp | e_bh (rad) | e_bh (độ) | Ứng với \|a\| bằng |
|---|---|---|---|---|---|
| Hông pitch, roll | 17 | 80 | 0,21 | 12,2° | 0,85 |
| Hông yaw | 6 | 30 | 0,20 | 11,5° | 0,80 |
| Gối | 14 | 80 | 0,18 | 10,0° | 0,70 |
| Cổ chân | 14 | 50 | 0,28 | 16,0° | 1,12 |

Cột cuối tính theo a = e_bh / 0,25 (5.3). Hai điều rút ra:

1. **Cả năm khớp bão hòa ở cùng cỡ sai lệch, khoảng 0,2 rad.** Cách chọn Kp như vậy trông như có chủ ý: Kp ≈ τ_max / 0,2 **[Suy ra]**. Hông yaw có mô-men nhỏ nhất (6 N·m) nên cũng có Kp nhỏ nhất (30).
2. **Một đơn vị hành động (0,25 rad) đã vượt ngưỡng bão hòa** ở bốn trên năm khớp. Chính sách có thể ra lệnh "đẩy hết sức" chỉ với hành động cỡ 1. Phạt `applied_torque_limits` dạy nó tránh lạm dụng điều này.

#### Ảnh hưởng của ngẫu nhiên hóa ±20 %

Kp và Kd được nhân **độc lập** với hệ số trong [0,8; 1,2]. Từ đó:

```
ωn ∝ √Kp           →  thay đổi trong [0,89; 1,10] lần
ζ  ∝ Kd / √Kp      →  thay đổi trong [0,8/√1,2; 1,2/√0,8] = [0,73; 1,34] lần
```

Với hông pitch (ζ = 0,40), ζ có thể rơi vào khoảng 0,29–0,54. Chính sách phải đi được dù khớp hông "lỏng" hơn hay "chặt" hơn đáng kể.

#### Vì sao thiết kế như vậy

| Phương án | Nhận xét |
|---|---|
| Kp rất cao (200+), bám vị trí chính xác | Bão hòa ngay khi sai lệch 0,07 rad, va chạm cứng, nhạy với trễ |
| **Kp vừa phải, khoảng τ_max/0,2** (dự án) | Khớp mềm, hấp thụ va chạm, vẫn đủ cứng để đứng |
| Kp thấp (10–20) | Sai số tĩnh lớn, robot "sụm" khi đứng |

#### Câu hỏi thảo luận

1. Đổi động cơ hông yaw sang loại 17 N·m. Giữ quy tắc trên thì Kp nên là bao nhiêu? Có cần huấn luyện lại không?
2. Vì sao ngẫu nhiên hóa Kd độc lập với Kp lại làm khoảng của ζ rộng hơn khi nhân chung một hệ số?

<details><summary>Gợi ý đáp án</summary>

1. Kp ≈ 17/0,2 = 85. Có, cần huấn luyện lại, vì Kp nằm ngoài khoảng 30 × [0,8; 1,2] mà chính sách đã gặp.
2. Nếu nhân chung một hệ số c thì ζ ∝ c/√c = √c, chỉ dao động trong [0,89; 1,10]. Nhân độc lập thì tử và mẫu có thể lệch ngược chiều nhau.

</details>
'''

D['04-dung-vung-bang-pd/4.3-'] = r'''
#### Trực giác

Giới hạn mô-men là "sức của cơ bắp". Giới hạn vận tốc là "tốc độ co cơ tối đa". Chính sách phải học dáng đi nằm gọn trong cả hai giới hạn, nếu không nó sẽ chỉ đi được trong mô phỏng.

#### Ví dụ tính trên Mybipedal

**Mô-men cần để giữ chân thẳng ngang khi treo** (tư thế xấu nhất của hông pitch):

- Theo URDF, cả chân (2,2 kg) có trọng tâm nằm dưới trục hông pitch khoảng **0,16 m**.
- Mô-men cần ≈ 2,2 × 9,81 × 0,16 ≈ 3,5 N·m, chỉ khoảng 20 % của 17 N·m.

Kết luận: **khi chân đang bay, mô-men dư rất nhiều.** Giới hạn mô-men chỉ thực sự quan trọng ở **chân trụ**, khi một chân đỡ 7,13 kg và phải đẩy thân về trước.

**Công suất cơ học**: P = τ·ω. Gối ở mức 14 N·m và 12,57 rad/s cho 176 W, nhưng hai giá trị cực đại hiếm khi xảy ra cùng lúc. Phần thưởng `dof_power_l1` phạt tổng |τ·ω| để chính sách tiết kiệm năng lượng.

#### Vì sao thiết kế như vậy

- **Kẹp cứng trong mô phỏng** (`effort_limit_sim`) để chính sách không thể "ăn gian" bằng mô-men vô hạn.
- **Phạt mềm** (`applied_torque_limits`, `dof_vel_limits`) để chính sách **tránh xa** giới hạn chứ không chỉ "chạm rồi bị kẹp". Động cơ thật thường nóng lên và giảm mô-men khi chạy sát giới hạn lâu.
- Ở deploy, `tau_limit` không được dùng (xem bảng trên). MuJoCo vẫn tự kẹp qua `actuatorfrcrange`, nên Sim2Sim vẫn an toàn. Trên robot thật phải dựa vào driver.

#### Hiểu lầm thường gặp

"Mô-men tối đa của động cơ là mô-men liên tục." Thông số 17 N·m của RS02 là mô-men **đỉnh**. Mô-men liên tục thường thấp hơn nhiều, nên với robot thật cần theo dõi nhiệt độ động cơ **[Suy ra]**.

#### Câu hỏi thảo luận

Vì sao phạt vận tốc bắt đầu ở 92 % giới hạn mà không phải ở 100 %?

<details><summary>Gợi ý đáp án</summary>

Để có vùng đệm. Gradient của phạt bắt đầu đẩy chính sách ra xa trước khi chạm giới hạn thật, nơi mô phỏng kẹp cứng và hành vi không còn trơn.

</details>
'''

D['05-thiet-ke-bai-toan-rl/5.1-'] = r'''
#### Trực giác

PPO là "thử, chấm điểm, sửa từng chút một":

1. 4096 robot cùng thử đi trong 0,48 giây.
2. Critic chấm xem mỗi hành động tốt hơn hay kém hơn kỳ vọng.
3. Actor được chỉnh để làm nhiều hơn các hành động tốt, nhưng **không được đổi quá 20 %** mỗi lần, để khỏi quên những gì đã biết.

#### Toán (viết khớp với `ppo.py` và `rollout_storage.py`)

```
δₜ   = rₜ + γ(1 − doneₜ)V(sₜ₊₁) − V(sₜ)                     sai số TD
Âₜ   = δₜ + γλ(1 − doneₜ)Âₜ₊₁                                GAE, tính ngược
Â    ← (Â − mean(Â)) / (std(Â) + 1e−8)                       chuẩn hóa trên cả rollout
ratio = exp(log π_mới(a) − log π_cũ(a))
L_surr = mean( max(−Â·ratio, −Â·clip(ratio, 0,8, 1,2)) )
L    = L_surr + 1,0·L_value − 0,01·H
```

Phần thưởng của bước hết giờ được cộng thêm γ·V(s) (bootstrap, 5.8).

#### Ví dụ tính trên Mybipedal

| Đại lượng | Giá trị | Ý nghĩa |
|---|---|---|
| Tầm nhìn 1/(1 − γ) | 100 bước = 2 s | Khoảng 1,6–2 chu kỳ bước |
| Tầm của GAE 1/(1 − γλ) | 16,8 bước = 0,34 s | Lợi thế chủ yếu "nhìn" 1/3 giây tới |
| Entropy ban đầu | 10 × 1,419 = 14,19 | σ = 1 ở cả 10 khớp |
| Phần entropy trong L | 0,01 × 14,19 ≈ 0,14 | Nhỏ so với value loss lúc đầu |
| Mẫu mỗi vòng | 98.304 | 20 bước gradient mỗi vòng |

Rollout chỉ dài 24 bước (0,48 s), ngắn hơn cả tầm nhìn 2 s. Phần tương lai sau 24 bước được "bù" bằng V(s₂₄) của critic (bootstrap cuối rollout). Vì vậy **critic phải tốt thì actor mới học được**.

#### Vì sao chọn PPO

| Thuật toán | Vì sao không (hoặc có) |
|---|---|
| **PPO** (dự án) | Ổn định, ít siêu tham số nhạy, tận dụng rất tốt hàng nghìn môi trường song song trên GPU |
| SAC, TD3 (off-policy) | Hiệu quả mẫu cao hơn, nhưng mẫu mô phỏng gần như miễn phí, và chúng khó mở rộng lên 4096 môi trường |
| TRPO | Ý tưởng gốc của PPO, nhưng cần đạo hàm bậc hai, tốn kém |

#### Hiểu lầm thường gặp

- "Clip 0,2 nghĩa là hành động chỉ được đổi 20 %." Clip áp lên **tỉ số xác suất** của hành động đã lấy mẫu, không áp lên giá trị hành động.
- "Entropy cao là chưa học được gì." Entropy chỉ đo σ. Chính sách có thể đã đi tốt (μ tốt) trong khi σ vẫn còn lớn.

#### Câu hỏi thảo luận

1. Vì sao chuẩn hóa Â trên toàn rollout mà không chuẩn hóa riêng từng môi trường?
2. Nếu đặt λ = 1, điều gì xảy ra với rollout 24 bước?

<details><summary>Gợi ý đáp án</summary>

1. Chuẩn hóa toàn cục giữ được thứ hạng "tốt, xấu" giữa các môi trường. Chuẩn hóa riêng từng môi trường sẽ làm một môi trường toàn hành động tệ trông như có một nửa hành động tốt.
2. Â là tổng phần thưởng 24 bước cộng V cuối, trừ V đầu: nhiều phương sai hơn hẳn. Với rollout ngắn, tác động không quá lớn, nhưng học kém ổn định hơn.

</details>

Xem thêm: [N.4 Xác suất](../nen-tang/N.4-xac-suat.md), [N.6 Lý thuyết học tăng cường](../nen-tang/N.6-ly-thuyet-rl.md).
'''

D['05-thiet-ke-bai-toan-rl/5.2-'] = r'''
#### Trực giác

Lệnh có hai phần: **đi đâu** (vx, vy, ωz) và **đi kiểu gì** (nhịp bước, độ cao nhấc chân). Tách hai phần này giúp người điều khiển (và phần thưởng) nói rõ cả hai. Nếu không, chính sách tự chọn dáng đi, thường là lê chân hoặc nhảy cóc.

#### Toán: phần thưởng bám lệnh

```
r_track_x = exp( −(vx_lệnh − vx_thật)² / 0,30 )
r_track_ωz = exp( −(ωz_lệnh − ωz_thật)² / 0,25 )
```

| Sai số vận tốc | r_track_x |
|---|---|
| 0 | 1,00 |
| 0,2 m/s | 0,88 |
| 0,456 m/s | 0,50 |
| 1,0 m/s | 0,04 |

Độ dốc của hàm exp lớn nhất ở sai số e = σ/√2 ≈ 0,39 m/s. Khi sai số đã nhỏ hơn khoảng 0,1 m/s, phần thưởng gần như phẳng. Chính sách ít động lực "tinh chỉnh" thêm, nên bám lệnh thường có sai số dư nhỏ.

#### Ví dụ tính: tốc độ tối đa hợp lý

Từ URDF, hông cách mắt cá khoảng 0,33 m ở tư thế stand. Ước lượng thô sải chân:

- Nếu mỗi chân vung được ±0,5 rad quanh hông, một bước dài khoảng 2 × 0,33 × sin 0,5 ≈ **0,32 m**.
- Mỗi chu kỳ có hai bước. Ở 0,8 Hz, vận tốc tối đa khoảng 0,32 × 2 × 0,8 ≈ **0,5 m/s**. Ở 1,0 Hz, khoảng 0,64 m/s.

So với lệnh huấn luyện tới ±1,0 m/s và deploy kẹp vx ≤ 0,9, các lệnh trên khoảng 0,6 m/s có lẽ **không bám được hoàn toàn** **[Suy ra, cần đo]**. Hãy kiểm chứng bằng log `track_lin_vel_x_exp` theo từng mức lệnh.

#### Vì sao thiết kế như vậy

- **Pha dạng sin/cos**: pha là biến vòng tròn. Mã hóa bằng (sin, cos) giúp 0,99 và 0,01 nằm gần nhau, đúng như thực tế.
- **10 % môi trường đứng yên**: nếu không có, chính sách không bao giờ học đứng im, vì lệnh ngẫu nhiên gần như không bao giờ đúng bằng 0.
- **Chế độ hướng** (`heading_command`): ωz được tính bằng bộ P theo sai lệch hướng, nên ωz trong huấn luyện thay đổi mượt theo thời gian, giống người lái thật hơn là một giá trị ngẫu nhiên giữ 10 s.

#### Hiểu lầm thường gặp

"Lệnh vx là vận tốc trong hệ thế giới." Thực tế vx là vận tốc trong hệ thân đã bỏ yaw, tức "về phía trước của robot" (N.1).

#### Câu hỏi thảo luận

1. Ở deploy, khi thả cần, pha vẫn chạy. Vì sao đó là trạng thái chính sách "chưa từng gặp"?
2. Muốn robot đi nhanh 0,8 m/s, nên đổi lệnh dáng đi thế nào?

<details><summary>Gợi ý đáp án</summary>

1. Khi huấn luyện, lệnh 0 chỉ xuất hiện ở môi trường đứng yên, nơi pha bị giữ ở 0. Tổ hợp "lệnh 0 và pha đang chạy" hầu như không có trong dữ liệu.
2. Tăng tần số bước (ví dụ khoảng 1,2–1,3 Hz). Khi đó phải mở rộng khoảng lấy mẫu `frequencies` khi huấn luyện, vì hiện chỉ có 0,8–1,0 Hz.

</details>
'''

D['05-thiet-ke-bai-toan-rl/5.3-'] = r'''
#### Trực giác

Chính sách không "cầm" động cơ trực tiếp mà **dời điểm neo của lò xo** PD. Điều đó giống người điều khiển con rối bằng dây đàn hồi thay vì dây cứng: dễ điều khiển hơn, ít giật hơn, và tự hấp thụ va chạm.

#### Toán

```
q* = q_mặc_định + 0,25·a
τ  = clip( Kp·(q* − q) − Kd·q̇ , ±τ_max )
```

#### Ví dụ tính trên Mybipedal

| a | Lệch khỏi mặc định | Gối có bão hòa? (e_bh = 0,175 rad) |
|---|---|---|
| 0,3 | 0,075 rad (4,3°) | Không |
| 0,7 | 0,175 rad (10°) | Bắt đầu |
| 1,0 | 0,25 rad (14,3°) | Có, nếu gối đang đứng ở mặc định |
| 3,0 | 0,75 rad (43°) | Bão hòa sâu |

Tư thế mặc định của mỗi chân là (−0,2; 0; 0; −0,5; −0,3). Hành động bằng 0 nghĩa là "đứng hơi khuỵu gối". Đây là điểm xuất phát an toàn khi mạng còn ngẫu nhiên lúc mới khởi tạo.

#### Vì sao thiết kế như vậy

| Kiểu hành động | Ưu | Nhược |
|---|---|---|
| Mô-men trực tiếp | Linh hoạt nhất | Học chậm, rất nhạy với trễ và sai mô hình động cơ |
| **Góc đích qua PD** (dự án) | Ổn định, học nhanh, PD lo phần tần số cao | Phụ thuộc Kp, Kd; khó tạo lực tinh |
| Vận tốc đích | Hợp với bánh xe | Chân robot cần giữ vị trí khi đứng |
| Góc đích tuyệt đối (không trừ mặc định) | Đơn giản | Hành động 0 là tư thế zero (chân thẳng), khởi đầu dễ ngã |

**Vì sao hệ số 0,25?** Với σ = 1 lúc đầu, khám phá ngẫu nhiên khoảng ±14° mỗi khớp: đủ để thử nhiều dáng, mà chưa tới mức làm robot ngã ngay. Hệ số nhỏ (0,1) khiến chính sách phải xuất số lớn mới làm được động tác mạnh. Hệ số lớn (0,5) thì nhiễu khám phá ban đầu quá mạnh **[Suy ra]**.

#### Hiểu lầm thường gặp

"Hành động nằm trong [−1, 1]." Không có hàm tanh hay kẹp ở đầu ra. Isaac Lab chỉ dừng episode khi |a| > 100, và deploy kẹp ở ±100. Giới hạn thực tế đến từ phạt `action_rate_l2`, `applied_torque_limits` và giới hạn khớp.

#### Câu hỏi thảo luận

Nếu đổi `scale` từ 0,25 thành 0,5 cho một chính sách **đã huấn luyện**, điều gì xảy ra?

<details><summary>Gợi ý đáp án</summary>

Mọi chuyển động bị phóng to gấp đôi so với điều chính sách đã học, kể cả các hiệu chỉnh nhỏ để giữ thăng bằng. Robot gần như chắc chắn ngã. `action_scale` ở deploy phải trùng với lúc huấn luyện (8.6).

</details>
'''

D['05-thiet-ke-bai-toan-rl/5.4-'] = r'''
#### Trực giác

Quan sát là "giác quan" của chính sách. Nguyên tắc: **chỉ dùng thứ robot thật đo được**, và đưa vào mạng ở cỡ xấp xỉ ±1 để mọi giác quan có "tiếng nói" ngang nhau.

#### Toán: hệ số tỉ lệ và nhiễu

Isaac Lab cộng nhiễu **trước**, rồi mới nhân hệ số:

```
o = scale · ( giá_trị_thật + U(−n, n) )
```

| Thành phần | Dải thật điển hình | scale | Sau scale | Nhiễu thô | Nhiễu sau scale |
|---|---|---|---|---|---|
| Vận tốc góc thân | ±4 rad/s | 0,25 | ±1 | ±0,2 rad/s | ±0,05 |
| Trọng lực chiếu | [−1, 1] | 1,0 | [−1, 1] | ±0,05 | ±0,05 (khoảng 2,9° nghiêng) |
| Góc khớp so với mặc định | ±0,5 rad | 1,0 | ±0,5 | ±0,01 rad | ±0,01 |
| Vận tốc khớp | ±20 rad/s | 0,05 | ±1 | ±1,5 rad/s | ±0,075 |
| Hành động trước | khoảng ±3 | 1 | khoảng ±3 | không | không |

#### Vì sao thiết kế như vậy

- **Hệ số tay thay vì chuẩn hóa tự động** (`empirical_normalization = False`): deploy chỉ cần nhân đúng mấy hằng số trong YAML, không phải mang theo bộ trung bình và phương sai đã học. Ít chỗ để lệch hơn (N.5).
- **Không có vận tốc tuyến tính thân** trong quan sát của actor: robot thật không đo trực tiếp được (IMU chỉ đo gia tốc). Thay vào đó, bộ mã hóa ước lượng nó (5.5).
- **Không có chiều cao thân, lực chân**: cũng không đo được trên robot thật. Chỉ critic thấy (5.6).
- **Có `last_action`**: chính sách cần biết mình vừa ra lệnh gì để ra lệnh mượt và để "hiểu" độ trễ.

#### Hiểu lầm thường gặp

"Nhiễu ±1,5 rad/s ở vận tốc khớp là quá lớn." Vận tốc khớp trên robot thật thường được tính bằng vi phân góc encoder nên rất nhiễu. Tập với nhiễu lớn giúp chính sách không phụ thuộc quá nhiều vào tín hiệu này.

#### Câu hỏi thảo luận

1. Nếu bỏ hệ số 0,25 của vận tốc góc ở deploy (gửi nguyên rad/s), chính sách sẽ "thấy" gì?
2. Vì sao trọng lực chiếu không cần hệ số?

<details><summary>Gợi ý đáp án</summary>

1. Thấy vận tốc góc lớn gấp 4 lần thực tế, tức "đang ngã nhanh". Chính sách phản ứng quá mạnh, và robot dao động hoặc ngã.
2. Nó vốn là vectơ đơn vị, mọi thành phần đã nằm trong [−1, 1].

</details>

Xem thêm: [N.1 Hệ trục và trọng lực chiếu](../nen-tang/N.1-he-truc-phep-quay.md).
'''

D['05-thiet-ke-bai-toan-rl/5.5-'] = r'''
#### Trực giác

Nhắm mắt bước đi, bạn vẫn đoán được mình đang đi nhanh hay chậm nhờ cảm giác ở chân và nhịp bước. Bộ mã hóa làm đúng điều đó. Nó nhìn 10 khung cảm nhận gần nhất (0,2 s) và đoán vận tốc thân.

#### Vì sao không đo vận tốc bằng IMU?

IMU đo **gia tốc**. Muốn ra vận tốc phải tích phân, và sai số lệch (bias) tích lũy rất nhanh:

```
sai_số_vận_tốc(t) ≈ bias × t
```

Ví dụ bias chỉ 0,05 m/s² thì sau 10 s, vận tốc tích phân đã sai 0,5 m/s, bằng nửa dải lệnh. Vì vậy hệ thống dùng một cách khác: học trực tiếp ánh xạ từ cảm nhận khớp tới vận tốc.

#### Toán

```
v̂ = Enc( o_{t−9}, …, o_t )                    420 → 256 → 128 → 3
L_enc = MSE( v̂, v_thật )                     v_thật = base_lin_vel trong quan sát critic
đầu vào actor = [ detach(v̂) | o_t | lệnh ]     3 + 42 + 3 = 48
```

#### Ví dụ tính trên Mybipedal

| Đại lượng | Giá trị |
|---|---|
| Cửa sổ lịch sử | 10 × 20 ms = 0,2 s |
| Tỉ lệ so với một chu kỳ bước ở 0,8 Hz | 0,2 / 1,25 = 16 % |
| Tham số bộ mã hóa | 141.059 |

Cửa sổ 0,2 s chưa phủ hết một chu kỳ bước. Bộ mã hóa không "nhìn" được cả bước chân mà phải suy vận tốc từ một đoạn ngắn của chu kỳ, kết hợp với pha dáng đi (có trong quan sát).

#### Vì sao thiết kế như vậy

| Phương án | Nhận xét |
|---|---|
| Bộ lọc Kalman (IMU kết hợp động học chân) | Kinh điển, giải thích được. Nhưng cần mô hình tiếp xúc tốt và phải chỉnh tay |
| **Bộ mã hóa học có giám sát** (dự án) | Đơn giản, học cùng lúc với chính sách, xuất ra ONNX dễ dàng |
| Mạng hồi quy (LSTM, GRU) | Nhớ dài hơn, nhưng triển khai phức tạp hơn (phải giữ trạng thái ẩn) |
| Giáo viên và học trò (RMA, distillation) | Ước lượng cả ma sát, khối lượng…, nhưng cần hai pha huấn luyện |

`detach` có tác dụng giữ bộ mã hóa **trung thực**: nó chỉ học đoán vận tốc cho đúng, không bị actor "kéo" để đoán sai theo hướng có lợi cho phần thưởng.

#### Hiểu lầm thường gặp

"Robot thật có bộ mã hóa thì không cần IMU." Bộ mã hóa vẫn dùng vận tốc góc và trọng lực chiếu, đều lấy từ IMU.

#### Câu hỏi thảo luận

Robot thật trượt chân trên sàn trơn hơn mọi ma sát đã tập. Bộ mã hóa sẽ ước lượng sai thế nào?

<details><summary>Gợi ý đáp án</summary>

Bộ mã hóa suy vận tốc từ chuyển động chân, ngầm giả định chân trụ không trượt. Khi chân trượt, nó sẽ đoán vận tốc **lớn hơn** thực tế. Chính sách tưởng mình đang đi đủ nhanh nên không bước mạnh thêm.

</details>
'''

D['05-thiet-ke-bai-toan-rl/5.6-'] = r'''
#### Trực giác

Critic như huấn luyện viên đứng ngoài sân. Huấn luyện viên được xem camera, đồng hồ đo lực, cân, nên chấm điểm chuẩn hơn hẳn. Vận động viên (actor) không cần những thứ đó khi thi đấu thật.

#### Toán

Critic học hồi quy V(s) về `return` (N.6), với value loss có cắt:

```
L_V = mean( max( (V − R)² , (V_cũ + clip(V − V_cũ, −0,2, 0,2) − R)² ) )
```

Critic càng sát, Â = R − V càng ít nhiễu. Thông tin đặc quyền giảm **phần không giải thích được** của R.

#### Ví dụ: vì sao khối lượng giúp critic

Khối lượng `base_link` được ngẫu nhiên hóa ±0,3 kg, tức ±23 % của 1,286 kg. Một robot nặng hơn khó bám vận tốc hơn, nên phần thưởng tương lai khác đi. Nếu critic không biết khối lượng, phần khác biệt đó trông như "nhiễu ngẫu nhiên" trong Â. Actor khi đó học chậm hơn vì không phân biệt được hành động kém với robot nặng.

#### Vì sao thiết kế như vậy

| Phương án | Nhận xét |
|---|---|
| Critic dùng cùng quan sát với actor (đối xứng) | Đơn giản, nhưng critic yếu khi bài toán quan sát một phần |
| **Critic đặc quyền** (dự án) | Lợi thế chính xác hơn, actor học nhanh hơn |
| Critic có cả đầu ra bộ mã hóa (`critic_take_latent`) | Không cần, vì critic đã có vận tốc thật |

Critic **không có nhiễu** (`enable_corruption = False`). Nhiễu chỉ có ích cho phía phải chịu nhiễu khi chạy thật, tức actor.

#### Hiểu lầm thường gặp

"Critic thấy nhiều nên actor sẽ học cách dựa vào thông tin đặc quyền." Không thể: gradient của actor chỉ đi qua đầu vào của chính actor. Thông tin đặc quyền chỉ ảnh hưởng qua **chất lượng** của Â.

#### Câu hỏi thảo luận

Liệt kê ba đại lượng trong quan sát critic mà robot thật **không thể** đo trực tiếp.

<details><summary>Gợi ý đáp án</summary>

Vận tốc tuyến tính của thân, khối lượng từng thân, và gia tốc khớp sạch nhiễu. Lực tiếp xúc chân cũng không đo được nếu không gắn cảm biến lực.

</details>
'''

D['05-thiet-ke-bai-toan-rl/5.7-'] = r'''
#### Trực giác

Phần thưởng là **bản mô tả công việc** viết bằng số. Chính sách sẽ làm đúng những gì được thưởng, kể cả khi đó không phải điều ta muốn. Thiết kế phần thưởng là cân bằng giữa "làm được việc" (bám lệnh, sống sót) và "làm cho đẹp" (êm, tiết kiệm, đúng dáng).

#### Toán: thang đo của các số hạng

Mỗi bước, mỗi số hạng đóng góp w·f·0,02. Khi đi tốt, cỡ đóng góp các số hạng chính:

| Số hạng | w | f khi đi tốt | Mỗi bước | Cả episode 20 s |
|---|---|---|---|---|
| `keep_balance` | 1,0 | 1 | 0,020 | 20 |
| `track_lin_vel_x_exp` | 1,0 | khoảng 0,9 | 0,018 | khoảng 18 |
| `track_lin_vel_y_exp` | 1,0 | khoảng 0,9 | 0,018 | khoảng 18 |
| `track_ang_vel_z_exp` | 0,8 | khoảng 0,9 | 0,014 | khoảng 14 |
| `flat_orientation_l2` khi nghiêng 5° | −1,0 | 0,0076 | −0,00015 | −0,15 |

Các phạt "làm đẹp" như mô-men, vận tốc, công suất có trọng số rất nhỏ (cỡ 1e−7 đến 1e−5) vì f của chúng lớn. Ví dụ f của `dof_torques_l2` là tổng bình phương mô-men 10 khớp, có thể cỡ vài trăm.

#### Giá trị của "sống sót"

Chỉ riêng `keep_balance`, giá trị tương lai có chiết khấu của việc còn đứng là:

```
V_sống ≈ 0,02 × 1/(1 − 0,99) = 2,0
```

Ngã là mất khoảng 2,0, chưa tính phần bám lệnh đi kèm. Một hành động "liều" chỉ đáng làm nếu lợi ích bám lệnh lớn hơn rủi ro ngã nhân 2,0.

#### Vì sao thiết kế như vậy

- **Thưởng dạng exp** cho bám lệnh: bị chặn trong [0, 1] nên không bùng nổ, và luôn dương nên robot "muốn sống" để nhận tiếp.
- **Phạt dạng bình phương** (L2) cho các đại lượng cần nhỏ: phạt rất nhẹ sai số nhỏ, phạt nặng sai số lớn.
- **Thưởng dáng đi theo pha** (`gait_reward`): ép đúng nhịp chân trụ, chân bay. Không có nó, chính sách hay chọn dáng lê hoặc nhảy.
- `base_height_exp` đích 0,35 m có chú thích "was 0.33 cant reach this". Trong mã, đích từng là 0,33 và bị chú thích là không đạt được. Nên kiểm tra lại xem robot có đạt được 0,35 không (Phụ lục K).

#### Hiểu lầm thường gặp

- "Trọng số lớn hơn thì số hạng quan trọng hơn." Phải nhân với cỡ của f. Trọng số −4e−7 của mô-men có thể ngang hàng với trọng số −1,0 của độ nghiêng.
- "Tổng phần thưởng tăng là robot đi đẹp hơn." Có thể chỉ một số hạng tăng (ví dụ sống lâu hơn) trong khi dáng đi xấu đi. Luôn xem từng số hạng trong log (6.4).

#### Câu hỏi thảo luận

1. Robot đứng yên khi được lệnh vx = 0,5 m/s. Nó nhận bao nhiêu từ `track_lin_vel_x_exp` mỗi bước?
2. Vì sao phạt `action_rate_l2` dùng hành động thô `a` mà không dùng góc đích?

<details><summary>Gợi ý đáp án</summary>

1. exp(−0,25/0,30) = 0,43, nên 1,0 × 0,43 × 0,02 ≈ 0,0087. Đây vẫn là một phần thưởng không nhỏ. Bám lệnh tốt chỉ tăng thêm khoảng 0,011 mỗi bước. Nếu robot thấy đi quá khó, đứng yên có thể là một "cực trị địa phương".
2. Hai cách chỉ khác nhau một hệ số 0,25, nhưng dùng `a` thì phạt đúng trên đại lượng mà mạng xuất ra.

</details>
'''

D['05-thiet-ke-bai-toan-rl/5.8-'] = r'''
#### Trực giác

Điều kiện kết thúc là "còi của trọng tài": ngã thì dừng ván, chơi lại từ đầu. Cái giá của việc dừng không nằm ở một khoản phạt riêng mà ở **những phần thưởng không bao giờ được nhận**.

#### Toán

Khi `done` vì ngã, GAE cắt phần tương lai: δ = r − V(s). Khi dừng vì hết giờ, PPO cộng thêm γ·V(s) vào r, coi như tương lai vẫn tiếp tục (N.6).

#### Ví dụ tính trên Mybipedal

| Điều kiện | Ngưỡng | Ý nghĩa vật lý |
|---|---|---|
| `bad_orientation` | 80° | g_z > −cos 80° = −0,174 (N.1). Gần như nằm sấp |
| `base_contact` | > 1 N lên `base_link` | Thân chạm sàn: ngã thật |
| `action_out_of_limits` | \|a\| > 100 | Ứng với 25 rad. Chỉ để bắt lỗi số học (NaN, bùng nổ) |
| `time_out` | 20 s = 1000 bước | Không phải thất bại |

Giá trị của việc còn sống: chỉ riêng `keep_balance` đã là khoảng 2,0 (5.7). Đây là "giá" ngầm của một lần ngã.

#### Vì sao thiết kế như vậy

- **Ngưỡng nghiêng rộng (80°)**: cho chính sách cơ hội tự cứu khi đã nghiêng nhiều. Ngưỡng hẹp (ví dụ 30°) thì robot không bao giờ học được cách hồi phục từ trạng thái nghiêng lớn.
- **Không có phạt "ngã"** riêng: một khoản phạt lớn khi ngã có thể khiến chính sách quá sợ, đứng im không dám bước. Dựa vào phần thưởng sống sót thì cân bằng tự nhiên hơn.

#### Hiểu lầm thường gặp

"Episode dài 20 s nên chính sách chỉ biết đi 20 s." Nhờ bootstrap khi hết giờ, chính sách học như thể bài toán kéo dài vô hạn. Khi deploy, robot đi bao lâu cũng được.

#### Câu hỏi thảo luận

Nếu quên xử lý bootstrap khi hết giờ, chính sách sẽ hành xử thế nào ở gần giây thứ 20?

<details><summary>Gợi ý đáp án</summary>

Critic học rằng gần 20 s thì tương lai bằng 0, nhưng nó không biết đồng hồ (thời gian không có trong quan sát). Kết quả là V bị nhiễu: các trạng thái giống nhau lúc có giá trị cao, lúc có giá trị thấp. Việc học chậm và kém ổn định.

</details>
'''

D['05-thiet-ke-bai-toan-rl/5.9-'] = r'''
#### Trực giác

Thay vì xây một mô phỏng giống hệt robot thật (không thể), ta cho chính sách tập trên **rất nhiều robot hơi khác nhau**. Robot thật khi đó chỉ là "một biến thể nữa" trong số những gì nó đã gặp.

#### Toán

Ngẫu nhiên hóa miền tối ưu chính sách trên **kỳ vọng theo tham số vật lý** ξ:

```
max_θ  E_{ξ ~ p(ξ)} [ J(θ; ξ) ]
```

Phân phối p(ξ) rộng thì bền hơn, nhưng chính sách dè dặt hơn, vì nó phải "vừa đủ tốt" cho mọi ξ.

#### Ví dụ tính trên Mybipedal

| Tham số | Khoảng | Tác động |
|---|---|---|
| Khối lượng `base_link` (1,286 kg) | ±0,3 kg (±23 %) | Tổng khối lượng 6,83–7,43 kg |
| Kp và Kd, nhân độc lập | ×0,8–1,2 | ωn lệch ±10 %, ζ lệch ×0,73–1,34 (4.2) |
| Ma sát tĩnh | 0,4–1,2 | Ở 0,4, chân trượt khi lực ngang > 0,4 × pháp tuyến. Robot phải đặt chân gần thẳng đứng hơn |
| Lệch trọng tâm | ±3 cm mỗi trục | So với chiều dài bàn chân vài cm, đây là lệch đáng kể |
| Trễ | 0–20 ms | Xem 3.4 |

#### Vì sao thiết kế như vậy

| Phương án | Nhận xét |
|---|---|
| Định danh hệ thống (đo chính xác robot thật) | Chính xác cho một robot, nhưng tốn công và vẫn còn sai lệch |
| **Ngẫu nhiên hóa miền** (dự án) | Bền, không cần đo nhiều. Đổi lại chính sách hơi kém tối ưu |
| Thích nghi (RMA: ước lượng ξ khi chạy) | Tốt nhất cả hai, nhưng phức tạp hơn |

Dự án **chưa có lực đẩy**. Đây là khoảng trống lớn nhất nếu muốn robot chịu được va chạm trên thực tế.

#### Hiểu lầm thường gặp

"Khoảng ngẫu nhiên càng rộng càng tốt." Quá rộng thì bài toán không còn lời giải chung tốt, và robot học dáng đi rất dè dặt. Nên chọn khoảng **bao được** robot thật, kèm một biên an toàn.

#### Câu hỏi thảo luận

1. Bản Play vẫn bật ngẫu nhiên hóa ma sát và Kp/Kd. Điều đó ảnh hưởng thế nào tới việc đánh giá chính sách?
2. Muốn thêm lực đẩy, nên chọn độ lớn cỡ nào cho robot 7 kg?

<details><summary>Gợi ý đáp án</summary>

1. Mỗi lần chạy Play, robot "khác" nhau đôi chút. Kết quả đánh giá dao động, nên cần chạy nhiều lần hoặc tắt ngẫu nhiên hóa khi cần so sánh công bằng.
2. Một cách nghĩ là theo thay đổi vận tốc: đẩy để thân đổi vận tốc khoảng 0,3–0,5 m/s, tương đương xung lượng khoảng 2–3,5 N·s. Bắt đầu nhỏ và tăng dần bằng curriculum (5.10) **[Gợi ý thiết kế, không có trong kho]**.

</details>
'''

D['05-thiet-ke-bai-toan-rl/5.10-'] = r'''
#### Trực giác

Curriculum là "học từ dễ đến khó", như dạy trẻ đi: trên sàn phẳng trước, rồi mới tới cỏ, cầu thang, bị xô đẩy.

#### Vì sao Mybipedal chưa cần curriculum

- Sàn **phẳng**, nên không có "độ khó địa hình" để tăng dần.
- Lệnh vận tốc ±1 m/s có độ khó không đồng đều, nhưng 10 % môi trường đứng yên và các lệnh nhỏ đã tạo sẵn những ví dụ dễ.
- Robot nhẹ (7 kg), chân ngắn: sai lầm ít "đắt" về động lực học hơn robot lớn.

#### Khi nào nên thêm curriculum

| Tình huống | Curriculum gợi ý |
|---|---|
| Thêm địa hình gồ ghề hoặc bậc thang | `terrain_levels`: robot đi tốt thì lên cấp khó hơn |
| Thêm lực đẩy | Tăng dần độ lớn lực sau khi robot đã đi được |
| Lệnh vận tốc lớn khó học | Bắt đầu với ±0,3 m/s, mở rộng khi `track_lin_vel_x_exp` đủ cao |
| Ngẫu nhiên hóa mạnh làm học chậm | Bắt đầu khoảng hẹp, mở rộng dần |

#### Hiểu lầm thường gặp

"Curriculum luôn giúp học nhanh hơn." Curriculum thêm siêu tham số (khi nào lên cấp) và có thể khiến chính sách quá khớp với các cấp dễ. Chỉ thêm khi học thẳng **không hội tụ**.

#### Câu hỏi thảo luận

Thiết kế một tiêu chí "lên cấp" cho curriculum lệnh vận tốc. Dựa vào số liệu nào trong log?

<details><summary>Gợi ý đáp án</summary>

Ví dụ: khi trung bình `Episode_Reward/track_lin_vel_x_exp` vượt khoảng 80 % mức tối đa có thể (1,0 × 0,02 × số bước) trong nhiều vòng liên tiếp, mở rộng khoảng vx thêm 0,1 m/s.

</details>
'''

D['06-huan-luyen/6.1-'] = r'''
#### Trực giác

Siêu tham số PPO là "nhịp tập luyện":

- Bao nhiêu robot (4096).
- Mỗi robot tập bao lâu trước khi nghỉ để rút kinh nghiệm (24 bước).
- Rút kinh nghiệm bao nhiêu lần (5 epoch × 4 mini-batch).
- Mỗi lần sửa mạnh tới đâu (tốc độ học, clip, KL).

#### Toán: bộ chỉnh tốc độ học

```
mỗi mini-batch:  KL = mean_batch Σᵢ [ log(σᵢ'/σᵢ) + (σᵢ² + (μᵢ − μᵢ')²)/(2σᵢ'²) − ½ ]
                 KL > 0,02   →  lr ← max(1e−5, lr / 1,5)
                 KL < 0,005  →  lr ← min(1e−2, lr × 1,5)
```

Ở đây (μ, σ) là chính sách cũ lúc thu dữ liệu, (μ', σ') là chính sách hiện tại.

#### Ví dụ tính

| Câu hỏi | Tính | Kết quả |
|---|---|---|
| Từ lr = 1e−3 xuống mức tối thiểu cần bao nhiêu lần giảm? | log(100)/log(1,5) | khoảng 11,4 lần, tức 12 mini-batch liên tiếp |
| Từ 1e−3 lên mức tối đa? | log(10)/log(1,5) | khoảng 5,7 lần, tức 6 mini-batch |
| Mỗi mẫu được dùng bao nhiêu lần? | số epoch | 5 lần |
| Thời gian mô phỏng của một rollout | 24 × 0,02 | 0,48 s mỗi môi trường |

Vì tốc độ học có thể đổi tới 20 lần mỗi vòng, đường `Loss/learning_rate` trên TensorBoard thường dao động liên tục. Đó là bình thường.

#### Vì sao thiết kế như vậy

| Tham số | Giá trị | Lý do |
|---|---|---|
| `num_envs` | 4096 | Gradient ít nhiễu. Một GPU tầm trung vẫn chạy được |
| `num_steps_per_env` | 24 | Rollout ngắn thì chính sách được cập nhật thường xuyên. Phần tương lai nhờ critic bù lại |
| `clip_param` | 0,2 | Giá trị chuẩn trong bài báo PPO |
| `desired_kl` | 0,01 | Giá trị phổ biến trong rsl_rl và legged_gym |
| `entropy_coef` | 0,01 | Khám phá vừa phải |
| `max_grad_norm` | 1,0 | Chặn bước bùng nổ |

#### Hiểu lầm thường gặp

"Giảm `num_envs` xuống 1024 chỉ làm học chậm hơn 4 lần." Còn hơn thế: mỗi mini-batch còn 6.144 mẫu, gradient nhiễu hơn và KL dao động mạnh hơn. Nếu cần giảm số môi trường, nên tăng `num_steps_per_env` để bù số mẫu.

#### Câu hỏi thảo luận

1. TensorBoard cho thấy `learning_rate` dính ở 1e−5 suốt nhiều vòng. Điều đó nói lên gì?
2. Muốn huấn luyện nhanh hơn trên GPU mạnh, nên tăng tham số nào trước?

<details><summary>Gợi ý đáp án</summary>

1. KL liên tục vượt 0,02 dù lr đã ở mức tối thiểu: chính sách thay đổi quá mạnh mỗi bước. Có thể do phần thưởng hoặc quan sát có giá trị bất thường (rất lớn, NaN), hoặc σ đã quá nhỏ (KL nhạy khi σ nhỏ).
2. `num_envs`: nhiều mẫu hơn mỗi vòng mà thời gian một vòng gần như không đổi trên GPU mạnh.

</details>
'''

D['06-huan-luyen/6.2-'] = r'''
#### Trực giác

Actor là "bộ não vận động" khoảng 190 nghìn tham số. Bộ mã hóa là "giác quan vận tốc" khoảng 141 nghìn tham số. Critic là "huấn luyện viên", chỉ có mặt lúc tập. Cả ba đều là MLP với ELU (N.5).

#### Ví dụ tính trên Mybipedal

| Mạng | Kiến trúc | Tham số | Phép nhân mỗi lần chạy |
|---|---|---|---|
| Actor | 48 → 512 → 256 → 128 → 10 | 190.602 | khoảng 190 nghìn |
| Bộ mã hóa | 420 → 256 → 128 → 3 | 141.059 | khoảng 141 nghìn |
| Critic | (77 + B + 3) → 512 → 256 → 128 → 1 | khoảng 210 nghìn (tùy B) | không chạy khi deploy |

Khi deploy, khoảng 330 nghìn phép nhân mỗi 20 ms, tức khoảng 16,5 triệu phép nhân mỗi giây. Đây là mức rất nhẹ với CPU ARM của máy tính nhúng.

#### Vì sao thiết kế như vậy

| Câu hỏi | Trả lời |
|---|---|
| Vì sao lớp rộng dần hẹp (512 → 256 → 128)? | Lớp đầu "mở rộng" quan sát thành nhiều đặc trưng, các lớp sau gom dần về 10 hành động. Đây là thiết kế quen thuộc từ legged_gym |
| Vì sao MLP với lịch sử mà không dùng LSTM? | Dễ huấn luyện, dễ xuất ONNX, không phải giữ trạng thái ẩn khi deploy. Lịch sử 10 khung thay cho bộ nhớ |
| Vì sao tách bộ mã hóa khỏi actor? | Bộ mã hóa có nhãn giám sát rõ ràng (vận tốc thật), nên học nhanh và ổn định hơn để PPO tự học |
| Vì sao σ không phụ thuộc trạng thái? | Đơn giản và ổn định. σ phụ thuộc trạng thái hiếm khi cần cho bài toán đi bộ |

#### Hiểu lầm thường gặp

"Checkpoint chỉ chứa actor." Checkpoint chứa cả actor, critic, bộ mã hóa và trạng thái hai bộ tối ưu, để có thể huấn luyện tiếp. Chỉ khi xuất ONNX mới tách riêng actor và bộ mã hóa.

#### Câu hỏi thảo luận

Nếu tăng lịch sử từ 10 lên 50 khung, bộ mã hóa thay đổi thế nào? Có gì cần sửa ở deploy?

<details><summary>Gợi ý đáp án</summary>

Đầu vào thành 42 × 50 = 2100, nên lớp đầu có 2100 × 256 + 256 = 537.856 tham số, gấp 5 lần. Ở deploy phải đổi `num_hist` trong YAML thành 50 và xuất lại ONNX của bộ mã hóa.

</details>
'''

D['08-sim2sim-mujoco/8.3-'] = r'''
#### Trực giác

Bộ điều khiển C++ phải làm **đúng từng phép tính** mà Isaac Lab đã làm khi huấn luyện, chỉ khác ngôn ngữ. Mọi chỗ khác, dù nhỏ, đều là "thế giới mới" đối với chính sách.

#### Toán: bộ lọc thông thấp Butterworth bậc 2, rời rạc hóa Tustin

Hàm truyền liên tục và phép thay Tustin:

```
H(s) = ωc² / (s² + √2·ωc·s + ωc²)              s ← (2/ts)·(1 − z⁻¹)/(1 + z⁻¹)
```

Kết quả, viết đúng như `digital_lp_filter::update()` (hằng số 7071 ≈ 10⁴·√2/2, các hằng số khác là 10⁴/4):

```
mẫu = 2500·ts²·ωc² + 7071·ts·ωc + 10000
b0 = b2 = 2500·ts²·ωc² / mẫu,      b1 = 2·b0
a1 = −(5000·ts²·ωc² − 20000) / mẫu,     a2 = −(2500·ts²·ωc² − 7071·ts·ωc + 10000) / mẫu
y[n] = b0·x[n] + b1·x[n−1] + b2·x[n−2] + a1·y[n−1] + a2·y[n−2]          (trong mã: Lpf_in1..3, Lpf_out1..2)
```

#### Ví dụ tính với ωc = 100 rad/s, ts = 1 ms

| Hệ số | Giá trị |
|---|---|
| b0, b1, b2 | 0,002329 · 0,004659 · 0,002329 |
| a1, a2 | 1,858909 · −0,868227 |
| Tổng b / (1 − a1 − a2) | 1,000 (độ lợi tĩnh bằng 1: không làm lệch góc đích khi đứng yên) |

| Đặc tính | Giá trị |
|---|---|
| Tần số cắt −3 dB | khoảng 16 Hz |
| Suy giảm ở 50 Hz (nhịp bậc thang của chính sách) | −20 dB (còn 10 %) |
| Trễ nhóm ở 0,8–1,6 Hz | **14,2 ms** |
| Đáp ứng bậc: đạt 90 % | 28 ms |
| Vọt lố khi đổi bậc | 4,3 % |

Con số 14,2 ms được tính trực tiếp từ hệ số trong mã, thay cho ước lượng √2/ωc ≈ 14,1 ms ở trên.

#### Vì sao thiết kế như vậy

- **Tustin** giữ ổn định: bộ lọc liên tục ổn định thì bản rời rạc cũng ổn định, với mọi ts.
- **Butterworth** có đáp ứng biên độ phẳng nhất trong dải thông. Các chuyển động bước chân (dưới 5 Hz) gần như không bị méo biên độ.
- **Đặt bộ lọc sau chính sách, trước PD**: làm mượt góc đích mà không cần đổi chính sách. Cái giá là thêm 14 ms trễ, nằm trong khoảng trễ đã tập (3.4).

#### Hiểu lầm thường gặp

"Isaac Lab cũng có bộ lọc này." Không. Isaac Lab giữ góc đích dạng bậc thang trong 4 bước vật lý. Bộ lọc là một điểm khác biệt giữa huấn luyện và deploy, nhưng được trễ ngẫu nhiên "che" đi.

#### Câu hỏi thảo luận

Nếu chạy vòng điều khiển ở 500 Hz (ts = 2 ms) mà giữ ωc = 100, cần sửa gì?

<details><summary>Gợi ý đáp án</summary>

Ba chỗ trong YAML:

- `control_frequecy: 500`.
- `lpf_conf.ts: 0.002`, vì `ts` được đọc từ YAML chứ **không** tự suy từ tần số vòng điều khiển. Quên sửa thì bộ lọc tính sai hệ số: thực chất ωc chỉ còn khoảng 50 rad/s và trễ tăng lên khoảng 28 ms.
- `decimation: 10`, để chính sách vẫn chạy ở 50 Hz.

Nếu sửa đúng, trễ nhóm gần như không đổi (khoảng 14 ms), vì nó phụ thuộc ωc chứ không phụ thuộc ts.

</details>

Xem thêm: [N.3 Thời gian rời rạc, tần số và bộ lọc](../nen-tang/N.3-roi-rac-tan-so-loc.md).
'''

n = 0
for tien_to, khoi in D.items():
    ds = glob.glob(os.path.join(GOC, tien_to + '*.md'))
    assert len(ds) == 1, (tien_to, ds)
    p = ds[0]
    s = io.open(p, encoding='utf-8').read()
    if '### Đào sâu' in s:
        continue
    m = re.search(r'^### [0-9.]+ Mã nguồn liên quan', s, re.M)
    assert m, p
    s = s[:m.start()] + '### Đào sâu' + khoi.rstrip() + '\n\n' + s[m.start():]
    io.open(p, 'w', encoding='utf-8', newline='\n').write(s)
    n += 1
    print('chèn', os.path.relpath(p, GOC))
print('xong', n, 'file')
