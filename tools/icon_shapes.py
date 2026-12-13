"""
 * 千寻旅记 · 图标路径展开为填充多边形（开发期脚本，被 build_iconfont.py 调用）
 * 姓名：林润臣  学号：24001010712  时间：2026-12-10
 *
 * 说明：闭合路径直接填充；开放路径 / 圆 / 圆角矩形按描边折成带状多边形（圆形端帽）。
 *
 */
import json
import math
import os
import subprocess

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NODE = os.environ.get("QX_NODE", "node")
STROKE = 1.9
STEPS = 10


def load_icons():
    """读取 tools/icons.js 中的图标 paths（通过 node 导出 JSON，保证与页面源码一致）。"""
    js = """
    const m = require(process.argv[1]);
    process.stdout.write(JSON.stringify(m.QX_ICON_PATHS));
    """
    res = subprocess.run([NODE, "-e", js, os.path.join(ROOT, "tools", "icons.js")], capture_output=True, check=True)
    return json.loads(res.stdout.decode("utf-8"))


def tokens(d):
    return re.findall(r"[A-Za-z]|-?\d*\.?\d+(?:[eE][-+]?\d+)?", d)


import re  # noqa: E402  (放在函数前使用)


def path_to_lines(d):
    """解析 path 指令，返回若干中心线折线（每条为 [(x, y), ...]）与是否闭合。"""
    tk = tokens(d)
    lines = []
    cur = None
    x = y = sx = sy = 0.0
    i = 0

    def num():
        nonlocal i
        v = tk[i]
        i += 1
        return float(v)

    def start(px, py):
        nonlocal cur
        if cur and len(cur[0]) > 1:
            lines.append((cur[0], cur[1]))
        cur = [[[px, py]], False]
        return cur

    def line_to(px, py):
        nonlocal x, y
        cur[0].append([px, py])
        x, y = px, py

    def curve(c1, c2, p, quadratic=False):
        nonlocal x, y
        x0, y0 = x, y
        for k in range(1, STEPS + 1):
            t = k / STEPS
            mt = 1 - t
            if quadratic:
                px = mt * mt * x0 + 2 * mt * t * c1[0] + t * t * p[0]
                py = mt * mt * y0 + 2 * mt * t * c1[1] + t * t * p[1]
            else:
                px = mt**3 * x0 + 3 * mt * mt * t * c1[0] + 3 * mt * t * t * c2[0] + t**3 * p[0]
                py = mt**3 * y0 + 3 * mt * mt * t * c1[1] + 3 * mt * t * t * c2[1] + t**3 * p[1]
            cur[0].append([px, py])
        x, y = p

    while i < len(tk):
        cmd = tk[i]
        if not cmd.isalpha():
            i += 1
            continue
        i += 1
        rel = cmd.islower()
        c = cmd.upper()
        if c == "M":
            px, py = num(), num()
            nx, ny = (x + px, y + py) if rel else (px, py)
            start(nx, ny)
            x, y = nx, ny
            sx, sy = nx, ny
            while i < len(tk) and not tk[i].isalpha():
                a, b = num(), num()
                line_to(x + a if rel else a, y + b if rel else b)
        elif c == "L":
            while i < len(tk) and not tk[i].isalpha():
                a, b = num(), num()
                line_to(x + a if rel else a, y + b if rel else b)
        elif c == "H":
            while i < len(tk) and not tk[i].isalpha():
                a = num()
                line_to(x + a if rel else a, y)
        elif c == "V":
            while i < len(tk) and not tk[i].isalpha():
                a = num()
                line_to(x, y + a if rel else a)
        elif c == "C":
            while i < len(tk) and not tk[i].isalpha():
                a1, b1, a2, b2, a3, b3 = (num() for _ in range(6))
                c1 = (x + a1, y + b1) if rel else (a1, b1)
                c2 = (x + a2, y + b2) if rel else (a2, b2)
                p = (x + a3, y + b3) if rel else (a3, b3)
                curve(c1, c2, p)
        elif c == "Q":
            while i < len(tk) and not tk[i].isalpha():
                a1, b1, a2, b2 = (num() for _ in range(4))
                c1 = (x + a1, y + b1) if rel else (a1, b1)
                p = (x + a2, y + b2) if rel else (a2, b2)
                curve(c1, None, p, quadratic=True)
        elif c == "Z":
            if cur is None:
                continue
            cur[1] = True
            lines.append((cur[0], True))
            cur = None
            cur = None
            x, y = sx, sy
    if cur:
        lines.append((cur[0], cur[1]))
    return [l for l in lines if len(l[0]) > 1]


def capsule(line, w, closed=False):
    r = w / 2.0
    pts = [list(p) for p in line]
    if closed and pts[0] == pts[-1]:
        pts = pts[:-1]
    n = len(pts)
    if n < 2 and not closed:
        return []
    if closed:
        outer, inner = [], []
        for k in range(n):
            prev = pts[(k - 1) % n]
            nxt = pts[(k + 1) % n]
            tx, ty = nxt[0] - prev[0], nxt[1] - prev[1]
            tl = math.hypot(tx, ty) or 1
            tx, ty = tx / tl, ty / tl
            outer.append([pts[k][0] - ty * r, pts[k][1] + tx * r])
            inner.append([pts[k][0] + ty * r, pts[k][1] - tx * r])
        return [outer, inner[::-1]]
    left, right = [], []
    for k in range(n):
        prev = pts[k - 1] if k > 0 else pts[k]
        nxt = pts[k + 1] if k + 1 < n else pts[k]
        tx, ty = nxt[0] - prev[0], nxt[1] - prev[1]
        tl = math.hypot(tx, ty) or 1
        tx, ty = tx / tl, ty / tl
        left.append([pts[k][0] - ty * r, pts[k][1] + tx * r])
        right.append([pts[k][0] + ty * r, pts[k][1] - tx * r])

    def cap(c, a0):
        out = []
        for k in range(STEPS + 1):
            a = a0 + math.pi * k / STEPS
            out.append([c[0] + r * math.cos(a), c[1] + r * math.sin(a)])
        return out

    a_start = math.atan2(pts[0][1] - pts[1][1], pts[0][0] - pts[1][0])
    a_end = math.atan2(pts[-1][1] - pts[-2][1], pts[-1][0] - pts[-2][0])
    poly = cap(pts[-1], a_end - math.pi / 2) + right[::-1] + cap(pts[0], a_start + math.pi / 2) + left
    return [poly]


def circle_poly(cx, cy, r, n=48):
    return [[cx + r * math.cos(2 * math.pi * k / n), cy + r * math.sin(2 * math.pi * k / n)] for k in range(n)]


def rect_poly(x, y, w, h, rx=0):
    if not rx:
        return [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]
    pts = []
    for cx, cy, a0 in ((x + w - rx, y + rx, -math.pi / 2), (x + w - rx, y + h - rx, 0), (x + rx, y + h - rx, math.pi / 2), (x + rx, y + rx, math.pi)):
        for k in range(9):
            a = a0 + math.pi / 2 * k / 8
            pts.append([cx + rx * math.cos(a), cy + rx * math.sin(a)])
    return pts


def shapes_of(fragments):
    """把 SVG 片段展开成填充多边形（单方向即可，绕向在写字体时统一处理）。"""
    out = []
    for frag in fragments:
        if frag.startswith("<circle"):
            g = lambda k, d=0.0: float((re.search(k + r'="(-?[\d.]+)"', frag) or [0, d])[1])
            out.append(circle_poly(g("cx"), g("cy"), g("r")))
            continue
        if frag.startswith("<rect"):
            g = lambda k, d=0.0: float((re.search(k + r'="(-?[\d.]+)"', frag) or [0, d])[1])
            out.append(rect_poly(g("x"), g("y"), g("width"), g("height"), g("rx")))
            continue
        m = re.search(r'd="([^"]+)"', frag)
        if not m:
            continue
        fill_path = "fill" in frag
        for line, closed in path_to_lines(m.group(1)):
            if fill_path and closed:
                out.append([list(p) for p in line[:-1]] if line[0] == line[-1] else [list(p) for p in line])
            else:
                out.extend(capsule(line, STROKE, closed=closed))
    return out


def all_shapes():
    return {name: shapes_of(frags) for name, frags in load_icons().items()}
