# N.2 Động lực học một khớp và hệ bậc hai

`[Cơ bản]` → `[Nâng cao]` · Dùng ở: 3.4, 4.1, 4.2, 4.3

### N.2.1 Mục đích

- Viết được phương trình chuyển động của một khớp.
- Hiểu vì sao bộ điều khiển PD biến mỗi khớp thành một **lò xo có giảm chấn**.
- Tính được tần số riêng và hệ số tắt dần từ Kp, Kd và quán tính của Mybipedal.

### N.2.2 Trực giác

Nối cẳng chân với một góc mong muốn bằng một **lò xo** (Kp) và một **ống giảm chấn** (Kd), giống giảm xóc xe máy.

- Lò xo cứng mà giảm chấn yếu: khớp bật qua bật lại.
- Giảm chấn quá mạnh: khớp chậm chạp như bơi trong mật ong.
- Vừa phải: khớp tới đích nhanh và dừng êm.

### N.2.3 Phương trình chuyển động

Xét một khớp quay, coi phần còn lại của robot đứng yên:

```
I · q̈ = τ_động_cơ − τ_trọng_lực(q) − τ_ngoài
```

| Ký hiệu | Ý nghĩa | Đơn vị |
|---|---|---|
| q, q̇, q̈ | góc, vận tốc góc, gia tốc góc của khớp | rad, rad/s, rad/s² |
| I | mô-men quán tính của mọi thứ nằm sau khớp, tính quanh trục khớp, **cộng armature** | kg·m² |
| τ_trọng_lực | mô-men do trọng lực của phần sau khớp, xấp xỉ m·g·d·sin(góc lệch so với phương thẳng đứng) | N·m |
| τ_ngoài | lực tiếp xúc với sàn, lực đẩy… | N·m |

**Armature** là quán tính của rotor động cơ quy về trục khớp. Rotor quay nhanh hơn khớp N lần (N là tỉ số truyền), nên quán tính của nó bị nhân với N². Cấu hình Isaac Lab của Mybipedal đặt armature = 0,00625 kg·m² cho mọi khớp. MJCF đặt 0,01 kg·m².

### N.2.4 Thêm PD: thành hệ bậc hai

Bộ điều khiển PD của Mybipedal (vận tốc đích bằng 0, mô-men bù trước bằng 0):

```
τ_động_cơ = Kp·(q* − q) − Kd·q̇
```

Thay vào, tạm bỏ trọng lực và lực ngoài:

```
I·q̈ + Kd·q̇ + Kp·q = Kp·q*
```

Đây là **hệ dao động bậc hai** kinh điển, đặc trưng bởi hai con số:

```
Tần số riêng:      ωn = √(Kp / I)                (rad/s; chia 2π để ra Hz)
Hệ số tắt dần:     ζ  = Kd / (2·√(Kp·I))
```

| ζ | Kiểu đáp ứng khi đổi góc đích đột ngột | Độ vọt lố |
|---|---|---|
| < 1 | Dưới tắt dần: vọt qua đích rồi dao động | exp(−πζ / √(1−ζ²)); ví dụ ζ = 0,4 cho 25 % |
| = 1 | Tắt dần tới hạn: nhanh nhất mà không vọt lố | 0 |
| > 1 | Quá tắt dần: chậm dần về đích | 0 |

### N.2.5 Ví dụ tính trên Mybipedal (chân treo trên không)

Quán tính được tính từ URDF: khối lượng, trọng tâm và tenxơ quán tính của mọi link nằm sau khớp, ở tư thế zero, cộng thêm armature 0,00625.

| Khớp | Phần nằm sau khớp | I (kg·m²) | Kp | Kd | ωn | ζ | Kiểu |
|---|---|---|---|---|---|---|---|
| Hông pitch | 2,20 kg (cả chân) | 0,103 | 80 | 2,3 | 27,9 rad/s (4,4 Hz) | **0,40** | dao động, vọt lố ~25 % |
| Hông roll | 1,72 kg | 0,102 | 80 | 2,3 | 27,9 rad/s (4,4 Hz) | **0,40** | dao động |
| Hông yaw | 1,51 kg, gần trục | 0,0075 | 30 | 1,5 | 63 rad/s (10 Hz) | 1,58 | quá tắt dần |
| Gối | 1,05 kg (cẳng + bàn) | 0,022 | 80 | 2,3 | 60 rad/s (9,6 Hz) | 0,87 | gần tới hạn |
| Cổ chân | 0,15 kg (bàn chân) | 0,0066 | 50 | 1,8 | 87 rad/s (13,8 Hz) | 1,56 | quá tắt dần |

Ba điều rút ra từ bảng:

1. **Ở cổ chân, armature chiếm phần lớn quán tính.** Bàn chân chỉ có 0,00037 kg·m², còn armature 0,00625 kg·m², gấp khoảng 17 lần. Bỏ quên armature trong mô phỏng sẽ khiến cổ chân "nhẹ" bất thường và dễ rung.
2. **Hông pitch và roll khi treo chân thì khá "lỏng"** (ζ ≈ 0,4), vì phải kéo cả cái chân dài. Khi chân đã chạm đất, quán tính hiệu dụng và lực tiếp xúc thay đổi hẳn, nên bảng này **chỉ đúng cho chân đang bay**. Không thể chỉnh PD chỉ bằng bảng này.
3. Các tần số riêng (4–14 Hz) đều cao hơn nhiều tần số bước chân (0,8–1 Hz). Khớp kịp bám góc đích trong mỗi bước, nên chính sách có thể coi "đặt góc đích" gần như "đặt góc thật".

