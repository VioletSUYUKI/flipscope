'use strict';
const C=FlipCore, $=id=>document.getElementById(id), E=C.escapeHtml;
const words={
 zh:{
 title:'模型对比',import:'导入对比',export:'导出报告 ↗',exportTitle:'导出报告',download:'下载离线 HTML',byClass:'类别变化',pickClass:'点击真实类别筛选，右侧数字为净纠正数',examples:'样本检查',regressed:'新增错误',corrected:'已纠正',bothWrong:'均错误',bothRight:'均正确',all:'全部',
 demo:'载入示例',format:'两份 UTF-8 CSV 都需包含 id、truth、pred 三列，可添加 image 列指定相对于图片目录的路径。每个样本在每份表中出现一次。',fileA:'A · 基线预测 CSV',fileB:'B · 新版预测 CSV',images:'图片目录（可选）',compare:'开始对比',exportHelp:'报告包含全部配对样本的统计，以及你勾选的样本和可用缩略图。选中的缩略图会保存在报告文件内。',demoName:'示例数据 / UCI 手写数字',custom:'自定义数据',baseModel:'最近类中心',nextModel:'最近邻',pair:'配对样本',total:'同一测试集上的预测',acc:'准确率变化',pp:'个百分点',before:'旧版',after:'新版',fixedHelp:'旧版错误 → 新版正确',regHelp:'旧版正确 → 新版错误',search:'按样本 ID 搜索',actual:'真实类别',noImage:'无匹配图片',emptyList:'没有符合条件的样本。',select:'选入报告',chosen:'已选样本',errFiles:'请选择两份 CSV。',working:'处理中…',unknown:'读取失败',classLabel:'类别',samples:'样本',outcome:'结果',full:'全数据集统计',notice:'关闭本页后，导入的数据不会保留。',saved:'报告已生成',maxPick:'每份报告最多选择 100 个样本。',exportFail:'报告生成失败，请重试。',dataSource:'示例数据来源',metricRange:'A → B',quotes:'CSV 引号格式错误',empty:'CSV 没有数据行',headerDup:'表头包含重复列',header:'缺少必需列',width:'本行列数与表头不符',blank:'必需字段为空',duplicate:'本表含重复 ID',unpaired:'此 ID 在另一份表中缺失',truth:'两表真实标签不一致',reveal:'显示',sum:'共',hintCheck:'单击缩略图旁的复选框将此样本选入报告。'
 },en:{
 title:'Model comparison',import:'Import runs',export:'Export report ↗',exportTitle:'Export report',download:'Download offline HTML',byClass:'Change by class',pickClass:'Filter by ground truth. The number shows net fixes.',examples:'Sample inspector',regressed:'Regressions',corrected:'Fixes',bothWrong:'Both wrong',bothRight:'Both correct',all:'All',
 demo:'Load demo',format:'Each UTF-8 CSV needs id, truth and pred. Add an optional image path relative to the image folder. Each ID must occur once in each run.',fileA:'A · Baseline CSV',fileB:'B · Candidate CSV',images:'Image folder (optional)',compare:'Compare runs',exportHelp:'The report contains statistics for all matched samples and the examples you select. Available thumbnails are embedded in the report file.',demoName:'DEMO / UCI OPTICAL DIGITS',custom:'IMPORTED DATA',baseModel:'Nearest centroid',nextModel:'Nearest neighbour',pair:'Matched samples',total:'Paired on the same test set',acc:'Accuracy change',pp:'percentage points',before:'Baseline',after:'Candidate',fixedHelp:'Incorrect → correct',regHelp:'Correct → incorrect',search:'Search sample ID',actual:'Ground truth',noImage:'No matching image',emptyList:'No samples match these filters.',select:'Include in report',chosen:'Selected examples',errFiles:'Choose both CSV files.',working:'Working…',unknown:'Could not read file',classLabel:'Class',samples:'samples',outcome:'Outcome',full:'Full dataset',notice:'Imported data is kept only in this tab.',saved:'Report created',maxPick:'Select up to 100 examples per report.',exportFail:'Could not generate the report. Please retry.',dataSource:'Demo data',metricRange:'A → B',quotes:'Malformed CSV quotes',empty:'CSV has no data rows',headerDup:'Duplicate column names',header:'Missing required column',width:'Row length differs from header',blank:'Empty required field',duplicate:'Duplicate sample ID in this file',unpaired:'ID missing from the other file',truth:'Ground truth differs between runs',reveal:'Showing',sum:'of',hintCheck:'Use the checkbox on an image to include it in the report.'
 }};
