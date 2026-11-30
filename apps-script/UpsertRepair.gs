/* Replace this block as a unit after RepairV4.gs. No configuration or secrets. */
upsertItems_ = function(sid,source,tp,items) {
  var sh=sheet_(sid,tp), rows=readObjects_(sh), index=Object.create(null);
  source=String(source).toUpperCase();
  rows.forEach(function(r,i){
    var src=String(r.SOURCE||'').toUpperCase();
    if(r.ID) index[src+'|ID:'+String(r.ID)]=i;
    if(r.SOURCE_ID) index[src+'|SRC:'+String(r.SOURCE_ID)]=i;
  });
  var pending=[], updates=Object.create(null), added=0, updated=0;
  items.forEach(function(it){
    var id=String(it.id||it.sourceId||hash_(sid+'|'+source+'|'+tp+'|'+String(it.url||'')+'|'+String(it.name||'')));
    var sourceId=String(it.sourceId||'').trim();
    var srcKey=source+'|SRC:'+sourceId, idKey=source+'|ID:'+id;
    var pos=sourceId&&index[srcKey]!==undefined?index[srcKey]:index[idKey];
    var row=[id,source,String(it.country||'OTHER'),String(it.countryCode||'XX'),String(it.category||'General'),String(it.name||'Unknown'),String(it.url||it.cmd||''),String(it.logo||''),String(it.status||'IMPORTED'),sid,sourceId,new Date().toISOString(),String(it.expiresAt||'')];
    if(pos===undefined){pos=rows.length+pending.length;pending.push(row);added++;}
    else if(pos>=rows.length){pending[pos-rows.length]=row;}
    else{updates[pos]=row;updated++;}
    index[idKey]=pos;if(sourceId)index[srcKey]=pos;
  });
  Object.keys(updates).forEach(function(pos){sh.getRange(Number(pos)+2,1,1,MEDIA_HEADERS.length).setValues([updates[pos]]);});
  if(pending.length)sh.getRange(sh.getLastRow()+1,1,pending.length,MEDIA_HEADERS.length).setValues(pending);
  return {total:items.length,added:added,updated:updated};
};
