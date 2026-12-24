# Q.1 Lái robot trên trình duyệt

Trang [Sân chơi mô phỏng](#/san-choi) chạy mô hình robot và chính sách đi bộ ngay trong trình duyệt. Không cần cài đặt.

## Yêu cầu

| Hạng mục | Yêu cầu |
|---|---|
| Trình duyệt | Edge, Chrome, Firefox hoặc Safari bản mới, có bật WebGL |
| Lượng tải lần đầu | Khoảng 8 MB: bộ mô phỏng 6,1 MB, mô hình robot và chính sách 2,1 MB |
| Thiết bị lái | Bàn phím, màn hình cảm ứng hoặc tay cầm kiểu Xbox |

## Các bước

1. Mở [Sân chơi mô phỏng](#/san-choi) và chờ robot hiện ra ở tư thế đứng.
2. Giữ phím <kbd>W</kbd> trên bàn phím, hoặc nhấn giữ nút W ở góc dưới bên trái. Trên điện thoại, đẩy cần bên trái lên. Robot tự chuyển từ trạng thái `stand` sang `walk` rồi bước đi.
3. Thả phím. Robot bước tại chỗ để giữ thăng bằng.
4. Chọn cảnh khác ở hàng nút phía trên, ví dụ "Đường vật cản", rồi lái tới vùng xanh.

## Bảng điều khiển

| Thao tác | Bàn phím | Tay cầm (giữ LB) |
|---|---|---|
| Tiến, lùi | <kbd>W</kbd> <kbd>S</kbd> | Cần trái, lên xuống |
| Sang ngang trái, phải | <kbd>Q</kbd> <kbd>E</kbd> | Cần trái, sang bên |
| Xoay trái, phải | <kbd>A</kbd> <kbd>D</kbd> | Cần phải, sang bên |
| Thả lỏng, duỗi, đứng, đi | <kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> <kbd>4</kbd> | START, B, A, X |
| Đặt lại robot | <kbd>R</kbd> | |
| Đẩy robot | <kbd>F</kbd> | |

> [!NOTE]
> Tốc độ thật thường thấp hơn tốc độ được giao. Khi ra lệnh 0,4 m/s, robot trong mô phỏng này đi khoảng 0,32 m/s. Bài [Policy đi đúng tốc độ tới đâu?](#/lap-trinh/sai-so-toc-do) hướng dẫn đo sai số đó.

## Robot chịu được tới đâu

Kết quả thử trong MuJoCo với cùng mô hình và chính sách của trang web. Phần lớn tình huống chạy lại được bằng `node tools/kiem-mo-phong.mjs`.

| Tình huống | Kết quả |
|---|---|
| Đứng, tiến, lùi, sang ngang, xoay trên nền phẳng | Không ngã |
| Lên dốc 2°, 3°, 5° và 8° | Không ngã |
| Gờ cao 8 mm, bậc cao 1 cm | Không ngã |
| Bậc cao 2 cm trở lên | Ngã |
| Bị đẩy 10 N khi đang đi | Không ngã |
| Bị đẩy 40 N khi đang đi | Ngã |

Chính sách này chỉ được huấn luyện trên nền phẳng, nên việc vấp ở bậc cao là đúng dự kiến.

## Bước tiếp theo

- Tự viết lệnh cho robot: [Q.2 Chương trình đầu tiên](Q.2-chuong-trinh-dau-tien.md).
- Tìm hiểu trang web mô phỏng ra sao: [S.6 Mô phỏng trên web](../phan-mem/S.6-mo-phong-tren-web.md).
