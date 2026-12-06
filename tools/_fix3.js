const fs=require('fs');
let s=fs.readFileSync('public/login.html','utf8');
s=s.replace(/\$\{'<img class="qx-ico" src="(images\/icon-[a-z]+\.svg)" alt="">'\}/g,'<img class="qx-ico" src="$1" alt="">');
fs.writeFileSync('public/login.html',s);
console.log(s.includes("${'<img"));
