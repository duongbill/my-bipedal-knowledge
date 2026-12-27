"""Chạy chương trình của học sinh trong trình duyệt.

Trình duyệt không cho dừng chờ giữa chừng, nên wait() phải là lệnh "await".
Để học sinh viết Python bình thường, file này tự thêm await và một điểm nghỉ vào
mỗi vòng lặp trước khi chạy. Số dòng được giữ nguyên để báo lỗi đúng chỗ.
"""
import ast
import sys
import time
import traceback

import _cau
import myrobot_sdk

CHO = {"wait", "walk_for", "turn", "sleep"}
_moc = 0.0


async def __nghi__():
    global _moc
    if time.perf_counter() - _moc > 0.015:
        await _cau.nghi()
        _moc = time.perf_counter()


def _ten(goi):
    f = goi.func
    return f.id if isinstance(f, ast.Name) else f.attr if isinstance(f, ast.Attribute) else None


def _ham(cay):
    """Tên các hàm học sinh viết mà bên trong có chờ hoặc có vòng lặp."""
    ham = {n.name: n for n in ast.walk(cay) if isinstance(n, ast.FunctionDef)}
    cho = set(CHO)
    while True:
        them = {t for t, n in ham.items() if t not in cho and any(
            isinstance(c, (ast.While, ast.For)) or isinstance(c, ast.Call) and _ten(c) in cho for c in ast.walk(n))}
        if not them:
            return cho, ham
        cho |= them


class _Doi(ast.NodeTransformer):
    def __init__(self, cho):
        self.cho, self.trong = cho, [True]

    def visit_FunctionDef(self, n):
        bat = n.name in self.cho
        self.trong.append(bat)
        self.generic_visit(n)
        self.trong.pop()
        return ast.copy_location(ast.AsyncFunctionDef(**dict(ast.iter_fields(n))), n) if bat else n

    def visit_Lambda(self, n):
        self.trong.append(False)
        self.generic_visit(n)
        self.trong.pop()
        return n

    def visit_GeneratorExp(self, n):
        # sum(ham(x) for x in ds): có chờ bên trong thì phải tính sẵn thành danh sách, vì sum không nhận bộ sinh bất đồng bộ
        self.generic_visit(n)
        cho = any(isinstance(c, ast.Await) for c in ast.walk(n))
        return ast.copy_location(ast.ListComp(n.elt, n.generators), n) if cho else n

    def visit_Call(self, n):
        self.generic_visit(n)
        return ast.copy_location(ast.Await(n), n) if self.trong[-1] and _ten(n) in self.cho else n

    def _lap(self, n):
        self.generic_visit(n)
        if self.trong[-1]:
            n.body.insert(0, ast.copy_location(ast.Expr(ast.Await(ast.Call(ast.Name("__nghi__", ast.Load()), [], []))), n.body[0]))
        return n

    visit_While = visit_For = _lap


LOI = {
    "NameError": "Tên này chưa được đặt. Kiểm tra lỗi gõ hoặc quên import.",
    "IndentationError": "Sai thụt đầu dòng. Các dòng cùng khối phải thụt vào bằng nhau.",
    "TabError": "Sai thụt đầu dòng: đang trộn dấu Tab với dấu cách.",
    "SyntaxError": "Sai cú pháp. Kiểm tra dấu hai chấm, dấu ngoặc và dấu nháy.",
    "AttributeError": "Không có lệnh hoặc thuộc tính này. Kiểm tra lại tên.",
    "TypeError": "Dùng sai kiểu dữ liệu hoặc sai số lượng giá trị trong ngoặc.",
    "ZeroDivisionError": "Đang chia cho 0.",
    "ModuleNotFoundError": "Không có thư viện này trên web.",
    "KeyError": "Không có khóa này trong dict.",
    "IndexError": "Vị trí nằm ngoài danh sách.",
    "RobotError": "",
    "KhongDuocDung": "Bài của thầy cô chỉ dùng các thư viện math, random, time và myrobot_sdk.",
}


# Bài do người khác soạn: chỉ cho dùng các lệnh thường gặp, để code mẫu không chạm được vào trang web hay tài khoản của người chạy.
THU_VIEN = {"math", "random", "time", "myrobot_sdk"}
CAM = {"eval", "exec", "compile", "open", "getattr", "setattr", "delattr", "globals", "locals", "vars", "input", "breakpoint", "help", "memoryview"}
CAM_TT = {"constructor", "js", "run_js", "to_js", "to_py", "call", "apply", "bind"}


class KhongDuocDung(SyntaxError):
    pass


def _kiem_la(cay):
    def cam(n, ten):
        raise KhongDuocDung(f"Bài này không cho dùng {ten}", ("bai_lam.py", n.lineno, 1, ""))

    def xem(n, t, tt=True):
        if t.startswith("_") and not (not tt and t in ("__khoi__", "__name__", "_")) or tt and (t in CAM_TT or t[:3] in ("gi_", "cr_", "ag_", "tb_", "co_") or t.startswith("f_")) or not tt and t in CAM:
            cam(n, t)

    for n in ast.walk(cay):
        if isinstance(n, ast.Import):
            for a in n.names:
                if a.name not in THU_VIEN:
                    cam(n, f"thư viện {a.name}")
        elif isinstance(n, ast.ImportFrom):
            if n.level or n.module not in THU_VIEN:
                cam(n, f"thư viện {n.module}")
            for a in n.names:
                xem(n, a.name)
        elif isinstance(n, ast.Attribute):
            xem(n, n.attr)
        elif isinstance(n, ast.Name):
            xem(n, n.id, False)
        elif isinstance(n, ast.MatchClass):
            for t in n.kwd_attrs:
                xem(n.cls, t)


def _bao_loi(e):
    ten, dong = type(e).__name__, None
    if isinstance(e, SyntaxError):
        dong, tin = e.lineno, e.msg
    else:
        tin = str(e)
        for k in traceback.extract_tb(e.__traceback__):
            if k.filename == "bai_lam.py":
                dong = k.lineno
    return [dong or 0, ten, tin, LOI.get(ten, "")]


async def chay(ma, la=False):
    """Trả về None khi chạy xong, hoặc [dòng, loại lỗi, nội dung, gợi ý]."""
    global _moc
    try:
        cay = ast.parse(ma, "bai_lam.py")
        if la:
            _kiem_la(cay)
        cho, _ = _ham(cay)
        cay = ast.fix_missing_locations(_Doi(cho).visit(cay))
        lenh = compile(cay, "bai_lam.py", "exec", flags=ast.PyCF_ALLOW_TOP_LEVEL_AWAIT)
        time.sleep = myrobot_sdk.wait
        moi = {"__name__": "__main__", "__nghi__": __nghi__, "__khoi__": _cau.khoi}
        _moc = time.perf_counter()
        kq = eval(lenh, moi)
        if hasattr(kq, "__await__"):
            await kq
    except BaseException as e:
        if "__DUNG__" in str(e):
            return None
        return _bao_loi(e)
    finally:
        sys.stdout.flush()
    return None
