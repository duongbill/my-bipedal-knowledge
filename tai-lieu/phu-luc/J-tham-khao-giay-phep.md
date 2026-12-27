# Phụ lục J. Nguồn tham khảo và giấy phép

## J.1 Kho mã

| Kho | Giấy phép | Kế thừa từ |
|---|---|---|
| [Mybipedal_rl_lab](https://github.com/mybirobot/mybipedal_rl_lab) | Apache-2.0 | `tron2_rl_lab` của LimX Dynamics |
| `Mybipedal_rl_lab/rsl_rl/` | BSD-3-Clause | [leggedrobotics/rsl_rl](https://github.com/leggedrobotics/rsl_rl) v2.0.1 (ETH Zurich, NVIDIA) |
| [Mybipedal-deploy](https://github.com/mybirobot/Mybipedal-deploy) | MulanPSL-2.0 | [agibot_x1_infer](https://github.com/AgibotTech/agibot_x1_infer) của AgiBot |
| [mybimanual_isaac_lab](https://github.com/mybirobot/mybimanual_isaac_lab) | Apache-2.0 | [OpenArm Isaac Lab](https://github.com/enactic/openarm_isaac_lab) 0.2.0 của Enactic, Inc. |

README của rl_lab đề nghị trích dẫn như sau:

```
@misc{limx_tron2_rl_lab_2026,
  title  = {tron2_rl_lab: RL training stack for the LimX TRON2A bipedal robot},
  author = {LimX Dynamics},
  year   = {2026},
  howpublished = {\url{https://github.com/limxdynamics/tron2_rl_lab}}
}
```

## J.2 Phần mềm nền

| Phần mềm | Phiên bản dùng | Trang chủ |
|---|---|---|
| Isaac Sim | 5.1 | NVIDIA (giấy phép riêng của NVIDIA) |
| Isaac Lab | 2.3.1 | <https://isaac-sim.github.io/IsaacLab/> |
| AimRT | v0.9.1 | <https://aimrt.org/> |
| ROS 2 | Humble | <https://docs.ros.org/en/humble/> |
| ONNX Runtime | 1.19.2 | <https://github.com/microsoft/onnxruntime> |
| MuJoCo | Bản đi kèm `sim_module/third_party/` | <https://mujoco.org/> |
| qpOASES | Bản đi kèm `joy_stick_module/third_party/` | |

### Phần mềm chạy trên trang web

| Phần mềm | Phiên bản | Giấy phép |
|---|---|---|
| [MuJoCo](https://github.com/google-deepmind/mujoco), bản WebAssembly `@mujoco/mujoco` | 4.2.0 | Apache-2.0 |
| [Blockly](https://github.com/RaspberryPiFoundation/blockly) | 13.5.1 | Apache-2.0 |
| [Pyodide](https://pyodide.org/) | 314.0.8 | MPL-2.0 |
| [three.js](https://threejs.org/) | r128 | MIT |

Phông chữ Be Vietnam Pro và Bangers trong `font/` dùng giấy phép SIL Open Font License 1.1, văn bản giấy phép nằm cùng thư mục.

Mô hình robot và chính sách trong `mo-hinh/` lấy từ kho Mybipedal-deploy, dùng với sự đồng ý của tác giả. Lưới hiển thị đã được rút gọn bằng `tools/build-mo-hinh.mjs`.

## J.3 Kiến thức nền

- Schulman và cộng sự, *Proximal Policy Optimization Algorithms*, 2017: thuật toán PPO.
- Schulman và cộng sự, *High-Dimensional Continuous Control Using Generalized Advantage Estimation*, 2015: GAE.
- Rudin và cộng sự, *Learning to Walk in Minutes Using Massively Parallel Deep Reinforcement Learning*, 2021: nền tảng của RSL-RL và cách huấn luyện song song hàng nghìn môi trường.

## J.4 Về tài liệu này

- Viết dựa trên `Mybipedal_rl_lab@1dadd48` và `Mybipedal-deploy@6032fdf`.
- Mọi nhận định không có trực tiếp trong mã đều được đánh dấu **[Suy ra]**.
- Mọi chỗ tài liệu gốc của kho lệch với mã đều được đánh dấu **[Lệch tài liệu gốc]**.
