# P.4 Thiết kế chân

## Hai phiên bản

![Phiên bản 1, bản vẽ tháng 10/2025: truyền lực xuống khớp dưới bằng thanh nối](../hinh/phien-ban-1.webp)

![Phiên bản 2, bản vẽ tháng 12/2026: động cơ gắn ngay tại từng khớp](../hinh/phien-ban-2.webp)

| | Phiên bản 1 | Phiên bản 2 |
|---|---|---|
| Truyền lực xuống khớp dưới | Thanh nối và chốt nhựa | Động cơ gắn ngay tại khớp |
| Ưu điểm | Khối lượng tập trung gần hông | Không có chi tiết trung gian để mòn hay rơ |
| Nhược điểm | Chốt mòn dần, khớp bị rơ | Cẳng chân nặng hơn vì mang động cơ cổ chân |
| Sai lệch khớp gối so với mô phỏng | 41,7 % | 8,3 % |
| Sai lệch cổ chân so với mô phỏng | 16,7 % | 3,8 % |

Độ rơ khó đưa vào mô phỏng: nó thay đổi theo thời gian và theo chiều lực. Bỏ thanh nối làm robot thật giống mô hình hơn, nên chính sách học trong mô phỏng dùng lại được ngoài đời.

## Năm chi tiết của một chân

![Khung hông pitch: ôm động cơ RS02, mặt bích tròn bắt vít quanh trục](../hinh/ct-hong-pitch.webp) ![Khung hông roll: hai má kẹp động cơ, sáu lỗ vít mỗi bên](../hinh/ct-hong-roll.webp)

![Đùi: ống rỗng, đầu trên là khớp yaw, đầu dưới ôm động cơ gối](../hinh/ct-hong-yaw.webp) ![Cẳng chân: hai đầu là hai ổ động cơ RS00](../hinh/ct-goi.webp) ![Bàn chân: hai má ôm động cơ cổ chân, đế phẳng](../hinh/ct-ban-chan.webp)

| Chi tiết | Tên trong mô hình | Khối lượng (kg) | Động cơ nằm trong |
|---|---|---|---|
| Khung hông pitch | `hip_pitch_link` | 0,094 | RS02 (roll) |
| Khung hông roll | `hip_roll_link` | 0,214 | |
| Đùi | `hip_yaw_link` | 0,234 | RS05 (yaw) |
| Cẳng chân | `knee_link` | 0,248 | RS00 (gối), RS00 (cổ chân) |
| Bàn chân | `ankle_pitch_link` | 0,151 | |

Muốn xem năm chi tiết này khớp vào nhau ra sao, hãy [lắp thử trên mô hình 3D](#/lap-rap).

## Nguyên tắc thiết kế

**Đỡ trục ở cả hai phía.** Khung hông roll và bàn chân có hai má ôm lấy động cơ. Khớp chỉ đỡ một phía sẽ bị bẻ nghiêng khi chịu tải, làm bàn chân lệch dù động cơ đúng góc.

**Dùng vỏ động cơ làm khung.** Cẳng chân thực chất là đoạn nối giữa hai vỏ động cơ. Cách này bớt chi tiết và bớt vít.

**Tiết diện kín cho chi tiết dài.** Đùi là dạng ống. Ống chống xoắn tốt hơn nhiều so với tấm phẳng cùng khối lượng.

**Bo cong chỗ đổi tiết diện.** Góc nhọn làm ứng suất dồn lại và là nơi nhựa in 3D hay nứt trước.

> [!NOTE]
> Các nguyên tắc trên được rút ra khi quan sát bản vẽ. Trị số dung sai, loại ổ bi, danh sách vít và thứ tự lắp chưa có trong tài liệu của nhóm. Chúng sẽ được bổ sung khi có tệp STEP.

## Tính thử: gối chịu bao nhiêu

Khi đứng một chân, chân trụ đỡ phần còn lại của robot. Lấy khối lượng phía trên gối là m = 6 kg và trọng tâm nằm lệch trục gối một đoạn d = 4,5 cm:

<p class="ct">τ = m · g · d = 6 × 9,81 × 0,045 ≈ 2,6 N·m</p>

Con số này bằng 19 % mô-men đỉnh 14 N·m của RS00. Khi chùng gối sâu hơn, d tăng và mô-men tăng theo. Bài [Moment lực tại khớp gối](#/bai/moment) cho thử trực tiếp trên mô hình 3D.
