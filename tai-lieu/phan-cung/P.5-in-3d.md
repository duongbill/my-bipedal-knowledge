# P.5 In 3D chi tiết

## Thiết lập đã dùng

Các thông số dưới đây đọc từ ảnh chụp phần mềm cắt lớp của nhóm, máy in Elegoo Neptune 4, đầu phun 0,4 mm, lớp dày 0,20 mm.

![Các chi tiết trên bàn in: hông pitch, hông roll, thân, bàn chân, cẳng chân](../hinh/cat-lop.webp)

| Chi tiết | Vật liệu | Độ đặc | Kiểu lõi | Số thành |
|---|---|---|---|---|
| Khung hông pitch | PETG-CF | 60 % | Gyroid | Không thấy trong ảnh |
| Khung hông roll | PETG-CF | 60 % | Gyroid | 6 |
| Cẳng chân | PETG-CF | 60 % | Gyroid | Không thấy trong ảnh |
| Bàn chân | PETG-CF | 60 % | Gyroid | 4 |
| Thân | PLA-CF | 25 % | Gyroid | 4 |

> [!IMPORTANT]
> Bản mô tả dự án ghi vật liệu là ABS pha sợi carbon, còn thiết lập in ở trên dùng PETG-CF và PLA-CF. Vật liệu của bản lắp cuối cùng đang chờ nhóm xác nhận (K22, [Phụ lục K](../phu-luc/K-can-kiem-chung.md)).

## Vì sao chọn như vậy

**Chân đặc hơn thân.** Chân chịu lực uốn và va đập mỗi bước, nên dùng 60 %. Thân chủ yếu che và đỡ mạch, 25 % là đủ và nhẹ hơn.

**Thành dày quan trọng hơn lõi.** Khi chi tiết bị uốn, phần ngoài cùng chịu ứng suất lớn nhất. Thêm thành thường có lợi hơn tăng độ đặc.

**Lõi gyroid** có độ cứng gần như nhau theo mọi hướng, hợp với chi tiết chịu lực nhiều chiều.

## Hướng đặt chi tiết

Chi tiết in 3D yếu nhất khi bị kéo tách các lớp. Trước khi in, xác định hướng lực chính rồi đặt sao cho lực đó nằm **trong mặt phẳng lớp in**.

| Chi tiết | Lực chính | Nên đặt |
|---|---|---|
| Cẳng chân | Uốn trước sau | Nằm ngang, trục dài song song bàn in |
| Bàn chân | Nén và uốn ở mũi, gót | Xét cả phần đế lẫn hai má; cần vật đỡ |
| Khung hông | Uốn quanh mặt bích | Mặt bích song song bàn in nếu được |

## Kiểm tra trước khi lắp

- [ ] Lỗ vít thông, vít vào bằng tay được vài vòng.
- [ ] Vỏ động cơ lọt vừa, không phải đóng.
- [ ] Không có vết tách lớp khi bẻ nhẹ.
- [ ] Hai chi tiết trái và phải đối xứng, cân lệch nhau không đáng kể.

> [!CAUTION]
> Nhựa pha sợi carbon sinh bụi mịn khi mài hoặc khoan. Đeo khẩu trang lọc bụi, kính bảo hộ, và hút bụi sau khi làm. Loại nhựa này cũng mài mòn đầu phun đồng, nên dùng đầu phun thép cứng.
