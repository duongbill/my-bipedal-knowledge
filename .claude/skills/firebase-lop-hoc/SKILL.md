---
name: firebase-lop-hoc
description: Mô hình dữ liệu Firestore, luật bảo mật và cách làm việc với tài khoản/lớp học của web My Bipedal (đăng nhập, tiến độ, CMS giáo viên, tài khoản lớp hs1, hs2…). Dùng khi sửa js/tai-khoan/, js/giao-vien/lop-hoc.js, js/tai-khoan/lop-cua-em.js, js/giao-vien/, js/tai-khoan/tk-lop.js hoặc khi thêm/đổi trường dữ liệu Firestore.
---

# Firebase: tài khoản, lớp học, tiến độ

## Nguyên tắc riêng tư (đọc trước)

- Kho mã **công khai**. Cấu hình web Firebase (`apiKey`…) được phép công khai; bảo mật nằm ở luật Firestore.
- `firestore.rules` có email quản trị nên **nằm trong `.gitignore`**. Chỉ sửa trên máy; người dùng tự dán vào Firebase console → Firestore Database → Rules → Publish. Không chép email đó sang file nào khác, kể cả skill hay ghi chú.
- Không đưa email, tên thật của ai vào mã chạy phía trình duyệt hay file được commit.

## Mô hình dữ liệu

Nguồn chính là ghi chú đầu `js/tai-khoan/firebase.js`, `js/giao-vien/chung.js`, `js/tai-khoan/tk-lop.js`. Tóm tắt:

| Đường dẫn | Trường | Ai đọc / ghi |
|---|---|---|
| `lop/{mã 6 số}` | ten, truong, cap, giaoVien, tenGV, mo, an[], taoLuc | ai đăng nhập cũng `get` được (để vào lớp); giáo viên của lớp sửa |
| `lop/{mã}/tk/{số}` | uid, mk, tuDoi, luc | chỉ giáo viên của lớp; học sinh chỉ ghi lại `mk` của chính mình |
| `users/{uid}` | ten, email, anh, vaiTro, lop, gvLop, truong, tenLop, anDanh, xinGV, lanCuoi, taoLuc, so, moi | chính mình; giáo viên của lớp đọc |
| `tien_do/{uid}` | hocLieu (JSON), taiLieu (JSON), soMucDaDoc, soBaiQua, ten, lop, gvLop, anDanh, capNhat | chính mình ghi; giáo viên của lớp đọc |
| `giao_bai/{mã}_{bài}` | lop, gv, bai, ten, dan, han, luc | giáo viên ghi; học sinh trong lớp đọc |
| `nhan_xet/{mã}_{uid}_{bài}` | lop, gv, tenGV, hs, bai, kq, loi, luc | giáo viên ghi; đúng em đó đọc |
| `bai_soan/{id}`, `bai_xb/{id}` | gv, ten, cap, nd, (tenGV, lop[]), capNhat | bản nháp riêng / bản xuất bản cho các lớp |

Ba cách học sinh vào lớp: **mã lớp + tên** (tài khoản ẩn danh), **Google**, **tài khoản lớp** `<mã>.hs<số>@my-bipedal.firebaseapp.com` do giáo viên tạo sẵn (`js/tai-khoan/tk-lop.js`). Giáo viên đăng nhập Google hoặc tên/mật khẩu do quản trị tạo.

## Khi đổi cấu trúc dữ liệu (bắt buộc)

1. Sửa mã **và** `firestore.rules` cùng lúc: danh sách `keys().hasOnly([...])`, kiểu dữ liệu, ai được đọc/ghi.
2. Cập nhật bảng ở ghi chú đầu file JS liên quan.
3. Báo người dùng: **cần dán luật mới và Publish**; trước khi Publish, tính năng mới sẽ báo lỗi `permission-denied`.
4. Mã đọc dữ liệu mới phải chịu được lỗi quyền mà không làm hỏng cả trang (mẫu: `d.tk`, `d.loiTk` trong `moLop` của `js/giao-vien/du-lieu-lop.js`), vì có khoảng thời gian luật cũ vẫn đang chạy.

## Những điểm dễ sai đã gặp

- **`tien_do.ten` phải khớp `users.ten`** (luật kiểm). Đổi tên ở chỗ khác mà máy học sinh còn giữ hồ sơ cũ thì lần đồng bộ sau bị từ chối. `dayLen` trong `js/tai-khoan/` đã tự đọc lại hồ sơ rồi thử lại một lần; giữ cơ chế này khi sửa.
- **Không có máy chủ.** Việc cần quyền quản trị (giáo viên đổi mật khẩu hay xóa tài khoản học sinh) làm bằng **phiên Firebase phụ** (`initializeApp(app.options, tênRiêng)` + `initializeAuth(..., { persistence: inMemoryPersistence })`), đăng nhập bằng mật khẩu đã lưu, xong thì `deleteApp`. Phiên chính của giáo viên không bị đổi. Mẫu ở `phienPhu` trong `js/tai-khoan/tk-lop.js`.
- **Máy phòng tin dùng chung**: trước khi vào một tài khoản lớp hay ẩn danh, xóa tiến độ trên máy (`xoaMay`) để không gộp nhầm tiến độ của bạn dùng trước. `napTienDo` gộp mây với máy theo kiểu "không mất bên nào".
- Firestore `onSnapshot` gọi lại liên tục khi học sinh học: đừng vẽ lại khối có ô nhập.
- Thông báo lỗi cho học sinh phải là câu tiếng Việt (bảng `LOI_LOP` trong `js/tai-khoan/dang-nhap.js`, `loiTK` trong `js/tai-khoan/tk-lop.js`).
- Dữ liệu học sinh tự nhập: chỉ thu tên gọi. Không thu ngày sinh, số điện thoại, ảnh.

## Thử trên Firebase thật

- `python .claude/skills/firebase-lop-hoc/thu-tai-khoan.py 3`: tạo vài tài khoản thử, đổi mật khẩu, rồi xóa sạch. **Hỏi người dùng trước khi chạy** (tạo tài khoản thật trên project của họ).
- Đã đo (2026-12-26): tạo 35 tài khoản liền mất 27 giây (~0,8 giây/tài khoản), không bị chặn. Ngưỡng giới hạn mỗi giờ theo địa chỉ mạng chưa đo; đừng thử tới ngưỡng vì sẽ chặn mạng của người dùng khoảng một giờ.
- Luật Firestore không kiểm được ở máy (không có emulator). Báo rõ là luật chưa chạy thử, cần người dùng Publish rồi thử một lượt bằng tài khoản thật.
