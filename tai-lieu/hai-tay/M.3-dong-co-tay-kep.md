# M.3 Động cơ và tay kẹp

## Hệ số điều khiển trong mô phỏng

Đặt trong `assets/mybimanual.py`. Đổi các số này thì phải huấn luyện lại.

| Khớp | Kp (N·m/rad) | Kd (N·m·s/rad) | Giới hạn moment |
|---|---|---|---|
| Vai, đưa trước sau và dang ngang | 80 | 5,0 | 17 N·m |
| Khuỷu | 60 | 5,0 | 14 N·m |
| Cổ tay, gập | 40 | 2,1 | 14 N·m |
| Xoay bắp tay | 40 | 1,5 | 5,5 N·m |
| Cổ tay, nghiêng | 20 | 1,1 | 5,5 N·m |
| Cổ tay, xoay | 20 | 0,95 | 5,5 N·m |
| Tay kẹp | 5 | 0,45 | 1 N·m |

Ý nghĩa của Kp và Kd: [4.2](../04-dung-vung-bang-pd/4.2-he-so-kp-kd.md).

## Tay kẹp

Một động cơ quay một tay quay, tay quay đẩy hai ngón trượt ngược chiều nhau.

| Hạng mục | Giá trị |
|---|---|
| Góc tay quay | 0 rad là mở, 1,82 rad là đóng |
| Tỉ lệ | 27,5 mm mỗi rad, cho mỗi ngón |
| Độ mở | 0–100 mm |
| Lực kẹp trong mô phỏng | Khoảng 36 N khi tay quay có moment 1 N·m |

Kiểm lại lực kẹp: hai ngón cùng dịch 0,0275 m mỗi rad. Nếu bỏ qua ma sát thì công của động cơ chuyển hết thành công của hai ngón, nên 1 = 2·F·0,0275 và F ≈ 18 N mỗi ngón. Tổng lực ép của hai ngón là 36 N.

> [!WARNING]
> Mô phỏng giới hạn tay kẹp ở 1 N·m. Động cơ thật khỏe hơn nhiều, đủ làm gãy ngón in 3D. Đặt giới hạn trong động cơ trước lần thử đầu tiên.

## Cánh tay nâng được bao nhiêu

Cánh tay tự nó đã nặng. Khi duỗi thẳng ra ngang, riêng trọng lượng cánh tay cần khoảng 9,2 N·m ở vai, hơn một nửa giới hạn 17 N·m.

| Tư thế | Tầm với | Moment vai | Tải còn lại khi dùng 50 % giới hạn |
|---|---|---|---|
| Duỗi thẳng ra ngang | 61 cm | 9,2 N·m | Không còn |
| Duỗi thẳng, chếch 45° | 42 cm | 6,3 N·m | 0,5 kg |
| Bắp tay buông, khuỷu gập 80° | 41 cm | 4,1 N·m | 1,1 kg |

Bảng tính cho khớp vai, với khối lượng lấy từ mô hình. Tính lại từng bước trong bài [Tải trọng và điểm làm việc của tay kẹp](#/lap-trinh/tay-kep).
