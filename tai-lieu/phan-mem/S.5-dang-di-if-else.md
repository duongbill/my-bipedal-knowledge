# S.5 Dáng đi bằng if/else

Robot có thể đi được mà không cần AI. Mục này giải thích dáng đi viết tay dùng trong hai bài [Đi bộ bằng if/else](#/lap-trinh/di-if-else) (THCS) và [Dáng đi cần phản hồi](#/lap-trinh/giu-thang-bang) (THPT).

## Ý tưởng

Mỗi lúc có một **chân trụ** đỡ robot và một **chân vung** nhấc lên, đưa ra trước. Hết một bước thì đổi vai. Đây là máy trạng thái hai pha:

```python
if dem == 9:                 # hết 9 nhịp, mỗi nhịp 20 ms
    dem = 0
    if chan == "trai":
        chan = "phai"
    else:
        chan = "trai"
```

## Quỹ đạo trong một bước

Gọi `pha` chạy từ 0 tới 1 trong một bước:

| Đại lượng | Công thức | Vai trò |
|---|---|---|
| Nhấc chân | `NHAC * sin(π * pha)` | Bằng 0 ở đầu và cuối bước, lớn nhất ở giữa |
| Đưa chân | `SAI * (pha - 0.5)` | Chân vung đi từ sau ra trước, chân trụ ngược lại |

Gối gập gấp đôi lượng nhấc, hông và cổ chân bù phần còn lại để bàn chân gần như song song mặt đất.

## Phản hồi giữ thăng bằng

Chỉ phát lại quỹ đạo thì robot ngã. Cần sửa góc theo độ nghiêng đo được:

```python
doc = GIU_DOC * imu.pitch        # sửa khi chúi trước, ngả sau
ngang = GIU_NGANG * imu.roll     # sửa khi nghiêng sang bên
```

## Kết quả thử

Đo trong mô phỏng của trang web, nền phẳng, mỗi lần đổi một yếu tố so với bản chuẩn (`NHAC = 0.45`, `SAI = 0.30`, `NGA = 0.05`, `GIU_DOC = 0.55`, `GIU_NGANG = 0.60`, 9 nhịp mỗi bước):

| Cấu hình | Kết quả trong 20 s |
|---|---|
| Bản chuẩn | Đi 6,9 m, không ngã |
| Không có phản hồi | Ngã sau 3,5 s |
| Chỉ phản hồi pitch | Ngã sau 3,2 s |
| Chỉ phản hồi roll | Không ngã, lệch ngang 3,5 m |
| Không ngả thân (`NGA = 0`) | Ngã sau 3,4 s |
| Bước ngắn (`SAI = 0.20`) | Đi 4,9 m |
| Bước rất ngắn (`SAI = 0.10`) | Đi 2,7 m |

> [!CAUTION]
> Không chạy dáng đi này trên robot thật. Các hệ số chỉ được dò trong mô phỏng, chưa thử với trễ, nhiễu và ma sát của robot thật.

## So với chính sách học tăng cường

| | If/else | Chính sách RL |
|---|---|---|
| Cách tạo | Người viết luật, dò 5 hệ số | Huấn luyện từ hàng nghìn robot ảo |
| Hiểu được vì sao robot làm vậy | Có | Khó |
| Đi theo nhiều hướng | Phải viết thêm | Có sẵn |
| Khi bị đẩy | Chỉ dựa vào hai hệ số phản hồi | Đã gặp lực đẩy ngẫu nhiên khi huấn luyện |

Học tiếp phần học tăng cường: [5.1](../05-thiet-ke-bai-toan-rl/5.1-rl-va-ppo.md).
