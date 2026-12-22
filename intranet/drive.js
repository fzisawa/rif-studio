/* 드라이브: 내부 파일을 폴더로 나눠 보관하는 곳
   - 문서만 보관해요 (PDF · 한글 · 워드 · 엑셀 · 파워포인트 · 글 · 스캔 그림). 대표와 경영지원만 볼 수 있고, 파트너에게는 탭이 보이지 않아요.
   - 맨 위 폴더마다 "대표만" 또는 "대표 · 경영지원"을 정해요. 그 안의 폴더와 파일은 맨 위 폴더를 따라가요.
   - 지우면 휴지통에 30일 있다가 사라져요. 그 전에는 되살릴 수 있어요. 완전히 지우기는 대표만 해요.
   - 파일은 저장소(drive)에, 폴더 구조는 대장(drive_nodes)에 있어요. 고치는 일은 모두 서버 함수(drive_*)가 권한을 확인하고 해요. */
window.RIFDRIVE=(()=>{
const $=id=>document.getElementById(id);
const toast=t=>{try{RIFAPP.toast(t)}catch(_){}};
const MAXF=50*1024*1024,CAP=1024*1024*1024;
const AC={boss:"대표만",mgmt:"대표 · 경영지원"};
const DOCX=["pdf","hwp","hwpx","doc","docx","xls","xlsx","ppt","pptx","txt","md","csv","rtf","odt","ods","odp","png","jpg","jpeg","webp"];
let ROLE=null,nodes=[],by={},cur=null,view="files",USE=null,q="",openRow=null,ups=[],loaded=false;
const css=`#pdr [hidden]{display:none!important}
#pdr .dv-hint{font-size:13px;color:var(--mut);margin:0 0 14px;line-height:1.6;padding:10px 14px;border:1px dashed var(--ln2)}
#pdr .dv-bar{display:flex;flex-wrap:wrap;gap:8px 10px;align-items:center;margin:0 0 12px}
#pdr .dv-bar input[type=search]{flex:1 1 180px;min-width:0;max-width:320px}
#pdr .dv-crumb{display:flex;flex-wrap:wrap;gap:4px 6px;align-items:center;font-size:15px;margin:0 0 12px;line-height:1.5}
#pdr .dv-crumb button{background:none;border:0;padding:2px 4px;font:inherit;color:var(--fg);cursor:pointer;text-decoration:underline;text-underline-offset:3px}
#pdr .dv-crumb b{padding:2px 4px;overflow-wrap:anywhere}#pdr .dv-crumb i{color:var(--mut);font-style:normal}
#pdr .dv-use{font-size:12.5px;color:var(--mut);margin:0 0 14px;line-height:1.6}
#pdr .dv-meter{height:6px;background:var(--hv);border:1px solid var(--ln);margin:4px 0 0;max-width:420px}#pdr .dv-meter i{display:block;height:100%;background:var(--ac)}#pdr .dv-meter.hot i{background:var(--bad)}
#pdr .dv-list{border-top:2px solid var(--rule,var(--fg));border-bottom:1px solid var(--ln2)}
#pdr .dv-row{display:grid;grid-template-columns:26px minmax(0,1fr) 92px 190px auto;gap:6px 12px;align-items:center;padding:10px 8px;border-bottom:1px solid var(--ln);font-size:14px}
#pdr .dv-row:last-child{border-bottom:0}#pdr .dv-row.h{font-size:12px;color:var(--mut);font-weight:700;padding:7px 8px}
#pdr .dv-row.it{cursor:pointer}#pdr .dv-row.it:hover{background:var(--hv)}
#pdr .dv-row svg{width:22px;height:22px;display:block;fill:none;stroke:currentColor;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}
#pdr .dv-nm{min-width:0;overflow-wrap:anywhere;line-height:1.45}#pdr .dv-nm b{font-weight:600}#pdr .dv-nm small{display:block;color:var(--mut);font-size:12.5px}
#pdr .dv-sz,#pdr .dv-dt{color:var(--mut);font-size:13px;font-variant-numeric:tabular-nums}#pdr .dv-dt{line-height:1.4}
#pdr .dv-chip{display:inline-block;font-size:12px;padding:1px 9px;border:1px solid var(--ln2);border-radius:99px;white-space:nowrap;margin-left:6px;vertical-align:1px}
#pdr .dv-act{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:4px 0 2px 38px}
#pdr .dv-act input,#pdr .dv-act select{min-width:0;flex:1 1 200px;max-width:360px}
#pdr .dv-form{display:flex;flex-wrap:wrap;gap:8px 10px;align-items:end;padding:12px 14px;border:1px solid var(--ln);margin:0 0 12px}
#pdr .dv-form label{display:flex;flex-direction:column;gap:4px;font-size:13px;flex:1 1 200px;min-width:0}#pdr .dv-form input,#pdr .dv-form select{min-width:0;width:100%;box-sizing:border-box}
#pdr .dv-up{border:1px solid var(--ln);padding:10px 14px;margin:0 0 12px;font-size:13px;display:grid;gap:8px}
#pdr .dv-up div{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 10px;align-items:center}#pdr .dv-up span{overflow-wrap:anywhere}#pdr .dv-up progress{grid-column:1/-1;width:100%;height:6px}
#pdr .dv-up .err{color:var(--bad)}
#pdr .dv-drop{outline:2px dashed var(--ac);outline-offset:-2px;background:var(--hv)}
#pdr .dv-empty{padding:28px 12px;color:var(--mut);font-size:14px;text-align:center;line-height:1.7}
#pdr .dv-pv{border:1px solid var(--ln2);background:#2b2932;margin:0 0 14px}
#pdr .dv-pvh{display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:8px 12px;background:var(--bg,#fff);border-bottom:1px solid var(--ln)}#pdr .dv-pvh b{flex:1 1 160px;min-width:0;font-size:13.5px;overflow-wrap:anywhere}#pdr .dv-pvh small{color:var(--mut);white-space:nowrap}
#pdr .dv-pvb{max-height:78vh;overflow:auto;-webkit-overflow-scrolling:touch;padding:12px 8px 20px;text-align:center}
#pdr .dv-pvb canvas,#pdr .dv-pvb img,#pdr .dv-pvb video{display:block;margin:0 auto 10px;max-width:100%;height:auto;background:#fff;box-shadow:0 2px 10px #0005}#pdr .dv-pvb video{background:#000;max-height:70vh}
#pdr .dv-pvb audio{width:min(560px,100%);margin:24px auto}#pdr .dv-pvb pre{background:#fff;color:#1b1a1f;text-align:left;margin:0 auto;max-width:900px;padding:14px 16px;font-size:13px;line-height:1.6;white-space:pre-wrap;overflow-wrap:anywhere}
#pdr .dv-pvm{color:#fff;padding:30px 14px;line-height:1.7;font-size:14px}
@media (max-width:760px){#pdr .dv-row{grid-template-columns:24px minmax(0,1fr) auto;gap:2px 10px}#pdr .dv-row.h{display:none}#pdr .dv-sz{grid-column:2;grid-row:2}#pdr .dv-dt{grid-column:2;grid-row:3}#pdr .dv-row>.dv-mg{grid-column:3;grid-row:1}#pdr .dv-act{padding-left:0}}`;
const IC={folder:"<path d='M3.5 7.5a2 2 0 0 1 2-2h4l2 2.5h7a2 2 0 0 1 2 2v7.5a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z'/>",
  file:"<path d='M7 3.5h7l4.5 4.5v11a1.5 1.5 0 0 1-1.5 1.5H7A1.5 1.5 0 0 1 5.5 19V5A1.5 1.5 0 0 1 7 3.5z'/><path d='M14 3.5V8h4.5'/>"};
const svg=k=>{const s=document.createElementNS("http://www.w3.org/2000/svg","svg");s.setAttribute("viewBox","0 0 24 24");s.setAttribute("aria-hidden","true");s.innerHTML=IC[k];return s};
const btn=(t,cls,fn)=>{const b=el("button",{type:"button",className:cls||"btn ghost",textContent:t});b.onclick=fn;return b};
const sz=n=>n>=1073741824?(n/1073741824).toFixed(2)+"GB":n>=1048576?(n/1048576).toFixed(1)+"MB":n>=1024?Math.round(n/1024)+"KB":(n||0)+"B";
const dt=s=>s?new Date(s).toLocaleString("ko-KR",{year:"numeric",month:"numeric",day:"numeric",hour:"2-digit",minute:"2-digit"}):"";
const err=e=>alert((e&&e.message)||"처리하지 못했어요. 잠시 뒤 다시 해 주세요.");
const ext=n=>{const m=/\.([A-Za-z0-9]{1,8})$/.exec(n||"");return m?m[1].toLowerCase():""};
const rootOf=n=>by[n.root]||n;
const canW=n=>{const r=rootOf(n);return !!ROLE&&(r.access==="boss"?!!(ROLE.boss||ROLE.owner):!!(ROLE.boss||ROLE.owner||ROLE.mgmt))};
const boss=()=>!!(ROLE&&(ROLE.boss||ROLE.owner));
const kids=id=>nodes.filter(n=>!n.deleted_at&&(n.parent||null)===id).sort((a,b)=>(a.kind===b.kind?0:a.kind==="folder"?-1:1)||a.name.localeCompare(b.name,"ko",{numeric:true}));
const pathOf=n=>{const a=[];let x=n,i=0;while(x&&i++<40){a.unshift(x);x=x.parent?by[x.parent]:null}return a};
const pathText=n=>pathOf(n).map(x=>x.name).join(" › ");
const acLabel=r=>AC[r.access]||AC.mgmt;
const rpc=async(fn,a)=>{const {data,error}=await db.rpc(fn,a);if(error)throw new Error(error.message);return data};
const rmObjs=async keys=>{for(let i=0;i<keys.length;i+=100){try{await db.storage.from("drive").remove(keys.slice(i,i+100))}catch(_){}}};

async function load(keep){const box=$("pdr");if(!box)return;
  if(!$("dvcss"))document.head.append(el("style",{id:"dvcss",textContent:css}));
  if(!ROLE){const {data}=await db.rpc("my_roles");ROLE=data||{}}
  if(!loaded)box.replaceChildren(el("p",{className:"note",textContent:"드라이브를 여는 중이에요…"}));
  const {data,error}=await db.from("drive_nodes").select("*").order("name",{ascending:true}).limit(5000);
  if(error)return box.replaceChildren(el("p",{className:"note err",textContent:"드라이브를 불러오지 못했어요: "+error.message}));
  nodes=data||[];by={};nodes.forEach(n=>{by[n.id]=n});loaded=true;
  if(cur&&(!by[cur]||by[cur].deleted_at))cur=null;if(!keep)openRow=null;
  if(ROLE.boss||ROLE.owner||ROLE.mgmt){try{USE=await rpc("drive_usage",{})}catch(_){USE=null}}
  draw();
  /* 휴지통에 30일 넘게 있던 것과 올리다 만 파일을 치워요 (대표가 열 때) */
  if(boss()&&!load.swept){load.swept=true;try{const r=await rpc("drive_sweep",{});if(r&&r.keys&&r.keys.length){await rmObjs(r.keys);load(true)}}catch(_){}}}

/* ── 올리기: 저장소에 먼저 올리고(진행 막대), 대장에 적어요 ── */
function putObj(key,file,onp){return new Promise((res,rej)=>{(async()=>{let tok="";try{tok=(await db.auth.getSession()).data.session.access_token}catch(_){}
  if(!tok)return rej(new Error("로그인이 풀렸어요. 다시 로그인해 주세요."));
  const x=new XMLHttpRequest();x.open("POST",RIF.URL+"/storage/v1/object/drive/"+key);x.setRequestHeader("Authorization","Bearer "+tok);x.setRequestHeader("apikey",RIF.KEY);x.setRequestHeader("x-upsert","false");
  x.setRequestHeader("Content-Type",file.type||"application/octet-stream");x.setRequestHeader("cache-control","max-age=3600");
  x.upload.onprogress=e=>{if(e.lengthComputable)onp(e.loaded/e.total)};
  x.onload=()=>{if(x.status>=200&&x.status<300)return res();let m="";try{m=JSON.parse(x.responseText).message||""}catch(_){}rej(new Error(x.status===413||/exceeded|too large/i.test(m)?"파일이 너무 커요 (하나에 "+sz(MAXF)+"까지)":"올리지 못했어요"+(m?": "+m:" ("+x.status+")")))};
  x.onerror=()=>rej(new Error("통신이 끊겼어요. 다시 올려 주세요."));x.send(file)})().catch(rej)})}
async function upload(files,parent){const p=by[parent];if(!p||!canW(p))return;const list=[...files];if(!list.length)return;
  let uid="";try{uid=(await db.auth.getUser()).data.user.id}catch(_){}if(!uid)return alert("로그인이 풀렸어요. 다시 로그인해 주세요.");
  const jobs=list.map(f=>({f,name:f.name,p:0,st:!DOCX.includes(ext(f.name))||f.size>MAXF?"err":"wait",msg:!DOCX.includes(ext(f.name))?"문서 파일만 올릴 수 있어요 (PDF · 한글 · 워드 · 엑셀 · 파워포인트 · 글 · 스캔 그림).":f.size>MAXF?"파일이 너무 커요 ("+sz(f.size)+"). 하나에 "+sz(MAXF)+"까지 올릴 수 있어요.":""}));ups.push(...jobs);drawUps();
  for(const j of jobs){if(j.st==="err")continue;j.st="up";drawUps();const key="u/"+uid+"/"+crypto.randomUUID();
    try{await putObj(key,j.f,v=>{j.p=v;drawUps()});
      try{await rpc("drive_add_file",{p_parent:parent,p_name:j.name,p_size:j.f.size,p_mime:j.f.type||"",p_obj:key})}catch(e){await rmObjs([key]);throw e}
      j.st="ok";j.p=1}catch(e){j.st="err";j.msg=e.message}drawUps()}
  const ok=jobs.filter(j=>j.st==="ok").length;if(ok)toast("파일 "+ok+"개를 올렸어요");ups=ups.filter(j=>j.st!=="ok");await load(true)}
function drawUps(){const b=$("dvup");if(!b)return;b.hidden=!ups.length;if(!ups.length)return b.replaceChildren();
  b.replaceChildren(...ups.map(j=>el("div",{},[el("span",{className:j.st==="err"?"err":"",textContent:j.name+(j.st==="err"?" — "+j.msg:"")}),el("span",{textContent:j.st==="wait"?"기다리는 중":j.st==="up"?Math.round(j.p*100)+"%":j.st==="ok"?"올렸어요":""}),...(j.st==="up"?[el("progress",{max:1,value:j.p})]:[])])),
    ...(ups.some(j=>j.st==="err")&&!ups.some(j=>j.st==="up"||j.st==="wait")?[el("div",{},[el("span",{}),btn("알림 닫기","btn small ghost",()=>{ups=[];drawUps()})])]:[]))}

/* ── 열어 보기 ── */
const PDFJS="https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/";let pdfP=null;
const pdfjs=()=>pdfP||(pdfP=import(PDFJS+"build/pdf.min.mjs").then(m=>{m.GlobalWorkerOptions.workerSrc=PDFJS+"build/pdf.worker.min.mjs";return m}).catch(e=>{pdfP=null;throw e}));
const signed=async(n,dl)=>{const {data,error}=await db.storage.from("drive").createSignedUrl(n.obj,600,dl?{download:n.name}:undefined);if(error||!data)throw new Error("파일을 열지 못했어요");return data.signedUrl};
async function download(n){try{const u=await signed(n,true),a=el("a",{href:u,download:n.name,rel:"noopener"});document.body.append(a);a.click();a.remove()}catch(e){err(e)}}
async function preview(n){const host=$("dvpv");if(!host)return;const body=el("div",{className:"dv-pvb"}),pg=el("small",{textContent:sz(n.size)}),box=el("div",{className:"dv-pv"});let alive=true;
  const msg=t=>body.replaceChildren(el("div",{className:"dv-pvm",textContent:t}));
  box.append(el("div",{className:"dv-pvh"},[el("b",{textContent:n.name}),pg,btn("내려받기","btn small ghost",()=>download(n)),btn("닫기","btn small ghost",()=>{alive=false;host.replaceChildren()})]),body);
  host.replaceChildren(box);msg("파일을 여는 중이에요…");try{box.scrollIntoView({block:"nearest",behavior:"smooth"})}catch(_){}
  const e=ext(n.name),m=n.mime||"";
  try{const u=await signed(n);if(!alive)return;
    if(/^image\//.test(m)||["png","jpg","jpeg","gif","webp","svg","avif"].includes(e)){const im=el("img",{alt:n.name});im.onerror=()=>msg("이 그림은 화면에 보여 줄 수 없어요. 내려받아서 열어 주세요.");im.src=u;body.replaceChildren(im)}
    else if(/^audio\//.test(m)||["mp3","wav","m4a","aac","ogg","flac","opus"].includes(e)){const a=el("audio",{controls:true,preload:"metadata",src:u});a.onerror=()=>msg("이 음원은 여기서 재생할 수 없는 형식이에요. 내려받아서 들어 주세요.");body.replaceChildren(a)}
    else if(/^video\//.test(m)||["mp4","webm","mov","m4v"].includes(e)){const v=el("video",{controls:true,preload:"metadata",playsInline:true,src:u});v.onerror=()=>msg("이 영상은 여기서 재생할 수 없는 형식이에요. 내려받아서 봐 주세요.");body.replaceChildren(v)}
    else if(m==="application/pdf"||e==="pdf"){const buf=await (await fetch(u)).arrayBuffer(),lib=await pdfjs(),doc=await lib.getDocument({data:buf,cMapUrl:PDFJS+"cmaps/",cMapPacked:true,standardFontDataUrl:PDFJS+"standard_fonts/"}).promise;if(!alive||!box.isConnected)return;
      body.replaceChildren();const k=doc.numPages,w=Math.max(260,Math.min(body.clientWidth-16,900)),dpr=Math.min(window.devicePixelRatio||1,2);pg.textContent="모두 "+k+"쪽 · "+sz(n.size);
      for(let i=1;i<=k&&alive&&box.isConnected;i++){const page=await doc.getPage(i),v0=page.getViewport({scale:1}),vp=page.getViewport({scale:w/v0.width*dpr}),cv=el("canvas",{width:Math.floor(vp.width),height:Math.floor(vp.height)});cv.style.width=Math.floor(vp.width/dpr)+"px";body.append(cv);await page.render({canvasContext:cv.getContext("2d"),viewport:vp}).promise}}
    else if((/^text\//.test(m)||["txt","md","csv","json","log","srt","lrc"].includes(e))&&n.size<=1048576){const t=await (await fetch(u)).text();if(alive)body.replaceChildren(el("pre",{textContent:t}))}
    else msg("이 형식은 화면에서 바로 볼 수 없어요. 위의 '내려받기'를 눌러 주세요.")}
  catch(x){if(alive)msg("화면에 보여 주지 못했어요. 위의 '내려받기'를 눌러 주세요.")}}

/* ── 한 줄 아래에 펼쳐지는 관리 줄 ── */
function actions(n){const w=el("div",{className:"dv-act"}),top=!n.parent,can=canW(n)&&(!top||boss());
  const base=()=>{const a=[];if(n.kind==="file")a.push(btn("열어 보기","btn small",()=>preview(n)),btn("내려받기","btn small ghost",()=>download(n)));
    if(can){a.push(btn("이름 바꾸기","btn small ghost",rename));if(!top)a.push(btn("옮기기","btn small ghost",move));if(top)a.push(btn("볼 수 있는 사람 바꾸기","btn small ghost",access));a.push(btn("휴지통으로","btn small danger",trash))}
    w.replaceChildren(...a)};
  const rename=()=>{const i=el("input",{value:n.name,maxLength:120}),go=async()=>{try{await rpc("drive_rename",{p_id:n.id,p_name:i.value});toast("이름을 바꿨어요");load()}catch(e){err(e)}};i.onkeydown=e=>{if(e.key==="Enter"&&!e.isComposing)go()};
    w.replaceChildren(i,btn("바꾸기","btn small",go),btn("그만두기","btn small ghost",base));i.focus();const d=n.kind==="file"?n.name.lastIndexOf("."):-1;try{i.setSelectionRange(0,d>0?d:n.name.length)}catch(_){}};
  const move=()=>{const under=id=>{let x=by[id],k=0;while(x&&k++<40){if(x.id===n.id)return true;x=x.parent?by[x.parent]:null}return false};
    const fs=nodes.filter(f=>f.kind==="folder"&&!f.deleted_at&&canW(f)&&f.id!==n.parent&&!under(f.id)).map(f=>[f.id,pathText(f)]).sort((a,b)=>a[1].localeCompare(b[1],"ko"));
    if(!fs.length){alert("옮길 수 있는 다른 폴더가 없어요.");return}
    const s=el("select",{},fs.map(([a,b])=>el("option",{value:a,textContent:b})));
    w.replaceChildren(s,btn("여기로 옮기기","btn small",async()=>{const t=by[s.value];if(t&&rootOf(t).id!==rootOf(n).id&&!confirm("'"+rootOf(t).name+"' 폴더는 볼 수 있는 사람이 달라요 ("+acLabel(rootOf(t))+"). 옮기면 그 범위의 사람들이 보게 돼요. 옮길까요?"))return;
      try{await rpc("drive_move",{p_id:n.id,p_parent:s.value});toast("옮겼어요");load()}catch(e){err(e)}}),btn("그만두기","btn small ghost",base))};
  const access=()=>{const f=accessForm(n.access);w.replaceChildren(f.sel,btn("바꾸기","btn small",async()=>{if(!confirm("'"+n.name+"' 폴더와 그 안의 모든 것을 볼 수 있는 사람을 '"+AC[f.sel.value]+"'(으)로 바꿀까요?"))return;
      try{await rpc("drive_set_access",{p_id:n.id,p_access:f.sel.value,p_lab:null});toast("바꿨어요");load()}catch(e){err(e)}}),btn("그만두기","btn small ghost",base))};
  const trash=async()=>{const c=n.kind==="folder"?nodes.filter(x=>!x.deleted_at&&pathOf(x).some(p=>p.id===n.id)).length-1:0;
    if(!confirm("'"+n.name+"'"+(c>0?"와 그 안의 "+c+"개":"")+"를 휴지통으로 보낼까요?\n30일 동안은 되살릴 수 있고, 그 뒤에는 완전히 사라져요."))return;
    try{await rpc("drive_trash",{p_id:n.id});toast("휴지통으로 보냈어요");load()}catch(e){err(e)}};
  base();return w}
function accessForm(a){const sel=el("select",{},Object.keys(AC).map(k=>el("option",{value:k,textContent:AC[k]}))),lb=el("span",{hidden:true});sel.value=AC[a]?a:"mgmt";return {sel,lab:lb}}

function draw(){const box=$("pdr");if(!box)return;const mg=!!(ROLE.boss||ROLE.owner||ROLE.mgmt),here=cur?by[cur]:null,w=here?canW(here):boss();
  const hint=el("p",{className:"dv-hint",textContent:mg?"내부 문서를 폴더로 나눠 보관해요. 대표와 경영지원만 볼 수 있고, 맨 위 폴더마다 '대표만'인지 '대표 · 경영지원'인지 정해요. 문서 파일만 올릴 수 있어요 (PDF · 한글 · 워드 · 엑셀 · 파워포인트 · 글 · 스캔 그림). 지운 것은 휴지통에 30일 있다가 사라져요. 결재가 필요한 문서(약속서 · 규정)는 여기 말고 '문서' 탭에 올려 주세요.":"대표와 경영지원만 볼 수 있어요."});
  /* 경로 */
  const crumb=el("div",{className:"dv-crumb"},view==="trash"?[btn("드라이브","",()=>{view="files";cur=null;draw()}),el("i",{textContent:"›"}),el("b",{textContent:"휴지통"})]:
    [here?btn("드라이브","",()=>{cur=null;openRow=null;draw()}):el("b",{textContent:"드라이브"}),...(here?pathOf(here).flatMap((p,i,a)=>[el("i",{textContent:"›"}),i===a.length-1?el("b",{textContent:p.name}):btn(p.name,"",()=>{cur=p.id;openRow=null;draw()})]):[]),
     ...(here?[el("span",{className:"dv-chip",textContent:"볼 수 있는 사람: "+acLabel(rootOf(here))})]:[])]);
  /* 도구 줄 */
  const fi=el("input",{type:"file",multiple:true,hidden:true,accept:DOCX.map(x=>"."+x).join(",")});fi.onchange=()=>{upload(fi.files,cur);fi.value=""};
  const formBox=el("div"),sr=el("input",{type:"search",placeholder:"이름으로 찾기",value:q});sr.oninput=()=>{q=sr.value;paint()};
  const mk=()=>{const nm=el("input",{maxLength:120,placeholder:"폴더 이름"}),f=cur?null:accessForm("mgmt"),go=async()=>{try{await rpc("drive_mkdir",{p_parent:cur,p_name:nm.value,p_access:f?f.sel.value:null,p_lab:null});toast("폴더를 만들었어요");load()}catch(e){err(e)}};
    nm.onkeydown=e=>{if(e.key==="Enter"&&!e.isComposing)go()};
    formBox.replaceChildren(el("div",{className:"dv-form"},[el("label",{},[el("span",{textContent:cur?"새 폴더 이름":"새 맨 위 폴더 이름"}),nm]),...(f?[el("label",{},[el("span",{textContent:"볼 수 있는 사람"}),f.sel])]:[]),btn("만들기","btn",go),btn("그만두기","btn ghost",()=>formBox.replaceChildren())]));
    nm.focus()};
  const trashN=nodes.filter(n=>n.deleted_at).length;
  const bar=el("div",{className:"dv-bar"},view==="trash"?[btn("드라이브로 돌아가기","btn ghost",()=>{view="files";draw()})]:
    [...(w?[btn(cur?"＋ 새 폴더":"＋ 새 맨 위 폴더","btn",mk)]:[]),...(here&&w?[btn("파일 올리기","btn",()=>fi.click()),fi]:[]),sr,...(boss()&&window.RIFARCH?[(()=>{const b=btn("계약서 정리","btn ghost",async()=>{b.disabled=true;b.textContent="계약서 정리하는 중…";try{await RIFARCH.run({manual:true})}finally{await load(true)}});b.title="서명이 끝난 계약(파트너 계약 · 고객 계약 · 작업 배정서) 가운데 아직 드라이브에 없는 것을 PDF로 만들어 '계약서 (전자 서명)' 폴더에 넣어요. 대표가 인트라넷을 열 때 자동으로도 돌아요.";return b})()]:[]),...(mg?[btn("휴지통"+(trashN?" ("+trashN+")":""),"btn ghost",()=>{view="trash";draw()})]:[])]);
  /* 사용량 */
  let use=null;if(mg&&USE&&USE.total!=null){const pct=Math.min(100,USE.total/CAP*100);use=el("div",{className:"dv-use"},["드라이브 "+sz(USE.drive||0)+(USE.trash?" (휴지통 "+sz(USE.trash)+" 포함)":"")+" · 저장소 전체 "+sz(USE.total)+" / "+sz(CAP)+" · 파일 하나에 "+sz(MAXF)+"까지",el("div",{className:"dv-meter"+(pct>85?" hot":"")},[el("i",{style:"width:"+pct.toFixed(1)+"%"})])])}
  const list=el("div",{className:"dv-list"}),upBox=el("div",{className:"dv-up",id:"dvup",hidden:true}),pv=el("div",{id:"dvpv"});
  const head=()=>el("div",{className:"dv-row h"},[el("span",{}),el("span",{textContent:"이름"}),el("span",{textContent:"크기"}),el("span",{textContent:view==="trash"?"지운 때":"올린 때 · 올린 사람"}),el("span",{})]);
  const row=(n,showPath)=>{const f=n.kind==="folder",top=!n.parent,nm=el("div",{className:"dv-nm"},[el("b",{textContent:n.name}),...(top?[el("span",{className:"dv-chip",textContent:acLabel(n)})]:[]),...(showPath&&n.parent?[el("small",{textContent:pathText(by[n.parent])})]:[])]);
    const cnt=f?kids(n.id).length:0,isOpen=openRow===n.id,mgb=btn(isOpen?"접기":"관리","btn small ghost dv-mg",e=>{e.stopPropagation();openRow=isOpen?null:n.id;paint()});
    const hasAct=n.kind==="file"||(canW(n)&&(!top||boss()));
    const r=el("div",{className:"dv-row it"},[svg(f?"folder":"file"),nm,el("span",{className:"dv-sz",textContent:f?(cnt?cnt+"개":"비어 있음"):sz(n.size)}),el("span",{className:"dv-dt",textContent:dt(n.created_at)+(n.created_by_name?" · "+n.created_by_name:"")}),hasAct?mgb:el("span",{}),...(isOpen?[actions(n)]:[])]);
    r.onclick=e=>{if(e.target.closest(".dv-act,button,input,select"))return;if(f){cur=n.id;openRow=null;q="";draw()}else preview(n)};return r};
  const paint=()=>{if(view==="trash"){const tops=nodes.filter(n=>n.deleted_at&&!(n.parent&&by[n.parent]&&by[n.parent].deleted_at===n.deleted_at)).sort((a,b)=>b.deleted_at.localeCompare(a.deleted_at));
      if(!tops.length)return list.replaceChildren(el("div",{className:"dv-empty",textContent:"휴지통이 비어 있어요."}));
      list.replaceChildren(head(),...tops.map(n=>{const left=Math.max(0,30-Math.floor((Date.now()-new Date(n.deleted_at))/864e5)),f=n.kind==="folder",inside=f?nodes.filter(x=>x.deleted_at===n.deleted_at&&x.id!==n.id&&pathOf(x).some(p=>p.id===n.id)).length:0;
        const acts=el("div",{className:"dv-act",style:"padding-top:6px"},[...(canW(n)&&(n.parent||boss())?[btn("되살리기","btn small",async()=>{try{await rpc("drive_restore",{p_id:n.id});toast("되살렸어요");load()}catch(e){err(e)}})]:[]),
          ...(boss()?[btn("완전히 지우기","btn small danger",async()=>{if(!confirm("'"+n.name+"'"+(inside?"와 그 안의 "+inside+"개":"")+"를 완전히 지울까요?\n되돌릴 수 없어요."))return;try{const r=await rpc("drive_purge",{p_id:n.id});await rmObjs((r&&r.keys)||[]);toast("완전히 지웠어요");load()}catch(e){err(e)}})]:[])]);
        return el("div",{className:"dv-row"},[svg(f?"folder":"file"),el("div",{className:"dv-nm"},[el("b",{textContent:n.name}),el("small",{textContent:(n.parent&&by[n.parent]?pathText(by[n.parent]):"맨 위")+(inside?" · 안에 "+inside+"개":"")})]),el("span",{className:"dv-sz",textContent:f?"":sz(n.size)}),el("span",{className:"dv-dt",textContent:dt(n.deleted_at)+" · "+left+"일 뒤 사라져요"}),el("span",{}),acts])}));return}
    const t=q.trim().toLowerCase(),items=t?nodes.filter(n=>!n.deleted_at&&n.name.toLowerCase().includes(t)).sort((a,b)=>a.name.localeCompare(b.name,"ko",{numeric:true})).slice(0,300):kids(cur);
    if(!items.length)return list.replaceChildren(el("div",{className:"dv-empty",textContent:t?"'"+q.trim()+"'이(가) 들어간 이름이 없어요.":cur?(w?"비어 있어요. '파일 올리기'를 누르거나 파일을 여기로 끌어다 놓아 주세요.":"비어 있어요."):(boss()?"아직 폴더가 없어요. '＋ 새 맨 위 폴더'로 첫 폴더를 만들어 주세요.":mg?"볼 수 있는 폴더가 아직 없어요.":"대표와 경영지원만 볼 수 있어요.")}));
    list.replaceChildren(head(),...items.map(n=>row(n,!!t)))};
  /* 끌어다 놓기 */
  if(here&&w&&view==="files"){let dep=0;list.ondragenter=e=>{if(e.dataTransfer&&[...e.dataTransfer.types].includes("Files")){e.preventDefault();dep++;list.classList.add("dv-drop")}};list.ondragover=e=>{if(e.dataTransfer&&[...e.dataTransfer.types].includes("Files"))e.preventDefault()};
    list.ondragleave=()=>{if(--dep<=0){dep=0;list.classList.remove("dv-drop")}};list.ondrop=e=>{e.preventDefault();dep=0;list.classList.remove("dv-drop");if(e.dataTransfer&&e.dataTransfer.files.length)upload(e.dataTransfer.files,cur)}}
  box.replaceChildren(hint,crumb,bar,...(use&&view==="files"?[use]:[]),formBox,upBox,pv,list);paint();drawUps()}

/* 탭은 대표 · 경영지원에게만 보여요 (서버도 그 밖의 사람에게는 아무것도 주지 않아요). 지난번 결과를 기억해 두었다가 바로 보여 주고, 직책을 다시 확인해요 */
function start(){const tb=document.querySelector('#tabs button[data-t="d"]');if(!tb)return;tb.addEventListener("click",()=>load());
  const key=m=>"rifdv:tab:"+m,show=v=>{tb.hidden=!v;if(!v&&tb.getAttribute("aria-pressed")==="true"){const b=document.querySelector('#tabs button[data-t="b"]');if(b)b.click()}};
  let who="";const tick=async()=>{const m=((window.RIFAPP&&RIFAPP.me)||"").toLowerCase();if(m===who)return;const first=!who;who=m;
    if(!first){ROLE=null;nodes=[];by={};cur=null;view="files";USE=null;q="";openRow=null;ups=[];loaded=false;load.swept=false}
    if(!m)return show(false);let c=null;try{c=localStorage.getItem(key(m))}catch(_){}if(c==="1")show(true);
    for(let i=0;i<3;i++){try{const {data,error}=await db.rpc("my_roles");if(error)throw error;if(who!==m)return;const ok=!!(data&&(data.boss||data.owner||data.mgmt));show(ok);try{localStorage.setItem(key(m),ok?"1":"0")}catch(_){}return}catch(_){await new Promise(r=>setTimeout(r,1200))}}};
  /* 로그인 확인이 끝나는 대로 탭이 바로 나오게, 처음 몇 초는 자주 확인해요 */
  tick();let n=0;const fast=setInterval(()=>{tick();if(++n>=40)clearInterval(fast)},150);setInterval(tick,1500)}
start();
return {load,reset(){ROLE=null;nodes=[];by={};cur=null;view="files";USE=null;loaded=false}};
})();
