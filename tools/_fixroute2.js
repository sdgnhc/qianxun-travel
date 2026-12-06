const fs=require('fs');
let src=fs.readFileSync('server/pxServer.js','utf8');
const detailBlock = `
/** 前台：攻略详情（按 id）—— 注意：必须注册在所有 /api/travels/xxx 固定路径之后 */
route('GET', '/api/travels/:id', ({ params }) => {
  const travels = qianxunRead('travels');
  const travel = travels.find((t) => t.id === Number(params.id));
  if (!travel) {
    const err = new Error('攻略不存在');
    err.status = 404;
    throw err;
  }
  travel.views += 1;
  qianxunWrite('travels', travels);
  return qianxunTravelWithExtra(travel, qianxunCategoryMap());
});

`;
const marker="/** 分类 */";
if(!src.includes("'/api/travels/:id'")){
  src=src.replace(marker, detailBlock+marker);
}
fs.writeFileSync('server/pxServer.js', src);
console.log('detail route present:', src.includes("'/api/travels/:id'"));
