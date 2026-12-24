"""Kiểm tra môi trường trước khi huấn luyện:  python kiem_tra.py"""
import sys
import time

import numpy as np
from gymnasium.utils.env_checker import check_env

from mybipedal_env import MyBipedalEnv

sys.stdout.reconfigure(encoding="utf-8")  # để in được tiếng Việt trên Windows

check_env(MyBipedalEnv(), skip_render_check=True)
print("1. Đúng chuẩn Gymnasium")

env = MyBipedalEnv(lenh=(0, 0, 0))
env.reset(seed=0)
k, nga = 0, False
while k < 500 and not nga:
    _, _, nga, _, _ = env.step(np.zeros(10))
    k += 1
print(f"2. Hành động bằng 0 (bộ PD giữ tư thế đứng): {'ngã' if nga else 'chưa ngã'} sau {k * 0.02:.1f} s, "
      f"thân cao {env.d.qpos[2]:.3f} m")

dai, t0, tong = [], time.time(), 0
for luot in range(20):
    env.reset(seed=luot)
    k, nga = 0, False
    while not nga and k < 1000:
        _, _, nga, _, _ = env.step(env.action_space.sample())
        k += 1
    dai.append(k * 0.02)
    tong += k
print(f"3. Hành động ngẫu nhiên: ngã sau trung bình {np.mean(dai):.2f} s")
print(f"4. Tốc độ: {tong / (time.time() - t0):.0f} bước mỗi giây trên một nhân CPU")
