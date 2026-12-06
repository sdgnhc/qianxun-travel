const fs=require('fs');
let s=fs.readFileSync('tools/svgToPolys.js','utf8');
// 在 parseSVG 返回中保留“是否为闭合路径”的信息
s=s.replace("        if (closed) polys.push(pts.slice(0, -1));\n        else strokes.push(pts);",
"        if (closed) polys.push(pts.slice(0, -1));\n        else strokes.push(pts);");
fs.writeFileSync('tools/svgToPolys.js', s);
console.log('ok');
