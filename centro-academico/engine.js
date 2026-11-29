(function(r){
const E={};
E.build=p=>{const by={},succ={};p.asignaturas.forEach(c=>{by[c.codigo]=c;succ[c.codigo]=[]});
 p.asignaturas.forEach(c=>c.prerrequisitos.forEach(x=>succ[x].push(c.codigo)));
 const memo={};const total=k=>{if(memo[k])return memo[k];const s=new Set();succ[k].forEach(x=>{s.add(x);total(x).forEach(y=>s.add(y))});return memo[k]=s};
 return{p,by,succ,list:p.asignaturas,total}};
E.desbloquea=(g,k)=>g.total(k).size;
const ok=(st,k,assume)=>{const e=(st[k]||{}).estado;return e==='aprobada'||(assume&&e==='en curso')};
E.faltan=(g,st,k,assume)=>g.by[k].prerrequisitos.filter(p=>!ok(st,p,assume));
E.estado=(g,st,k)=>{const e=(st[k]||{}).estado;return e||(E.faltan(g,st,k).length?'pendiente':'habilitada')};
E.disponible=(g,st,k,assume)=>{const e=(st[k]||{}).estado;return e!=='aprobada'&&e!=='en curso'&&E.faltan(g,st,k,assume).length===0};
E.ancestros=(g,k,s=new Set())=>{g.by[k].prerrequisitos.forEach(p=>{if(!s.has(p)){s.add(p);E.ancestros(g,p,s)}});return s};
E.stats=(g,st)=>{let a=0,ca=0,ct=0;const cnt={};
 g.list.forEach(c=>{ct+=c.creditos;if((st[c.codigo]||{}).estado==='aprobada'){a++;ca+=c.creditos}const e=E.estado(g,st,c.codigo);cnt[e]=(cnt[e]||0)+1});
 return{aprobadas:a,total:g.list.length,faltan:g.list.length-a,credAprob:ca,credTotal:ct,credFaltan:ct-ca,pct:ct?Math.round(1000*ca/ct)/10:0,cnt}};
E.plan=(g,st,o)=>{const{maxCred=22,maxCursos=99,modo='desbloqueo',assume=true}=o||{};
 const c=g.list.filter(x=>E.disponible(g,st,x.codigo,assume));
 const key=x=>modo==='orden'?[x.cuatrimestre,-E.desbloquea(g,x.codigo)]:[-E.desbloquea(g,x.codigo),x.cuatrimestre];
 c.sort((a,b)=>{const A=key(a),B=key(b);return A[0]-B[0]||A[1]-B[1]||a.codigo.localeCompare(b.codigo)});
 const picks=[];let cr=0;
 for(const x of c){if(picks.length>=maxCursos)break;if(cr+x.creditos>maxCred)continue;picks.push(x);cr+=x.creditos}
 return{creditos:cr,disponibles:c.length,picks:picks.map(x=>{const n=E.desbloquea(g,x.codigo),d=g.succ[x.codigo].length;
  return{...x,desbloquea:n,porque:'Prerrequisitos cumplidos. '+(n?`Si la apruebas desbloqueas ${n} asignatura${n>1?'s':''} (${d} de forma directa). `:'No desbloquea otras asignaturas (es de cierre). ')+`Está en el cuatrimestre ${x.cuatrimestre} del pensum.`}})}};
E.proyectar=(g,st,o)=>{const s2=JSON.parse(JSON.stringify(st));
 Object.keys(s2).forEach(k=>{if(s2[k].estado==='en curso')s2[k].estado='aprobada'});
 const periodos=[];
 for(let i=0;i<30;i++){const p=E.plan(g,s2,{...o,assume:true});if(!p.picks.length)break;periodos.push(p);p.picks.forEach(x=>{s2[x.codigo]={estado:'aprobada'}})}
 return{periodos,sinProgramar:g.list.filter(x=>(s2[x.codigo]||{}).estado!=='aprobada')}};
const PT={A:4,B:3,C:2,D:1,F:0};
E.indice=(g,st)=>{let p=0,c=0;g.list.forEach(x=>{const o=st[x.codigo]||{};if(o.estado==='aprobada'&&PT[o.nota]!==undefined&&x.creditos){p+=PT[o.nota]*x.creditos;c+=x.creditos}});return{indice:c?Math.round(1000*p/c)/1000:null,creditos:c,puntos:p}};
E.completar=(g,st,q)=>{const ok=k=>(st[k]||{}).estado==='aprobada',Q=g.list.filter(c=>c.cuatrimestre===q),prev=new Set();
 Q.forEach(c=>E.ancestros(g,c.codigo).forEach(k=>{if(!ok(k)&&g.by[k].cuatrimestre!==q)prev.add(k)}));
 return{marcar:Q.filter(c=>!ok(c.codigo)).map(c=>c.codigo),previas:[...prev]}};
if(typeof module!=='undefined')module.exports=E;else r.E=E;
})(typeof window!=='undefined'?window:globalThis);
