const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readCsv,compare,summarize,group,imageLookup,escapeHtml}=require('../core.js');
const fs=require('node:fs');
const fixture=name=>readCsv(fs.readFileSync('examples/'+name+'.csv','utf8'),name);
test('matches shuffled CSVs by ID, including stable failures with changed predictions',()=>{
 const rows=compare(fixture('baseline'),fixture('candidate'));
 assert.deepEqual(rows.map(group),['bothRight','corrected','regressed','bothWrong']);
 const s=summarize(rows);assert.equal(s.accA,.5);assert.equal(s.accB,.5);
 assert.deepEqual(s.totals,{regressed:1,corrected:1,bothWrong:1,bothRight:1});
 assert.equal(s.classes.get('dog').corrected,1);
});
test('quoted values, BOM, CRLF and identifiers with leading zeroes',()=>{
 const m=readCsv('\uFEFFpred,id,truth\r\n"a,""b""",001,"line one\r\nline two"\r\n','A');
 assert.deepEqual(m.get('001'),{id:'001',truth:'line one\nline two',pred:'a,"b"',image:'',line:2});
});
test('CSV diagnostics identify original physical line and run',()=>{
 assert.throws(()=>readCsv('id,truth,pred\n"multi\nline",a,a\nx,a,a\nx,a,a','candidate'),e=>e.code==='duplicate'&&e.line===5&&e.source==='candidate');
 for(const [csv,code] of [['id,pred\n1,a','header'],['id,truth,pred,pred','headerDup'],['id,truth,pred\n1,a','width'],['id,truth,pred\n1,,a','blank'],['id,truth,pred\n1,a,"b','quotes'],['id,truth,pred\n','empty']])assert.throws(()=>readCsv(csv,'run'),e=>e.code===code);
});
test('missing counterparts in either direction and conflicting truth stop comparison',()=>{
 const parse=s=>readCsv('id,truth,pred\n'+s,'csv');
 const a=parse('1,a,a'),b=parse('1,a,a\n2,b,b');
 assert.throws(()=>compare(a,b),e=>e.code==='unpaired'&&e.source==='B');
 assert.throws(()=>compare(b,a),e=>e.code==='unpaired'&&e.source==='A');
 assert.throws(()=>compare(a,parse('1,b,a')),e=>e.code==='truth');
});
test('folder lookup respects subdirectories and rejects ambiguous aliases',()=>{
 const f={name:'x.png',webkitRelativePath:'photos/a/x.png'},g={name:'x.png',webkitRelativePath:'photos/b/x.png'};
 const find=imageLookup([f,g]);assert.equal(find('a/x.png'),f);assert.equal(find('photos\\b\\x.png'),g);assert.equal(find('x.png'),undefined);
 const a={name:'x.png',webkitRelativePath:'imgs/x.png'},b={name:'x.png',webkitRelativePath:'imgs/imgs/x.png'};
 assert.equal(imageLookup([a,b])('imgs/x.png'),undefined);
 assert.equal(escapeHtml('<img src="x">'),'&lt;img src=&quot;x&quot;&gt;');
});
test('reproducible demo totals and change accounting',()=>{
 require('../demo.js');const rows=FLIP_DEMO.map(([id,truth,a,b,pixels])=>{assert.equal(Buffer.from(pixels,'base64').length,64);return {id,truth,a,b};});
 assert.equal(new Set(rows.map(r=>r.id)).size,1797);const s=summarize(rows);
 assert.deepEqual(s.totals,{regressed:12,corrected:167,bothWrong:24,bothRight:1594});
 assert.ok(Math.abs(s.accB-s.accA-(167-12)/1797)<1e-12);
});
