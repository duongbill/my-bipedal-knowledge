# R.2 CAN và ID động cơ

Mỗi động cơ cần một số ID để máy tính gọi đúng tên. Bốn kênh CAN tách riêng nhau, nên hai động cơ ở hai kênh khác nhau được phép trùng ID.

## Bảng ID

| Kênh | Tên trong YAML | ID 1 | ID 2 | ID 3 |
|---|---|---|---|---|
| `can0` | `canbus_1` | Gối phải | Cổ chân phải | |
| `can1` | `canbus_2` | Gối trái | Cổ chân trái | |
| `can2` | `canbus_3` | Hông pitch trái | Hông roll trái | Hông yaw trái |
| `can3` | `canbus_4` | Hông pitch phải | Hông roll phải | Hông yaw phải |

Nguồn: `joint_control.yaml`. Driver chỉ nhận ID từ 1 tới 4 (`MAX_ACTUATORS_PER_BUS` trong `can_bus.h`).

## Bước 1. Đặt ID

Làm khi động cơ còn để rời, trước khi lắp vào chân.

1. Nối **một động cơ duy nhất** vào bộ USB-CAN của RobStride.
2. Mở phần mềm của hãng, đặt ID theo bảng trên.
3. Dán nhãn kênh và ID lên động cơ, ví dụ "can2, ID 1".
4. Ngắt điện, đổi sang động cơ tiếp theo.

> [!NOTE]
> Kho `Mybipedal-deploy` không có công cụ đặt ID, nên phải dùng phần mềm của hãng.

## Bước 2. Mở bốn kênh

```bash
cd ~/Mybipedal-deploy/build
sudo ./can_setup.sh
ip -details link show can0
```

Dòng in ra phải có `state ERROR-ACTIVE` và `bitrate 1000000`. Xem tiếp `can1`, `can2`, `can3`. Mỗi lần khởi động lại máy phải chạy lại script này.

Script dừng ngay ở kênh đầu tiên bị lỗi. Nếu nó báo lỗi ở `can1` thì `can2` và `can3` cũng chưa được mở.

## Bước 3. Hỏi từng động cơ

Khi `run.sh` **chưa chạy**, mở hai cửa sổ dòng lệnh. Một cửa sổ nghe bằng `candump`, cửa sổ kia gửi khung **stop**. Khung stop không tạo lực, và động cơ còn sống sẽ gửi trả một khung phản hồi.

<div class="tuongtac" data-tt="can"></div>

## Cách đọc khung

| Phần của ID 29 bit | Ý nghĩa |
|---|---|
| Bit 24–28 | Loại khung: 1 lệnh MIT, 2 phản hồi, 3 bật, 4 stop, 6 đặt điểm 0 |
| Bit 8–23, khung gửi đi | Số của máy tính, `00FF` (khung MIT thì chứa mô-men) |
| Bit 0–7, khung gửi đi | ID động cơ |
| Bit 22–23, khung phản hồi | Chế độ, 2 là đang bật |
| Bit 16–21, khung phản hồi | Sáu cờ lỗi, xem [R.6](R.6-loi-thuong-gap.md) |
| Bit 8–15, khung phản hồi | ID động cơ |

Tám byte dữ liệu của khung phản hồi gồm bốn số 16 bit: góc, tốc độ, mô-men, nhiệt độ (chia 10 ra °C). Ba số đầu được đổi theo thang riêng của từng loại động cơ:

| `type` trong YAML | Góc | Tốc độ | Mô-men |
|---|---|---|---|
| `Robstride_02` | ±4π rad | ±44 rad/s | ±17 N·m |
| `Robstride_00` | ±4π rad | ±33 rad/s | ±14 N·m |
| `Robstride_05` | ±4π rad | ±50 rad/s | ±6 N·m |

Khai sai `type` thì góc vẫn đúng, nhưng tốc độ và mô-men đọc về sai. Nguồn: `robstride.cpp`.

## Bước 4. Kiểm tra đúng chân

Linux đặt tên `can0` tới `can3` theo lúc nhận thiết bị, nên thứ tự có thể đổi. `can0` và `can1` có cùng bộ ID, `can2` và `can3` cũng vậy. Vì thế động cơ có trả lời cũng chưa chắc là đúng chân.

Cách chắc chắn: gửi khung stop tới một khớp, đọc góc, xoay khớp đó bằng tay rồi gửi lại. Góc phải đổi. Nếu góc không đổi mà khớp bên kia đổi thì hai kênh đã bị tráo. Sửa thứ tự trong dòng `interface` của `joint_control.yaml`:

```yaml
interface: ["can0", "can1", "can2", "can3"]   # kênh của canbus_1, canbus_2, canbus_3, canbus_4
```
