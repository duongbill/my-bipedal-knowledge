# Phụ lục F. Lệnh nhanh

## F.1 rl_lab (trong môi trường Isaac Lab, tại thư mục gốc của kho)

```bash
# Cài đặt
pip install -e exts/bipedal_locomotion
pip install -e rsl_rl

# Huấn luyện
python scripts/rsl_rl/train.py --task SF-MYBIPEDAL-Blind-Flat-v0 --num_envs 4096 --headless

# Huấn luyện thử nhanh
python scripts/rsl_rl/train.py --task SF-MYBIPEDAL-Blind-Flat-v0 --num_envs 64 --max_iterations 2 --headless

# Huấn luyện tiếp
python scripts/rsl_rl/train.py --task SF-MYBIPEDAL-Blind-Flat-v0 --headless --resume True \
    --checkpoint_path logs/rsl_rl/sf_mybipedal_flat/<run>/model_<N>.pt

# TensorBoard
tensorboard --logdir logs/rsl_rl/sf_mybipedal_flat

# Chạy thử và xuất ONNX
python scripts/rsl_rl/play.py --task SF-MYBIPEDAL-Blind-Flat-Play-v0 --num_envs 32

# Lái bằng bàn phím
python scripts/rsl_rl/play_control.py --task SF-MYBIPEDAL-Blind-Flat-Play-v0 --num_envs 1
```

## F.2 deploy

```bash
# Build
source /opt/ros/humble/setup.bash
./build.sh                                   # hoặc: source url_gitee.bashrc && ./build.sh $DOWNLOAD_FLAGS
cmake --build build --target pkg1 && cmake --build build --target install   # build lại

# Chạy mô phỏng
cd build && ./run_sim.sh

# Chạy và ghi log
MYBIPEDAL_LOG_DIR=./log/trace1 ./run_sim.sh
python3 ../tools/plot_joint_tracking.py ./log/trace1 --walk

# Kiểm tra tay cầm
jstest-gtk
```

## F.3 Chép ONNX từ rl_lab sang deploy

```bash
cp <rl_lab>/logs/rsl_rl/sf_mybipedal_flat/<run>/exported/policy.onnx  <deploy>/src/module/control_module/policy/rl_walk_actor1.onnx
cp <rl_lab>/logs/rsl_rl/sf_mybipedal_flat/<run>/exported/encoder.onnx <deploy>/src/module/control_module/policy/rl_walk_encoder1.onnx
cd <deploy> && cmake --build build --target install
```

## F.4 Tay cầm (trạng thái walk)

| Nút / cần | Tác dụng |
|---|---|
| B → A → X | idle → zero → stand → walk (mỗi lần cách nhau ≥ 1 giây) |
| Giữ LB + cần trái | Đi tới/lùi/ngang |
| Giữ LB + cần phải (ngang) | Xoay |
| A | Về stand |
| START (từ zero hoặc stand) | Về idle |
