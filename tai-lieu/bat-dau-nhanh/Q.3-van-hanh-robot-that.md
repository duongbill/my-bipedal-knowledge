# Q.3 Vận hành robot thật

Mục này tóm tắt trình tự chạy robot thật theo kho `Mybipedal-deploy`. Chi tiết cài đặt nằm ở [1.4](../01-chuan-bi-moi-truong/1.4-cai-deploy.md) và [Phụ lục I](../phu-luc/I-huong-toi-robot-that.md).

> [!CAUTION]
> Robot có mười động cơ, mô-men đỉnh tới 17 N·m, đủ sức kẹp đau tay. Người dưới 18 tuổi chỉ vận hành khi có người lớn hướng dẫn.

## An toàn trước khi bật

- Treo robot trên giá hoặc dây an toàn khi chạy lần đầu, hoặc sau mỗi lần sửa phần cứng hay phần mềm.
- Để tay, tóc, dây áo cách xa khớp. Không đỡ robot bằng cách nắm vào chân.
- Bố trí một người giữ công tắc nguồn trong suốt lúc chạy.
- Kiểm tra dây CAN và dây nguồn không bị kẹp khi khớp quay hết tầm.
- Dọn trống sàn quanh robot. Chỉ chạy trên sàn phẳng.

> [!WARNING]
> Khi ngắt lực động cơ (`idle`), robot đang đứng sẽ sụp xuống ngay. Luôn đỡ hoặc treo robot trước khi chuyển sang `idle`.

## Bước 1. Nối phần cứng

1. Nối bộ USB2CAN và IMU vào máy tính Radxa.
2. Cắm đầu thu không dây của tay cầm.
3. Nối pin 36 V, bật công tắc nguồn.

## Bước 2. Mở cổng CAN

```bash
cd build
sudo ./can_setup.sh
```

Script đặt bốn cổng `can0` tới `can3` ở tốc độ 1 Mbit/s.

## Bước 3. Chạy chương trình điều khiển

```bash
./run.sh
```

Nếu máy Radxa báo thiếu thư viện, README của kho deploy gợi ý:

```bash
sudo LD_LIBRARY_PATH=/opt/ros/humble/lib ./run.sh
```

## Bước 4. Chuyển trạng thái

| Thứ tự | Nút | Trạng thái | Kiểm tra trước khi sang bước sau |
|---|---|---|---|
| 1 | START | `idle` | Mọi khớp mềm, không có tiếng lạ |
| 2 | B | `zero` | Hai chân duỗi đều, không khớp nào giật |
| 3 | A | `stand` | Hai bàn chân phẳng, thân thẳng |
| 4 | X | `walk` | Hạ robot xuống sàn trước khi bấm |

Khi đã ở `walk`, giữ LB rồi đẩy cần để lái. Bắt đầu với cần đẩy nhẹ.

## Bước 5. Dừng

1. Thả cần, chờ robot bước tại chỗ.
2. Bấm A để về `stand`.
3. Đỡ hoặc treo robot, rồi bấm START để về `idle`.
4. Tắt nguồn.

> [!NOTE]
> Từ `walk` không chuyển thẳng về `idle` được, phải qua `stand`. Lí do nằm ở [4.5 Máy trạng thái](../04-dung-vung-bang-pd/4.5-may-trang-thai.md).
