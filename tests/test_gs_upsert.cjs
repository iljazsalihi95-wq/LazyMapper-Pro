const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
let rows=[];
const headers=['ID','SOURCE','COUNTRY','COUNTRY_CODE','CATEGORY','NAME','URL','LOGO','STATUS','SERVER_ID','SOURCE_ID','UPDATED','EXPIRES'];
const sh={getLastRow:()=>rows.length+1,getRange:(start,col,count,width)=>({setValues:values=>{assert(start>=2);assert.equal(count,values.length);values.forEach((v,i)=>{assert.equal(v.length,width);rows[start-2+i]=v;});}})};
const c=vm.createContext({Date,String,Object,Number,MEDIA_HEADERS:headers,sheet_:()=>sh,readObjects_:()=>rows.map(row=>Object.fromEntries(headers.map((h,i)=>[h,row[i]]))),hash_:x=>x});
vm.runInContext(fs.readFileSync('apps-script/UpsertRepair.gs','utf8'),c);
function add(source,items){return c.upsertItems_('SERVER_01',source,'LIVE',items);}
add('M3U',[{id:'one',sourceId:'7',name:'M3U'}]);
add('STALKER',[{id:'one',sourceId:'7',name:'STALKER'}]);
assert.equal(rows.length,2);assert.equal(rows[0][5],'M3U');
add('STALKER',[{id:'one',sourceId:'7',name:'Updated'}]);assert.equal(rows.length,2);assert.equal(rows[1][5],'Updated');
add('XTREAM',[{id:'new',sourceId:'10',name:'First'},{id:'new',sourceId:'11',name:'Last'}]);
assert.equal(rows.length,3);assert.equal(rows[2][5],'Last');
add('XTREAM',[{id:'new',sourceId:'11',name:'Again'}]);assert.equal(rows.length,3);assert.equal(rows[2][5],'Again');
console.log('Upsert: source isolation, repeated import, overlapping batch identities: PASS');
