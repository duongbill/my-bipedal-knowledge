# P.7 Điện và truyền thông

![Sơ đồ đấu nối: pin 36 V, Radxa 5B+, USB2CAN, IMU và mười động cơ](../hinh/phan-cung.webp)

## Các khối

| Khối | Nối với | Đường truyền |
|---|---|---|
| Radxa Rock 5B+ | USB2CAN | USB |
| USB2CAN, bốn cổng | Mười động cơ | CAN, 1 Mbit/s |
| IMU DM-IMU-L1 | Radxa | Nối tiếp, 921.600 baud |
| Tay cầm S102 | Radxa | Đầu thu USB không dây |

## Phân bố động cơ trên bốn đường CAN

Theo `joint_control.yaml` của kho deploy:

| Đường | ID 1 | ID 2 | ID 3 |
|---|---|---|---|
| `canbus_1` | Gối phải (RS00) | Cổ chân phải (RS00) | |
| `canbus_2` | Gối trái (RS00) | Cổ chân trái (RS00) | |
| `canbus_3` | Hông pitch trái (RS02) | Hông roll trái (RS02) | Hông yaw trái (RS05) |
| `canbus_4` | Hông pitch phải (RS02) | Hông roll phải (RS02) | Hông yaw phải (RS05) |

Mỗi đường mang tối đa ba động cơ. Chia nhỏ như vậy để mỗi động cơ được cập nhật thường xuyên hơn; tài liệu của module nêu tần số tới 500 Hz.

![Vị trí động cơ và ID trên chân](../hinh/dong-co-can-id.webp)

> [!WARNING]
> Hai động cơ trùng ID trên cùng một đường sẽ tranh nhau trả lời. Gán ID từng cái một, khi chỉ có một động cơ trên đường truyền. Cách làm ở [R.2](../chay-that/R.2-can-va-id.md).

## Đo trước khi cấp điện

Đo khi **đã tháo pin**:

- `CAN_H` và `CAN_L` của từng kênh thông mạch từ đầu tới cuối, không chạm nhau, không chạm dây nguồn.
- Điện trở giữa `CAN_H` và `CAN_L`: khoảng 60 Ω là đủ điện trở cuối 120 Ω ở cả hai đầu dây, khoảng 120 Ω là mới có một đầu.
- Đúng cực dương, cực âm ở cả 10 đầu cắm động cơ.

Sau đó cắm pin khi chưa nối Radxa và động cơ, đo đầu ra mạch hạ áp. Đúng 12 V mới tháo pin và nối tiếp.

> [!CAUTION]
> Pin 36 V có thể gây cháy khi chập. Luôn tháo pin trước khi cắm hoặc rút đầu động cơ.

## Đường đi của một lệnh

1. Tay cầm gửi lệnh tốc độ.
2. Máy tính đọc IMU và mười khớp, rồi chạy chính sách 50 lần mỗi giây.
3. Kết quả là mười góc khớp mong muốn, gửi xuống động cơ kèm Kp và Kd.
4. Mạch trong mỗi động cơ tự tính mô-men và điều khiển dòng điện.
5. Động cơ trả về góc, tốc độ, mô-men. Vòng lặp bắt đầu lại.

Kiến trúc phần mềm tương ứng: [8.1](../08-sim2sim-mujoco/8.1-kien-truc-deploy.md).

## Kiểm tra đường truyền

```bash
ip -details link show can0     # phải thấy bitrate 1000000 và ERROR-ACTIVE
candump can0                   # xem gói tin (thuộc bộ can-utils)
```
