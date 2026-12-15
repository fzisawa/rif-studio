#!/usr/bin/env node
// RIF STUDIO 화면 ↔ 서버 대조 점검 — 화면 코드가 부르는 서버 기능이 실제로 있는지 봅니다.
//
//   node .github/scripts/check_server.mjs . --sql
//     → 대조용 SQL 하나를 출력합니다. 이 SQL 을 Supabase(execute_sql)에서 그대로 실행합니다 (읽기만 함).
//       결과가 0줄이면 통과, 줄이 나오면 그 줄이 어긋난 곳입니다 ("참고:" 로 시작하는 줄은 확인만 하면 됩니다).
//   node .github/scripts/check_server.mjs .
//     → 화면 코드가 쓰는 것의 개수만 보여 줍니다.
//
// 보는 것: db.rpc("이름",{인자}) 의 함수 이름 · 인자 이름 · 실행 권한 / db.from("표") 의 표 · 열 / 저장소 통 / 실시간 구독 표.
// 못 보는 것: 엣지 함수(따로 목록 확인), 이름을 코드로 만들어 부르는 곳(개수만 알려 줌), 열의 값 · 권한 정책.
// 언제: DB 함수 · 표를 바꾼 날, 그리고 큰 점검을 할 때. (화면만 바꾼 날은 check_scope.mjs 로 충분합니다)
// 필요한 패키지는 check_scope.mjs 와 같습니다 (RIFCHK_MODULES 또는 이 폴더의 node_modules).
import fs from "node:fs";import path from "node:path";import {createRequire} from "node:module";import {fileURLToPath} from "node:url";
const HERE=path.dirname(fileURLToPath(import.meta.url)),DEPS=process.env.RIFCHK_MODULES||HERE;
const require=createRequire(path.join(DEPS,"x.js"));const espree=require("espree");
const ARGS=process.argv.slice(2),ROOT=path.resolve(ARGS.find(a=>!a.startsWith("--"))||".");
const walk=(d,o=[])=>{for(const e of fs.readdirSync(d,{withFileTypes:true})){if(e.name===".git"||e.name==="node_modules"||e.name===".github"||e.name==="supabase")continue;const p=path.join(d,e.name);e.isDirectory()?walk(p,o):/\.(js|html)$/.test(p)&&o.push(p)}return o};
const out={rpc:[],tab:[],bucket:[],fn:[],rest:[],rt:[],dyn:[]};
const visit=(n,fn,parent)=>{if(!n||typeof n.type!=="string")return;n.parent=parent;fn(n);for(const k in n){if(k==="parent")continue;const c=n[k];if(Array.isArray(c))c.forEach(x=>visit(x,fn,n));else if(c&&typeof c.type==="string")visit(c,fn,n)}};
const str=n=>n&&n.type==="Literal"&&typeof n.value==="string"?n.value:n&&n.type==="TemplateLiteral"&&n.quasis.length===1?n.quasis[0].value.cooked:null;
const keys=n=>{if(!n)return{keys:[],dyn:false};if(n.type!=="ObjectExpression")return{keys:null,dyn:true};const ks=[];let dyn=false;for(const p of n.properties){if(p.type==="SpreadElement"||p.computed){dyn=true;continue}ks.push(p.key.name??String(p.key.value))}return{keys:ks,dyn}};
const FILT=new Set(["eq","neq","gt","gte","lt","lte","like","ilike","is","in","contains","containedBy","overlaps","not","filter","order","textSearch","match"]);
const selCols=s=>{ // "a,b,c:col,rel(x,y),*" → 맨 바깥 열 이름만 (관계는 rel 로 표시)
  const cols=[],rels=[];let depth=0,cur="";const push=()=>{let c=cur.trim();cur="";if(!c||c==="*")return;if(c.includes(":"))c=c.split(":").pop().trim();c=c.replace(/::\w+$/,"").replace(/->>?.*$/,"").trim();if(/^[a-z_][a-z0-9_]*$/i.test(c))cols.push(c)};
  for(let i=0;i<s.length;i++){const ch=s[i];if(ch==="("){if(depth===0){let r=cur.trim();if(r.includes(":"))r=r.split(":").pop().trim();rels.push(r.replace(/!.*$/,""));cur=""}depth++;continue}if(ch===")"){depth--;continue}if(depth>0)continue;if(ch===","){push();continue}cur+=ch}push();return{cols,rels}};
