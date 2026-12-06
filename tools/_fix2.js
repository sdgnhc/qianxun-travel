const fs=require('fs');
const d=fs.readFileSync('data/users.json','utf8');
const u=JSON.parse(d);
u.forEach((x,i)=>{ x.avatar='images/avatar-'+((i%4)+1)+'.svg'; });
fs.writeFileSync('data/users.json', JSON.stringify(u,null,2)+'\n');
console.log(u.map(x=>x.avatar).join(','));
