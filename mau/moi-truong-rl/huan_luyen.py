"""Huấn luyện bằng PPO:  python huan_luyen.py --buoc 5000000 --song-song 8

Xem đồ thị:  tensorboard --logdir ket-qua
"""
import argparse

from stable_baselines3 import PPO
from stable_baselines3.common.env_util import make_vec_env
from stable_baselines3.common.vec_env import SubprocVecEnv

from mybipedal_env import MyBipedalEnv

if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("--buoc", type=int, default=5_000_000)
    p.add_argument("--song-song", type=int, default=8, help="số robot ảo, nên bằng số nhân CPU")
    p.add_argument("--ten", default="mybipedal")
    c = p.parse_args()
    env = make_vec_env(MyBipedalEnv, n_envs=c.song_song, vec_env_cls=SubprocVecEnv)
    ppo = PPO("MlpPolicy", env, n_steps=512, batch_size=1024, n_epochs=5, learning_rate=3e-4,
              gamma=0.99, gae_lambda=0.95, clip_range=0.2, ent_coef=0.005, device="cpu",
              policy_kwargs={"net_arch": [256, 128]}, tensorboard_log="ket-qua", verbose=1)
    ppo.learn(c.buoc, tb_log_name=c.ten)
    ppo.save(f"ket-qua/{c.ten}")
    env.close()