for(const f of walk(ROOT).sort()){
  const rel=path.relative(ROOT,f);let codes=[];const txt=fs.readFileSync(f,"utf8");
  if(f.endsWith(".js"))codes=[[txt,0]];else for(const m of txt.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){if(/\bsrc=/.test(m[1])||!m[2].trim()||/json/.test(m[1]))continue;codes.push([m[2],txt.slice(0,m.index).split("\n").length-1])}
  for(const [code,base] of codes){let ast;try{ast=espree.parse(code,{ecmaVersion:"latest",loc:true,range:true})}catch(e){console.error("parse",rel,e.message);continue}
    const WRAP=[];
    visit(ast,n=>{
      if(n.type==="Literal"&&typeof n.value==="string"||n.type==="TemplateElement"){const v=n.type==="Literal"?n.value:n.value.cooked||"";
        for(const m of v.matchAll(/\/rest\/v1\/(rpc\/)?([a-z_0-9]+)(\?[^"'`\s]*)?/g))out.rest.push({f:rel,l:n.loc.start.line+base,rpc:!!m[1],name:m[2],q:m[3]||""});
        for(const m of v.matchAll(/\/functions\/v1\/([a-z0-9_-]+)/g))out.fn.push({f:rel,l:n.loc.start.line+base,name:m[1]});
        for(const m of v.matchAll(/\/storage\/v1\/object\/(?:public\/|sign\/|authenticated\/)?([a-z0-9_-]+)\//g))out.bucket.push({f:rel,l:n.loc.start.line+base,name:m[1],via:"url"})}
      if(n.type!=="CallExpression"||n.callee.type!=="MemberExpression"||n.callee.computed)return;
      const p=n.callee.property.name,line=n.loc.start.line+base,a0=n.arguments[0];
      if(p==="rpc"){const nm=str(a0);if(nm==null){
          // 감싼 함수(예: const rpc=(fn,a)=>db.rpc(fn,a))면 그 함수를 부르는 곳을 대신 모읍니다
          let fnN=n.parent;while(fnN&&!/Function/.test(fnN.type))fnN=fnN.parent;const a1=n.arguments[1];
          if(fnN&&a0&&a0.type==="Identifier"){const ps=fnN.params.map(x=>x.name),i0=ps.indexOf(a0.name),i1=a1&&a1.type==="Identifier"?ps.indexOf(a1.name):-1;
            const wn=fnN.id?fnN.id.name:(fnN.parent&&fnN.parent.type==="VariableDeclarator"?fnN.parent.id.name:null);
            if(wn&&i0>=0){WRAP.push({name:wn,i0,i1});return}}
          out.dyn.push({f:rel,l:line,what:"rpc",src:code.slice(n.range[0],Math.min(n.range[1],n.range[0]+90))});return}const k=keys(n.arguments[1]);out.rpc.push({f:rel,l:line,name:nm,keys:k.keys,dyn:k.dyn});return}
      if(p==="invoke"&&n.callee.object.type==="MemberExpression"&&n.callee.object.property.name==="functions"){const nm=str(a0);nm?out.fn.push({f:rel,l:line,name:nm}):out.dyn.push({f:rel,l:line,what:"invoke",src:code.slice(n.range[0],n.range[0]+90)});return}
      if(p==="from"){const o=n.callee.object;const isStorage=o.type==="MemberExpression"&&o.property.name==="storage";const nm=str(a0);
        if(o.type==="Identifier"&&/^(Array|Object|String|Uint8Array|Int8Array|Float32Array|Uint16Array|Set|Map|Promise)$/.test(o.name))return;
        if(isStorage){nm?out.bucket.push({f:rel,l:line,name:nm,via:"sdk"}):out.dyn.push({f:rel,l:line,what:"bucket",src:code.slice(n.range[0],n.range[0]+90)});return}
        if(nm==null){if(o.type==="Identifier"&&/^(db|sb|supabase|client|c)$/.test(o.name))out.dyn.push({f:rel,l:line,what:"from",src:code.slice(n.range[0],n.range[0]+90)});return}
        if(!(o.type==="Identifier"&&/^(db|sb|supabase|client)$/i.test(o.name))&&!/^[a-z_]+$/.test(nm))return;
        // 사슬을 따라 올라가며 select/insert/update/filter 모으기
        const T={f:rel,l:line,table:nm,ops:[],cols:new Set(),wcols:new Set(),rels:new Set(),dyn:false};let cur=n;
        while(cur.parent&&cur.parent.type==="MemberExpression"&&cur.parent.object===cur&&cur.parent.parent&&cur.parent.parent.type==="CallExpression"&&cur.parent.parent.callee===cur.parent){
          const call=cur.parent.parent,m=cur.parent.property.name,b0=call.arguments[0];
          if(m==="select"){T.ops.push("select");const s=str(b0);if(s!=null){const r=selCols(s);r.cols.forEach(c=>T.cols.add(c));r.rels.forEach(c=>T.rels.add(c))}else if(b0)T.dyn=true}
          else if(m==="insert"||m==="update"||m==="upsert"){T.ops.push(m);const objs=b0&&b0.type==="ArrayExpression"?b0.elements:[b0];for(const ob of objs){const k=keys(ob);if(k.keys)k.keys.forEach(c=>T.wcols.add(c));if(k.dyn)T.dyn=true}}
          else if(m==="delete")T.ops.push("delete");
          else if(FILT.has(m)){if(m==="match"){const k=keys(b0);(k.keys||[]).forEach(c=>T.cols.add(c))}else{const s=str(b0);if(s!=null){const c=s.split("->")[0].split(".").pop();if(/^[a-z_][a-z0-9_]*$/i.test(c)&&!s.includes("."))T.cols.add(c)}else T.dyn=true}}
          else if(m==="or"){const s=str(b0);if(s)for(const part of s.split(/[,()]/)){const c=part.trim().split(".")[0];if(/^[a-z_][a-z0-9_]*$/.test(c)&&!["and","or","not"].includes(c))T.cols.add(c)}}
          cur=call}
        if(!T.ops.length)T.ops.push("?");
        out.tab.push({...T,cols:[...T.cols],wcols:[...T.wcols],rels:[...T.rels]})}
      if(p==="on"&&str(a0)==="postgres_changes"){const k=n.arguments[1];if(k&&k.type==="ObjectExpression"){const o={};for(const pr of k.properties)if(pr.key)o[pr.key.name??pr.key.value]=str(pr.value);out.rt.push({f:rel,l:line,...o})}}
    });
    if(WRAP.length)visit(ast,n=>{if(n.type!=="CallExpression"||n.callee.type!=="Identifier")return;const w=WRAP.find(x=>x.name===n.callee.name);if(!w)return;
      const nm=str(n.arguments[w.i0]),line=n.loc.start.line+base;if(nm==null){out.dyn.push({f:rel,l:line,what:"rpc-wrap",src:code.slice(n.range[0],n.range[0]+90)});return}
      const k=w.i1>=0?keys(n.arguments[w.i1]):{keys:null,dyn:true};out.rpc.push({f:rel,l:line,name:nm,keys:k.keys,dyn:k.dyn,via:w.name})})}}

// ── 서버와 견줄 목록 만들기
const uniq=a=>[...new Set(a)],ok=s=>/^[a-z0-9_]+$/i.test(s),okB=s=>/^[a-z0-9_-]+$/i.test(s);
// 사내 화면(로그인한 직원)에서만 쓰는 파일: 인트라넷 · 관리자 · 메일. 그 밖은 공개 화면(로그인 없이도 열림)
const staffOnly=f=>/^(intranet|admin|mail)\//.test(f);
const RPC={};   // "이름:인자,인자" → 공개 화면에서도 부르는지
for(const r of out.rpc){if(!ok(r.name))continue;const k=r.name+":"+(r.dyn||!r.keys?"*":r.keys.filter(ok).slice().sort().join(","));RPC[k]=RPC[k]||!staffOnly(r.f)}
for(const r of out.rest)if(r.rpc&&ok(r.name)){const k=r.name+":*";RPC[k]=RPC[k]||!staffOnly(r.f)}
const TAB={};for(const t of out.tab){if(!ok(t.table))continue;const s=(TAB[t.table]=TAB[t.table]||new Set());[...t.cols,...t.wcols].filter(ok).forEach(c=>s.add(c))}
for(const r of out.rest)if(!r.rpc&&ok(r.name)){const s=(TAB[r.name]=TAB[r.name]||new Set());((/select=([^&]+)/.exec(r.q)||[])[1]||"").split(",").filter(ok).forEach(c=>s.add(c))}
const BK=uniq(out.bucket.map(b=>b.name)).filter(okB),RT=uniq(out.rt.map(r=>r.table).filter(Boolean)).filter(ok);
const rpcStr=Object.keys(RPC).sort().map(k=>k+":"+(RPC[k]?"p":"s")).join("|"),tabStr=Object.keys(TAB).sort().map(t=>t+":"+[...TAB[t]].sort().join(",")).join("|");
if(!ARGS.includes("--sql")){
  console.log(`서버 함수 호출 ${Object.keys(RPC).length}가지 (함수 ${uniq(out.rpc.map(r=>r.name)).length}개) · 표 ${Object.keys(TAB).length}개 · 저장소 통 ${BK.length}개 (${BK.join(", ")}) · 실시간 ${RT.length}개 (${RT.join(", ")}) · 엣지 함수 ${uniq(out.fn.map(f=>f.name)).length}개 (${uniq(out.fn.map(f=>f.name)).sort().join(", ")})`);
  if(out.dyn.length)console.log(`이름을 코드로 만들어 불러서 대조하지 못하는 곳 ${out.dyn.length}곳: `+out.dyn.map(d=>d.f+":"+d.l).join(", "));
  console.log("서버와 견주려면 --sql 로 출력한 SQL 을 Supabase 에서 실행하세요 (0줄이면 통과).");process.exit(0)}
// 이름 · 열은 영문자 · 숫자 · 밑줄만 통과시켰으므로 SQL 문자열에 그대로 넣어도 안전합니다
console.log(`with u as (select split_part(x,':',1) n, split_part(x,':',2) a0, split_part(x,':',3) w from regexp_split_to_table('${rpcStr}','\\|') x),
uu as (select n, w, a0='*' dyn, case when a0 in ('','*') then '{}'::text[] else string_to_array(a0,',') end a from u),
f as (select p.proname n, coalesce(p.proargnames[1:p.pronargs],'{}')::text[] a, p.pronargs-p.pronargdefaults need, has_function_privilege('authenticated',p.oid,'execute') auth, has_function_privilege('anon',p.oid,'execute') anon from pg_proc p where p.pronamespace='public'::regnamespace and p.prokind='f'),
t as (select split_part(x,':',1) tb, case when split_part(x,':',2)='' then '{}'::text[] else string_to_array(split_part(x,':',2),',') end cols from regexp_split_to_table('${tabStr}','\\|') x),
r as (
 select 'rpc' k, uu.n||'('||array_to_string(uu.a,',')||')' what,
  case when not exists(select 1 from f where f.n=uu.n) then '없는 서버 함수'
       when not uu.dyn and not exists(select 1 from f where f.n=uu.n and uu.a <@ f.a and f.a[1:f.need] <@ uu.a) then '인자가 안 맞음 · 서버: '||(select string_agg('('||array_to_string(f.a,',')||')',' 또는 ') from f where f.n=uu.n)
       when not exists(select 1 from f where f.n=uu.n and f.auth) then '로그인한 사용자가 실행할 수 없음'
       when uu.w='p' and not exists(select 1 from f where f.n=uu.n and f.anon) then '참고: 공개 화면이 부르는데 로그인 없이는 실행할 수 없음 (로그인 뒤에만 쓰면 정상)' end why from uu
 union all select 'table', t.tb, '없는 표' from t where not exists(select 1 from information_schema.tables where table_schema='public' and table_name=t.tb)
 union all select 'column', t.tb||'.'||c, '없는 열' from t, unnest(t.cols) c where exists(select 1 from information_schema.tables where table_schema='public' and table_name=t.tb) and not exists(select 1 from information_schema.columns where table_schema='public' and table_name=t.tb and column_name=c)
 union all select 'bucket', b, '없는 저장소 통' from unnest(string_to_array('${BK.join(",")}',',')) b where not exists(select 1 from storage.buckets where id=b)
 union all select 'realtime', x, '실시간 게시에 없음 (바뀌어도 화면에 알림이 오지 않음)' from unnest(string_to_array('${RT.join(",")}',',')) x where not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename=x))
select k, what, why from r where why is not null order by (why like '참고:%'), k, what;`);
