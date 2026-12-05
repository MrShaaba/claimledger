function measure(m,label){if(m===null||m===undefined)return null;if(typeof m!=='object'||Array.isArray(m))throw Error(label+' must be an object');for(const k of ['metric','unit','cohort'])if(typeof m[k]!=='string'||!m[k].trim()||m[k].length>100)throw Error(label+' needs '+k);for(const k of ['value','low','high'])if(m[k]!==undefined&&m[k]!==null&&(!Number.isFinite(m[k])||m[k]<0||(m[k]>0&&m[k]<1e-9)||m[k]>1e12))throw Error(label+' '+k+' must be zero or a finite number from 1e-9 to 1e12');if(!Number.isInteger(m.sampleSize)||m.sampleSize<0||m.sampleSize>1e9||!Number.isInteger(m.periodDays)||m.periodDays<1||m.periodDays>3660)throw Error(label+' requires sampleSize and periodDays');if((m.low==null)!==(m.high==null))throw Error(label+' needs both interval bounds');if(m.low!=null&&(m.value==null||m.low>m.value||m.value>m.high))throw Error(label+' bounds must contain its value');return m;}
const round=n=>Math.round(n*1e8)/1e8;
export function evaluate(input){
 if(!input||!Array.isArray(input.claims)||input.claims.length<1||input.claims.length>200)throw Error('Provide 1–200 claims');
 const ids=new Set();let results=[];
 for(const c of input.claims){if(!c||typeof c.id!=='string'||!c.id.trim()||c.id.length>80||ids.has(c.id))throw Error('Claims require unique nonempty ids');ids.add(c.id);if(!['increase','decrease'].includes(c.direction)||!['percent','absolute'].includes(c.mode)||!Number.isFinite(c.threshold)||c.threshold<0||c.threshold>1e12)throw Error(c.id+': invalid direction, mode or threshold');if(typeof c.permission!=='boolean')throw Error(c.id+': permission must be explicit true or false');const minimum=c.minimumSample??1;if(!Number.isInteger(minimum)||minimum<1||minimum>1e9)throw Error('minimumSample must be a positive integer');
 const b=measure(c.baseline,c.id+' baseline'),a=measure(c.current,c.id+' current');const reasons=[],trace=[];let observed=null,interval=null,verdict='needs_review';
 if(!b||!a||b.value==null||a.value==null)reasons.push('Missing baseline or current value; missing is never treated as zero.');
 if(b&&a){for(const key of ['metric','unit','cohort','periodDays'])if(b[key]!==a[key])reasons.push('Comparison mismatch: '+key);if(b.sampleSize<minimum||a.sampleSize<minimum)reasons.push('Sample size below the explicit minimum.');}
 if(b&&a&&b.value!=null&&a.value!=null&&c.mode==='percent'&&b.value===0)reasons.push('A zero baseline has no defined percentage change.');
 if(reasons.length===0){const sign=c.direction==='increase'?1:-1;const delta=sign*(a.value-b.value);observed=c.mode==='percent'?100*delta/b.value:delta;trace.push({step:'directional difference',expression:`${sign} × (${a.value} − ${b.value})`,value:delta,unit:b.unit});if(c.mode==='percent')trace.push({step:'relative change',expression:`100 × ${delta} / ${b.value}`,value:observed,unit:'%'});
 if(b.low!=null&&a.low!=null&&(c.mode==='absolute'||b.low>0)){
 const calc=(av,bv)=>c.mode==='percent'?100*sign*(av-bv)/bv:sign*(av-bv);const corners=[calc(a.low,b.low),calc(a.low,b.high),calc(a.high,b.low),calc(a.high,b.high)];interval={low:round(Math.min(...corners)),high:round(Math.max(...corners))};
 if(interval.low>=c.threshold){verdict='supported';reasons.push('Every value in the supplied bounds meets the threshold.');}else if(interval.high<c.threshold){verdict='not_supported';reasons.push('Even the most favorable supplied bound misses the threshold.');}else{reasons.push('The supplied bounds straddle the threshold.');}
 }else if(b.low!=null&&a.low!=null&&b.low===0&&c.mode==='percent'){reasons.push('Baseline uncertainty includes zero; relative bounds are undefined.');}
 else{reasons.push('Point estimate calculated; bounds are missing, so uncertainty cannot be evaluated.');}
 trace.push({step:'threshold',expression:`change ≥ ${c.threshold}`,value:observed>=c.threshold,unit:c.mode==='percent'?'%':b.unit});
 }
 if(!c.permission){verdict='withheld';reasons.push('Publication permission is absent.');}
 results.push({id:c.id,label:typeof c.label==='string'?c.label.slice(0,200):c.id,status:verdict,mode:c.mode,direction:c.direction,threshold:c.threshold,observed:observed===null?null:round(observed),interval,unit:c.mode==='percent'?'%':b?.unit??'unknown',pointMeetsThreshold:observed===null?null:observed>=c.threshold,reasons,trace});
 }
 const counts={supported:0,not_supported:0,needs_review:0,withheld:0};for(const r of results)counts[r.status]++;
 return {model:'claimledger-v1',counts,results,limitations:['All fixtures are synthetic. This engine checks comparability and arithmetic, not whether evidence is true.','Bounds are supplied ranges, not confidence intervals derived from raw samples. No causal or statistical significance inference.','Permission is a scenario flag, not verification of a real authorization.']};
}
