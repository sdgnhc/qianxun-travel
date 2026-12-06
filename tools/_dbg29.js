const fs=require('fs');
const f=fs.readFileSync('public/fonts/qianxun-iconfont.ttf');
const n=f.readUInt16BE(4); const t={};
for(let i=0;i<n;i++){const o=12+16*i;const tag=f.toString('latin1',o,o+4);if(['head','maxp','hhea','hmtx'].includes(tag))t[tag]=f.slice(f.readUInt32BE(o+8), f.readUInt32BE(o+8)+f.readUInt32BE(o+12));}
console.log('P head', t.head.toString('hex'), 'maxp', t.maxp.toString('hex'), 'hhea', t.hhea.toString('hex'));
