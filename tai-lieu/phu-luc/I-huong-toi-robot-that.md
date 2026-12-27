# Phụ lục I. Hướng tới robot thật

`[Ngoài phạm vi chính]` Phụ lục này chỉ giới thiệu những gì khác đi khi chạy trên robot thật, dựa trên mã và tài liệu của kho deploy. Không dùng phụ lục này làm hướng dẫn vận hành an toàn; các bước cụ thể nằm ở chương R, bắt đầu từ [R.1](../chay-that/R.1-checklist.md).

![Robot thật đi thẳng](../hinh/that-di-thang.webp) ![Robot thật xoay](../hinh/that-xoay.webp) ![Robot thật đi ngang](../hinh/that-di-ngang.webp)

## I.1 Khác biệt so với Sim2Sim

| Hạng mục | Sim2Sim | Robot thật |
|---|---|---|
| Script | `run_sim.sh` | `run.sh` (có `sudo setcap cap_net_raw=ep ./aimrt_main`) |
| Module | `SimModule` | `ImuModule` + `JointDriverModule` |
| Máy tính | PC x86-64 | Radxa 5B+ ARM64 |
| ONNX Runtime | Bản có sẵn (x86-64) | **Phải biên dịch lại cho ARM64** (README: v1.19.2, chép vào `control_module/third_party/lib/`) |
| Nhân Linux | Bình thường | Nên dùng **PREEMPT_RT** (`uname -a` có chữ `PREEMPT_RT`, `/sys/kernel/realtime` bằng 1) |
| Nếu `run.sh` lỗi trên Radxa | | README gợi ý: `sudo LD_LIBRARY_PATH=/opt/ros/humble/lib ./run.sh` |

## I.2 Phần cứng giao tiếp

![Sơ đồ đấu nối phần cứng: pin 36 V, Radxa 5B+, USB2CAN, IMU, 10 động cơ (ảnh trong kho deploy)](../hinh/phan-cung.webp)

| Thành phần | Chi tiết | Nguồn |
|---|---|---|
| CAN | USB2CAN 4 kênh, mỗi kênh tối đa 3 động cơ Robstride nối tiếp; tốc độ làm mới tới 500 Hz | `doc/Joint_driver_module/joint_driver_module.md` |
| Thiết lập CAN | `can_setup.sh`: đặt `can0`–`can3` ở 1 Mbit/s, cấp quyền `/dev/ttyACM0` | `src/install/linux/bin/can_setup.sh` |
| IMU | DM-IMU-L1, serial 921600 baud | README |
| ID động cơ | Gán theo sơ đồ trong tài liệu module, kiểm tra nhãn ID trên từng động cơ | `doc/Joint_driver_module/` |
| SDK động cơ | `robstride_controller/`, gói C++ độc lập với AimRT, có ví dụ trong `example/main.cpp` | |

## I.3 Lệnh khớp

`/joint_cmd` dùng kiểu "điều khiển lai lực/vị trí": mỗi khớp nhận `position`, `velocity`, `effort`, `stiffness`, `damping`. Mạch trong động cơ tự thực hiện PD với Kp, Kd được gửi xuống.

## I.4 Lưu ý an toàn chung

- Luôn có cách ngắt nguồn nhanh, và treo robot bằng dây khi thử lần đầu.
- Chạy thử `idle → zero → stand` nhiều lần trước khi vào `walk`.
- Nhớ rằng từ `walk` không về thẳng `idle` được (4.5).
- `tau_limit` trong YAML không kẹp mô-men (4.3); giới hạn thật nằm ở firmware động cơ.
