# Chèn hình minh họa vào các file .md (chạy lại an toàn: bỏ qua chỗ đã chèn).
# Chạy: python tools/chen-hinh.py
import io, os, sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'tai-lieu'))
TT = lambda ten: f'<div class="tuongtac" data-tt="{ten}"></div>'
AI = lambda ten, cap: f'<!-- anh-ai: {ten} | {cap} -->'
C = [
 ('README.md', '## Mục lục', 'truoc', TT('robot3d') + '\n\n![Tám giai đoạn của hành trình "từ ngã đến đi"](hinh/hanh-trinh.svg)\n\n' + AI('bia-tong-quan', 'Robot Mybipedal tập những bước đầu tiên')),
 ('00-mo-dau/0.1-mybipedal-la-gi.md', '### 0.1.2', 'sau', '![Robot Mybipedal thật: khung in 3D, máy tính Radxa đặt trên thân](../hinh/robot-that.webp) ![Bản thiết kế CAD MyBipedal-SF](../hinh/robot-cad.webp)'),
 ('00-mo-dau/0.1-mybipedal-la-gi.md', '### 0.1.4', 'truoc', 'Kết quả cuối cùng mà tài liệu hướng tới, trước trong mô phỏng rồi ngoài đời thật:\n\n![Chính sách đi thẳng trong Isaac Sim](../hinh/isaac-di-thang.webp) ![Cùng loại chính sách chạy trên robot thật](../hinh/that-di-thang.webp)'),
 ('00-mo-dau/0.2-ban-do-hanh-trinh.md', '### 0.2.3', 'sau', '![Bản đồ tám giai đoạn](../hinh/hanh-trinh.svg)'),
 ('00-mo-dau/0.3-hai-kho-ma.md', '### 0.3.2', 'sau', '![Dòng chảy từ URDF tới robot đi được, qua hai kho mã](../hinh/hai-kho-ma.svg)\n\nDạng chữ của cùng sơ đồ:'),
 ('01-chuan-bi-moi-truong/1.5-mujoco-glfw-tay-cam.md', '### 1.5.3', 'truoc', '![Tay cầm ST102 kiểu Xbox mà cấu hình joy_mybipedal.yaml nhắm tới (ảnh trong kho deploy)](../hinh/tay-cam-st102.webp)'),
 ('02-mo-hinh-hoa-robot/2.1-co-the-va-muoi-khop.md', '### 2.1.3', 'sau', '![Chuỗi năm khớp của một chân, trục quay và động cơ](../hinh/chuoi-khop.svg)'),
 ('02-mo-hinh-hoa-robot/2.1-co-the-va-muoi-khop.md', '### 2.1.5', 'truoc', '![Bản rã chân robot: vị trí từng động cơ và CAN ID (ảnh trong kho deploy; nhãn "Edulite05" ở hông yaw tương ứng RS05 trong cấu hình)](../hinh/dong-co-can-id.webp)'),
 ('03-dua-robot-vao-mo-phong/3.3-tha-robot-khong-dieu-khien.md', '### 3.3.3', 'truoc', AI('robot-nga', 'Không có bộ điều khiển, robot đổ sụp như con rối đứt dây')),
 ('03-dua-robot-vao-mo-phong/3.5-thoi-gian-mo-phong.md', '### 3.5.4', 'truoc', '![Cùng 20 ms nhưng hai bên chia nhịp khác nhau](../hinh/khung-thoi-gian.svg)'),
 ('04-dung-vung-bang-pd/4.1-bo-dieu-khien-pd.md', '### 4.1.2', 'sau', AI('lo-xo-giam-chan', 'Bộ điều khiển PD giống lò xo và giảm chấn gắn vào mỗi khớp') + '\n\n![Sơ đồ khối PD của một khớp](../hinh/vong-pd.svg)'),
 ('04-dung-vung-bang-pd/4.1-bo-dieu-khien-pd.md', '### 4.1.3', 'truoc', TT('pd')),
 ('04-dung-vung-bang-pd/4.4-tu-the-zero-stand.md', '### 4.4.3', 'truoc', TT('tu-the')),
 ('04-dung-vung-bang-pd/4.5-may-trang-thai.md', '### 4.5.3', 'sau', '![Máy trạng thái và nút tay cầm (vẽ lại theo mã; sơ đồ gốc trong kho deploy còn của robot X1)](../hinh/may-trang-thai.svg)'),
 ('04-dung-vung-bang-pd/4.5-may-trang-thai.md', '### 4.5.4', 'truoc', TT('may-trang-thai')),
 ('05-thiet-ke-bai-toan-rl/5.1-rl-va-ppo.md', '### 5.1.2', 'sau', AI('phong-tap', 'Hàng nghìn robot cùng tập đi, mỗi bước đều được chấm điểm') + '\n\n![Vòng lặp học tăng cường của Mybipedal](../hinh/vong-rl.svg)'),
 ('05-thiet-ke-bai-toan-rl/5.2-lenh-dieu-khien.md', '### 5.2.4', 'sau', '![Hai chân lệch pha nửa chu kỳ](../hinh/pha-dang-di.svg)'),
 ('05-thiet-ke-bai-toan-rl/5.2-lenh-dieu-khien.md', '### 5.2.5', 'truoc', TT('pha')),
 ('05-thiet-ke-bai-toan-rl/5.3-hanh-dong.md', '### 5.3.4', 'truoc', TT('tu-the')),
 ('05-thiet-ke-bai-toan-rl/5.4-quan-sat-chinh-sach.md', '### 5.4.3', 'sau', '![42 giá trị chia thành 7 nhóm](../hinh/vector-quan-sat.svg)'),
 ('05-thiet-ke-bai-toan-rl/5.7-phan-thuong.md', '### 5.7.2', 'sau', AI('cham-diem', 'Phần thưởng như bảng điểm: cộng khi đi đúng lệnh, trừ khi rung lắc hay tốn sức')),
 ('05-thiet-ke-bai-toan-rl/5.7-phan-thuong.md', '### 5.7.3', 'truoc', TT('thuong')),
 ('05-thiet-ke-bai-toan-rl/5.9-ngau-nhien-hoa.md', '### 5.9.3', 'truoc', AI('ngau-nhien-hoa', 'Mỗi robot tập trên một "thế giới" hơi khác: sàn trơn, sàn nhám, thân nặng hơn, động cơ yếu hơn')),
 ('06-huan-luyen/6.2-kien-truc-mang.md', '### 6.2.2', 'sau', '![Encoder, actor và critic](../hinh/kien-truc-mang.svg)'),
 ('06-huan-luyen/6.3-chay-train.md', '### 6.3.3', 'truoc', AI('gpu-huan-luyen', 'Một GPU mô phỏng 4096 robot cùng lúc')),
 ('06-huan-luyen/6.5-cac-moc-hoc.md', '### 6.5.4', 'truoc', 'Đích đến của quá trình học: chính sách bám được cả ba loại lệnh (gif mô phỏng trong kho rl_lab).\n\n![Đi thẳng](../hinh/isaac-di-thang.webp) ![Xoay tại chỗ](../hinh/isaac-xoay.webp) ![Đi ngang](../hinh/isaac-di-ngang.webp)'),
 ('07-danh-gia-va-xuat-mo-hinh/7.1-play.md', '### 7.1.5', 'sau', '![play.py: robot đi theo lệnh trong Isaac Sim](../hinh/isaac-xoay.webp)'),
 ('08-sim2sim-mujoco/8.1-kien-truc-deploy.md', '### 8.1.4', 'sau', '![Ba module và các topic khi chạy mô phỏng](../hinh/luong-deploy.svg)\n\nDạng chữ:'),
 ('08-sim2sim-mujoco/8.3-rl-controller.md', '### 8.3.3', 'sau', '![Bốn bước trong một mili-giây](../hinh/chu-ky-1ms.svg)'),
 ('08-sim2sim-mujoco/8.5-chay-run-sim.md', '### 8.5.3', 'sau', '![Nút trên tay cầm: START, B, A, X đổi trạng thái; giữ LB để lái](../hinh/tay-cam-st102.webp) ![Robot đứng trong MuJoCo (gif trong kho deploy)](../hinh/mujoco-dung.webp)'),
 ('08-sim2sim-mujoco/8.6-checklist-sim2sim.md', '### 8.6.2', 'truoc', AI('sim2sim', 'Sim2Sim: cùng một "bộ não" chuyển từ thế giới Isaac sang thế giới MuJoCo')),
 ('08-sim2sim-mujoco/8.7-robot-di-duoc.md', '### 8.7.2', 'truoc', AI('di-duoc', 'Về đích: robot tự bước đi trong mô phỏng')),
 ('08-sim2sim-mujoco/8.7-robot-di-duoc.md', '### 8.7.4', 'sau', '![Bước tiếp theo: robot thật đi thẳng](../hinh/that-di-thang.webp) ![Robot thật xoay](../hinh/that-xoay.webp) ![Robot thật đi ngang](../hinh/that-di-ngang.webp)'),
 ('phu-luc/A-bang-khop.md', '# Phụ lục A', 'sau', '![Vị trí động cơ trên chân robot (ảnh trong kho deploy)](../hinh/dong-co-can-id.webp)'),
 ('phu-luc/I-huong-toi-robot-that.md', '## I.2', 'sau', '![Sơ đồ đấu nối phần cứng: pin 36 V, Radxa 5B+, USB2CAN, IMU, 10 động cơ (ảnh trong kho deploy)](../hinh/phan-cung.webp)'),
 ('phu-luc/I-huong-toi-robot-that.md', '## I.1', 'truoc', AI('robot-that', 'Từ màn hình ra đời thật') + '\n\n![Robot thật đi thẳng](../hinh/that-di-thang.webp) ![Robot thật xoay](../hinh/that-xoay.webp) ![Robot thật đi ngang](../hinh/that-di-ngang.webp)'),
]
for f, tieu, cho, khoi in C:
    s = io.open(f, encoding='utf-8').read()
    if khoi.split('\n')[0][:70] in s:
        continue
    dong = s.split('\n')
    i = next((k for k, d in enumerate(dong) if d.startswith(tieu)), None)
    if i is None:
        sys.exit(f'không thấy "{tieu}" trong {f}')
    if cho == 'sau':
        dong[i + 1:i + 1] = ['', khoi]
    else:
        dong[i:i] = [khoi, '']
    io.open(f, 'w', encoding='utf-8', newline='\n').write('\n'.join(dong))
    print('+', f, tieu)
