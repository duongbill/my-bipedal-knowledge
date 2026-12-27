---
name: quy-uoc-code
description: Quy ước viết và sửa mã của web My Bipedal (JS thuần, CSS một file, định tuyến hash). Dùng trước khi sửa bất kỳ file .js, .css hay index.html nào trong dự án.
---

# Quy ước mã của web My Bipedal

Đọc cùng `CLAUDE.md` ở gốc dự án (luật bắt buộc). Skill này ghi cách mã đang được viết để phần mới khớp với phần cũ.

## Cấu trúc nạp script

- `index.html` nạp **script thường** theo thứ tự (`three.min.js` → `robot3d.js` → … → `menu.js` → `app.js`), rồi tới **ES module** ở cuối: `tai-khoan.js`, `lop-hoc.js`, `lop-cua-em.js`, `cms.js`.
- Script thường chia sẻ qua biến toàn cục (`window.BAISOAN`, `window.navGV`, `KIENTHUC`, `BAI`…). Module dùng `import`/`export`, Firebase SDK lấy từ CDN `https://www.gstatic.com/firebasejs/10.12.2/…` (giữ đúng phiên bản này cho mọi import).
- Module nạp sau `app.js`: nếu đang ở trang cần module đó, module tự `dispatchEvent(new Event('hashchange'))` để vẽ lại (xem cuối `js/tai-khoan.js`). Module mới phải làm tương tự.
- File JS mới: thêm thẻ `<script>` vào `index.html` đúng chỗ, hoặc `import` từ module có sẵn (cách gọn hơn, ví dụ `js/tk-lop.js` được `lop-hoc.js` và `cms.js` import).

## Định tuyến và sự kiện

- `di()` trong `js/app.js` đọc `location.hash.split('/')` → `[, a, b, c]`. Trang mới: thêm nhánh trong `di()`, đặt hàm vẽ ở `window.tenTrang = (khung, …) => {}` nếu nằm trong module.
- Sự kiện dùng chung: `tien-do-doi` (tiến độ trên máy đổi → đồng bộ), `tien-do-nap` (vừa nạp tiến độ từ tài khoản → vẽ lại), `tk-doi` (đăng nhập/hồ sơ đổi). Trang lắng nghe sự kiện phải tự gỡ khi rời trang (mẫu: cuối `trangVaoLop` trong `js/tai-khoan.js`).
- Khóa localStorage bắt đầu bằng `my-bipedal-` (`my-bipedal-hoc-lieu`, `my-bipedal-tai-lieu`…). Luôn bọc `try {} catch (e) {}` vì trình duyệt có thể chặn.

## Kiểu viết

- Tên tiếng Việt không dấu, ngắn: `luu`, `veDsSo`, `trangSo`, `moLop`, `dayLen`. Hằng viết hoa: `KEY`, `TOI_DA`. Không đổi sang tiếng Anh.
- Ghi chú tiếng Việt có dấu, nói **vì sao**, đặt đầu hàm hoặc đầu khối. Đầu mỗi file có một dòng nói file làm gì và dữ liệu nó dùng.
- Mã viết gọn trên ít dòng như phần cũ (hàm mũi tên, template string). Không định dạng lại đoạn mình không sửa.
- HTML dựng bằng template string. **Mọi dữ liệu người dùng phải qua `esc()`** (export từ `js/tai-khoan.js`, nhiều file có bản riêng) trước khi vào `innerHTML`.
- Không dựng lại cả trang khi chỉ một phần đổi: tách phần tĩnh (form, ô nhập) vẽ một lần, phần dữ liệu vẽ lại riêng (mẫu: `mucHS` trong `js/cms.js`). Dữ liệu Firestore đến liên tục qua `onSnapshot`, vẽ lại cả khối sẽ xóa chữ người dùng đang gõ.
- Thao tác chậm (gọi mạng): khóa nút, hiện trạng thái trong một `<p role="status">`, báo lỗi bằng tiếng Việt dễ hiểu (không đưa mã lỗi thô cho học sinh).

## CSS

- Một file `css/style.css`. Thêm khối mới cạnh khối liên quan, có dòng ghi chú `/* ---------- … ---------- */`.
- Chỉ dùng biến màu: `--nen --mat --chu --mo --ke --cam --camn --luc --lucn --do --don --vang`. Nền tối là `[data-nen=toi]` đổi giá trị biến, nên dùng biến là tự đúng.
- Bố cục rộng canh theo `--rong` (1240px). Ẩn/hiện theo `max-width`, không theo `pointer:coarse`. Vùng bấm ≥ 44px.
- Nút: `.nut`, `.nut.phu` (viền), `.nhonho` (nhỏ), `.lh-xoa` (đỏ). Bảng cuộn ngang: bọc `<div class="cuon">`. Chữ phụ: `.nho`. Lỗi: `.vl-loi`.

## Kiểu xuống dòng: giữ nguyên từng file

Phần lớn file là LF, nhưng **`css/style.css` và `js/app.js` là CRLF**. Ghi đè bằng script với `\n` sẽ biến cả file thành thay đổi.

- Ưu tiên công cụ Edit (giữ nguyên kiểu xuống dòng).
- Nếu phải sửa bằng Python: đọc và ghi với `newline=''`, thay chuỗi trên nội dung gốc.
- Sau khi sửa: `git diff --stat <file>`. Số dòng đổi lớn bất thường nghĩa là đã đổi kiểu xuống dòng, phải sửa lại ngay. Kiểm bằng `git ls-files --eol <file>`.

## Trước khi báo xong

1. `node --check` từng file JS đã sửa.
2. Sửa giao diện → dùng skill `kiem-giao-dien`.
3. Sửa tài liệu → dùng skill `viet-tai-lieu`.
4. Đụng Firebase → dùng skill `firebase-lop-hoc`.
5. Báo đúng: cái gì đã kiểm (bằng cách nào), cái gì chưa. Không commit/push khi chưa được đồng ý cho lần đó.
