import fs from 'node:fs';
const read=name=>fs.readFileSync(name,'utf8');
let html=read('index.html').replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+read('style.css')+'</style>');
// Keep both notices with redistributions of the standalone application.
html=html.replace('<html lang="zh-CN">',()=>'<html lang="zh-CN">\n<!--\n'+read('LICENSE')+'\n'+read('NOTICE.md')+'\n-->\n');
// Inline scripts run at the end of body, after their DOM elements are available.
html=html.replace(/<script defer src="(?:core|demo|app)\.js"><\/script>/g,'');
const scripts=['core.js','demo.js','app.js'].map(name=>'<script>'+read(name).replace(/<\/script/gi,'<\\/script')+'</script>').join('\n');
html=html.replace('</body>',()=>scripts+'</body>');
html=html.replace(/href="(examples\/[^"]+\.csv)" download/g,(_,name)=>'href="data:text/csv;charset=utf-8,'+encodeURIComponent(read(name))+'" download="'+name.split('/').pop()+'"');
fs.mkdirSync('dist',{recursive:true});
fs.writeFileSync('dist/FlipScope.html',html);
console.log('Generated dist/FlipScope.html ('+Buffer.byteLength(html)+' bytes)');
