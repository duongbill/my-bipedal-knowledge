"""Môi trường học đi cho robot My Bipedal, theo chuẩn Gymnasium.

Bản này nhỏ và dễ đọc, chạy bằng CPU, dùng để hiểu một môi trường RL gồm những gì
trước khi sang bản đầy đủ trên GPU (kho Mybipedal_rl_lab). Bốn phần cần đọc:
quan sát (_quan_sat), hành động (step), phần thưởng (_thuong), điều kiện kết thúc (_nga).
"""
from pathlib import Path

import gymnasium as gym
import mujoco
import numpy as np

MO_HINH = Path(__file__).resolve().parents[2] / "mo-hinh" / "mybipedal.xml"
SAN = '<light pos="0 0 3" dir="0 0 -1"/><geom name="san" type="plane" size="0 0 .1" conaffinity="7" friction="1" priority="1"/>'

KHOP = [f"{ben}_{ten}_joint" for ben in ("left", "right")
        for ten in ("hip_pitch", "hip_roll", "hip_yaw", "knee", "ankle_pitch")]
# Lấy từ rl_mybipedal_sim.yaml của kho Mybipedal-deploy
DUNG = np.array([-0.2, 0.0, 0.0, -0.5, -0.3] * 2)
KP = np.array([80.0, 80.0, 30.0, 80.0, 50.0] * 2)
KD = np.array([2.3, 2.3, 1.5, 2.3, 1.8] * 2)
TAU = np.array([17.0, 17.0, 6.0, 14.0, 14.0] * 2)

# Trọng số phần thưởng: sửa ở đây rồi huấn luyện lại để xem dáng đi đổi thế nào.
# Các số này là điểm khởi đầu của bản mẫu, KHÔNG phải bộ trọng số đã huấn luyện robot thật.
THUONG = {
    "bam_toc_do": 1.5,      # đi đúng tốc độ được giao
    "bam_xoay": 0.5,        # xoay đúng tốc độ được giao
    "con_dung": 0.5,        # còn đứng được ở bước này
    "nghieng": -2.0,        # thân nghiêng
    "nhun": -1.0,           # thân nhún lên xuống
    "gang_suc": -2e-4,      # tổng bình phương mô-men
    "giat": -0.01,          # đổi hành động đột ngột
}


class MyBipedalEnv(gym.Env):
    metadata = {"render_modes": ["human"], "render_fps": 50}

    def __init__(self, lenh=None, giay=20.0, render_mode=None):
        """lenh: (vx, vy, wz) cố định, hoặc None để mỗi lượt chọn ngẫu nhiên."""
        # Tệp mô hình chỉ có robot, nên thêm sàn trước khi nạp
        xml = MO_HINH.read_text(encoding="utf-8").replace("<worldbody>", "<worldbody>" + SAN, 1)
        self.m = mujoco.MjModel.from_xml_string(xml)
        self.m.opt.timestep = 0.002
        self.d = mujoco.MjData(self.m)
        self.buoc_vat_ly = 10                      # 10 x 2 ms = 20 ms, chính sách chạy 50 Hz
        self.so_buoc = int(giay * 50)
        self.lenh_co_dinh = lenh
        self.render_mode, self._xem = render_mode, None
        khop = [self.m.joint(t) for t in KHOP]
        self.iq = np.array([k.qposadr[0] for k in khop])
        self.iv = np.array([k.dofadr[0] for k in khop])
        noi = {int(self.m.actuator_trnid[a, 0]): a for a in range(self.m.nu)}
        self.iu = np.array([noi[k.id] for k in khop])
        self.than = self.m.body("base_link").id
        self.action_space = gym.spaces.Box(-1.0, 1.0, (10,), np.float32)
        self.observation_space = gym.spaces.Box(-np.inf, np.inf, (41,), np.float32)

    # ---------------------------------------------------------------- quan sát
    def _quan_sat(self):
        R = self.d.xmat[self.than].reshape(3, 3)
        pha = 2 * np.pi * self.k / 40              # một chu kì bước dài 0,8 s
        return np.concatenate([
            R.T @ [0.0, 0.0, -1.0],                # hướng trọng lực nhìn từ thân (3)
            self.d.qvel[3:6] * 0.25,               # tốc độ góc của thân (3)
            self.lenh,                             # lệnh tốc độ (3)
            self.d.qpos[self.iq] - DUNG,           # góc khớp so với tư thế đứng (10)
            self.d.qvel[self.iv] * 0.05,           # tốc độ khớp (10)
            self.a_truoc,                          # hành động bước trước (10)
            [np.sin(pha), np.cos(pha)],            # đồng hồ nhịp bước (2)
        ]).astype(np.float32)

    # ---------------------------------------------------------------- phần thưởng
    def _thuong(self, a):
        R = self.d.xmat[self.than].reshape(3, 3)
        v = R.T @ self.d.qvel[:3]
        lech = np.sum((v[:2] - self.lenh[:2]) ** 2)
        return {
            "bam_toc_do": np.exp(-lech / 0.1),
            "bam_xoay": np.exp(-(self.d.qvel[5] - self.lenh[2]) ** 2 / 0.25),
            "con_dung": 1.0,
            "nghieng": R[2, 0] ** 2 + R[2, 1] ** 2,
            "nhun": self.d.qvel[2] ** 2,
            "gang_suc": np.sum(self.tau ** 2),
            "giat": np.sum((a - self.a_truoc) ** 2),
        }

    # ---------------------------------------------------------------- kết thúc
    def _nga(self):
        nghieng = np.arccos(np.clip(self.d.xmat[self.than][8], -1, 1))
        return bool(nghieng > 0.8 or self.d.qpos[2] < 0.22)

    def reset(self, *, seed=None, options=None):
        super().reset(seed=seed)
        mujoco.mj_resetData(self.m, self.d)
        self.d.qpos[2] = 0.36
        self.d.qpos[self.iq] = DUNG + self.np_random.uniform(-0.05, 0.05, 10)
        mujoco.mj_forward(self.m, self.d)
        if self.lenh_co_dinh is None:
            self.lenh = self.np_random.uniform([-0.3, -0.2, -0.5], [0.5, 0.2, 0.5])
        else:
            self.lenh = np.array(self.lenh_co_dinh, dtype=float)
        self.k, self.a_truoc, self.tau = 0, np.zeros(10), np.zeros(10)
        return self._quan_sat(), {}

    def step(self, a):
        a = np.clip(np.asarray(a, dtype=float), -1, 1)
        dich = DUNG + 0.5 * a                      # hành động là độ lệch góc khớp, tối đa 0,5 rad
        for _ in range(self.buoc_vat_ly):          # bộ điều khiển PD chạy nhanh hơn chính sách
            tau = KP * (dich - self.d.qpos[self.iq]) - KD * self.d.qvel[self.iv]
            self.tau = np.clip(tau, -TAU, TAU)
            self.d.ctrl[self.iu] = self.tau
            mujoco.mj_step(self.m, self.d)
        self.k += 1
        phan = {t: THUONG[t] * float(x) for t, x in self._thuong(a).items()}
        nga = self._nga()
        r = sum(phan.values()) * 0.02 - (1.0 if nga else 0.0)
        self.a_truoc = a
        if self.render_mode == "human":
            self.render()
        return self._quan_sat(), r, nga, self.k >= self.so_buoc, {"thuong": phan}

    def render(self):
        if self._xem is None:
            import mujoco.viewer
            self._xem = mujoco.viewer.launch_passive(self.m, self.d)
        self._xem.sync()

    def close(self):
        if self._xem is not None:
            self._xem.close()
            self._xem = None
