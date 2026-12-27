"""Quét tràn ngang và chụp ảnh các route BẤT KỲ (kể cả route không có trong danh sách của tools/kiem-responsive.py).

Cần server: python -m http.server 8123   (trong thư mục dự án)
Dùng:
  python .claude/skills/kiem-giao-dien/chup.py <thư mục ảnh> <route> [route…] [--co 360x740,1366x768] [--khung URL]
Ví dụ:
  python .claude/skills/kiem-giao-dien/chup.py D:/tam/anh vao-lop/tk giao-vien     (= "#/vao-lop/tk" "#/giao-vien")
  python .claude/skills/kiem-giao-dien/chup.py D:/tam/anh "?nen=toi" --khung http://localhost:8124/khung.html
--khung: dùng khung kiểm khác (ví dụ trang mẫu tự dựng cho phần cần đăng nhập, xem SKILL.md).
Ảnh: <thư mục>/<route>@<rộng>x<cao>.png. Thư mục ảnh nên là scratchpad, không để trong dự án.
"""
import importlib.util, os, re, sys

GOC_DA = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
spec = importlib.util.spec_from_file_location('kr', os.path.join(GOC_DA, 'tools', 'kiem-responsive.py'))
kr = importlib.util.module_from_spec(spec); spec.loader.exec_module(kr)

def main(a):
    sys.stdout.reconfigure(encoding='utf-8')
    if len(a) < 2: sys.exit(__doc__)
    co, khung = kr.CO, None
    if '--co' in a: i = a.index('--co'); co = [tuple(map(int, x.split('x'))) for x in a[i + 1].split(',')]; del a[i:i + 2]
    if '--khung' in a: i = a.index('--khung'); khung = a[i + 1]; del a[i:i + 2]
    if not kr.E: sys.exit('Không tìm thấy Edge/Chrome.')
    kr.ANH = os.path.abspath(a[0]); os.makedirs(kr.ANH, exist_ok=True)
    if khung: kr.GOC = khung
    # Git Bash đổi "#/vao-lop" thành "#C:/Program Files/Git/vao-lop": sửa lại. Cũng nhận route viết không có "#/".
    rt = [re.sub(r'^#?[A-Za-z]:/Program Files/Git/', '#/', t) for t in a[1:]]
    rt = [t if t[:1] in ('#', '?') or t == '' or khung else '#/' + t.lstrip('/') for t in rt]
    kq = [kr.chay(t, w, h) for t in rt for (w, h) in co]  # chạy tuần tự: ảnh chụp ổn định hơn
    loi = [x for x in kq if x[3] != 'OK']
    for t, w, h, k in loi: print(f'--- {t} @ {w}x{h}\n{k}')
    print(f'{len(kq)} lượt, {len(loi)} lượt có vấn đề. Ảnh ở {kr.ANH}')
    print('Ảnh trống (chỉ thấy chân trang, nút tài khoản rỗng) thường là chụp trước khi module nạp xong: chụp lại riêng cỡ đó.')

if __name__ == '__main__': main(sys.argv[1:])
