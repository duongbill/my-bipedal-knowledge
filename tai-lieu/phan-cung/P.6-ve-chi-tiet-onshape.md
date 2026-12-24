# P.6 Vẽ chi tiết trên Onshape

[Onshape](https://www.onshape.com) là phần mềm thiết kế 3D chạy trong trình duyệt. Mục này dành cho THPT và người tự làm robot: vẽ một cẳng chân đơn giản có hai ổ động cơ.

## Chọn loại tài khoản

| Gói | Ai dùng được | Lưu ý |
|---|---|---|
| Free | Mọi người, mục đích phi thương mại | [Mọi tài liệu đều công khai](https://cad.onshape.com/help/Content/Plans/managing_your_onshape_account_and_subscription.htm) |
| Education (học sinh) | [Từ 13 tuổi](https://cad.onshape.com/help/Content/Plans/managing_your_onshape_student_subscription.htm) | Cần khai thông tin trường học khi đăng ký |

> [!WARNING]
> Với gói Free, ai cũng xem được bản vẽ. Không đặt tên thật, tên trường hay thông tin cá nhân vào tên tài liệu.

## Bài thực hành: cẳng chân rút gọn

Kích thước dưới đây là số bài tập, trừ khoảng cách hai trục 154 mm lấy đúng theo robot.

### Bước 1. Tạo tài liệu

1. Bấm **Create**, chọn **Document**, đặt tên `cang-chan-bai-tap`.
2. Kiểm tra đơn vị là milimét.

### Bước 2. Vẽ biên dạng

1. Chọn mặt phẳng **Front**, bấm **Sketch**.
2. Vẽ hai đường tròn đường kính 60 mm, tâm cách nhau **154 mm** theo phương thẳng đứng.
3. Dùng **Line** kẻ hai đoạn thẳng nối hai đường tròn, đặt ràng buộc **Tangent** ở bốn đầu.
4. Dùng **Trim** xóa hai cung nằm trong.

Biên dạng đúng khi mọi nét chuyển sang màu đen, tức là đã đủ ràng buộc.

### Bước 3. Dựng khối

1. Bấm **Extrude**, chọn biên dạng, chiều dày 30 mm.
2. Vẽ hai đường tròn đường kính 44 mm đồng tâm với hai đầu, **Extrude** kiểu **Remove**, chọn **Through all**.

### Bước 4. Lỗ vít

1. Trên mặt bích, vẽ một đường tròn đường kính 3,4 mm (lỗ thông cho vít M3), tâm cách trục 26 mm.
2. **Extrude** kiểu **Remove**, **Through all**.
3. Dùng **Circular pattern** nhân thành 6 lỗ, 360°.

### Bước 5. Bo cạnh và xuất tệp

1. **Fillet** các cạnh ngoài, bán kính 3 mm.
2. Bấm chuột phải vào thẻ **Part Studio**, chọn **Export**, định dạng **STL** hoặc **3MF** để in.

## Tự đánh giá

- [ ] Khoảng cách hai trục đo được đúng 154 mm.
- [ ] Đổi 154 thành 170 mm thì cả chi tiết tự cập nhật, không bị lỗi.
- [ ] Biết chỉ ra vùng chịu ứng suất lớn nhất khi cẳng chân bị uốn.

## Mở rộng

Đục rỗng phần giữa để giảm khối lượng, rồi so sánh khối lượng trước và sau bằng công cụ **Mass properties**. Đối chiếu với chi tiết thật ở [P.4](P.4-thiet-ke-chan.md).
