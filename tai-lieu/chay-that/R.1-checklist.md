# R.1 Danh sách kiểm tra

Chương này dành cho người đã lắp xong robot và chuẩn bị cấp điện lần đầu. Làm từ trên xuống. Bước trước chưa đạt thì không làm bước sau.

> [!CAUTION]
> Người dưới 18 tuổi chỉ làm khi có người lớn hướng dẫn. Luôn có một người giữ công tắc nguồn khi robot có điện.

<div class="tuongtac" data-tt="danh-dau"></div>

## Cơ khí

- [ ] Ốc đã siết đủ. Xoay tay mọi khớp hết tầm, không kẹt, không cọ dây. [P.8](../phan-cung/P.8-lap-robot-3d.md)
- [ ] Robot treo trên giá, hai chân không chạm đất.

## Điện, chưa cắm pin

- [ ] Đã đo thông mạch và điện trở của từng kênh CAN. [P.7](../phan-cung/P.7-dien-va-truyen-thong.md)
- [ ] Đúng cực dương, cực âm ở cả 10 đầu cắm động cơ. [P.7](../phan-cung/P.7-dien-va-truyen-thong.md)

## Cấp điện, chưa nối Radxa và động cơ

- [ ] Mạch hạ áp ra đúng 12 V. [P.7](../phan-cung/P.7-dien-va-truyen-thong.md)

## Phần mềm

- [ ] Kernel PREEMPT_RT đã chạy trên Radxa. [Phụ lục I](../phu-luc/I-huong-toi-robot-that.md)
- [ ] Đã build xong, mô phỏng lái được bằng tay cầm. [1.4](../01-chuan-bi-moi-truong/1.4-cai-deploy.md)

## CAN và động cơ

- [ ] 10 động cơ có ID đúng bảng và đã dán nhãn. [R.2](R.2-can-va-id.md)
- [ ] Bốn kênh CAN đều `ERROR-ACTIVE`. [R.2](R.2-can-va-id.md)
- [ ] Từng động cơ trả lời khung stop. [R.2](R.2-can-va-id.md)
- [ ] Đúng kênh cho đúng chân. [R.2](R.2-can-va-id.md)
- [ ] 10 khớp đã đặt điểm 0, tắt bật nguồn vẫn đúng. [R.3](R.3-diem-0-va-chieu-quay.md)
- [ ] 10 khớp đều đúng chiều quay. [R.3](R.3-diem-0-va-chieu-quay.md)

## IMU và tay cầm

- [ ] Đạt đủ bốn phép thử hướng IMU. [R.4](R.4-kiem-tra-imu.md)
- [ ] Số nút và số trục của tay cầm khớp cấu hình. [1.5](../01-chuan-bi-moi-truong/1.5-mujoco-glfw-tay-cam.md)
- [ ] Thuộc cách dừng: bấm A, chờ hơn 1 giây, bấm START. [R.5](R.5-chay-lan-dau.md)

## Chạy

- [ ] Trên giá: idle, zero, stand, idle. [R.5](R.5-chay-lan-dau.md)
- [ ] Trên giá: walk vài giây. [R.5](R.5-chay-lan-dau.md)
- [ ] Dưới đất: stand, có dây giữ. [R.5](R.5-chay-lan-dau.md)
- [ ] Dưới đất: walk tại chỗ, rồi đi chậm. [R.5](R.5-chay-lan-dau.md)
