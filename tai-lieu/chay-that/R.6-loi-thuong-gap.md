# R.6 Lỗi thường gặp trên robot thật

Gặp lỗi khi robot đang có lực thì **ngắt nguồn trước**, tìm nguyên nhân sau. Lỗi cài đặt và mô phỏng nằm ở [Phụ lục H](../phu-luc/H-su-co.md).

## Lúc khởi động

| Hiện tượng | Nguyên nhân thường gặp | Cách xử lí |
|---|---|---|
| `enable timeout (no feedback)` | Động cơ chưa có điện, sai ID, sai kênh, đứt dây CAN | Đọc tên động cơ trong log, tra bảng ở [R.2](R.2-can-va-id.md), gửi khung stop và xem `candump` |
| `Cannot open IMU on port` | Chưa cắm IMU, chưa có quyền, cổng mang tên khác | `ls /dev/ttyACM*`, chạy lại `can_setup.sh`, sửa `port` trong `imu.yaml` |
| `can_setup.sh` báo `Cannot find device` | Máy chưa nhận USB2CAN | `lsusb`, `ip link`, rút ra cắm lại |
| Lỗi quyền đặt độ ưu tiên thời gian thực | Không đủ quyền | `sudo LD_LIBRARY_PATH=/opt/ros/humble/lib ./run.sh` |
| Bấm nút không đổi trạng thái | Chưa cắm tay cầm, sai thứ tự, bấm quá nhanh | Mở `jstest-gtk`; bấm cách nhau hơn 1 giây |
| `ros2 topic echo` không thấy gì | Topic chỉ chạy nội bộ | Bật `ros2` theo [R.5](R.5-chay-lan-dau.md) |

## Lúc chuyển động

| Hiện tượng | Nguyên nhân thường gặp | Cách xử lí |
|---|---|---|
| Bấm B, một khớp quay sai chỗ | Sai điểm 0 hoặc sai `direction` | Ngắt nguồn, làm lại [R.3](R.3-diem-0-va-chieu-quay.md) |
| Thử chân phải mà chân trái cử động | Kênh CAN bị tráo | Sửa dòng `interface`, xem [R.2](R.2-can-va-id.md) |
| Khớp rung khi đứng yên | Khớp rơ, Kd cao, CAN trễ | Siết ốc, xem log góc, giảm Kd từng ít |
| Đứng được, vào `walk` là ngã | Sai dấu IMU | Làm đủ bốn phép thử ở [R.4](R.4-kiem-tra-imu.md) |
| Đi được nhưng lệch một bên | Hai chân lệch điểm 0, IMU gắn nghiêng | Đo lại hai chân ở `stand`, chỉnh `joint_offset` |
| Động cơ yếu dần, nóng | Quá tải lâu, pin yếu | Dừng cho nguội, đo điện áp pin khi có tải |

> [!NOTE]
> Chính sách được huấn luyện với đúng bộ Kp, Kd trong kho. Đổi các số này thì robot có thể đi kém vững hơn.

## Cờ lỗi của động cơ

Driver đọc được cờ lỗi nhưng chương trình không in ra log. Dán khung phản hồi vào ô giải mã ở [R.2](R.2-can-va-id.md) để xem.

| Bit | Ý nghĩa trong `robstride.cpp` |
|---|---|
| 0 | Thấp áp |
| 1 | Quá dòng |
| 2 | Quá nhiệt |
| 3 | Lỗi encoder từ |
| 4 | Lỗi encoder Hall |
| 5 | Chưa hiệu chuẩn |

> [!CAUTION]
> Không chạy `robstride_controller/example/main.cpp` trên robot đã lắp. Ví dụ này khai loại và ID động cơ khác với robot, và cho động cơ lắc ±2 rad ngay khi chạy. Chỉ dùng với động cơ để rời trên bàn.