let lang=navigator.language.toLowerCase().startsWith('zh')?'zh':'en';
const t=k=>words[lang][k]||k, fmt=n=>n.toLocaleString(lang), percent=x=>(100*x).toFixed(2)+'%', signed=x=>(x>0?'+':'')+x;
const S={rows:[],selected:new Set(),scope:'regressed',cls:null,query:'',page:0,isDemo:true,names:[],stats:null,images:()=>undefined};
let liveURLs=[], exportBusy=false;
const pageSize=12;
function strings(){
 document.documentElement.lang=lang==='zh'?'zh-CN':'en';
 document.querySelectorAll('[data-t]').forEach(el=>el.textContent=t(el.dataset.t));
 $('language').textContent=lang==='zh'?'EN':'中文';$('search').placeholder=t('search');$('search').setAttribute('aria-label',t('search'));
}
function reset(rows,isDemo,names=[],images=()=>undefined){
 S.rows=rows;S.isDemo=isDemo;S.names=names;S.images=images;S.stats=C.summarize(rows);
 S.selected.clear();S.scope=C.groups.find(k=>S.stats.totals[k]>0)||'all';S.cls=null;S.query='';S.page=0;$('search').value='';render();
}
function demo(){reset(FLIP_DEMO.map(([id,y,a,b,pixels])=>({id:'#'+id,truth:String(y),a:String(a),b:String(b),pixels})),true);}
function names(){return S.isDemo?[t('baseModel'),t('nextModel')]:S.names;}
function metric(title,value,note,cls=''){return '<div class="metric '+cls+'"><span>'+E(title)+'</span><strong>'+E(value)+'</strong><small>'+E(note)+'</small></div>';}
function render(){
 strings();const {totals,n,accA,accB,classes}=S.stats;
 $('dataset').textContent=t(S.isDemo?'demoName':'custom');$('models').textContent='A · '+names()[0]+'　→　B · '+names()[1];
 const delta=(totals.corrected-totals.regressed)*100/n;
 $('metrics').innerHTML=metric(t('pair'),fmt(n),t('total'))+metric(t('acc')+' ('+(lang==='zh'?'百分点':'pp')+')',(delta>0?'+':'')+delta.toFixed(2),percent(accA)+' → '+percent(accB))+metric(t('corrected'),fmt(totals.corrected),t('fixedHelp'),'good')+metric(t('regressed'),fmt(totals.regressed),t('regHelp'),'bad');
 $('classCount').textContent=String(classes.size);
 const ordered=[...classes].sort((a,b)=>a[0].localeCompare(b[0],lang,{numeric:true}));
 const max=ordered.reduce((m,[,c])=>Math.max(m,c.corrected,c.regressed),1);
 $('classList').innerHTML=ordered.map(([k,c])=>'<button class="classrow '+(k===S.cls?'active':'')+'" aria-pressed="'+(k===S.cls)+'" data-class="'+E(k)+'" title="'+E(t('regressed')+': '+c.regressed+' · '+t('corrected')+': '+c.corrected)+'"><span>'+E(k)+'</span><i style="width:'+100*c.regressed/max+'%"></i><i style="width:'+100*c.corrected/max+'%"></i><b>'+signed(c.corrected-c.regressed)+'</b></button>').join('');
 $('credit').innerHTML=S.isDemo?t('dataSource')+' · <a href="https://doi.org/10.24432/C50P49" target="_blank" rel="noreferrer">E. Alpaydin &amp; C. Kaynak / UCI</a> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a>':E(t('notice'));
 $('tabs').innerHTML=[...C.groups,'all'].map(k=>'<button class="tab" aria-pressed="'+(S.scope===k)+'" data-key="'+k+'">'+E(t(k))+' '+fmt(k==='all'?n:totals[k])+'</button>').join('');
 $('classFilter').hidden=S.cls===null;$('classFilter').textContent=t('classLabel')+' '+S.cls+' ×';gallery();
}
function drawDigit(canvas,pixels) {
 const raw=atob(pixels);canvas.width=canvas.height=8;const ctx=canvas.getContext('2d'),data=ctx.createImageData(8,8);
 for(let i=0;i<64;i++){const d=raw.charCodeAt(i)/16;data.data.set([26,55,45,Math.round(d*255)],i*4);}ctx.putImageData(data,0,0);
}
function revoke(){for(const url of liveURLs) URL.revokeObjectURL(url);liveURLs=[];}
function imageFile(r){const f=r.image&&S.images(r.image);return f&&/\.(png|jpe?g|jfif|webp|gif|bmp|avif)$/i.test(f.name)?f:null;}
function gallery(){
 revoke();const filtered=S.rows.filter(r=>(S.scope==='all'||C.group(r)===S.scope)&&(S.cls===null||r.truth===S.cls)&&r.id.toLowerCase().includes(S.query.toLowerCase()));
 const pages=Math.ceil(filtered.length/pageSize);S.page=Math.max(0,Math.min(S.page,pages-1));
 const slice=filtered.slice(S.page*pageSize,(S.page+1)*pageSize);$('resultCount').textContent=fmt(filtered.length)+' '+t('samples');
 $('gallery').innerHTML=slice.map(r=>'<article class="sample"><figure><span class="placeholder">'+t('noImage')+'</span><label class="pick" title="'+E(t('select'))+'"><input type="checkbox" data-pick="'+E(r.id)+'" aria-label="'+E(t('select')+' '+r.id)+'" '+(S.selected.has(r.id)?'checked':'')+'></label></figure><div class="sampleBody"><div class="sampleId">'+E(r.id)+'</div><p>'+E(t('actual')+' · '+r.truth)+'</p><div class="model"><span class="'+(r.a!==r.truth?'miss':'')+'">A '+E(r.a)+'</span> → <span class="'+(r.b!==r.truth?'miss':'')+'">B '+E(r.b)+'</span></div></div></article>').join('')||'<p class="empty">'+t('emptyList')+'</p>';
 [...$('gallery').querySelectorAll('.placeholder')].forEach((el,i)=>{
  const r=slice[i];if(r.pixels){const canvas=document.createElement('canvas');drawDigit(canvas,r.pixels);canvas.setAttribute('aria-label',t('actual')+' '+r.truth);el.replaceWith(canvas);}
  else {const f=imageFile(r);if(f){const img=new Image(),url=URL.createObjectURL(f);liveURLs.push(url);img.alt=r.id;img.onerror=()=>img.replaceWith(el);img.src=url;el.replaceWith(img);}}
 });
 $('prev').disabled=S.page===0;$('next').disabled=S.page+1>=pages;$('pageInfo').textContent=(pages?S.page+1:0)+' / '+pages;
 $('exportBtn').textContent=t('export')+(S.selected.size?' ('+S.selected.size+')':'');
}
$('language').onclick=()=>{lang=lang==='zh'?'en':'zh';render();};
$('tabs').onclick=e=>{const b=e.target.closest('[data-key]');if(b){S.scope=b.dataset.key;S.page=0;render();}};
$('classList').onclick=e=>{const b=e.target.closest('[data-class]');if(b){S.cls=S.cls===b.dataset.class?null:b.dataset.class;S.page=0;render();}};
$('classFilter').onclick=()=>{S.cls=null;S.page=0;render();};
$('search').oninput=e=>{S.query=e.target.value;S.page=0;gallery();};
$('prev').onclick=()=>{S.page--;gallery();};$('next').onclick=()=>{S.page++;gallery();};
$('gallery').onchange=e=>{const box=e.target;if(!box.matches('[data-pick]'))return;if(box.checked&&S.selected.size>=100){box.checked=false;alert(t('maxPick'));return;}if(box.checked)S.selected.add(box.dataset.pick);else S.selected.delete(box.dataset.pick);$('exportBtn').textContent=t('export')+(S.selected.size?' ('+S.selected.size+')':'');};
$('importBtn').onclick=()=>{$('err').textContent='';$('importDlg').showModal();};
$('analyze').onclick=async()=>{
 const a=$('fileA').files[0],b=$('fileB').files[0];if(!a||!b){$('err').textContent=t('errFiles');return;}
 $('analyze').disabled=true;$('err').textContent=t('working');
 try{
 const [left,right]=await Promise.all([a.text(),b.text()]);const an='A · '+a.name,bn='B · '+b.name;
 const rows=C.compare(C.readCsv(left,an),C.readCsv(right,bn),an,bn);
 reset(rows,false,[a.name,b.name],C.imageLookup($('images').files));$('err').textContent='';$('importDlg').close();
 }catch(e){$('err').textContent=e instanceof C.DataError?[e.source,'L'+e.line,t(e.code),e.value].filter(Boolean).join(' · '):t('unknown');}
 finally{$('analyze').disabled=false;}
};
$('demoBtn').onclick=demo;
$('exportBtn').onclick=()=>{$('exportSummary').textContent=t('full')+' · '+fmt(S.rows.length)+' / '+t('chosen')+' · '+fmt(S.selected.size);$('exportDlg').showModal();};
async function thumb(r){
 const c=document.createElement('canvas');if(r.pixels){drawDigit(c,r.pixels);return c.toDataURL('image/png');}
 const f=imageFile(r);if(!f)return '';const url=URL.createObjectURL(f);
 try{const img=new Image();img.src=url;await img.decode();const scale=Math.min(1,240/img.naturalWidth,180/img.naturalHeight);c.width=Math.max(1,Math.round(img.naturalWidth*scale));c.height=Math.max(1,Math.round(img.naturalHeight*scale));c.getContext('2d').drawImage(img,0,0,c.width,c.height);return c.toDataURL('image/png');}catch{return '';}finally{URL.revokeObjectURL(url);}
}
async function report(){
 const {totals,classes,accA,accB,n}=S.stats;
 const header=cells=>'<tr>'+cells.map(c=>'<th>'+E(c)+'</th>').join('')+'</tr>',row=cells=>'<tr>'+cells.map(c=>'<td>'+E(c)+'</td>').join('')+'</tr>';
 const counts='<table>'+header([t('classLabel'),...C.groups.map(t)])+[...classes].map(([k,v])=>row([k,...C.groups.map(g=>v[g])])).join('')+row([t('all'),...C.groups.map(g=>totals[g])])+'</table>';
 const items=[];for(const r of S.rows.filter(r=>S.selected.has(r.id))){const src=await thumb(r);items.push('<article>'+(src?'<img alt="" src="'+src+'">':'')+'<h3>'+E(r.id)+'</h3><p>'+E(t('actual')+' · '+r.truth)+'</p><p>'+E('A '+r.a+' → B '+r.b)+'</p><b>'+E(t(C.group(r)))+'</b></article>');}
 const attribution=S.isDemo?'<p>Demo adapted from E. Alpaydin &amp; C. Kaynak (1998), <a href="https://doi.org/10.24432/C50P49">UCI Optical Digits</a>, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. Test images are rendered as thumbnails, with added model predictions.</p>':'';
 return '<!doctype html><html lang="'+lang+'"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; img-src data:; style-src \'unsafe-inline\'"><title>FlipScope · '+E(t('title'))+'</title><style>body{font:16px/1.5 system-ui,sans-serif;max-width:850px;margin:40px auto;padding:0 18px;color:#19382e;overflow-wrap:anywhere}table{border-collapse:collapse;font-size:clamp(11px,2vw,16px)}td,th{border-bottom:1px solid #ccd4c9;padding:.45em;text-align:left}section{display:flex;gap:10px;flex-wrap:wrap}article{border:1px solid #ccd4c9;padding:10px;width:160px;break-inside:avoid}img{max-width:100%;height:80px;image-rendering:pixelated}h3,p{margin:.5em 0}a{color:#235f48}</style><h1>FlipScope · '+E(t('title'))+'</h1><p>'+E(names().join(' → '))+'</p><p>'+E(t('pair')+' '+n+' · '+percent(accA)+' → '+percent(accB))+'</p>'+counts+'<h2>'+E(t('chosen')+' ('+items.length+')')+'</h2><section>'+items.join('')+'</section>'+attribution+'</html>';
}
$('download').onclick=async()=>{
 if(exportBusy)return;exportBusy=true;$('download').disabled=true;
 try{const html=await report(),url=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='flipscope-report.html';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);$('exportDlg').close();$('status').textContent=t('saved');}
 catch{$('exportSummary').textContent=t('exportFail');}
 finally{exportBusy=false;$('download').disabled=false;}
};
demo();
