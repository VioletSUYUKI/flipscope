/* Shared by the offline UI and the Node regression suite. */
(function () {
  'use strict';
  class DataError extends Error {
    constructor(code, line, value, source) {
      super([source, line && 'L'+line, code, value].filter(Boolean).join(' · '));
      Object.assign(this, {code,line,value,source});
    }
  }
  function readCsv(input, source) {
    const text = input.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
    let quoted=false, closed=false, field='', row=[], records=[], line=1, start=1;
    function fail(code, value='') {throw new DataError(code,line,value,source);}
    function finish() {
      row.push(field); if(row.length>1 || row[0].trim()) records.push({row, line:start});
      row=[]; field=''; closed=false;
    }
    for(let i=0;i<text.length;i++) {
      const c=text[i];
      if(quoted) {
        if(c==='"') {if(text[i+1]==='"'){field+='"';i++;} else {quoted=false;closed=true;}}
        else {field+=c; if(c==='\n') line++;}
      } else if(c===','){row.push(field);field='';closed=false;}
      else if(c==='\n'){finish();line++;start=line;}
      else if(c==='"' && field==='' && !closed) quoted=true;
      else if(closed || c==='"') fail('quotes');
      else field+=c;
    }
    if(quoted) fail('quotes'); finish();
    if(!records.length) throw new DataError('empty',1,'',source);
    const columns=records.shift().row.map(x=>x.trim().toLowerCase());
    if(new Set(columns).size!==columns.length) throw new DataError('headerDup',1,'',source);
    const required=['id','truth','pred'];
    for(const c of required) if(!columns.includes(c)) throw new DataError('header',1,c,source);
    if(!records.length) throw new DataError('empty',1,'',source);
    const result=new Map();
    for(const {row:r,line:n} of records) {
      if(r.length!==columns.length) throw new DataError('width',n,'',source);
      const value=c=>(r[columns.indexOf(c)]??'').trim();
      for(const c of required) if(!value(c)) throw new DataError('blank',n,c,source);
      const id=value('id'); if(result.has(id)) throw new DataError('duplicate',n,id,source);
      result.set(id,{id,truth:value('truth'),pred:value('pred'),image:value('image'),line:n});
    }
    return result;
  }
  function compare(a,b,an='A',bn='B') {
    const out=[];
    for(const [id,l] of a) {
      const r=b.get(id);
      if(!r) throw new DataError('unpaired',l.line,id,an);
      if(l.truth!==r.truth) throw new DataError('truth',r.line,id+' ('+l.truth+' / '+r.truth+')',bn);
      out.push({id,truth:l.truth,a:l.pred,b:r.pred,image:r.image||l.image});
    }
    for(const [id,r] of b) if(!a.has(id)) throw new DataError('unpaired',r.line,id,bn);
    return out;
  }
  const groups=['regressed','corrected','bothWrong','bothRight'];
  function group(r) {
    const a=r.a===r.truth, b=r.b===r.truth;
    return a ? (b?'bothRight':'regressed') : (b?'corrected':'bothWrong');
  }
  function summarize(rows) {
    const zero=()=>Object.fromEntries(groups.map(k=>[k,0]));
    const totals=zero(), classes=new Map();
    for(const r of rows){const k=group(r);totals[k]++;if(!classes.has(r.truth))classes.set(r.truth,zero());classes.get(r.truth)[k]++;}
    return {totals,classes,n:rows.length,accA:(totals.bothRight+totals.regressed)/rows.length,accB:(totals.bothRight+totals.corrected)/rows.length};
  }
  // A folder picker includes the chosen directory in webkitRelativePath.
  // Never match by basename alone: two different classes often reuse filenames.
  function imageLookup(files) {
    const map=new Map(), ambiguous=new Set();
    const normalize=s=>s.replaceAll('\\','/').replace(/^\.\//,'');
    for(const f of files) {
      const path=normalize(f.webkitRelativePath||f.name);
      for(const key of new Set([path,path.split('/').slice(1).join('/')].filter(Boolean))) {
        if(map.has(key)&&map.get(key)!==f) ambiguous.add(key); else map.set(key,f);
      }
    }
    return name=>{const key=normalize(name);return ambiguous.has(key)?undefined:map.get(key);};
  }
  function escapeHtml(s) {return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
  const api={DataError,readCsv,compare,group,groups,summarize,imageLookup,escapeHtml};
  if(typeof module!=='undefined'&&module.exports) module.exports=api; else globalThis.FlipCore=api;
})();
