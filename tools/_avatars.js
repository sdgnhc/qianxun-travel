const fs=require('fs');
const av=['#0f766e','#e8590c','#1d4ed8','#7c3aed'];
for(let i=1;i<=4;i+=1){
  const c=av[i-1];
  const svg='<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120"><defs><linearGradient id="g'+i+'" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="'+c+'" stop-opacity="0.95"/><stop offset="1" stop-color="'+c+'" stop-opacity="0.65"/></linearGradient></defs><rect width="120" height="120" rx="60" fill="url(#g'+i+')"/><circle cx="60" cy="46" r="19" fill="#fff" opacity="0.95"/><path d="M24 112c4-22 18-34 36-34s32 12 36 34z" fill="#fff" opacity="0.95"/></svg>';
  fs.writeFileSync('public/images/avatar-'+i+'.svg', svg);
}
console.log('avatars ok');
