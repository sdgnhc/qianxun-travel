const fs=require('fs');
const b=require('./buildIconfont.js');
const polys=b.polygonsOf(b.ICONS.home);
const svg=['<svg xmlns="http://www.w3.org/2000/svg" width="700" height="700" viewBox="0 0 700 700"><rect width="700" height="700" fill="#fff"/>'];
polys.forEach(p=>{ svg.push(`<path d="M${p.map(([x,y])=>x+' '+y).join('L')}Z" fill="#0f766e" fill-rule="nonzero"/>`); });
svg.push('</svg>');
fs.writeFileSync('docs/_home.svg', svg.join('\n'));
console.log('polys', polys.length, polys.map(p=>p.length));

