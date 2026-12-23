# N.1 Hệ trục, phép quay và trọng lực chiếu

`[Cơ bản]` → `[Nâng cao]` · Dùng ở: 2.1, 5.4, 5.7, 5.8, 8.3

### N.1.1 Mục đích

- Biết robot dùng những hệ trục nào.
- Đọc được ma trận quay, góc Euler và quaternion.
- Tự suy ra được công thức **trọng lực chiếu** (projected gravity), một trong những quan sát quan trọng nhất của chính sách.

### N.1.2 Trực giác

Hãy tưởng tượng bạn nhắm mắt đứng trên một con thuyền. Bạn không biết mình đang quay mặt về hướng nào, nhưng vẫn cảm nhận rõ **"phía dưới" đang nằm ở đâu so với cơ thể**. Đó chính là trọng lực chiếu: vectơ trọng lực, nhìn từ hệ trục gắn vào thân robot.

Robot cần biết mình có đang nghiêng hay không để giữ thăng bằng. Nó **không cần** biết đang quay mặt về hướng Bắc hay hướng Nam.

### N.1.3 Hai hệ trục chính

| Hệ trục | Gốc | Trục | Ghi chú |
|---|---|---|---|
| **Thế giới** (world) | Một điểm cố định trên sàn | x, y nằm ngang; **z hướng lên** | Trọng lực = (0, 0, −9,81) m/s² |
| **Thân** (base, gắn với `base_link`) | Gắn vào thân robot, quay theo thân | **x hướng về trước, y sang trái, z hướng lên** | Quy ước ROS (REP-103), URDF tuân theo quy ước này |

IMU gắn trên thân nên mọi số đo của nó, như vận tốc góc và gia tốc, đều tính **trong hệ thân**.

### N.1.4 Ma trận quay

Hướng của thân so với thế giới được mô tả bằng một ma trận quay **R** cỡ 3 × 3. R đổi một vectơ từ hệ thân sang hệ thế giới:

```
v_thế_giới = R · v_thân          v_thân = Rᵀ · v_thế_giới       (vì R⁻¹ = Rᵀ)
```

Ba phép quay cơ bản, với c = cos và s = sin:

```
Rx(φ) = | 1   0    0  |     Ry(θ) = |  cθ  0  sθ |     Rz(ψ) = | cψ −sψ  0 |
        | 0   cφ −sφ  |             |  0   1  0  |             | sψ  cψ  0 |
        | 0   sφ  cφ  |             | −sθ  0  cθ |             | 0   0   1 |
```

### N.1.5 Góc Euler ZYX: yaw, pitch, roll

Một cách mô tả R dễ hình dung là ghép ba phép quay theo thứ tự:

```
R = Rz(ψ) · Ry(θ) · Rx(φ)        ψ = yaw (xoay quanh trục đứng), θ = pitch (chúi/ngửa), φ = roll (nghiêng ngang)
```

Đây đúng là cách deploy làm: `GetRotationMatrixFromZyxEulerAngles(QuatToZyx(quat))` trong `rl_controller.cc`.

Nhược điểm của góc Euler: khi pitch = ±90°, yaw và roll trộn vào nhau (khóa gimbal, *gimbal lock*). Vì vậy phần mềm thường lưu hướng bằng quaternion.

### N.1.6 Quaternion

Quaternion đơn vị q = (w, x, y, z), với w² + x² + y² + z² = 1. Nó mô tả phép quay góc α quanh trục đơn vị **u**:

```
q = ( cos(α/2),  uₓ·sin(α/2),  u_y·sin(α/2),  u_z·sin(α/2) )
```

⚠️ **Thứ tự các thành phần khác nhau giữa các phần mềm.** Đây là nguồn lỗi kinh điển:

| Nơi | Thứ tự |
|---|---|
| Isaac Lab (`root_quat_w`) | (w, x, y, z) |
| MuJoCo (`framequat`, `qpos[3:7]`) | (w, x, y, z) |
| ROS `sensor_msgs/Imu.orientation` | các trường tên x, y, z, w (không phụ thuộc thứ tự) |
| Eigen `Quaternion` | hàm tạo `(w, x, y, z)`, nhưng `coeffs()` trả về (x, y, z, w) |

Mã deploy gán từng trường theo **tên** (`quat.x() = imu.orientation.x` …) nên không bị nhầm thứ tự.

### N.1.7 Suy ra công thức trọng lực chiếu

Hướng của trọng lực trong hệ thế giới là **e** = (0, 0, −1). Trong hệ thân:

