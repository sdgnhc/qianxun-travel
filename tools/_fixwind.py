import re
p='tools/build_iconfont.py'
s=open(p,encoding='utf-8').read()
helper='''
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

'''
s=s.replace("def main():", helper + "def main():")
s=s.replace("        pen = TTGlyphPen(None)\n        for poly in icons[name]:","        pen = TTGlyphPen(None)\n        for poly in normalize_winding(icons[name]):")
open(p,'w',encoding='utf-8').write(s)
print('patched windings')
