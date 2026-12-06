import re
p='tools/icon_shapes.py'
s=open(p,encoding='utf-8').read()
s=s.replace("        cur = ([[px, py]], False)\n        return cur","        cur = [[[px, py]], False]\n        return cur")
s=s.replace("        elif c == \"Z\":\n            cur[1] = True\n            lines.append(cur)","        elif c == \"Z\":\n            if cur is None:\n                continue\n            cur[1] = True\n            lines.append((cur[0], True))\n            cur = None")
s=s.replace("    if cur:\n        lines.append(cur)\n    return [l for l in lines if len(l[0]) > 1]","    if cur:\n        lines.append((cur[0], cur[1]))\n    return [l for l in lines if len(l[0]) > 1]")
s=s.replace("        if cur and len(cur[0]) > 1:\n            lines.append(cur)","        if cur and len(cur[0]) > 1:\n            lines.append((cur[0], cur[1]))")
open(p,'w',encoding='utf-8').write(s)
print('fixed')
