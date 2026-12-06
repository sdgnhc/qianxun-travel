const fs=require('fs');
const b=require('./buildIconfont.js');
const out=[]; const colors={};
const pal=['#0f766e','#0d9488','#14b8a6','#115e59','#1d4ed8','#7c3aed'];
let i=0;
for(const [name,icon] of Object.entries(b.ICONS)){
  const polys=b.polygonsOf(icon);
  const d=polys.map(p=>'M'+p.map(([x,y])=>x+' '+y).join('L')+'Z').join(' ');
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 680" width="680" height="680"><path fill="${pal[i%pal.length]}" fill-rule="nonzero" d="${d}"/></svg>`;
  fs.writeFileSync('public/images/icon-'+name+'.svg', svg);
  i++;
}
console.log('wrote', i);

