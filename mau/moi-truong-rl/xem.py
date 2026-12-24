"""Xem chính sách đã huấn luyện:  python xem.py ket-qua/mybipedal.zip --vx 0.3"""
import argparse
import sys
import time

from stable_baselines3 import PPO

from mybipedal_env import MyBipedalEnv

sys.stdout.reconfigure(encoding="utf-8")  # để in được tiếng Việt trên Windows

p = argparse.ArgumentParser()
p.add_argument("file")
p.add_argument("--vx", type=float, default=0.3)
p.add_argument("--vy", type=float, default=0.0)
p.add_argument("--wz", type=float, default=0.0)
p.add_argument("--khong-hinh", action="store_true", help="chỉ in số, không mở cửa sổ")
c = p.parse_args()
env = MyBipedalEnv(lenh=(c.vx, c.vy, c.wz), render_mode=None if c.khong_hinh else "human")
ppo = PPO.load(c.file, device="cpu")
obs, _ = env.reset(seed=0)
xong = False
while not xong:
    a, _ = ppo.predict(obs, deterministic=True)
    obs, _, nga, het, _ = env.step(a)
    xong = nga or het
    if not c.khong_hinh:
        time.sleep(0.02)
print(f"{'Ngã' if nga else 'Không ngã'}. Thời gian {env.k * 0.02:.1f} s, đi được {env.d.qpos[0]:.2f} m")
env.close()
