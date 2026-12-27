"""Quét tràn ngang mọi trang ở mọi cỡ màn hình (xem CLAUDE.md mục 5).

Cần server đang chạy:  python -m http.server 8123   (trong thư mục dự án)
Dùng:
  python tools/kiem-responsive.py                 quét tất cả
  python tools/kiem-responsive.py so-tay vao-lop  chỉ quét route có chứa chữ đó
  python tools/kiem-responsive.py --anh <thư mục> so-tay   quét và chụp ảnh vào thư mục
Kết quả "OK" nghĩa là không có phần tử nào tràn ra ngoài bề ngang màn hình.
"""
import subprocess, sys, re, html, urllib.parse, os, shutil, tempfile, concurrent.futures as cf

E = next((p for p in [r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
                      r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
                      shutil.which('msedge') or '', shutil.which('google-chrome') or '', shutil.which('chromium') or ''] if p and os.path.exists(p)), None)
GOC = os.environ.get('GOC_KIEM', 'http://localhost:8123') + '/tools/kiem-khung.html'
TRANG = ['#/', '#/san-choi/vat-can', '#/lap-rap', '#/lap-trinh', '#/lap-trinh/gap-tuong/code', '#/lap-trinh/tay-cam/code', '#/lap-trinh/kp-kd/code', '#/lap-trinh/buoc-dau-tien/kien-thuc', '#/lap-trinh/ngoi-xuom/kien-thuc', '#/lap-trinh/kp-kd/kien-thuc', '#/lap-trinh/bam-huong/kien-thuc', '#/lap-trinh/kp-kd/duc-ket', '#/lap-trinh/ba-cho-gap/code', '#/lap-trinh/dung-vung/kien-thuc', '#/lap-trinh/lap-chan/code', '#/lap-trinh/co-the-robot/code', '#/lap-trinh/mach-nguon/kien-thuc', '#/lap-trinh/trong-tam/kien-thuc', '#/lap-trinh/chan-de/code', '#/lap-trinh/vector-chan/kien-thuc', '#/lap-trinh/mo-hinh-robot/kien-thuc', '#/lap-trinh/con-lac-khop/kien-thuc', '#/lap-trinh/dong-hoc-thuan/code', '#/lap-trinh/trang-thai-thuong/kien-thuc', '#/lap-trinh/tay-dan-tay-theo/kien-thuc', '#/lap-trinh/ngau-nhien-hoa/duc-ket', '#/lap-trinh/hoc-bat-chuoc/code', '#/lap-trinh/bao-cao-sim2real/code', '#/lo-trinh', '#/lo-trinh/tieu-hoc', '#/lo-trinh/thcs', '#/lo-trinh/thpt', '#/du-an', '#/du-an/robot', '#/du-an/ket-qua',
         '#/bai/moment', '#/bai/ham-thuong', '#/hoc/moment', '#/choi/ra-lenh', '#/so-tay', '#/so-tay/pd', '#/giao-vien', '#/giao-vien/soan', '#/giao-vien/may-nay', '#/vao-lop',
         '#/tai-lieu', '#/tai-lieu/P.1-thong-so-ky-thuat', '#/tai-lieu/P.4-thiet-ke-chan', '#/tai-lieu/S.2-danh-sach-ham', '#/tai-lieu/2.2-urdf', '#/tai-lieu/4.2-he-so-kp-kd', '#/tai-lieu/8.3-rl-controller', '#/tai-lieu/N.1-he-truc-phep-quay']
CO = [(360, 740), (390, 844), (768, 1024), (844, 390), (1024, 768), (1366, 768), (1920, 1080), (2560, 1440)]

args = sys.argv[1:]; ANH = None
if '--anh' in args:
    i = args.index('--anh'); ANH = args[i + 1]; del args[i:i + 2]; os.makedirs(ANH, exist_ok=True)
if args: TRANG = [t for t in TRANG if any(a in t for a in args)]
TAM = tempfile.mkdtemp(prefix='kiem-rs-')

def edge(w, h, *them):
    ud = tempfile.mkdtemp(dir=TAM)
    return [E, '--headless=new', f'--user-data-dir={ud}', '--no-first-run', '--disable-gpu', '--hide-scrollbars',
            f'--window-size={max(w, 500)},{h}', '--virtual-time-budget=9000', *them]

def chay(t, w, h):
    url = GOC + '?' + urllib.parse.urlencode({'u': t, 'w': w, 'h': h})
    for _ in range(3):  # thử lại khi trang chưa nạp kịp
        try:
            r = subprocess.run(edge(w, h, '--dump-dom', url), capture_output=True, text=True, encoding='utf-8', errors='replace', timeout=60)
            m = re.search(r'<pre id="kq">(.*?)</pre>', r.stdout, re.S); k = html.unescape(m.group(1)).strip() if m else ''
            if k and k != 'CHUA': break
        except subprocess.TimeoutExpired:
            k = 'QUA GIO'
    if ANH:
        ten = re.sub(r'[^a-z0-9.-]+', '_', t.lower()).strip('_') or 'chu'
        subprocess.run(edge(w, h, f'--screenshot={os.path.abspath(os.path.join(ANH, f"{ten}@{w}x{h}.png"))}', url), capture_output=True, timeout=60)
    return t, w, h, k or 'KHONG DOC DUOC'

if __name__ == '__main__':
    if not E: sys.exit('Không tìm thấy Edge/Chrome.')
    sys.stdout.reconfigure(encoding='utf-8')
    with cf.ThreadPoolExecutor(2) as ex:
        kq = list(ex.map(lambda a: chay(*a), [(t, w, h) for t in TRANG for (w, h) in CO]))
    shutil.rmtree(TAM, ignore_errors=True)
    loi = [x for x in kq if x[3] != 'OK']
    for t, w, h, k in loi: print(f'--- {t} @ {w}x{h}\n{k}')
    print(f'\n{len(kq)} lượt, {len(loi)} lượt có vấn đề')
    sys.exit(1 if loi else 0)
