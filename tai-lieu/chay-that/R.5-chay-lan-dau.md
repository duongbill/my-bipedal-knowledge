# R.5 Chạy lần đầu

Chỉ làm khi đã xong các mục trước trong [R.1](R.1-checklist.md).

> [!CAUTION]
> Treo robot lên giá, hai chân không chạm đất. Một người giữ công tắc nguồn, một người cầm tay cầm. Từ lúc bấm B, không để tay gần khớp.

## Bật xem số liệu

Mặc định các topic chỉ chạy bên trong chương trình, nên `ros2 topic echo` không thấy gì. Muốn xem, sửa mục này trong `src/install/linux/bin/cfg/mybipedal_cfg.yaml`, rồi build lại:

```yaml
pub_topics_options:
  - topic_name: "(.*)"
    enable_backends: [local, ros2]
```

```bash
source /opt/ros/humble/setup.bash
ros2 topic echo /joint_states
```

Kiểm tra xong thì trả về `[local]` để đỡ tốn CPU khi robot đi.

> [!IMPORTANT]
> Sửa cấu hình ở thư mục `src/`. Các file trong `build/cfg/` bị chép đè mỗi lần build.

## Bước 1. Khởi động

```bash
cd ~/Mybipedal-deploy/build
sudo ./can_setup.sh
./run.sh
```

Chương trình bật lần lượt 10 động cơ, mỗi cái được chờ tối đa 1 giây. Có động cơ không trả lời thì log ghi `enable timeout (no feedback)` kèm tên, và chương trình không chạy tiếp. Khi đó hãy tắt nguồn trước khi tìm lỗi, vì các động cơ khác đã được bật.

Khởi động xong, robot ở `idle` và xoay tay được.

## Bước 2. Thử trên giá

1. Ở `idle`, xoay từng khớp và kiểm tra chiều theo [R.3](R.3-diem-0-va-chieu-quay.md).
2. Bấm **B**. Hai chân duỗi thẳng trong 2 giây. Khớp nào rung hoặc đi sai hướng thì ngắt nguồn ngay.
3. Bấm **A**. Hai gối gập nhẹ, hai chân phải giống nhau.
4. Bấm **START**. Robot phải mềm ra.
5. Bấm lại **B**, **A**, rồi **X**. Chân bước trên không. Chỉ để vài giây rồi bấm **A**.

Các lần bấm phải cách nhau hơn 1 giây. Bấm sai thứ tự cũng làm các nút bị khoá 1 giây.

## Bước 3. Thử dưới đất

1. Khi robot ở `stand`, hạ xuống sàn. Dây treo vẫn giữ hờ.
2. Đẩy nhẹ thân. Robot phải cứng và không trôi.
3. Bấm **X**, chưa giữ LB. Robot tự giữ thăng bằng tại chỗ.
4. Giữ **LB** và đẩy cần trái thật nhẹ.

> [!WARNING]
> Đang `walk`, bấm START không có tác dụng. Thả LB cũng không làm robot dừng: nó giữ tốc độ cuối cùng. Khi khẩn cấp, dùng công tắc nguồn.

## Bước 4. Tắt

1. Đưa cần về giữa, rồi mới thả LB. Bấm **A**.
2. Đỡ thân robot hoặc kéo dây treo, chờ hơn 1 giây rồi bấm **START**.
3. Nhấn Ctrl+C. Chương trình gửi lệnh stop cho từng động cơ rồi thoát.
4. Ngắt công tắc nguồn.

> [!IMPORTANT]
> Luôn về `idle` trước khi nhấn Ctrl+C, và luôn ngắt nguồn sau đó. Trong mã hiện tại, nếu một động cơ không xác nhận lệnh stop trong 1 giây thì chương trình bỏ qua các động cơ còn lại (`DisableAll` trong `can_bus.cpp`).

Không dùng `kill -9`: chương trình bị cắt ngang nên không gửi được lệnh stop, động cơ có thể giữ lệnh cuối cùng. Tài liệu của hãng nêu tham số `CAN_TIMEOUT` để động cơ tự ngắt khi mất CAN, nhưng nhóm chưa thử trên robot này (K29 ở [Phụ lục K](../phu-luc/K-can-kiem-chung.md)).

## Ghi log để xem lại

```bash
MYBIPEDAL_LOG_DIR=./log/trace1 ./run.sh
```

Các file được ghi khi thoát bằng Ctrl+C và giữ khoảng 300 giây cuối. Đổi độ dài bằng biến `MYBIPEDAL_LOG_SECONDS`.

| File | Dùng để |
|---|---|
| `joint_state.csv`, `joint_cmd.csv` | So góc thật với góc lệnh |
| `imu.csv` | Xem số liệu IMU |
| `obs.csv` | Xem đúng những gì chính sách nhìn thấy, chỉ có khi đã vào `walk` |

Vẽ đồ thị bám góc, chạy ở thư mục gốc của kho (cần `numpy`, `pandas`, `matplotlib`):

```bash
python3 tools/plot_joint_tracking.py build/log/trace1 --walk
```
