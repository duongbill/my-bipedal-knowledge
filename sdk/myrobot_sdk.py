"""myrobot_sdk: bộ lệnh Python để điều khiển robot My Bipedal.

Bản này chạy trên web, nối với robot trong mô phỏng MuJoCo. Tên hàm và đơn vị
bám theo phần mềm C++ của robot thật (kho Mybipedal-deploy), ghi ở dòng "C++:".

Đơn vị: góc là radian, tốc độ là m/s và rad/s, mô-men là N·m, thời gian là giây.
Hệ trục: x hướng ra trước, y sang trái, z lên trên.
"""
import math
from dataclasses import dataclass

import _cau  # cầu nối sang mô phỏng, do trang web cung cấp

__version__ = "0.1.0"

JOINT_NAMES = [
    "left_hip_pitch_joint", "left_hip_roll_joint", "left_hip_yaw_joint",
    "left_knee_joint", "left_ankle_pitch_joint",
    "right_hip_pitch_joint", "right_hip_roll_joint", "right_hip_yaw_joint",
    "right_knee_joint", "right_ankle_pitch_joint",
]
STAND_POSE = dict(zip(JOINT_NAMES, [-0.2, 0.0, 0.0, -0.5, -0.3] * 2))
DEFAULT_KP = dict(zip(JOINT_NAMES, [80.0, 80.0, 30.0, 80.0, 50.0] * 2))
DEFAULT_KD = dict(zip(JOINT_NAMES, [2.3, 2.3, 1.5, 2.3, 1.8] * 2))
TORQUE_LIMIT = dict(zip(JOINT_NAMES, [17.0, 17.0, 6.0, 14.0, 14.0] * 2))
MODES = ("idle", "zero", "stand", "walk")


class RobotError(Exception):
    """Lệnh không hợp lệ hoặc robot không làm được."""


@dataclass
class JoystickCommand:
    """Lệnh từ tay cầm hoặc bàn phím."""
    vx: float  # tiến (+), lùi (-), m/s
    vy: float  # sang trái (+), sang phải (-), m/s
    wz: float  # xoay trái (+), xoay phải (-), rad/s


@dataclass
class Imu:
    """Số đo của cảm biến quán tính gắn ở thân robot."""
    roll: float    # nghiêng sang bên, rad
    pitch: float   # chúi trước (+), ngả sau (-), rad
    yaw: float     # hướng mặt, rad
    gyro_x: float  # tốc độ góc quanh ba trục, rad/s
    gyro_y: float
    gyro_z: float
    acc_x: float   # gia tốc đo được theo ba trục, m/s2
    acc_y: float
    acc_z: float


def _so(x, ten):
    if isinstance(x, bool) or not isinstance(x, (int, float)):
        raise RobotError(f"{ten} phải là một số, nhưng nhận được {x!r}")
    if x != x or abs(x) == float("inf"):
        raise RobotError(f"{ten} không phải là số hợp lệ")
    return float(x)


def _khop(ten):
    if ten not in JOINT_NAMES:
        raise RobotError(f"Không có khớp tên {ten!r}. Xem các tên đúng trong JOINT_NAMES")
    return JOINT_NAMES.index(ten)


# ---------------------------------------------------------------- thời gian
async def wait(seconds):
    """Chờ, trong lúc đó robot vẫn tiếp tục làm lệnh gần nhất."""
    await _cau.cho(max(0.0, _so(seconds, "Thời gian chờ")))


def get_time():
    """Thời gian mô phỏng tính từ lúc đặt robot vào sân, giây."""
    return _cau.thoi_gian()


# ---------------------------------------------------------------- cảm biến
def get_imu():
    """Đọc cảm biến quán tính.  C++: topic /imu/data của ImuModule."""
    return Imu(*_cau.imu().to_py())


def get_joint_position(joint):
    """Góc hiện tại của khớp, rad.  C++: XyberController::GetPosition."""
    return _cau.goc(_khop(joint))


def get_joint_velocity(joint):
    """Tốc độ quay của khớp, rad/s.  C++: XyberController::GetVelocity."""
    return _cau.toc_do(_khop(joint))


def get_joint_torque(joint):
    """Mô-men động cơ đang tạo ra, N·m.  C++: XyberController::GetEffort."""
    return _cau.momen(_khop(joint))


# ---------------------------------------------------------------- tay cầm
def get_joystick_command():
    """Lệnh người lái đang ra.  C++: topic /cmd_vel của JoyStickModule."""
    return JoystickCommand(*_cau.tay_cam().to_py())


def get_button(name):
    """True khi nút "A", "B", "X", "LB" hoặc "START" của tay cầm đang được bấm."""
    return bool(_cau.nut(str(name).upper()))


# ---------------------------------------------------------------- trạng thái
def get_mode():
    """Trạng thái hiện tại: "idle", "zero", "stand", "walk" hoặc "manual"."""
    return _cau.trang_thai()


