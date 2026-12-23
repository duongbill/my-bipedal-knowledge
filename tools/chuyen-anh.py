# Chuyển ảnh/gif từ hai kho mã sang WebP nhỏ gọn trong tai-lieu/hinh/. Chạy một lần: python tools/chuyen-anh.py
import os, sys
from PIL import Image, ImageSequence
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))  # thư mục robot/
RA = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'tai-lieu', 'hinh'))
RL, DP = os.path.join(GOC, 'Mybipedal_rl_lab', 'doc'), os.path.join(GOC, 'Mybipedal-deploy', 'doc')
ANH = [  # (nguồn, tên ra, bề rộng tối đa)
    (os.path.join(DP, 'Mybipedal.jpg'), 'robot-that.webp', 520),
    (os.path.join(RL, 'mybipedalsf.png'), 'robot-cad.webp', 640),
    (os.path.join(DP, 'Joint_driver_module', 'mybipedal_ids.png'), 'dong-co-can-id.webp', 1100),
    (os.path.join(DP, 'Joint_driver_module', 'hardware.jpg'), 'phan-cung.webp', 900),
    (os.path.join(DP, 'Joy_stick_module', 'st102.png'), 'tay-cam-st102.webp', 460),
]
GIF = [  # (nguồn, tên ra, bề rộng, lấy 1 trên k khung)
    (os.path.join(RL, 'gifs', 'sim_walk1.gif'), 'isaac-di-thang.webp', 560, 1),
    (os.path.join(RL, 'gifs', 'sim_turn1.gif'), 'isaac-xoay.webp', 560, 1),
    (os.path.join(RL, 'gifs', 'sim_walkside.gif'), 'isaac-di-ngang.webp', 560, 1),
    (os.path.join(RL, 'gifs', '01_walk1.gif'), 'that-di-thang.webp', 480, 2),
    (os.path.join(RL, 'gifs', '02_turn1.gif'), 'that-xoay.webp', 480, 2),
    (os.path.join(RL, 'gifs', '03_walkside.gif'), 'that-di-ngang.webp', 480, 2),
    (os.path.join(DP, 'gifs', '05_idle.gif'), 'mujoco-dung.webp', 560, 1),
]
def nho(im, w):
    return im if im.width <= w else im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
for src, ten, w in ANH:
    im = Image.open(src); im = im.convert('RGBA' if im.mode in ('RGBA', 'LA', 'P') else 'RGB')
    nho(im, w).save(os.path.join(RA, ten), 'WEBP', quality=82, method=6)
for src, ten, w, k in GIF:
    im = Image.open(src); d = im.info.get('duration', 70)
    khung = [nho(f.convert('RGB'), w) for i, f in enumerate(ImageSequence.Iterator(im)) if i % k == 0]
    khung[0].save(os.path.join(RA, ten), 'WEBP', save_all=True, append_images=khung[1:], duration=d * k, loop=0, quality=55, method=4)
for f in sorted(os.listdir(RA)):
    print(f, os.path.getsize(os.path.join(RA, f)) // 1024, 'KB')