```
g_b = Rᵀ · (0, 0, −1) = Rx(φ)ᵀ · Ry(θ)ᵀ · Rz(ψ)ᵀ · (0, 0, −1)
```

Rz(ψ)ᵀ không làm thay đổi trục z, nên **yaw biến mất** khỏi kết quả. Nhân tiếp hai ma trận còn lại:

```
g_b = (  sin θ,   −sin φ · cos θ,   −cos φ · cos θ  )
```

Ba hệ quả quan trọng:

1. **Không phụ thuộc yaw.** Chính sách nhìn trọng lực chiếu sẽ hành xử giống nhau dù robot quay mặt về hướng nào. Đây là lý do chính sách không cần biết hướng tuyệt đối.
2. **|g_b| = 1 luôn đúng.** Ba con số chỉ mang hai bậc tự do: độ chúi và độ nghiêng.
3. **Khi đứng thẳng**, g_b = (0, 0, −1).

### N.1.8 Ví dụ tính trên Mybipedal

| Tình huống | φ (roll) | θ (pitch) | g_b | Ghi chú |
|---|---|---|---|---|
| Đứng thẳng | 0 | 0 | (0; 0; −1) | |
| Chúi về trước 10° | 0 | +10° | (0,174; 0; −0,985) | Quay dương quanh +y đưa mũi (+x) xuống dưới |
| Nghiêng sang phải 10° | +10° | 0 | (0; −0,174; −0,985) | Quay dương quanh +x nâng bên trái (+y) lên |
| Nghiêng 80° | | | g_z = −cos 80° = −0,174 | Ngưỡng kết thúc `bad_orientation` (5.8) |

Các phần thưởng và điều kiện kết thúc dùng thẳng g_b:

- `flat_orientation_l2` = g_x² + g_y². Khi chúi 10°: 0,174² = 0,030. Với w = −1,0 và dt = 0,02, mỗi bước bị trừ 0,0006.
- `bad_orientation`: kết thúc lượt chơi khi arccos(−g_z) > 80°, tức g_z > −0,174.

### N.1.9 Vận tốc góc

Con quay (gyro) đo vận tốc góc **ω** trong hệ thân, đơn vị rad/s. Chính sách nhận ω × 0,25. Khi robot đi bình thường, |ω| hiếm khi vượt 4 rad/s, nên ω × 0,25 thường nằm trong khoảng [−1, 1] (5.4).

### N.1.10 Hiểu lầm thường gặp

| Hiểu lầm | Thực tế |
|---|---|
| "Trọng lực chiếu chính là góc roll và pitch" | Không phải góc, mà là vectơ đơn vị. Liên hệ với góc qua sin và cos như công thức trên |
| "Robot cần biết hướng Bắc để đi thẳng" | Lệnh vận tốc tính trong hệ thân (đã bỏ yaw), nên đi thẳng là bám vx của thân. Trôi hướng do sai số được sửa bằng lệnh ωz |
| "Quaternion nào cũng ghi (x, y, z, w)" | Isaac Lab và MuJoCo ghi w trước. Luôn kiểm tra tài liệu của từng thư viện |
| "Gyro đo trong hệ thế giới" | Gyro gắn trên thân, đo trong hệ thân |

### N.1.11 Câu hỏi tự kiểm tra

1. Robot đứng thẳng rồi xoay tại chỗ 90°. g_b thay đổi thế nào?
2. g_b = (−0,259; 0; −0,966). Robot đang chúi về trước hay ngửa ra sau, bao nhiêu độ?
3. Vì sao chính sách dùng g_b mà không dùng trực tiếp quaternion 4 số?

<details><summary>Đáp án</summary>

1. Không đổi, vẫn là (0, 0, −1), vì g_b không phụ thuộc yaw.
2. sin θ = −0,259 nên θ = −15°: robot **ngửa ra sau** 15°.
3. Quaternion chứa cả yaw, là thông tin vô ích cho việc giữ thăng bằng. Nó còn có hai cách viết cho cùng một hướng (q và −q). g_b gọn, liên tục, và chỉ chứa đúng thông tin cần thiết.

</details>

### N.1.12 Mã nguồn liên quan

- `Mybipedal-deploy/src/module/control_module/src/rl_controller.cc` dòng 233–240: dựng trọng lực chiếu từ quaternion IMU.
- Isaac Lab: `mdp.projected_gravity`, `mdp.bad_orientation`, `mdp.flat_orientation_l2`.