### N.2.6 Giới hạn mô-men làm "lò xo bị gãy"

Động cơ chỉ tạo được tối đa τ_max. Lò xo PD chạm trần khi:

```
Kp · |q* − q| ≥ τ_max      ⇔      |q* − q| ≥ τ_max / Kp
```

| Khớp | τ_max | Kp | Sai lệch bắt đầu bão hòa |
|---|---|---|---|
| Hông pitch, roll | 17 N·m | 80 | 0,21 rad (12°) |
| Hông yaw | 6 N·m | 30 | 0,20 rad (11,5°) |
| Gối | 14 N·m | 80 | 0,18 rad (10°) |
| Cổ chân | 14 N·m | 50 | 0,28 rad (16°) |

Mọi khớp đều bão hòa quanh **0,2 rad**. Vượt ngưỡng này, khớp không còn là "lò xo" mà chỉ đẩy hết sức về một phía. Hệ quả cho học tăng cường được bàn ở 4.2 và 5.3.

### N.2.7 Sai số tĩnh do trọng lực

Khi khớp đứng yên (q̇ = q̈ = 0) và có tải trọng lực:

```
Kp·(q* − q) = τ_trọng_lực      ⇒      sai số = τ_trọng_lực / Kp
```

Ví dụ tính cho gối ở tư thế stand, dùng động học thuận từ URDF:

- Ở tư thế stand, gối nằm trước mắt cá **4,5 cm** theo phương ngang.
- Mỗi bàn chân đỡ khoảng một nửa trọng lượng: 7,13 × 9,81 / 2 ≈ 35 N.
- Mô-men gối khoảng 35 × 0,045 ≈ **1,6 N·m**. Đây là cận trên, vì đã tính cả khối lượng cẳng chân.
- Sai số tĩnh khoảng 1,6 / 80 ≈ **0,02 rad (1,1°)**.

Kp = 80 đủ cứng để đứng mà không cần bù trọng lực.

### N.2.8 PD "ẩn" và PD "tường minh"

| | Isaac Lab (`ImplicitActuator`) | MuJoCo trong deploy (`SimModule`) |
|---|---|---|
| Ai tính τ | Bộ giải vật lý PhysX, đưa PD vào bên trong phương trình | Mã C++ tính τ từ trạng thái hiện tại rồi ghi vào `d->ctrl` |
| Tần số | 200 Hz (dt = 5 ms) | 1000 Hz (dt = 1 ms) |
| Ổn định số | Ổn định cả khi Kp rất lớn | Cần ωn·dt đủ nhỏ. Ở đây ωn·dt ≤ 0,087, rất an toàn |

Hai cách tính này cho kết quả hơi khác nhau. Đó là một phần của "khoảng cách giữa hai trình mô phỏng" mà Sim2Sim phải vượt qua (chương 8).

### N.2.9 Hiểu lầm thường gặp

| Hiểu lầm | Thực tế |
|---|---|
| "Kp càng lớn thì robot càng chính xác, càng tốt" | Kp lớn làm bão hòa sớm hơn tính theo góc, dễ rung, và kém mềm khi va chạm. Chính sách RL cũng phải học lại nếu Kp đổi |
| "Kd chỉ là phụ" | Không có Kd, hông pitch sẽ dao động mãi (ζ = 0). Hãy thử trong hình tương tác ở 4.1 |
| "Góc đích q* chính là góc khớp" | q* chỉ là điểm neo của lò xo. Góc thật lệch khỏi q* do trọng lực, quán tính và va chạm |

### N.2.10 Câu hỏi tự kiểm tra

1. Nếu tăng Kp của gối lên 4 lần (320) mà giữ Kd, ωn và ζ thay đổi thế nào?
2. Muốn hông pitch tắt dần tới hạn khi treo chân thì Kd phải bằng bao nhiêu?
3. Chính sách đặt q* lệch 0,3 rad so với góc hiện tại của hông pitch. Động cơ đang làm gì?

<details><summary>Đáp án</summary>

1. ωn tăng 2 lần (√4), thành 120 rad/s. ζ giảm 2 lần, còn 0,43: khớp bắt đầu dao động.
2. Kd = 2·√(Kp·I) = 2·√(80 × 0,103) ≈ 5,7 N·m·s/rad.
3. 80 × 0,3 = 24 N·m, lớn hơn 17 N·m, nên động cơ đang **bão hòa**: đẩy hết 17 N·m về phía q*.

</details>

### N.2.11 Mã nguồn liên quan

- `Mybipedal_rl_lab/.../assets/config/solefoot_mybipedal_cfg.py`: Kp, Kd, armature, `effort_limit_sim`.
- `Mybipedal-deploy/src/module/sim_module/src/sim_module.cc`, hàm `WriteMotorCmd`: PD tường minh ở 1 kHz.
- `Mybipedal-deploy/src/module/sim_module/model/mjcf/robot/mjmodel.xml`: `armature="0.01"`, `actuatorfrcrange`.
