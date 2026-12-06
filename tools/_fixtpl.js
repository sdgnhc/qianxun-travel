const fs=require('fs');
let t=fs.readFileSync('docs/_admin-template.html','utf8');
// 在脚本标签之前插入弹窗
t=t.replace('  <script src="../js/qianxun-common.js"></script>',
'  <!-- 通用弹窗：新增 / 编辑表单 -->\n' +
'  <div class="qx-modal" id="qx-modal">\n' +
'    <div class="qx-modal__box">\n' +
'      <h3>编辑</h3>\n' +
'      <form novalidate></form>\n' +
'      <div class="qx-modal__foot">\n' +
'        <button class="qx-btn qx-btn--ghost qx-modal__cancel" type="button">取消</button>\n' +
'        <button class="qx-btn qx-modal__save" type="button" id="qx-modal-save">保存</button>\n' +
'      </div>\n' +
'    </div>\n' +
'  </div>\n\n' +
'  <script src="../js/qianxun-common.js"></script>');
fs.writeFileSync('docs/_admin-template.html', t);
console.log('inserted', (t.match(/qx-modal"/g)||[]).length);
