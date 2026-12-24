# Q.2 Chương trình đầu tiên

Trong mục này, bạn viết một chương trình Python ngắn để robot đi thẳng, xoay và báo góc nghiêng. Chương trình chạy trên trang [Lập trình](#/lap-trinh), dùng thư viện [`myrobot_sdk`](../phan-mem/S.1-tong-quan-myrobot-sdk.md).

## Các bước

1. Mở bài [Đọc góc của khớp](#/lap-trinh/doc-goc-khop) và chọn thẻ **Python**.
2. Xóa chương trình có sẵn, nhập chương trình dưới đây.
3. Bấm **Chạy**. Lần đầu, trình duyệt cần tải bộ chạy Python nên sẽ mất thêm một lúc.

```python
import math
import myrobot_sdk as robot

robot.walk_for(3, vx=0.3)      # đi thẳng 3 giây
robot.turn(90)                 # xoay trái 90 độ

imu = robot.get_imu()
print("Góc hướng:", round(math.degrees(imu.yaw)), "độ")
```

Kết quả: robot đi thẳng, xoay trái rồi dừng. Màn hình in ra một góc gần 90 độ.

## Giải thích

| Dòng | Ý nghĩa |
|---|---|
| `import myrobot_sdk as robot` | Nạp thư viện và gọi tắt là `robot` |
| `walk_for(3, vx=0.3)` | Đi với tốc độ 0,3 m/s trong 3 giây rồi dừng |
| `turn(90)` | Xoay tới khi góc hướng của IMU đổi đủ 90 độ |
| `get_imu().yaw` | Góc hướng, đơn vị radian |

> [!IMPORTANT]
> Mọi góc trong `myrobot_sdk` dùng radian, trừ `turn()` và `sim.get_distance()` nhận độ. Dùng `math.degrees()` và `math.radians()` để đổi.

## Kéo thả và Python

Ở cấp THCS, mỗi bài có thể làm bằng khối kéo thả hoặc bằng Python. Nút **Lấy code từ khối** đổi các khối đang có thành Python tương đương.

## Bước tiếp theo

- Tra mọi hàm: [S.2 Danh sách hàm](../phan-mem/S.2-danh-sach-ham.md).
- Làm bài có chấm tự động: [Danh sách bài lập trình](#/lap-trinh).
