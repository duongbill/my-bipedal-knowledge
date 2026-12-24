# P.2 Vì sao mười bậc tự do

## Tóm tắt

Muốn đặt bàn chân tùy ý trong không gian, một chân cần 6 bậc tự do. Mybipedal dùng 5 khớp mỗi chân, bỏ khớp nghiêng cổ chân sang bên (ankle roll). Đổi lại, chân nhẹ và đơn giản hơn; bàn chân không tự áp phẳng khi mặt đất nghiêng sang bên.

## Đếm số bậc tự do cần có

Vị trí bàn chân cần 3 số (x, y, z). Hướng bàn chân cần thêm 3 số (roll, pitch, yaw). Tổng cộng 6. Mỗi khớp xoay cho một bậc tự do, nên chân có ít hơn 6 khớp sẽ có ít nhất một đại lượng không điều khiển độc lập được.

Trên Mybipedal, đại lượng đó là **góc roll của bàn chân**. Nó phụ thuộc vào góc hông roll và độ nghiêng của thân.

## Từng khớp dùng để làm gì

<div class="tuongtac" data-tt="khop3d"></div>

| Khớp | Việc chính khi đi | Nếu không có |
|---|---|---|
| Hông pitch | Đưa chân ra trước, ra sau | Không bước được |
| Hông roll | Giữ thân không đổ sang bên khi đứng một chân; bước ngang | Đổ sang bên ngay khi nhấc chân |
| Hông yaw | Đổi hướng bàn chân khi rẽ | Phải trượt bàn chân mới xoay được |
| Gối | Co chân để không quệt sàn; giảm chấn | Phải vung chân sang bên mới nhấc khỏi sàn |
| Cổ chân pitch | Giữ bàn chân phẳng; đẩy thân về trước | Chỉ đứng được trên một đường mép |

Có thể kiểm chứng vai trò của phản hồi ở hông roll bằng bài [Dáng đi cần phản hồi](#/lap-trinh/giu-thang-bang). Trong mô phỏng, dáng đi viết tay không có phản hồi IMU ngã sau khoảng 3,5 giây; thêm phản hồi pitch và roll thì đi hết 20 giây thử.

## Vì sao bỏ khớp nghiêng cổ chân

| Tiêu chí | 5 khớp mỗi chân | 6 khớp mỗi chân |
|---|---|---|
| Số động cơ | 10 | 12 |
| Khối lượng ở cuối chân | Thấp hơn | Thêm khoảng 0,33 kg mỗi chân nếu dùng RS00 |
| Đứng trên mặt nghiêng sang bên | Bàn chân chạm bằng mép | Bàn chân áp phẳng |
| Giữ thăng bằng ngang khi đứng một chân | Chỉ nhờ hông roll và vị trí đặt chân | Thêm mô-men ở cổ chân |

Động cơ đặt càng xa hông thì càng tốn sức vung. Với cùng khối lượng, quán tính quanh hông tăng theo bình phương khoảng cách:

<p class="ct">I = m · r²</p>

Một động cơ 0,325 kg đặt ở cổ chân, cách hông 0,342 m, thêm vào khoảng 0,038 kg·m². Nếu đặt ở gối (0,188 m) thì chỉ thêm 0,0115 kg·m², nhỏ hơn 3,3 lần.

> [!NOTE]
> Bảng trên so sánh về mặt cơ học. Tài liệu của nhóm không ghi lại lí do chọn 5 khớp, nên phần này là phân tích, chưa phải lời xác nhận của người thiết kế (K21, [Phụ lục K](../phu-luc/K-can-kiem-chung.md)).

## Thứ tự khớp ở hông

Chuỗi khớp là pitch, rồi roll, rồi yaw, tính từ thân xuống. Tầm quay hông pitch rất lớn (330°) vì khớp này nằm ngoài cùng, không bị khung hông chặn. Thứ tự này phải giữ nguyên trong mọi phép tính động học, xem [2.1](../02-mo-hinh-hoa-robot/2.1-co-the-va-muoi-khop.md).

## Câu hỏi

1. Robot đứng trên dốc nghiêng sang bên 5°. Bàn chân chạm đất thế nào? Khớp nào phải bù?
2. Nếu chỉ được thêm một động cơ mỗi chân, bạn chọn khớp nào? Nêu một lợi ích và một cái giá phải trả.
