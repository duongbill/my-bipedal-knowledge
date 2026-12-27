"""Thử tài khoản Email/Password trên project Firebase my-bipedal bằng REST (đúng các lệnh SDK trên trình duyệt gọi).

Kiểm: cách đăng nhập Email/Password còn bật, tạo liền N tài khoản có bị chặn, đổi mật khẩu khi biết mật khẩu cũ, rồi XÓA SẠCH.
Tài khoản thử có dạng zzthu<giờ>.hsN@my-bipedal.firebaseapp.com, không đụng lớp thật.
Dùng (hỏi người dùng trước khi chạy, vì có tạo tài khoản thật trên Firebase):
  python .claude/skills/firebase-lop-hoc/thu-tai-khoan.py [số tài khoản, mặc định 3]
Không chạy với số lớn liên tục: Firebase giới hạn số tài khoản tạo mỗi giờ theo địa chỉ mạng (chưa đo ngưỡng).
"""
import json, sys, time, urllib.request, urllib.error

KEY = 'AIzaSyD3bTLFJcRrJ08CZEx5jLbDhvaCrGYcFpI'  # khóa web công khai theo thiết kế, giống js/tai-khoan/firebase.js
GOC = 'https://identitytoolkit.googleapis.com/v1/accounts:'
SO = int(sys.argv[1]) if len(sys.argv) > 1 else 3
LOP = 'zzthu' + time.strftime('%H%M%S')

def goi(lenh, du):
    r = urllib.request.Request(GOC + lenh + '?key=' + KEY, json.dumps(du).encode(),
        {'Content-Type': 'application/json', 'Referer': 'http://localhost:8123/'})
    try:
        with urllib.request.urlopen(r, timeout=20) as f: return True, json.load(f)
    except urllib.error.HTTPError as e:
        try: return False, json.load(e).get('error', {}).get('message', str(e))
        except Exception: return False, str(e)

email = lambda i: f'{LOP}.hs{i}@my-bipedal.firebaseapp.com'
sys.stdout.reconfigure(encoding='utf-8')
tao = {}
print(f'1. Tạo {SO} tài khoản {LOP}.hs1..hs{SO}')
t0 = time.time()
for i in range(1, SO + 1):
    ok, kq = goi('signUp', {'email': email(i), 'password': '123456', 'returnSecureToken': True})
    if not ok:
        print(f'   hs{i}: LỖI {kq}')  # OPERATION_NOT_ALLOWED = Email/Password đang tắt; TOO_MANY_ATTEMPTS_TRY_LATER = bị chặn
        if i == 1: break
        continue
    tao[i] = (kq['idToken'], '123456')
print(f'   Tạo được {len(tao)}/{SO} trong {time.time() - t0:.1f}s')

if tao:
    i = min(tao)
    print(f'2. Đổi mật khẩu hs{i}')
    ok, kq = goi('signInWithPassword', {'email': email(i), 'password': '123456', 'returnSecureToken': True})
    if ok:
        ok2, kq2 = goi('update', {'idToken': kq['idToken'], 'password': '654321', 'returnSecureToken': True})
        print('   Đổi:', 'được' if ok2 else kq2)
        if ok2:
            tao[i] = (kq2['idToken'], '654321')
            print('   Mật khẩu cũ:', 'VẪN VÀO ĐƯỢC (sai)' if goi('signInWithPassword', {'email': email(i), 'password': '123456'})[0] else 'bị từ chối (đúng)')
    else: print('   Đăng nhập lỗi:', kq)

print('3. Xóa tài khoản thử')
xoa = 0
for i, (tk, mk) in tao.items():
    ok, _ = goi('delete', {'idToken': tk})
    if not ok:
        ok3, kq3 = goi('signInWithPassword', {'email': email(i), 'password': mk, 'returnSecureToken': True})
        ok = ok3 and goi('delete', {'idToken': kq3['idToken']})[0]
    xoa += ok
    if not ok: print(f'   CHƯA XÓA được {email(i)}: báo người dùng xóa tay trong Firebase console → Authentication')
print(f'   Đã xóa {xoa}/{len(tao)}')
