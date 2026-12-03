(function(root){
  'use strict';
  const UNITS={kWh:['energy',1],MWh:['energy',1000],L:['volumeL',1],m3:['volumeM3',1],kg:['mass',1],t:['mass',1000],km:['distance',1],piece:['piece',1],TWD:['currency',1],kgCO2e:['emissions',1],tCO2e:['emissions',1000]};
  const SCOPES=['1','2','3'],QUALITIES=['actual','estimated','demo','disclosed'],STATUSES=['draft','submitted','reviewed'];
  const SOURCE_TYPES={'1':['fixed','mobile','process','fugitive'],'2':['electricity','steam','heat','cooling']};
  const SCREENING_IDS=[...SOURCE_TYPES['1'].map(x=>'s1-'+x),...SOURCE_TYPES['2'].map(x=>'s2-'+x),...Array.from({length:15},(_,i)=>'s3-'+(i+1))];
  const finite=x=>typeof x==='number'&&Number.isFinite(x)&&x>=0;
  const nonempty=x=>typeof x==='string'&&x.trim().length>0;
  const sourceURL=x=>{try{return ['https:','http:'].includes(new URL(x).protocol);}catch{return false;}};
  function calculateRecord(r,factors,project){
    const issues=[],flags=[];const factor=factors.find(f=>f.id===r.factorId);
    if(r.mode==='reported'){
      if(!SCOPES.includes(r.scope))issues.push('範疇無效');
      if(!finite(r.quantity))issues.push('已揭露排放量須為非負有限數值');
      if(!['tCO2e','kgCO2e'].includes(r.unit))issues.push('已揭露排放單位須為tCO2e或kgCO2e');
      if(r.date!==String(project.year))issues.push('公開揭露年度與盤查年度不符');
      if(!project.facilities.includes(r.facility))issues.push('揭露邊界不在本案範圍');
      if(!nonempty(r.title)||!sourceURL(r.sourceUrl)||!nonempty(r.sourceTitle)||!nonempty(r.sourcePage))issues.push('公開來源、標題、頁次或揭露項目缺漏');
      if(r.scope==='2'&&(!['location','market'].includes(r.basis)||r.basis!==project.scope2Basis))issues.push('範疇二口徑與本案選用基準不符');
      if(r.quality!=='disclosed')issues.push('直接登錄須標示公開揭露資料');
      if(!nonempty(r.evidence))flags.push('待補佐證');
      if(r.status!=='reviewed')flags.push('尚未覆核');
      return {valid:issues.length===0,issues,flags,tonnes:issues.length?null:r.quantity/(r.unit==='kgCO2e'?1000:1),normalizedQuantity:r.quantity,factor:null,method:'reported',included:r.includeInTotals!==false};
    }
    if(!SCOPES.includes(r.scope))issues.push('範疇未指定');
    if(!finite(r.quantity))issues.push('活動數量須為非負數，空白不能當0');
    if(!nonempty(r.facility)||!project.facilities.includes(r.facility))issues.push('場址不在組織邊界');
    if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(r.date||'')||Number((r.date||'').slice(0,4))!==Number(project.year))issues.push('活動月份與盤查年度不符');
    if(r.scope==='3'&&(!/^(?:[1-9]|1[0-5])$/.test(r.category||'')||!nonempty(r.supplier)||!nonempty(r.allocationNote)))issues.push('範疇三須填類別、供應商及產品或活動分攤依據');
    let normalizedQuantity=null;
    if(!factor)issues.push('尚未指定有效係數');
    else{
      if(!finite(factor.value))issues.push('係數數值缺漏或無效');
      if(!nonempty(factor.source)||!nonempty(factor.version))issues.push('係數來源或版本缺漏');
      if(Number(factor.year)!==Number(project.year))issues.push('係數年度與盤查年度不符');
      if(factor.region!==project.region&&!(factor.region==='GLOBAL'&&r.scope!=='2'))issues.push('係數適用地區不符');
      if(factor.scope!==r.scope)issues.push('係數範疇不符');
      const from=UNITS[r.unit],to=UNITS[factor.unit];
      if(!from||!to||from[0]!==to[0])issues.push('活動單位與係數分母不相容');
      else if(finite(r.quantity))normalizedQuantity=r.quantity*from[1]/to[1];
      if(factor.kind==='demo')flags.push('示範係數');
    }
    if(!nonempty(r.evidence))flags.push('待補佐證');
    if(r.status!=='reviewed')flags.push('尚未覆核');
    if(r.quality==='estimated')flags.push('估算活動數據');
    if(r.quality==='demo')flags.push('模擬活動數據');
    const tonnes=issues.length?null:normalizedQuantity*factor.value/1000;
    if(tonnes!==null&&!Number.isFinite(tonnes))issues.push('計算超出可支援數值範圍');
    return {valid:issues.length===0,issues,flags,tonnes:issues.length?null:tonnes,normalizedQuantity,factor};
  }
  function summarize(records,factors,project){
    const byScope={'1':0,'2':0,'3':0},evaluated=records.map(r=>({...calculateRecord(r,factors,project),record:r}));
    let total=0,reviewedTotal=0,invalidCount=0,pendingCount=0,demoCount=0,referenceCount=0;
    const keys=new Map();
    for(const x of evaluated){
      if(x.valid&&x.included!==false){total+=x.tonnes;byScope[x.record.scope]+=x.tonnes;}
      else if(!x.valid)invalidCount++;
      if(x.included===false)referenceCount++;
      if(!nonempty(x.record.evidence)||x.record.status!=='reviewed')pendingCount++;
      if(x.record.quality==='demo'||x.factor?.kind==='demo')demoCount++;
      if(x.valid&&x.included!==false&&nonempty(x.record.evidence)&&x.record.status==='reviewed')reviewedTotal+=x.tonnes;
      if(nonempty(x.record.evidence)){
        const key=[x.record.date,x.record.facility,x.record.evidence.trim()].join('|');
        if(!keys.has(key))keys.set(key,[]);keys.get(key).push(x);
      }
    }
    let duplicateCount=0;
    for(const group of keys.values())if(group.length>1){duplicateCount+=group.length;group.forEach(x=>x.flags.push('相同月份場址與憑證，請確認是否重複'));}
    return {byScope,total,reviewedTotal,invalidCount,pendingCount,demoCount,duplicateCount,referenceCount,evaluated};
  }
  function validateImport(x){
    const fail=message=>({ok:false,message});
    if(!x||typeof x!=='object'||x.schema!==1)return fail('備份格式版本不支援');
    const p=x.project;
    if(!p||!nonempty(p.organization)||!Number.isInteger(p.year)||p.year<2000||p.year>2100||!['TW','US','GLOBAL'].includes(p.region)||!['operational','financial','equity'].includes(p.boundary)||!Array.isArray(p.facilities)||!p.facilities.length||p.facilities.length>100||p.facilities.some(v=>!nonempty(v)||v.length>150))return fail('組織、年度或場址資料無效');
    if(!Array.isArray(x.factors)||!Array.isArray(x.records)||!Array.isArray(x.actions)||x.factors.length>500||x.records.length>10000||x.actions.length>2000)return fail('資料清單格式或筆數無效');
    const factorFields=['id','name','value','unit','year','region','scope','source','version','kind'];
    const recordFields=['id','facility','scope','sourceType','category','date','quantity','unit','factorId','evidence','quality','status','supplier','allocationNote','notes','mode','title','sourceUrl','sourceTitle','sourcePage','basis','includeInTotals'];
    const actionFields=['id','title','supplier','owner','due','status','notes','mode','sourceUrl','sourceTitle','sourcePage'];
    const pick=(obj,fields)=>Object.fromEntries(fields.filter(k=>Object.hasOwn(obj,k)).map(k=>[k,obj[k]]));
    for(const list of [x.factors,x.records,x.actions]){
      const ids=new Set();
      for(const row of list){if(!row||typeof row!=='object'||!nonempty(row.id)||ids.has(row.id))return fail('資料編號缺漏或重複');ids.add(row.id);for(const v of Object.values(row))if(typeof v==='string'&&v.length>5000)return fail('單一欄位過長');}
    }
    for(const f of x.factors)if(!nonempty(f.name)||!finite(f.value)||!UNITS[f.unit]||!SCOPES.includes(f.scope)||!Number.isInteger(f.year)||!nonempty(f.region)||!nonempty(f.source)||!nonempty(f.version)||!['official','custom','demo'].includes(f.kind))return fail('係數資料格式無效');
    for(const r of x.records)if(!SCOPES.includes(r.scope)||!(finite(r.quantity)||r.quantity==='')||!QUALITIES.includes(r.quality)||!STATUSES.includes(r.status)||!UNITS[r.unit]||!nonempty(r.date))return fail('活動資料格式無效');
    for(const r of x.records){
      if(r.includeInTotals!==undefined&&(typeof r.includeInTotals!=='boolean'||r.mode!=='reported'))return fail('補充資料的合計設定無效');
      if(r.mode==='reported'&&!/^\d{4}$/.test(r.date))return fail('公開揭露年度須為四位數西元年');
      if(r.mode!==undefined&&r.mode!=='reported')return fail('資料登錄方式無效');
      if(r.mode==='reported'&&(!nonempty(r.title)||!sourceURL(r.sourceUrl)||!nonempty(r.sourceTitle)||!nonempty(r.sourcePage)||!['tCO2e','kgCO2e'].includes(r.unit)||r.quality!=='disclosed'))return fail('公開揭露資料缺少來源或有效單位');
      if(r.sourceType!==undefined&&r.sourceType!==''&&!(SOURCE_TYPES[r.scope]||[]).includes(r.sourceType)&&!(r.mode==='reported'&&r.scope==='2'&&r.sourceType==='energy-total'))return fail('排放源類型與範疇不符');
    }
    for(const a of x.actions)if(!nonempty(a.title)||!['open','progress','done','published'].includes(a.status)||typeof a.owner!=='string'||(a.status==='published'&&(a.mode!=='published'||!sourceURL(a.sourceUrl)||!nonempty(a.sourcePage)||!nonempty(a.sourceTitle))))return fail('改善事項格式無效');
    const disclosureFields=['purpose','boundaryNotes','periodNotes'];
    for(const k of disclosureFields)if(p[k]!==undefined&&(typeof p[k]!=='string'||p[k].length>5000))return fail('盤查說明格式或長度無效');
    const screening=x.screening===undefined?[]:x.screening;
    if(!Array.isArray(screening)||screening.length>23)return fail('排放源辨識清單無效');
    const screeningIds=new Set();
    for(const item of screening){
      if(!item||!SCREENING_IDS.includes(item.id)||screeningIds.has(item.id)||!['unassessed','included','excluded'].includes(item.status)||typeof item.reason!=='string'||item.reason.length>5000||typeof item.context!=='string'||item.context.length>20000||(item.status!=='unassessed'&&!nonempty(item.reason)))return fail('排放源辨識狀態、依據或編號無效');
      screeningIds.add(item.id);
    }
    if(p.datasetId!==undefined&&(typeof p.datasetId!=='string'||p.datasetId.length>100))return fail('公開資料識別碼無效');
    if(p.scope2Basis!==undefined&&!['location','market'].includes(p.scope2Basis))return fail('範疇二基準無效');
    const data={schema:1,project:{organization:p.organization.slice(0,150),year:p.year,region:p.region,boundary:p.boundary,facilities:[...p.facilities],...Object.fromEntries(disclosureFields.map(k=>[k,p[k]||''])),...pick(p,['datasetId','scope2Basis'])},factors:x.factors.map(f=>pick(f,factorFields)),records:x.records.map(r=>pick(r,recordFields)),actions:x.actions.map(a=>pick(a,actionFields)),screening:screening.map(item=>pick(item,['id','status','reason','context'])),log:Array.isArray(x.log)?x.log.slice(-500).filter(l=>l&&typeof l.time==='string'&&typeof l.message==='string').map(l=>({time:l.time.slice(0,40),message:l.message.slice(0,400)})):[]};
    return {ok:true,data};
  }
  function toCSV(rows){
    return '\uFEFF'+rows.map(row=>row.map(v=>{
      let s=v==null?'':String(v);if(/^\s*[=+\-@]/.test(s))s="'"+s;
      return '"'+s.replaceAll('"','""')+'"';
    }).join(',')).join('\r\n');
  }
  const api={calculateRecord,summarize,validateImport,toCSV,UNITS,SOURCE_TYPES,SCREENING_IDS};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  root.CarbonCore=api;
})(globalThis);
