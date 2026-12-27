# M.4 Sáu bài tập trong Isaac Lab

`[Nâng cao]`

![Gắp khối vuông trong Isaac Sim](../hinh/hai-tay-gap-khoi.webp) ![Nhặt khối đặt vào hộp trong Isaac Sim](../hinh/hai-tay-xep-hop.webp)

## Danh sách

| Bài | Mã bài | Số vòng huấn luyện |
|---|---|---|
| Đưa hai tay tới đích | `Isaac-Reach-Mybimanual-v0` | 1500 |
| Mở ngăn kéo | `Isaac-Open-Drawer-Mybimanual-v0` | 400 |
| Gắp khối vuông | `Isaac-Lift-Cube-Mybimanual-v0` | 2000 |
| Nâng khay bằng hai tay | `Isaac-Lift-Tray-Mybimanual-v0` | 2200 |
| Chuyền bóng từ tay trái sang tay phải | `Isaac-Handover-Ball-Mybimanual-v0` | 2500 |
| Nhặt khối đặt vào hộp | `Isaac-Place-Cube-Box-Mybimanual-v0` | 3000 |

Bốn bài đã huấn luyện xong là đưa tay tới đích, mở ngăn kéo, gắp khối và đặt vào hộp. Nâng khay và chuyền bóng mới chạy được, chưa có chính sách.

## Kết quả trong mô phỏng

| Bài | Tỉ lệ thành công nhóm đo được |
|---|---|
| Đưa hai tay tới đích | 99,9 % |
| Mở ngăn kéo | 128/128 lượt |
| Gắp khối vuông | 100 % theo log huấn luyện |
| Nhặt khối đặt vào hộp | 956/1024 lượt, 93 % |

Kho mã không kèm chính sách đã huấn luyện, nên tài liệu này chưa chạy lại được các con số trên, xem K27 ở [Phụ lục K](../phu-luc/K-can-kiem-chung.md).

## Cài đặt

Cần Linux, GPU NVIDIA, Python 3.12, `uv`, Isaac Sim 6.2 và Isaac Lab 3.0.0.

```bash
git clone https://github.com/mybirobot/mybimanual_isaac_lab.git
cd mybimanual_isaac_lab
git clone --depth 1 --branch v3.0.0 https://github.com/isaac-sim/IsaacLab.git ../IsaacLab
(cd ../IsaacLab && uv sync --frozen --python 3.12 --extra isaacsim)
source ../IsaacLab/.venv/bin/activate
uv pip install -e .
isaaclab list_envs --keyword Mybimanual
```

## Huấn luyện và chạy thử

```bash
isaaclab train --rl_library rsl_rl --task Isaac-Lift-Cube-Mybimanual-v0 \
  --num_envs 4096 physics=newton_mjwarp

isaaclab play --rl_library rsl_rl --task Isaac-Lift-Cube-Mybimanual-v0 --num_envs 1 \
  --viz newton physics=newton_mjwarp \
  --checkpoint $PWD/logs/rsl_rl/mybimanual_lift/<ngày_giờ>/model_<vòng>.pt
```

Mỗi lần chạy thử, chương trình xuất `policy.pt` và `policy.onnx` vào thư mục `exported/` cạnh checkpoint.

> [!NOTE]
> Robot gắp khối ở [sân chơi hai tay](#/san-choi/hai-tay) trên web **không** dùng chính sách này. Nó đi theo các bước viết sẵn và tính góc khớp bằng động học ngược.
