"""
 * 千寻旅记 · 图标轮廓提取实验脚本（保留开发过程记录，非构建必需）
 * 姓名：林润臣  学号：24001010712  时间：2026-12-10
 *
 * 说明：尝试用扫描线 + 轮廓追踪把图标转成字形，最终采用 tools/build_iconfont.py 方案；保留此文件用于说明开发过程。
 *
 */
import json
import os
import subprocess

import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NODE = os.environ.get("QX_NODE", "node")
DESIGN = 640
SUP = 4
S = DESIGN * SUP
EM = 600
PAD = 40
COLOR = "#0f766e"


def load_icons():
    script = (
        "const lib=require(process.argv[1]);"
        "const out={};"
        "Object.entries(lib.QX_ICONS).forEach(([k,v])=>{out[k]={fill:v.fill,hole:v.hole||[]}});"
        "process.stdout.write(JSON.stringify(out));"
    )
    js_path = os.path.join(ROOT, "public", "js", "qianxun-icons.js")
    res = subprocess.run([NODE, "-e", script, js_path], capture_output=True, check=True)
    return json.loads(res.stdout.decode("utf-8"))


def scan_row_spans(shapes):
    spans = []
    for pts in shapes:
        arr = np.array(pts, dtype=np.float64)
        x0, y0 = arr[:, 0], arr[:, 1]
        x1, y1 = np.roll(x0, -1), np.roll(y0, -1)
        lo = int(max(0, np.floor(min(y0.min(), y1.min()) * SUP)))
        hi = int(min(S - 1, np.ceil(max(y0.max(), y1.max()) * SUP)))
        if hi < lo:
            continue
        for r in range(lo, hi + 1):
            Y = (r + 0.5) / SUP
            xs = []
            for i in range(len(x0)):
                if (y0[i] <= Y < y1[i]) or (y1[i] <= Y < y0[i]):
                    t = (Y - y0[i]) / (y1[i] - y0[i])
                    xs.append(x0[i] + t * (x1[i] - x0[i]))
            if len(xs) < 2:
                continue
            xs.sort()
            row = []
            for a, b in zip(xs[0::2], xs[1::2]):
                row.append((a, b))
            spans.append((r, row))
    return spans


def spans_to_grid(spans):
    grid = np.zeros((S, S), dtype=bool)
    for r, row in spans:
        for a, b in row:
            c0 = int(max(0, round(a * SUP)))
            c1 = int(min(S - 1, round(b * SUP)))
            grid[r, c0:c1 + 1] = True
    return grid


def trace_loops(grid):
    """对二值栅格做轮廓追踪：返回像素坐标列表的列表。"""
    # 每个像素块用“上、右、下、左”四条边描述；同一条边若两侧状态不同，就是轮廓边
    # 这里用顶点集合与半边（half-edge）遍历保证每条轮廓闭合。
    H, W = grid.shape
    left_h = {}   # (x, y) -> (x, y-1)/(x, y+1)
    edges = []
    for y in range(H):
        row = grid[y]
        if not row.any():
            continue
        xs = np.flatnonzero(row)
        # 找连续段
        breaks = np.flatnonzero(np.diff(xs) > 1)
        starts = np.concatenate(([0], breaks + 1))
        ends = np.concatenate((breaks, [xs.size - 1]))
        for s, e in zip(starts, ends):
            x0 = int(xs[s])
            x1 = int(xs[e]) + 1
            edges.append(("H", x0, x1, y))        # 上边，从左到右（内部在下）
            edges.append(("H", x1, x0, y + 1))    # 下边，从右到左
            edges.append(("V", y, y + 1, x0))     # 左边，从上到下
            edges.append(("V", y + 1, y, x1))     # 右边，从下到上
    void = left_h
    void = edges
    seg_start = {}
    for kind, a, b, c in edges:
        if kind == "H":
            seg_start.setdefault((a, c), []).append((b, c))
        else:
            seg_start.setdefault((c, a), []).append((c, b))
    loops = []
    used = set()
    for kind, a, b, c in edges:
        start = (a, c) if kind == "H" else (c, a)
        end = (b, c) if kind == "H" else (c, b)
        if (start, end) in used:
            continue
        loop = [start]
        cur, nxt = start, end
        while True:
            used.add((cur, nxt))
            loop.append(nxt)
            cur = nxt
            cands = [q for q in seg_start.get(cur, []) if (cur, q) not in used]
            if not cands:
                break
            nxt = cands[0]
            if nxt == start:
                break
        if len(loop) >= 4:
            loops.append(loop)
    return loops


def rdp(points, eps):
    pts = np.array(points, dtype=np.float64)
    n = len(pts)
    keep = np.zeros(n, dtype=bool)
    keep[0] = keep[-1] = True
    stack = [(0, n - 1)]
    while stack:
        i, j = stack.pop()
        if j <= i + 1:
            continue
        a, b = pts[i], pts[j]
        seg = b - a
        norm = np.hypot(*seg)
        if norm < 1e-9:
            d = np.hypot(*(pts[i + 1:j] - a).T)
        else:
            d = np.abs(seg[0] * (pts[i + 1:j, 1] - a[1]) - seg[1] * (pts[i + 1:j, 0] - a[0])) / norm
        k = int(np.argmax(d))
        if d[k] > eps:
            keep[i + 1 + k] = True
            stack.append((i, i + 1 + k))
            stack.append((i + 1 + k, j))
    return pts[keep]


def loops_to_polys(loops, eps=0.9):
    polys = []
    for loop in loops:
        pts = [(float(x), float(y)) for x, y in loop]
        if pts[0] == pts[-1]:
            pts = pts[:-1]
        if len(pts) < 3:
            continue
        # 闭合环：以最左上的点为起点切开，分别简化两段
        m = int(np.argmin([x * 10 + y for x, y in pts]))
        pts = pts[m:] + pts[:m] + [pts[m]]
        simp = rdp(pts, eps)
        simp = simp[:-1]
        if len(simp) < 3:
            continue
        em = [(float(x) / S * EM + PAD, EM + PAD - float(y) / S * EM) for x, y in simp]
        polys.append(em)
    return polys


def main():
    icons = load_icons()
    out_dir = os.path.join(ROOT, "public", "images")
    os.makedirs(out_dir, exist_ok=True)
    glyphs = {}
    for name, icon in icons.items():
        shapes = list(icon["fill"]) + list(icon["hole"])
        spans = scan_row_spans(shapes)
        grid = spans_to_grid(spans)
        loops = trace_loops(grid)
        polys = loops_to_polys(loops)
        glyphs[name] = [[(round(x, 1), round(y, 1)) for x, y in p] for p in polys]
        d = " ".join("M" + " L".join(f"{x:.1f} {y:.1f}" for x, y in p) + " Z" for p in glyphs[name])
        svg = (
            '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="-40 -40 680 680">'
            f'<path fill="{COLOR}" fill-rule="nonzero" d="{d}"/></svg>'
        )
        with open(os.path.join(out_dir, f"icon-{name}.svg"), "w", encoding="utf-8") as f:
            f.write(svg)
        print(name, len(polys), [len(p) for p in polys][:8])
    with open(os.path.join(ROOT, "public", "fonts", "icon-glyphs.json"), "w", encoding="utf-8") as f:
        json.dump(glyphs, f, ensure_ascii=False)


if __name__ == "__main__":
    main()
