const fs=require('fs');
let s=fs.readFileSync('tools/buildIcons.js','utf8');
s=s.replace("const { parseSVG } = require('./svgToPolys.js');","const { QX_ICON_PATHS } = require('./icons.js');\nconst { parseSVG } = require('./svgToPolys.js');");
s=s.replace("const ICONS = {","const ICONS = QX_ICON_PATHS;\nconst ICONS_UNUSED = {");
fs.writeFileSync('tools/buildIcons.js', s);
console.log('patched buildIcons');
