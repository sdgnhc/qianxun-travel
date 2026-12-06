const fs=require('fs');
const p=fs.readFileSync('public/fonts/qianxun-iconfont.ttf');
const num=p.readUInt16BE(4); const dp={};
for(let i=0;i<num;i++){const o=12+16*i;dp[p.toString('latin1',o,o+4)]={o:p.readUInt32BE(o+8),len:p.readUInt32BE(o+12)};}
const u=fs.readFileSync('public/fonts/_test-B.ttf');
const num2=u.readUInt16BE(4); const du={};
for(let i=0;i<num2;i++){const o=12+16*i;du[u.toString('latin1',o,o+4)]={o:u.readUInt32BE(o+8),len:u.readUInt32BE(o+12)};}
for(const k of ['head','hhea','maxp','post']){
  const a=p.slice(dp[k].o, dp[k].o+dp[k].len);
  const b=u.slice(du[k].o, du[k].o+du[k].len);
  let diff=[]; for(let i=0;i<a.length;i++){ if(a[i]!==b[i]) diff.push(i+':'+a[i]+'vs'+b[i]); }
  console.log(k, 'lenP',a.length,'lenU',b.length, diff.slice(0,20).join(' | '));
}
