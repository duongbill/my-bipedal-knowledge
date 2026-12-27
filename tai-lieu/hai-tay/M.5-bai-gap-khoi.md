# M.5 Bên trong bài gắp khối

`[Nâng cao]`

Bài `Isaac-Lift-Cube-Mybimanual-v0` cho robot gắp một khối vuông cạnh 48 mm trên bàn rồi đưa tới một điểm cho trước. Robot tự chọn tay nào gần hơn. Cách đọc bài toán học tăng cường: [chương 5](../05-thiet-ke-bai-toan-rl/5.1-rl-va-ppo.md).

## Khác gì với bài đi bộ

| | Đi bộ (MyBipedal) | Gắp khối (MyBimanual) |
|---|---|---|
| Mục tiêu | Bám vận tốc được giao | Đưa vật tới đích |
| Vật thể ngoài robot | Không có | Khối vuông, bàn |
| Số hành động | 10 | 16 |
| Tần số chính sách | 50 Hz | 30 Hz |
| Độ dài một lượt | 20 s | 5 s |

## Quan sát: 58 số

| Nhóm | Số lượng |
|---|---|
| Góc của 14 khớp tay và 2 tay kẹp | 16 |
| Tốc độ của các khớp đó | 16 |
| Vị trí khối so với thân robot | 3 |
| Đích cần đưa khối tới (vị trí và hướng) | 7 |
| Hành động ở bước trước | 16 |

Vị trí khối lấy thẳng từ mô phỏng, không qua camera. Đây là một lý do chính sách chưa mang ra robot thật được ngay: ngoài đời phải có cách đo vị trí khối.

## Hành động: 16 số

- 14 số cho khớp tay. Mỗi số dịch góc khớp một chút so với góc hiện tại, hệ số 0,1 rad.
- 2 số cho tay kẹp, chỉ xét dấu: âm là đóng, dương là mở.

## Phần thưởng

| Thành phần | Trọng số | Ý nghĩa |
|---|---|---|
| `reaching_object` | 1,1 | Đưa tay kẹp lại gần khối |
| `lifting_object` | 15 | Khối đã rời bàn và còn nằm trong tay kẹp |
| `object_goal_tracking` | 16 | Khối đang nâng ở gần đích, chấm rộng tay |
| `object_goal_tracking_fine_grained` | 5 | Như trên, chấm chặt hơn |
| `success` | 2 | Khối cách đích dưới 5 cm |
| `early_termination` | −50 | Mô phỏng mất ổn định, khớp quay quá nhanh |
| `action_rate`, `joint_vel` | −0,0001, tăng dần tới −0,1 | Phạt chuyển động giật |

Bảng chỉ ghi các thành phần chính trong `lift_env_cfg.py`.

**Vì sao phải thêm "còn nằm trong tay kẹp"?** Nếu chỉ thưởng khi khối ở trên cao, robot có thể học cách hất khối lên. Mã yêu cầu khối cách điểm kẹp dưới 6 cm thì mới tính là đã nâng.

**Vì sao phạt nhẹ trước, nặng sau?** Phạt mạnh từ đầu thì robot học được cách đứng yên. Mã tăng mức phạt khi robot đã làm được bài. Cách này là curriculum, xem [5.10](../05-thiet-ke-bai-toan-rl/5.10-curriculum.md).

## Học đối xứng

Mỗi lượt dữ liệu được dùng hai lần: bản gốc và bản soi gương trái phải. Theo ghi chú trong mã, nếu bỏ bước này thì robot chỉ dùng một tay và với chéo qua người khi khối nằm ở bên kia.

## Câu hỏi thảo luận

1. Robot nhận 15 điểm khi nâng khối, nhưng chỉ 1,1 điểm khi đưa tay lại gần. Vì sao vẫn cần phần 1,1 điểm?
2. Muốn chính sách chạy trên robot thật thì nhóm quan sát nào khó đo nhất?
