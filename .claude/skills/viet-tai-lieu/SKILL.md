---
name: viet-tai-lieu
description: Quy trình viết và sửa tài liệu kỹ thuật trong tai-lieu/ của web My Bipedal (markdown → npm run build → js/tai-lieu/data.js), chú thích từ khó, kiểm chứng số liệu và kiểm link gãy. Dùng khi thêm, sửa hay đổi tên trang .md, ảnh tài liệu, hoặc tools/tu-dien.json.
---

# Viết tài liệu

## Quy trình

1. Sửa file `.md` trong `tai-lieu/`. **Không sửa tay `js/tai-lieu/data.js`** (file sinh ra).
2. Trang mới:
   - Tên file `<số mục>-<ten-khong-dau>.md`, ví dụ `4.2-he-so-kp-kd.md`, `S.3-doc-cam-bien.md`. Đặt trong thư mục chương tương ứng.
   - Dòng đầu là `# <số mục> <Tên>`.
   - **Bắt buộc** thêm link vào `tai-lieu/README.md` đúng chương: `- [4.2 Tên](04-…/4.2-….md)`. Mục lục web và thứ tự trang lấy từ README (`### Phần`, `**N. Chương**`, `- [..](..md)`).
3. Chạy `npm run build`. Đọc cảnh báo in ra: `! thiếu ảnh …`, `⚠ Thuật ngữ không tìm được mục`.
4. Chạy `node .claude/skills/viet-tai-lieu/kiem-link.mjs`. Script kiểm: link `.md` và neo `#…` có thật, chữ "xem 5.5" trỏ tới mục có thật, mọi trang đều có trong README. Kết quả phải là `OK`.
5. Đổi bố cục trang tài liệu (bảng to, hình) → kiểm giao diện theo skill `kiem-giao-dien` với route `#/tai-lieu/<id>`.

## Cú pháp riêng mà bước build hiểu

- Khung lưu ý: `> [!NOTE]`, `> [!IMPORTANT]`, `> [!WARNING]`, `> [!CAUTION]`.
- Nhãn mức độ đặt ngay dưới tiêu đề, ví dụ `` `[Nâng cao]` ``.
- Ảnh: đường dẫn tương đối từ file `.md`, ảnh để trong `tai-lieu/hinh/`. `![chú thích](../hinh/x.webp)` tự thành "Hình n." kèm chú thích. Ảnh `.svg` được nhúng thẳng vào trang. Hai ảnh liền nhau trong một đoạn thì xếp cạnh nhau.
- Neo tới tiêu đề: id = tiêu đề bỏ dấu, chữ thường, ký tự khác chữ/số thành `-` (ví dụ `## K.1 Còn mở` → `#k-1-con-mo`). Tiêu đề trùng tên thì thêm `-1`, `-2`.

## Nội dung

- Người đọc: học sinh THCS/THPT, giáo viên. Câu ngắn, rõ, giải thích thuật ngữ lần đầu xuất hiện.
- **Số liệu phải lấy từ mã nguồn** hai kho `Mybipedal-deploy` / `Mybipedal_rl_lab`, hoặc tính lại được. Không đoán. Ghi rõ nguồn (file, biến).
- Chưa kiểm chứng được thì thêm một dòng vào bảng `K.1 Còn mở` trong `tai-lieu/phu-luc/K-can-kiem-chung.md` (cột: `#`, Nhận định, Ở mục, Cách kiểm chứng) và đánh dấu ở mục gốc. Kiểm chứng xong: sửa nhãn ở mục gốc thành **[Đã kiểm chứng]** rồi chuyển dòng sang bảng K.2.
- Tham chiếu chéo ("xem 5.5") chỉ trỏ tới mục có thật. `kiem-link.mjs` bắt lỗi này.

## Chú thích từ khó

- Nguồn chính là bảng trong `tai-lieu/phu-luc/G-thuat-ngu.md`. Bổ sung hoặc loại bớt trong `tools/tu-dien.json`:
  - `bo`: không chú thích.
  - `st`: nối với id trong Sổ tay `js/noi-dung/so-tay.js`.
  - `them`: thêm cách viết cần nhận ra.
  - `moi`: thuật ngữ ngoài G.
- Tránh mẫu mơ hồ dễ bắt nhầm. Đã bỏ: roll, pitch, yaw, ratio, phản hồi.
- Sửa xong phải chạy lại `npm run build`.

## Báo xong

Ghi rõ đã chạy `npm run build` (có cảnh báo nào không) và kết quả `kiem-link.mjs`. Số liệu nào mới thêm mà chưa kiểm chứng thì nói rõ đã ghi vào K.1.