def set_mode(mode):
    """Xin đổi trạng thái, trả về True nếu được phép.

    C++: StateMachine::OnEvent. Chỉ đi được các đường: idle <-> zero <-> stand
    <-> walk, và stand -> idle. Từ idle không sang thẳng walk được.
    """
    if mode not in MODES:
        raise RobotError(f"Không có trạng thái {mode!r}. Chọn một trong {MODES}")
    return bool(_cau.doi_trang_thai(mode))


def is_fallen():
    """True khi robot đã ngã."""
    return bool(_cau.da_nga())


# ---------------------------------------------------------------- đi bộ bằng policy
def walk(vx, vy=0.0, wz=0.0):
    """Ra lệnh tốc độ cho policy đi bộ.  C++: RLController, topic /cmd_vel_limiter.

    Lệnh có hiệu lực tới khi có lệnh mới. Robot phải đang ở "stand" hoặc "walk".
    """
    v = _so(vx, "vx"), _so(vy, "vy"), _so(wz, "wz")
    if get_mode() != "walk" and not set_mode("walk"):
        raise RobotError(f'Robot đang ở "{get_mode()}" nên chưa đi được. Gọi set_mode("stand") trước')
    _cau.di(*v)


def stop():
    """Dừng lại: tốc độ về 0, robot bước tại chỗ để giữ thăng bằng."""
    _cau.di(0.0, 0.0, 0.0)


async def walk_for(seconds, vx=0.3, vy=0.0, wz=0.0):
    """Đi với tốc độ cho trước trong một khoảng thời gian rồi dừng."""
    walk(vx, vy, wz)
    await wait(seconds)
    stop()


async def turn(degrees, speed=0.8):
    """Xoay tại chỗ một góc (độ, dương là sang trái), dùng góc yaw của IMU."""
    can, truoc, da_xoay = _so(degrees, "Góc xoay"), get_imu().yaw, 0.0
    het_gio = get_time() + 5 + abs(math.radians(can)) / 0.15
    # Dừng sớm 0,16 rad vì robot còn quay thêm một chút sau lệnh dừng
    while abs(da_xoay) < abs(math.radians(can)) - 0.16 and get_time() < het_gio and not is_fallen():
        # Còn ít góc thì xoay chậm lại, nếu không robot quay quá đà vì tốc độ chỉ giảm từ từ
        con_lai = abs(math.radians(can)) - abs(da_xoay)
        walk(0.0, 0.0, math.copysign(min(speed, max(0.6, 2 * con_lai)), can))
        await wait(0.02)
        yaw = get_imu().yaw
        da_xoay += math.remainder(yaw - truoc, math.tau)
        truoc = yaw
    stop()
    await wait(0.6)


# ---------------------------------------------------------------- từng khớp
def set_joint_command(joint, position, kp=None, kd=None, velocity=0.0, torque=0.0):
    """Ra lệnh cho một khớp, theo đúng công thức của động cơ:

        mô-men = kp * (position - góc) + kd * (velocity - tốc độ) + torque

    C++: XyberController::SetMitCmd. Lần gọi đầu tiên chuyển robot sang "manual",
    các khớp chưa nhận lệnh giữ nguyên góc đang đặt.
    """
    i = _khop(joint)
    _cau.dat_khop(i, _so(position, "Góc"),
                  DEFAULT_KP[joint] if kp is None else _so(kp, "kp"),
                  DEFAULT_KD[joint] if kd is None else _so(kd, "kd"),
                  _so(velocity, "Tốc độ"), _so(torque, "Mô-men"))


def set_pose(pose):
    """Ra lệnh góc cho nhiều khớp cùng lúc. pose là dict {tên khớp: góc rad}."""
    for joint, position in pose.items():
        set_joint_command(joint, position)


def disable_motors():
    """Tắt lực mọi khớp. Robot sẽ sụp.  C++: XyberController::DisableAllActuator."""
    _cau.tat_dong_co()


# ---------------------------------------------------------------- chỉ có trong mô phỏng
class sim:
    """Những lệnh chỉ dùng được trong mô phỏng, robot thật không có."""

    @staticmethod
    def reset():
        """Đặt robot đứng lại ở vạch xuất phát."""
        _cau.dat_lai()

    @staticmethod
    def push(fx, fy, seconds=0.2):
        """Đẩy vào thân robot bằng lực (N) theo hai trục của sân."""
        _cau.day(_so(fx, "fx"), _so(fy, "fy"), _so(seconds, "Thời gian đẩy"))

    @staticmethod
    def lower():
        """Hạ robot đang treo trên giá xuống sàn, mất khoảng 1 giây."""
        _cau.ha()

    @staticmethod
    def get_distance(angle_deg=0.0):
        """Khoảng cách (m) tới vật cản theo một hướng, 0 là phía trước, xa nhất 3 m.
        Đây là cảm biến ảo: robot thật chưa gắn cảm biến khoảng cách."""
        return _cau.khoang_cach(math.radians(_so(angle_deg, "Hướng đo")))

    @staticmethod
    def get_position():
        """Vị trí (x, y) của robot trên sân, m."""
        return tuple(_cau.vi_tri().to_py())
