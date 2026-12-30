# M.1 MyBimanual là gì

MyBimanual là robot hai tay, dùng chung thân và các cụm khớp với MyBipedal. Mỗi tay có 7 khớp và một tay kẹp song song.

Chạy thử trên web: [năm việc cho hai tay: với tới đích, mở ngăn kéo, gắp khối, bỏ vào hộp, xếp chồng](#/san-choi/hai-tay), [xem cấu tạo và cách đổi chân thành tay](#/san-choi/kham-pha).

## Thông số

| Hạng mục | Giá trị |
|---|---|
| Bậc tự do | 14 khớp tay (mỗi tay 7) và 2 tay kẹp |
| Tầm với | 611 mm, từ trục vai tới điểm kẹp khi tay duỗi thẳng |
| Độ mở tay kẹp | 0–100 mm |
| Khối lượng trong mô hình | 9,82 kg, chưa cân robot thật |
| Động cơ | 4 RobStride 02, 4 RobStride 00, 8 EduLite 05 |

Khối lượng và tầm với tính từ `mybimanual.urdf`.

## Đã làm được tới đâu

| Phần | Trạng thái |
|---|---|
| Vai và khuỷu | Dùng lại cụm hông và gối đã chạy trên MyBipedal |
| Cổ tay, tay kẹp | Có thiết kế 3D và mô phỏng, chưa chạy trên robot thật |
| Học tăng cường | Chạy trong Isaac Lab, xem [M.4](M.4-bai-tap-isaac-lab.md) |
| Chính sách trên robot thật | Chưa có |

> [!WARNING]
> Không chạy chương trình đi của MyBipedal khi robot đang lắp tay. Tư thế đứng và đi được viết cho chân, sẽ kéo hai tay vào tư thế sai.

## Mã nguồn

Kho [`mybimanual_isaac_lab`](https://github.com/mybirobot/mybimanual_isaac_lab), giấy phép Apache-2.0, phát triển từ [OpenArm Isaac Lab](https://github.com/enactic/openarm_isaac_lab) 0.2.0 của Enactic, Inc. MyBimanual không phải sản phẩm của Enactic. Chương này đối chiếu với bản `b0840e6`.

Kho này tách riêng với hai kho của MyBipedal và dùng phiên bản phần mềm khác:

| | MyBipedal | MyBimanual |
|---|---|---|
| Isaac Sim | 5.1 | 6.2 |
| Isaac Lab | 2.3.1 | 3.0.0 |
| Tần số chính sách | 50 Hz | 30 Hz (bài gắp khối) |

Nên cài hai môi trường riêng.
