# S.6 Mô phỏng trên web

Mục này mô tả cách trang web chạy robot và những chỗ khác với robot thật, để biết kết quả nào tin được.

## Thành phần

| Thành phần | Vai trò | Tệp |
|---|---|---|
| MuJoCo 4.2.0 (WebAssembly) | Tính vật lý, bước 1 ms | `js/lib/mujoco/` |
| Mô hình robot | `mjmodel.xml` của kho deploy, rút gọn lưới hiển thị | `mo-hinh/mybipedal.xml`, `mo-hinh/robot.bin` |
| Chính sách | Bộ mã hóa và actor, chuyển từ hai tệp ONNX của kho deploy | `mo-hinh/policy.bin` |
| Bộ điều khiển | Viết lại từ `RLController`, `PDController`, `StateMachine` | `js/mophong/mo-phong.js` |
| Python | Pyodide, chạy mã Python trong trình duyệt | `js/mophong/python.js` |

## Một chu kì điều khiển

1. Mỗi 1 ms: tính mô-men PD rồi cho MuJoCo chạy một bước.
2. Mỗi 20 ms: ghép 42 giá trị quan sát, đưa 10 bước lịch sử qua bộ mã hóa, rồi qua actor.
3. Mười số đầu ra nhân 0,25, cộng với tư thế đứng, lọc thông thấp, thành góc đặt của mười khớp.

Chương trình của người học chạy theo thời gian mô phỏng, nên máy chậm chỉ làm hình chậm lại chứ không đổi kết quả.

## Đã thay đổi gì so với kho gốc

| Thay đổi | Lí do |
|---|---|
| Lưới hiển thị giảm từ 630.916 xuống 90.950 tam giác | Tải nhanh hơn. Không ảnh hưởng vật lý |
| Thêm khối va chạm đơn giản cho đùi, cẳng chân và thân | Để robot nằm được trên sàn khi ngã |
| Thêm trạng thái `manual` | Cho phép bài học ra lệnh từng khớp |
| Tính mạng nơ-ron bằng JavaScript | Tránh tải thêm ONNX Runtime |

## Những gì mô phỏng này không có

- Trễ truyền thông và trễ động cơ.
- Độ rơ khớp, độ dẻo của nhựa in 3D.
- Nhiễu cảm biến, trôi góc yaw.
- Động cơ nóng lên và yếu dần.

> [!WARNING]
> Chương trình chạy tốt trên web chưa chắc chạy tốt trên robot thật. Quy trình kiểm tra trước khi nạp lên robot nằm ở [8.6](../08-sim2sim-mujoco/8.6-checklist-sim2sim.md).

## Tự kiểm tra lõi mô phỏng

```bash
node tools/kiem-mo-phong.mjs
```

Lệnh này chạy các tình huống đứng, đi, xoay, lên dốc, bị đẩy bằng đúng mã của trang web và báo lỗi nếu kết quả lệch khỏi mức mong đợi.
