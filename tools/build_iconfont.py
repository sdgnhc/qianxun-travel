"""
 * 千寻旅记 · iconfont 字体构建（开发期脚本，需 fontTools）
 * 姓名：林润臣  学号：24001010712  时间：2026-12-10
 *
 * 说明：把 tools/icons.js 中的手工描边路径展开为填充轮廓，写成 TrueType 图标字体，
运行结果为 public/fonts/qianxun-iconfont.ttf 与 public/css/qianxun-iconfont.css，
浏览器运行时只加载字体文件，不依赖 Python。
 *
 */
import json
import os
import re
import sys

from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "tools"))

import icon_shapes  # noqa: E402  本地模块：读取图标定义并展开成填充多边形

EM = 1000
PAD = 40
FONT_DIR = os.path.join(ROOT, "public", "fonts")
IMG_DIR = os.path.join(ROOT, "public", "images")
CSS_PATH = os.path.join(ROOT, "public", "css", "qianxun-iconfont.css")



def signed_area(poly):
    a = 0.0
    for i in range(len(poly)):
        x1, y1 = poly[i]
        x2, y2 = poly[(i + 1) % len(poly)]
        a += x1 * y2 - x2 * y1
    return a / 2.0


def normalize_winding(polys):
    """按“面积从大到小”排列轮廓，并统一绕向：外轮廓顺时针、孔洞逆时针（TrueType 非零环绕）。"""
    items = sorted(polys, key=lambda p: -abs(signed_area(p)))
    out = []
    for poly in items:
        area = signed_area(poly)
        if area > 0:
            poly = list(reversed(poly))
        out.append(poly)
    return out

def main():
    icons = icon_shapes.all_shapes()  # {name: [poly, ...]}（24 网格坐标，y 向下）
    names = list(icons.keys())
    codes = {name: 0xE001 + i for i, name in enumerate(names)}

    fb = FontBuilder(EM, isTTF=True)
    glyph_order = [".notdef"] + names
    fb.setupGlyphOrder(glyph_order)
    fb.setupCharacterMap({codes[name]: name for name in names})

    glyphs = {}
    metrics = {}
    for name in names:
        pen = TTGlyphPen(None)
        for poly in normalize_winding(icons[name]):
            pts = []
            for x, y in poly:
                X = (x / 24.0) * 600 + 200
                Y = 900 - (y / 24.0) * 600
                pts.append((round(X), round(Y)))
            if len(pts) < 3:
                continue
            pen.moveTo(pts[0])
            for p in pts[1:]:
                pen.lineTo(p)
            pen.closePath()
        glyphs[name] = pen.glyph()
        metrics[name] = (720, 0)
    glyphs[".notdef"] = TTGlyphPen(None).glyph()
    metrics[".notdef"] = (720, 0)

    fb.setupGlyf(glyphs)
    fb.setupHorizontalMetrics(metrics)
    fb.setupHorizontalHeader(ascent=880, descent=-120)
    fb.setupNameTable({
        "familyName": "QianxunTravel",
        "styleName": "Regular",
        "uniqueFontIdentifier": "QianxunTravel-Regular-2026",
        "fullName": "QianxunTravel Regular",
        "psName": "QianxunTravel-Regular",
        "version": "Version 1.0",
        "copyright": "Copyright 2026 Qianxun Travel Project. Self-made icon glyphs.",
    })
    fb.setupOS2(sTypoAscender=880, sTypoDescender=-120, usWinAscent=880, usWinDescent=120)
    fb.setupPost()
    os.makedirs(FONT_DIR, exist_ok=True)
    fb.save(os.path.join(FONT_DIR, "qianxun-iconfont.ttf"))

    # 同步生成 SVG 图片（单色，currentColor 由 CSS 决定；这里写入主题色）
    os.makedirs(IMG_DIR, exist_ok=True)
    for name, icon in icon_shapes.load_icons().items():
        body = "".join(icon)
        body = body.replace('stroke="currentColor"', 'stroke="#0f766e"').replace('fill="none"', 'fill="none"')
        svg = (
            '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" '
            'stroke="#0f766e" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'
            + body
            + "</svg>"
        )
        with open(os.path.join(IMG_DIR, f"icon-{name}.svg"), "w", encoding="utf-8") as f:
            f.write(svg)

    classes = "\n".join(
        f'.qx-icon-{name}:before {{ content: "\\{codes[name]:04x}"; }}' for name in names
    )
    css = (
        "@font-face {\n"
        '  font-family: "qx-iconfont";\n'
        '  src: url("../fonts/qianxun-iconfont.ttf") format("truetype");\n'
        "  font-weight: normal;\n"
        "  font-style: normal;\n"
        "  font-display: block;\n"
        "}\n"
        '.qx-icon, .qx-icon:before, [class*="qx-icon-"] { font-family: "qx-iconfont"; font-style: normal; font-weight: normal; -webkit-font-smoothing: antialiased; font-variant: normal; }\n'
        ".qx-icon { display: inline-block; line-height: 1; }\n"
        f"{classes}\n"
    )
    with open(CSS_PATH, "w", encoding="utf-8") as f:
        f.write(css)
    print("font written:", os.path.join(FONT_DIR, "qianxun-iconfont.ttf"), "glyphs:", len(names))
    print(json.dumps(codes, ensure_ascii=False))


if __name__ == "__main__":
    main()
