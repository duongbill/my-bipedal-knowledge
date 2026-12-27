# Phụ lục H. Bảng sự cố và cách xử lý

Tổng hợp từ phần "Sự cố thường gặp" của các mục.

## H.1 Cài đặt và build

| Hiện tượng | Cách xử lý | Mục |
|---|---|---|
| `ModuleNotFoundError: rsl_rl.runner` | Chạy script từ `scripts/rsl_rl/`; dùng bản `rsl_rl` của kho | 1.3 |
| Không tìm thấy task | Tên đúng là `SF-MYBIPEDAL-Blind-Flat-v0` (không có `Isaac-`) | 1.3 |
| Lỗi C++20 khi build | Dùng GCC 13 qua `build.sh` | 1.4 |
| Tải phụ thuộc chậm | `source url_gitee.bashrc && ./build.sh $DOWNLOAD_FLAGS` | 1.4 |
| Thiếu `SimModule` | Build với `-DMYBIPEDAL_DEPLOY_SIMULATION=ON` | 1.4 |
| README nhắc `test.sh` | Kho không có file này | 1.4 |
| Lỗi quyền lập lịch hoặc lõi CPU khi chạy sim trên PC | `SCHED_FIFO:70` và `thread_bind_cpu: [6]` viết cho Radxa | 8.1 |

## H.2 Mô hình

| Hiện tượng | Cách xử lý | Mục |
|---|---|---|
| Khớp quay ngược chiều giữa Isaac và MuJoCo | Chỉ dùng `mjmodel.xml`; tránh `minibot_real_rev.xml`, `mrbombastic.xml` | 2.3 |
| Robot "nổ" lúc bắt đầu | Kiểm tra va chạm chồng nhau, khối lượng | 2.2 |

## H.3 Máy trạng thái và tay cầm

| Hiện tượng | Cách xử lý | Mục |
|---|---|---|
| Nút không có tác dụng | Chờ ≥ 1 giây; đúng thứ tự B → A → X | 4.5 |
| START không về idle khi đang walk | Bấm A về stand trước | 4.5 |
| Robot vẫn đi sau khi thả LB | Đưa cần về giữa trước khi thả LB | 8.5 |
| Nút tay cầm không đúng | Kiểm tra bằng `jstest-gtk`, sửa chỉ số trong `joy_mybipedal.yaml` | 1.5 |

## H.4 Huấn luyện

| Hiện tượng | Cách xử lý | Mục |
|---|---|---|
| Hết VRAM | Giảm `--num_envs` | 6.3 |
| `--resume False` vẫn huấn luyện tiếp | Không truyền `--resume` | 6.3 |
| `--experiment_name` không có tác dụng | Sửa trong file cấu hình PPO | 6.3 |
| `--logger wandb/neptune` lỗi | Dùng TensorBoard | 6.3 |
| Phần thưởng không tăng | Xem các thành phần trong `Episode/` | 6.6 |
| Robot đứng yên, lết, rung… | Xem bảng ở 5.7.9 và 6.6.2 | 5.7, 6.6 |

## H.5 Sim2Sim

| Hiện tượng | Cách xử lý | Mục |
|---|---|---|
| Không mở được ONNX | Chạy `run_sim.sh` từ trong `build/`; chạy lại bước install sau khi chép file | 7.3, 8.5 |
| Robot ngã ngay khi vào walk | Checklist 8.6 | 8.6 |
| Robot bước tại chỗ khi không có lệnh | Pha dáng đi luôn chạy ở deploy | 5.2.5 |
| Actor và encoder không khớp nhau | Luôn chép cả cặp từ cùng một checkpoint | 7.3 |

## H.6 Robot thật

Lỗi CAN, điểm 0, IMU và cờ lỗi động cơ nằm ở [R.6](../chay-that/R.6-loi-thuong-gap.md).
