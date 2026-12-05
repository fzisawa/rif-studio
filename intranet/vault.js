/* 문서 보관함: 표준 문서 · 계약서 · 세무 자료를 번호를 붙여 모아 두는 곳
   - 문서 번호는 서버가 붙여요: RIF-연도-개정번호-무작위 5자 (예: RIF-2026-01-K7QX2). 개정판은 무작위 부분이 같고 개정번호만 올라가요.
   - 올리기는 대표 · 경영지원만. 보존 기한이 남은 문서는 대표도 지울 수 없어요 (서버가 막아요).
   - 서명이 끝난 작업 배정서 PDF는 계약서로 자동 등록돼요 (5년 보존). */
window.RIFVAULT=(()=>{
const $=id=>document.getElementById(id);
const toast=t=>{try{RIFAPP.toast(t)}catch(_){}};
const KIND={standard:"표준 문서",contract:"계약서",tax:"세무 · 원천징수",policy:"규정 · 방침",etc:"기타"},KEEP={standard:"",contract:"5",tax:"5",policy:"",etc:""};
const VIS={boss:"대표만",mgmt:"대표 · 경영지원",staff:"모든 직원"};
const sz=n=>!n?"":n<1024*1024?Math.max(1,Math.round(n/1024))+"KB":(n/1048576).toFixed(1)+"MB";
const today=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
let ROLE=null,rows=[],fk="",q="",old=false,busy=false;
const css=`#pv .vbar{display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;margin:0 0 14px}#pv .vbar .sp{flex:1}
#pv .vhint{font-size:13px;color:var(--mut);margin:0 0 14px;line-height:1.6;padding:10px 14px;border:1px dashed var(--ln2)}
#pv .vno{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:13px;white-space:nowrap;font-weight:600}
#pv .vf{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px 14px;align-items:end;margin:0 0 16px;padding:14px;border:1px solid var(--ln)}
#pv .vf label{display:flex;flex-direction:column;gap:4px;font-size:13px}#pv .vf .w2{grid-column:1/-1}
#pv .chip{display:inline-block;font-size:12px;padding:1px 8px;border:1px solid var(--ln2);border-radius:99px;white-space:nowrap}#pv .chip.lock{border-color:#b7791f;color:#b7791f}#pv .chip.old{color:var(--mut)}
#pv td small{color:var(--mut)}#pv .ac{white-space:nowrap}`;
const sel=(opts,v)=>{const s=el("select",{},opts.map(([a,b])=>el("option",{value:a,textContent:b})));s.value=v==null?opts[0][0]:v;return s};
async function uid(){const {data}=await db.auth.getSession();return data&&data.session?data.session.user.id:null}
/* 파일(또는 만든 내용)을 올리고 번호를 받아요. ref_type · ref_id가 같은 문서가 이미 있으면 그 문서의 개정판으로 올려요 */
async function put({blob,filename,title,note,kind,visibility,keep_years,ref_type,ref_id,prev_id}){
  const u=await uid();if(!u)throw new Error("로그인이 필요해요");
  if(blob.size>30*1024*1024)throw new Error("30MB 이하 파일만 올릴 수 있어요");
  if(!prev_id&&ref_type&&ref_id){const {data}=await db.from("doc_vault").select("id,rev").eq("ref_type",ref_type).eq("ref_id",ref_id).order("rev",{ascending:false}).limit(1);if(data&&data.length)prev_id=data[0].id}
  const ext=(String(filename).split(".").pop()||"bin").replace(/[^a-zA-Z0-9]/g,"").slice(0,8)||"bin",path=u+"/"+Date.now()+"-"+Math.random().toString(36).slice(2,8)+"."+ext;
  const up=await db.storage.from("doc-vault").upload(path,blob,{contentType:blob.type||"application/octet-stream"});
  if(up.error)throw new Error("파일을 올리지 못했어요: "+up.error.message);
  const {data,error}=await db.rpc("doc_register",{p:{kind,title,note:note||"",visibility,path,filename,size:String(blob.size),keep_years:keep_years?String(keep_years):"",ref_type:ref_type||"",ref_id:ref_id||"",prev_id:prev_id||"",by_name:(window.RIFAPP&&RIFAPP.myName)||""}});
  if(error){await db.storage.from("doc-vault").remove([path]);throw new Error(error.message)}
  return data}
async function load(){const box=$("pv");if(!box)return;
  if(!$("vcss"))document.head.append(el("style",{id:"vcss",textContent:css}));
  if(!ROLE){const {data}=await db.rpc("my_roles");ROLE=data||{owner:false,boss:false,mgmt:false}}
  const {data,error}=await db.from("doc_vault").select("*").order("created_at",{ascending:false}).limit(1000);
  if(error)return box.replaceChildren(el("p",{className:"note err",textContent:"문서를 불러오지 못했어요: "+error.message}));
  rows=data||[];draw()}
function form(prev){const f=el("div",{className:"vf"}),kind=sel(Object.entries(KIND),prev?prev.kind:"standard"),ti=el("input",{maxLength:200,placeholder:"문서 제목 (예: 표준 견적서 양식)",value:prev?prev.title:""}),nt=el("input",{maxLength:500,placeholder:prev?"무엇이 바뀌었는지 (선택)":"메모 (선택)"}),
    vis=sel(Object.entries(VIS).filter(([k])=>k!=="boss"||ROLE.boss),prev?prev.visibility:"staff"),keep=sel([["","보존 기한 없음"],["3","3년 보존"],["5","5년 보존"],["10","10년 보존"]],prev?(prev.keep_until?"5":""):""),file=el("input",{type:"file",multiple:!prev}),
    ok=el("button",{type:"button",className:"btn",textContent:prev?"개정판 올리기":"올리고 번호 받기"}),no=el("button",{type:"button",className:"btn ghost",textContent:"닫기"});
  if(prev)kind.disabled=true;else kind.onchange=()=>{keep.value=KEEP[kind.value];vis.value=kind.value==="standard"||kind.value==="policy"?"staff":ROLE.boss&&kind.value==="contract"?"boss":"mgmt"};
  const L=(t,x,c)=>el("label",{className:c||""},[el("span",{textContent:t}),x]);
  no.onclick=()=>$("vform").replaceChildren();
  ok.onclick=async()=>{const fl=file.files[0],many=[...file.files];if(busy)return;
    /* 여러 파일을 한꺼번에: 제목은 파일 이름으로 붙이고, 종류 · 볼 수 있는 사람 · 보존은 위에서 고른 대로 모두에게 적용해요 */
    if(many.length>1){if(!confirm(many.length+"개 파일을 한꺼번에 올릴까요?\n제목은 파일 이름으로 붙고, 종류("+KIND[kind.value]+") · 볼 수 있는 사람("+VIS[vis.value]+")"+(keep.value?" · "+keep.value+"년 보존":"")+"이 모두에게 적용돼요."+(keep.value?"\n보존 기간에는 대표도 지울 수 없어요.":"")))return;
      busy=true;ok.disabled=true;const done=[],fail=[];
      for(const f of many){ok.textContent="올리는 중… "+(done.length+fail.length+1)+" / "+many.length;
        try{const r=await put({blob:f,filename:f.name,title:f.name.replace(/\.[^.]+$/,"").replace(/_/g," "),note:nt.value.trim(),kind:kind.value,visibility:vis.value,keep_years:keep.value});done.push(r.doc_no)}catch(e){fail.push(f.name+": "+e.message)}}
      busy=false;toast(done.length+"개를 올렸어요");if(fail.length)alert("올리지 못한 파일:\n"+fail.join("\n"));$("vform").replaceChildren();return load()}
    if(!ti.value.trim()||!fl)return alert("제목과 파일을 모두 넣어 주세요.");
    if(keep.value&&!confirm(keep.value+"년 보존으로 올리면 그 기간에는 대표도 지울 수 없어요. 올릴까요?"))return;
    busy=true;ok.disabled=true;ok.textContent="올리는 중…";
    try{const r=await put({blob:fl,filename:fl.name,title:ti.value.trim(),note:nt.value.trim(),kind:kind.value,visibility:vis.value,keep_years:keep.value,prev_id:prev?prev.id:""});toast("문서 번호 "+r.doc_no+" ✓");$("vform").replaceChildren();load()}
    catch(e){alert(e.message);ok.disabled=false;ok.textContent=prev?"개정판 올리기":"올리고 번호 받기"}busy=false};
  f.append(...(prev?[el("p",{className:"w2",style:"margin:0;font-size:13px",textContent:"'"+prev.doc_no+" · "+prev.title+"'의 개정판을 올려요. 번호의 개정번호만 올라가고, 이전 판은 그대로 남아요."})]:[]),L("종류",kind),L("제목",ti),L("볼 수 있는 사람",vis),L("보존",keep),L(prev?"바뀐 내용":"메모",nt,"w2"),L(prev?"파일 (30MB 이하)":"파일 (30MB 이하 · 여러 개를 고르면 파일 이름을 제목으로 한꺼번에 올려요)",file,"w2"),el("div",{className:"vbar w2",style:"margin:0"},[ok,no]));
  $("vform").replaceChildren(f)}
function draw(){const box=$("pv"),t0=today(),latest={};rows.forEach(r=>{if(!latest[r.code]||latest[r.code]<r.rev)latest[r.code]=r.rev});
  const list=rows.filter(r=>(!fk||r.kind===fk)&&(old||latest[r.code]===r.rev)&&(!q||(r.doc_no+" "+r.title+" "+r.note+" "+r.filename).toLowerCase().includes(q)));
  const kf=sel([["","전체 종류"],...Object.entries(KIND)],fk);kf.onchange=()=>{fk=kf.value;draw()};
  const sq=el("input",{type:"search",placeholder:"번호 · 제목으로 찾기",value:q});sq.oninput=()=>{q=sq.value.trim().toLowerCase();clearTimeout(sq._t);sq._t=setTimeout(()=>{draw();const n=$("pv").querySelector('input[type=search]');if(n){n.focus();n.setSelectionRange(n.value.length,n.value.length)}},250)};
  const oc=el("input",{type:"checkbox",checked:old});oc.onchange=()=>{old=oc.checked;draw()};
  const add=el("button",{type:"button",className:"btn",textContent:"＋ 문서 올리기"});add.onclick=()=>form();
  const trs=list.map(r=>{const locked=r.keep_until&&r.keep_until>=t0,isOld=latest[r.code]!==r.rev,acts=[];
    const dl=el("button",{type:"button",className:"btn small",textContent:"내려받기"});dl.onclick=async()=>{const {data,error}=await db.storage.from(r.bucket).createSignedUrl(r.path,60,{download:r.doc_no+"_"+r.filename});if(error||!data)return alert("파일을 열지 못했어요.");location.href=data.signedUrl};acts.push(dl);
    if(ROLE.mgmt&&!isOld&&r.bucket==="doc-vault"&&(r.visibility!=="boss"||ROLE.boss)){const rv=el("button",{type:"button",className:"btn small ghost",textContent:"개정"});rv.onclick=()=>{form(r);$("vform").scrollIntoView({block:"nearest"})};acts.push(" ",rv)}
    if(ROLE.boss&&!locked){const x=el("button",{type:"button",className:"btn small danger",textContent:"삭제"});x.onclick=async()=>{if(!confirm(r.doc_no+" · "+r.title+"\n이 문서를 삭제할까요? 되돌릴 수 없어요."))return;
        const {data,error}=await db.rpc("doc_delete",{p_id:r.id});if(error)return alert("삭제하지 못했어요: "+error.message);if(data&&data.bucket==="doc-vault")await db.storage.from("doc-vault").remove([data.path]);toast("삭제했어요");load()};acts.push(" ",x)}
    return el("tr",{},[el("td",{},[el("span",{className:"vno",textContent:r.doc_no}),...(isOld?[" ",el("span",{className:"chip old",textContent:"이전 판"})]:[])]),el("td",{textContent:KIND[r.kind]||r.kind}),
      el("td",{},[el("b",{textContent:r.title}),...(r.note?[el("br"),el("small",{textContent:r.note})]:[]),el("br"),el("small",{textContent:r.filename+(r.size?" · "+sz(r.size):"")})]),
      el("td",{},r.keep_until?[el("span",{className:"chip"+(locked?" lock":""),textContent:(locked?"보존 ":"")+r.keep_until+" 까지"})]:["-"]),el("td",{textContent:VIS[r.visibility]||r.visibility}),
      el("td",{},[r.created_by_name||(r.created_by||"").split("@")[0],el("br"),el("small",{textContent:String(r.created_at).slice(0,10)})]),el("td",{className:"ac"},acts)])});
  box.replaceChildren(el("p",{className:"vhint",textContent:"표준 문서 · 계약서 · 세무 자료를 번호를 붙여 모아 두는 곳이에요. 번호는 RIF-연도-개정번호-무작위 5자로 서버가 붙여요. 개정판을 올리면 개정번호만 올라가고 이전 판도 남아요. 보존 기한이 남은 문서는 누구도 지울 수 없어요. 서명이 끝난 작업 배정서와 원천징수 자료는 자동으로 여기에 모여요."+(ROLE.mgmt?"":" 올리기는 대표 · 경영지원만 할 수 있어요.")}),
    el("div",{className:"vbar"},[...(ROLE.mgmt?[add]:[]),kf,sq,el("label",{style:"display:inline-flex;gap:6px;align-items:center;font-size:13px"},[oc,"이전 판도 보기"]),el("span",{className:"sp"}),el("span",{className:"note",textContent:list.length+"건"})]),el("div",{id:"vform"}),
    list.length?el("div",{className:"mtw"},[el("table",{className:"mt"},[el("thead",{},[el("tr",{},["문서 번호","종류","제목","보존","볼 수 있는 사람","올린 사람",""].map(t=>el("th",{textContent:t})))]),el("tbody",{},trs)])]):el("p",{className:"note",textContent:rows.length?"조건에 맞는 문서가 없어요.":"아직 보관한 문서가 없어요."}))}
function start(){const tb=document.querySelector('#tabs button[data-t="v"]');if(tb)tb.addEventListener("click",load)}
start();
return {load,put,reset(){ROLE=null;rows=[]}};
})();
