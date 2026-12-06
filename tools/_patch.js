import re
p='tools/buildImages.js'
s=open(p,encoding='utf-8').read()
s=re.sub(r"ia \+= '<rect x=\"60\" y=\"8\d\d\".*\n","",s)
s=s.replace("fore: '#2c4251'","fore: '#3f6278'").replace("fore: '#5a3417'","fore: '#7a5330'").replace("fore: '#1d5b6e'","fore: '#2f7a90'").replace("fore: '#6b3a1e'","fore: '#8a5a35'").replace("fore: '#28473a'","fore: '#3c6b52'").replace("fore: '#4a3a30'","fore: '#6b5546'").replace("fore: '#2f5a3a'","fore: '#4a7a52'").replace("fore: '#4b3a27'","fore: '#6f5a3c'").replace("fore: '#1e5466'","fore: '#2f7183'").replace("fore: '#3a3430'","fore: '#5c5349'").replace("fore: '#4f4334'","fore: '#73634b'").replace("fore: '#26414f'","fore: '#3b6474'")
open(p,'w',encoding='utf-8').write(s)
print('patched')
