const fs=require('fs');
let s=fs.readFileSync('public/assistant.html','utf8');
s=s.replace("${'\\\\n'}",'<br>');
fs.writeFileSync('public/assistant.html',s);
console.log(s.includes("${'"));
