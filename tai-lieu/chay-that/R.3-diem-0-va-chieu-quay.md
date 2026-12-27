# R.3 Điểm 0 và chiều quay

Máy tính chỉ biết góc so với điểm 0 của động cơ. Điểm 0 của robot là tư thế: hai chân duỗi thẳng, song song, mũi chân hướng ra trước, bàn chân phẳng.

> [!CAUTION]
> Sai điểm 0 rất dễ làm hỏng robot. Khi bấm B, bộ điều khiển kéo cả 10 khớp về góc 0 trong 2 giây với Kp tới 80. Điểm 0 lệch thì chân bị đẩy mạnh tới sai chỗ.

## Đặt điểm 0

1. Treo robot. Tắt chương trình điều khiển để các khớp xoay tay được.
2. Chỉnh một khớp về đúng tư thế 0. Dùng ê ke hoặc đồ gá để hai chân giống nhau.
3. Đặt điểm 0 bằng phần mềm của hãng, hoặc gửi khung "đặt điểm 0" ở [R.2](R.2-can-va-id.md). Động cơ phải đang stop.
4. Tắt nguồn, bật lại, rồi gửi khung stop để đọc góc. Góc phải gần 0. Nếu điểm 0 bị mất, lưu lại bằng phần mềm của hãng.
5. Làm tiếp chín khớp còn lại.

> [!WARNING]
> Khung "đặt điểm 0" lấy **tư thế hiện tại** làm góc 0 ngay lập tức. Kiểm tra đúng kênh và đúng ID trước khi gửi.

## Bù phần lệch nhỏ

Nếu ở tư thế 0 mà một khớp vẫn đọc ra góc nhỏ, ví dụ 0,02 rad, ghi số đó vào `joint_offset` trong `rl_mybipedal.yaml`:

```yaml
joint_offset:
  left_knee_joint: 0.02
```

Bộ điều khiển trừ số này khỏi góc đọc về và cộng vào lệnh gửi đi (`control_module.cc`). Topic `/joint_states` vẫn hiện góc **chưa trừ**. Hiện cả 10 giá trị trong kho đều bằng 0. Lệch nhiều thì đặt lại điểm 0, không dùng cách này.

## Kiểm tra chiều quay

1. Bật xem topic theo cách ở [R.5](R.5-chay-lan-dau.md).
2. Treo robot, chạy `./run.sh`, không bấm nút nào. Robot ở `idle` nên xoay tay được.
3. Xoay từng khớp và xem `/joint_states`. Góc phải **tăng** đúng theo bảng.

| Khớp | Góc tăng khi | `direction` trái | `direction` phải |
|---|---|---|---|
| Hông pitch | Đùi đưa ra sau | −1 | 1 |
| Hông roll | Chân đưa sang bên phải của robot | 1 | 1 |
| Hông yaw | Mũi chân xoay sang trái | 1 | 1 |
| Gối | Cẳng chân đá ra trước (gập gối thì góc giảm) | −1 | 1 |
| Cổ chân | Mũi chân chúc xuống | −1 | 1 |

Chiều tăng tính từ trục khớp trong mô hình MuJoCo của robot. Cột `direction` lấy từ `joint_control.yaml`.

Khớp nào ngược thì đổi dấu `direction` của khớp đó trong mục `transmission` của `joint_control.yaml`. Không sửa URDF, vì URDF là mô hình mà chính sách đã học.
