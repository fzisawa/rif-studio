/* 계약: 파트너 약속서 · 공방 특약을 인트라넷에서 보내고 전자서명으로 맺는 곳
   - 대표가 문서 보관함의 문서를 골라 서명한 뒤 파트너에게 보내요. 파트너는 문서를 모두 열어 읽고, 동의 항목에 체크하고, 이름과 서명을 남겨요.
   - 보낼 때 각 문서 파일의 지문(sha256)을 함께 기록해서, 어떤 파일에 서명했는지 나중에 확인할 수 있어요.
   - 보낸 뒤에는 대표도 내용을 바꿀 수 없고, 서명이 끝난 계약은 지울 수 없어요 (서버가 막아요). 서명이 끝나면 '파트너 계약' 대장에 기간이 자동으로 적혀요. */
window.RIFPACT=(()=>{
const $=id=>document.getElementById(id);
const toast=t=>{try{RIFAPP.toast(t)}catch(_){}};
const me=()=>((window.RIFAPP&&RIFAPP.me)||"").toLowerCase();
const ST={sent:["서명 기다리는 중","wt"],signed:["서명 완료","on"],declined:["거절","off"],cancelled:["취소","off"]};
const dt=s=>s?new Date(s).toLocaleString("ko-KR",{year:"numeric",month:"numeric",day:"numeric",hour:"2-digit",minute:"2-digit"}):"";
const today=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
let ROLE=null,rows=[],DIR=[],VD=[],open=null;
const css=`#pa .abar{display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;margin:0 0 14px}
#pa .ahint{font-size:13px;color:var(--mut);margin:0 0 14px;line-height:1.6;padding:10px 14px;border:1px dashed var(--ln2)}
#pa .af{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px 14px;align-items:end;margin:0 0 16px;padding:14px;border:1px solid var(--ln)}
#pa .af label{display:flex;flex-direction:column;gap:4px;font-size:13px}#pa .af .w2{grid-column:1/-1}
#pa .dl{list-style:none;margin:0;padding:0;border:1px solid var(--ln)}#pa .dl li{display:flex;flex-wrap:wrap;gap:6px 12px;align-items:center;padding:9px 12px;border-bottom:1px solid var(--ln);font-size:14px}#pa .dl li:last-child{border-bottom:0}
#pa .dl .no{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:12.5px;font-weight:600}#pa .dl small{color:var(--mut);word-break:break-all}#pa .dl .sp{flex:1}
#pa .chip{display:inline-block;font-size:12px;padding:1px 9px;border:1px solid var(--ln2);border-radius:99px;white-space:nowrap}#pa .chip.on{border-color:#2f855a;color:#2f855a}#pa .chip.wt{border-color:#b7791f;color:#b7791f}#pa .chip.off{color:var(--mut)}
#pa .card{border:1px solid var(--ln);padding:16px 18px;margin:0 0 16px}#pa .card h3{margin:0 0 4px;font-size:17px}#pa .card h4{margin:16px 0 6px;font-size:14px}
#pa .kv{display:grid;grid-template-columns:8em 1fr;gap:4px 12px;font-size:14px;margin:8px 0}#pa .kv span{color:var(--mut)}
#pa .pad{border:1px solid var(--ln2);background:#fff;touch-action:none;display:block;max-width:100%;cursor:crosshair}
#pa .sigs{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px}#pa .sigs div{border:1px solid var(--ln);padding:10px 12px;font-size:13px}#pa .sigs img{display:block;height:64px;background:#fff;margin:6px 0}
#pa .ck{display:flex;gap:8px;align-items:flex-start;font-size:14px;margin:6px 0}#pa tr.row{cursor:pointer}
#pa .grp{margin:0 0 12px}#pa .grp>b{display:block;font-size:13px;margin:0 0 4px}#pa .grp>small{display:block;color:var(--mut);font-size:12.5px;line-height:1.5;margin:0 0 6px}
#pa .dl li[hidden]{display:none}#pa .dl:not(:has(li:not([hidden]))){display:none}#pa .dl li.on{background:var(--hv)}#pa .af label.ck{flex-direction:row;align-items:flex-start;gap:8px}#pa .af .dl li label,#pa .dl li label{display:flex;flex-direction:row;font-size:14px;gap:9px;align-items:center;flex:1 1 220px;min-width:0;cursor:pointer}#pa .dl li label span{min-width:0;overflow-wrap:anywhere}
#pa .sumx{border:1px solid var(--ln2);padding:10px 14px;font-size:13.5px;line-height:1.7}#pa .sumx b{font-weight:700}#pa .sumx ul{margin:4px 0 0;padding:0 0 0 1.1em}
#pa .pv{border:1px solid var(--ln2);background:#2b2932;margin:10px 0 0}#pa .pv-h{display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:8px 12px;background:var(--bg,#fff);border-bottom:1px solid var(--ln)}#pa .pv-h b{flex:1 1 160px;min-width:0;font-size:13.5px;overflow-wrap:anywhere}#pa .pv-h small{color:var(--mut);white-space:nowrap}
#pa .pv-b{max-height:78vh;overflow:auto;-webkit-overflow-scrolling:touch;padding:12px 8px 20px}#pa .pv-b canvas{display:block;margin:0 auto 10px;max-width:100%;height:auto;background:#fff;box-shadow:0 2px 10px #0005}#pa .pv-m{color:#fff;padding:30px 14px;text-align:center;line-height:1.7;font-size:14px}
/* 파트너 서명 장: 종이 모양. 적을 곳은 노란 칸 (고객 계약서와 같은 방식) */
#pa .ps{background:#fff;color:#1b1a1f;border:1px solid #cfcbd8;padding:22px 24px;margin:14px 0 0;box-shadow:0 2px 12px #0001}#pa .ps h4{margin:0 0 4px;font-size:16px;color:#5b3fa6;border:0;padding:0}#pa .ps h5{margin:18px 0 6px;font-size:13.5px;color:#1b1a1f}
#pa .ps p{margin:0 0 10px;font-size:13px;line-height:1.6;color:#6b6874}
#pa .ps .yf{background:#fff6c4;box-shadow:inset 0 0 0 1.5px #e0aa2b;border-radius:5px;transition:background .2s,box-shadow .2s}#pa .ps .yf.ok{background:#f3faf5;box-shadow:inset 0 0 0 1.5px #9fd3b3}
#pa .ps .yf.yo{background:#fffbe6;box-shadow:inset 0 0 0 1px #ecd590}#pa .ps .yf.yo.ok{background:#fff;box-shadow:inset 0 0 0 1px #cfcbd8}
#pa .ps label.yf{display:flex;gap:11px;align-items:flex-start;padding:10px 12px;margin:6px 0;font-size:14px;line-height:1.55;cursor:pointer;color:#1b1a1f}#pa .ps label.yf input{margin-top:3px;flex:none;width:18px;height:18px}
#pa .ps .fg{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px 14px;margin:8px 0 0}#pa .ps .fl{display:flex;flex-direction:column;gap:4px;font-size:12.5px;color:#6b6874;min-width:0}
#pa .ps .fl input{box-sizing:border-box;width:100%;min-width:0;border:0;padding:10px 12px;font:inherit;font-size:15px;color:#1b1a1f;outline-offset:2px}
#pa .ps .sgb{display:grid;place-items:center;min-height:92px;border:0;width:100%;padding:6px;font:inherit;font-size:14px;font-weight:700;color:#8a5a12;cursor:pointer}#pa .ps .sgb img{display:block;max-width:100%;height:76px;object-fit:contain}
#pa .ps .left{font-size:13.5px;font-weight:700;color:#8a5a12;margin:14px 0 0}#pa .ps .left.ok{color:#2f8f57}#pa .ps .abar .btn.ghost{color:#1b1a1f;border-color:#1b1a1f;background:#fff}
@media (max-width:760px){#pa .ps{padding:16px 14px}}
#pa .ml{display:grid;gap:10px}#pa .ml label{display:flex;flex-direction:column;gap:4px;font-size:13px;min-width:0}#pa .ml input,#pa .ml textarea{box-sizing:border-box;width:100%;max-width:100%;min-width:0}#pa .ml textarea{min-height:190px;line-height:1.6;resize:vertical;font:inherit;font-size:13.5px}#pa .ml .note{margin:0;font-size:12.5px;color:var(--mut);line-height:1.55}
@media print{body *{visibility:hidden}#pa .card.pr,#pa .card.pr *{visibility:visible}#pa .card.pr{position:absolute;left:0;top:0;width:100%;border:0}#pa .card.pr .noprint{display:none}}`;
const sel=(opts,v)=>{const s=el("select",{},opts.map(([a,b])=>el("option",{value:a,textContent:b})));if(v!=null)s.value=v;return s};
/* ── 서명 요청을 biz@ 메일로 알리기 ──
   메일에는 계약 이름과 인트라넷 주소만 넣어요. 계약 문서와 조건은 넣지 않아요 (로그인한 본인만 인트라넷에서 볼 수 있게) */
const BIZ="biz@rif-studio.com",LINK="https://rif-studio.com/intranet/erp/#t=a",EM=/^[^@\s,;<>]+@[^@\s,;<>]+\.[^@\s,;<>]+$/;let BOX;
const bizBox=async()=>{if(BOX!==undefined)return BOX;try{const {data}=await db.from("mail_boxes").select("id,addr").eq("addr",BIZ).maybeSingle();BOX=data?data.id:null}catch(_){BOX=null}return BOX};
const mSub=t=>("[RIF STUDIO] 계약서 서명 요청 — "+(t||"")).slice(0,200);
const mBody=(name,t,no)=>(name?name+" 님, ":"")+"안녕하세요. 리후 스튜디오입니다.\n'"+(t||"")+"'"+(no?" ("+no+")":"")+" 계약서를 보내 드렸습니다.\n아래 주소로 인트라넷에 로그인하신 뒤 '계약' 탭에서 문서를 모두 열어 읽고 서명해 주시기 바랍니다.\n\n"+LINK+"\n\n계약 문서는 로그인한 본인만 볼 수 있도록 메일에는 붙이지 않았습니다.\n궁금한 점이 있으면 이 메일에 답장해 주세요.\n감사합니다.";
function mailForm(init){const to=el("input",{type:"email",inputMode:"email",autocomplete:"off",placeholder:"파트너 이메일 주소",value:init.to||""}),sub=el("input",{maxLength:200,value:init.sub||""}),body=el("textarea",{value:init.body||""});let dirty=false;sub.oninput=body.oninput=()=>{dirty=true};
  const L=(t,x)=>el("label",{},[el("span",{textContent:t}),x]);
  const box=el("div",{className:"ml"},[L("받는 사람",to),L("제목",sub),L("내용 — 고쳐 써도 돼요",body),el("p",{className:"note",textContent:"보내는 곳은 "+BIZ+"예요. 답장은 biz@ 메일함으로 들어오고, 보낸 메일은 메일 탭의 biz@ 보낸 메일에 남아요. 계약 문서 파일과 조건은 메일에 넣지 않아요."})]);
  const check=()=>{const t=to.value.trim();if(!EM.test(t)){to.focus();return"받는 사람 이메일 주소를 확인해 주세요."}if(!sub.value.trim()){sub.focus();return"메일 제목을 적어 주세요."}if(!body.value.trim()){body.focus();return"메일 내용을 적어 주세요."}return""};
  const send=async id=>{const b=await bizBox();if(!b)throw new Error("biz@ 메일함을 쓸 수 없는 계정이에요");const t=to.value.trim();
    const {data,error}=await db.functions.invoke("send-mail",{body:{to:t,subject:sub.value.trim(),body:body.value.trim(),as:"box:"+b}});
    if(error||!data||!data.ok){let m=data&&data.error;if(!m&&error&&error.context&&error.context.json){try{m=(await error.context.json()).error}catch(_){}}throw new Error(m||"메일을 보내지 못했어요. 잠시 뒤 다시 해 주세요.")}
    try{await db.rpc("pa_mailed",{p_id:id,p_to:t})}catch(_){}return t};
  /* 파트너 · 계약 이름을 바꾸면, 손대지 않은 동안에는 받는 사람 · 제목 · 내용을 따라 바꿔요 */
  const fill=v=>{if(v.to!=null)to.value=v.to;if(!dirty){sub.value=v.sub;body.value=v.body}};
  return {box,to,check,send,fill}}
/* 문서 종류: 공통(약속서) · 공방 특약 · 미성년(법정대리인 동의서) · 그 밖의 규정. 고객용 양식(2) · 그 밖(9)은 계약 문서가 아니라서 빼요 */
/* 공방 이름이 바뀌어도 같은 공방으로 봐요: 문서 보관함에는 옛 이름(이야기공방)으로, 직원 명부에는 새 이름(펜끝공방)으로 적혀 있어요 */
const LABEQ={"이야기공방":"펜끝공방"},lk=v=>LABEQ[v]||v||"";
const grp=d=>d.kind==="pact"?(d.cls===1?(d.scope?"lab":"common"):d.cls===4?"minor":""):(d.kind==="policy"||d.kind==="standard")?"etc":"";
const GN={common:"공통",lab:"공방 특약",minor:"미성년 파트너",etc:"그 밖의 규정"};
const gOf=d=>d.g||grp(d)||(/법정대리인/.test(d.title||"")?"minor":/특약/.test(d.title||"")?"lab":/약속서/.test(d.title||"")?"common":"etc");
const PDFJS="https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/";let pdfP=null;
const pdfjs=()=>pdfP||(pdfP=import(PDFJS+"build/pdf.min.mjs").then(m=>{m.GlobalWorkerOptions.workerSrc=PDFJS+"build/pdf.worker.min.mjs";return m}).catch(e=>{pdfP=null;throw e}));
/* 문서를 새 창이 아니라 그 자리에서 쪽 그림으로 보여 줘요. done(): 끝까지 그렸을 때 */
async function preview(d,host,done){const body=el("div",{className:"pv-b"}),pg=el("small",{textContent:""}),box=el("div",{className:"pv"});let alive=true;
  const x=el("button",{type:"button",className:"btn small ghost",textContent:"접기"}),nw=el("button",{type:"button",className:"btn small ghost",textContent:"새 창으로"});x.onclick=()=>{alive=false;host.replaceChildren()};nw.onclick=async()=>{await openDoc(d);if(done)done()};
  const msg=t=>body.replaceChildren(el("div",{className:"pv-m",textContent:t}));
  box.append(el("div",{className:"pv-h"},[el("b",{textContent:d.doc_no+" · "+d.title}),pg,nw,x]),body);host.replaceChildren(box);msg("문서를 불러오는 중이에요…");try{box.scrollIntoView({block:"nearest",behavior:"smooth"})}catch(_){}
  try{const {data,error}=await db.storage.from("doc-vault").createSignedUrl(d.path,300);if(error||!data)throw new Error("open");
    const buf=await (await fetch(data.signedUrl)).arrayBuffer(),lib=await pdfjs(),doc=await lib.getDocument({data:buf,cMapUrl:PDFJS+"cmaps/",cMapPacked:true,standardFontDataUrl:PDFJS+"standard_fonts/"}).promise;if(!alive||!box.isConnected)return;
    body.replaceChildren();const n=doc.numPages,w=Math.max(260,Math.min(body.clientWidth-16,900)),dpr=Math.min(window.devicePixelRatio||1,2);pg.textContent="모두 "+n+"쪽";
    for(let i=1;i<=n&&alive&&box.isConnected;i++){const page=await doc.getPage(i),v0=page.getViewport({scale:1}),vp=page.getViewport({scale:w/v0.width*dpr}),cv=el("canvas",{width:Math.floor(vp.width),height:Math.floor(vp.height)});cv.style.width=Math.floor(vp.width/dpr)+"px";body.append(cv);await page.render({canvasContext:cv.getContext("2d"),viewport:vp}).promise}
    if(alive&&done)done()}
  catch(e){if(alive){msg("화면에 그리지 못했어요. 위의 '새 창으로'를 눌러 열어 주세요.");}}}
/* 대표가 문서 탭에 저장해 둔 서명 (고객 계약과 같은 것). 있으면 계약을 보낼 때 자동으로 들어가요 */
let MYSIG;const mySig=async()=>{if(MYSIG!==undefined)return MYSIG;try{const {data}=await db.from("doc_signs").select("kind,img").eq("kind","sign");const x=(data||[])[0];MYSIG=x&&typeof x.img==="string"&&x.img.startsWith("data:image/png;base64,")&&x.img.length<400000?x.img:""}catch(_){MYSIG=""}return MYSIG};
/* 서명 칸 */
function pad(){const c=el("canvas",{className:"pad",width:420,height:130}),x=c.getContext("2d");let on=false,used=false;x.lineWidth=2.2;x.lineCap="round";x.lineJoin="round";x.strokeStyle="#111";
  const pos=e=>{const r=c.getBoundingClientRect();return [(e.clientX-r.left)*c.width/r.width,(e.clientY-r.top)*c.height/r.height]};
  c.addEventListener("pointerdown",e=>{on=true;used=true;c.setPointerCapture(e.pointerId);const [a,b]=pos(e);x.beginPath();x.moveTo(a,b)});
  c.addEventListener("pointermove",e=>{if(!on)return;const [a,b]=pos(e);x.lineTo(a,b);x.stroke()});
  ["pointerup","pointercancel"].forEach(n=>c.addEventListener(n,()=>{on=false}));
  const clr=el("button",{type:"button",className:"btn small ghost",textContent:"다시 쓰기"});clr.onclick=()=>{x.clearRect(0,0,c.width,c.height);used=false};
  return {box:el("div",{},[c,el("div",{style:"margin-top:6px"},[clr])]),get:()=>used?c.toDataURL("image/png"):"",mark(){used=true}}}
async function shaOf(path){const {data,error}=await db.storage.from("doc-vault").createSignedUrl(path,120);if(error||!data)throw new Error("문서 파일을 열지 못했어요");
  const buf=await (await fetch(data.signedUrl)).arrayBuffer(),h=await crypto.subtle.digest("SHA-256",buf);return [...new Uint8Array(h)].map(b=>b.toString(16).padStart(2,"0")).join("")}
async function openDoc(d){const {data,error}=await db.storage.from("doc-vault").createSignedUrl(d.path,300);if(error||!data)return alert("문서를 열지 못했어요.");window.open(data.signedUrl,"_blank","noopener")}
async function load(){const box=$("pa");if(!box)return;
  if(!$("pacss"))document.head.append(el("style",{id:"pacss",textContent:css}));
  if(!ROLE){const {data}=await db.rpc("my_roles");ROLE=data||{owner:false,boss:false,mgmt:false}}
  const {data,error}=await db.from("partner_agreements").select("*").order("created_at",{ascending:false}).limit(500);
  if(error)return box.replaceChildren(el("p",{className:"note err",textContent:"계약을 불러오지 못했어요: "+error.message}));
  rows=data||[];
  if(ROLE.boss){if(!DIR.length){const r=await db.rpc("staff_directory");DIR=(r.data||[]).filter(x=>x.email&&x.email.toLowerCase()!==me())}
    const v=await db.from("doc_vault").select("id,doc_no,code,rev,kind,title,filename,path,bucket,cls,scope,status").eq("bucket","doc-vault").in("kind",["pact","standard","policy"]).order("created_at",{ascending:false});
    const latest={};(v.data||[]).forEach(r=>{if(!latest[r.code]||latest[r.code].rev<r.rev)latest[r.code]=r});VD=Object.values(latest).filter(r=>r.status==="active"&&grp(r)).sort((a,b)=>String(a.code).localeCompare(String(b.code)))}
  badge();draw()}
function badge(){const b=$("ab");if(!b)return;const n=rows.filter(r=>r.status==="sent"&&r.partner_email.toLowerCase()===me()).length;b.hidden=!n;b.textContent=n}
async function count(){try{const {count:n}=await db.from("partner_agreements").select("id",{count:"exact",head:true}).eq("status","sent").eq("partner_email",me());const b=$("ab");if(b){b.hidden=!n;b.textContent=n||""}}catch(_){}}
function issueForm(){const who=sel([["","파트너 고르기"],...DIR.map(r=>[r.email.toLowerCase(),(r.nickname||r.name)+(r.team?" · "+r.team:"")+" · "+r.email])]),ti=el("input",{maxLength:200,value:new Date().getFullYear()+1+"년 파트너 약속서"}),
    st=el("input",{type:"date",value:today()}),en=el("input",{type:"date",value:(new Date().getFullYear()+1)+"-12-31"}),ar=el("input",{type:"checkbox",checked:true}),mm=el("input",{maxLength:500,placeholder:"파트너에게 남길 말 (선택)"}),sg=pad();
  const sgBox=el("div",{},[sg.box]);let saved="",useSaved=false;
  const sgDraw=()=>{useSaved=false;const b=el("button",{type:"button",className:"btn small ghost",textContent:"저장해 둔 서명 쓰기"});b.onclick=sgSaved;sgBox.replaceChildren(sg.box,...(saved?[el("div",{style:"margin-top:6px"},[b])]:[]))};
  const sgSaved=()=>{useSaved=true;const b=el("button",{type:"button",className:"btn small ghost",textContent:"이번만 직접 서명하기"});b.onclick=sgDraw;
    sgBox.replaceChildren(el("img",{src:saved,alt:"저장해 둔 대표 서명",style:"display:block;height:72px;max-width:260px;object-fit:contain;background:#fff;border:1px solid var(--ln2);padding:4px"}),el("p",{className:"note",style:"margin:6px 0;font-size:12.5px;color:var(--mut);line-height:1.55",textContent:"문서 탭에 저장해 둔 서명이 자동으로 들어가요. 따로 서명하지 않아도 돼요."}),b)};
  mySig().then(v=>{if(v&&sgBox.isConnected){saved=v;sgSaved()}});
  const minor=el("input",{type:"checkbox"}),pvBox=el("div"),sum=el("div",{className:"sumx"});let labTouched=false;
  /* 개인 특약: 제목이 "○○공방 특약 · 이름 …" 인 특약은 그 한 사람의 조건이에요. 같은 공방의 다른 파트너에게 딸려 나가면 안 돼서,
     받는 사람과 이름이 맞을 때만 미리 골라 두고, 아니면 대표가 직접 고르게 해요 (개인 특약이 있는 공방은 공통 특약도 미리 고르지 않아요) */
  const perOf=d=>{const m=/특약\s*·\s*(.+?)(?=\s+\d{4}-\d{2}|\s*\(|$)/.exec(d.title||"");return m?m[1].trim():""},nrm=v=>String(v||"").toLowerCase().replace(/\s+/g,"");
  /* 한글 이름(사야)과 영문 닉네임(saya)을 견주려고 한글을 소리 나는 대로 로마자로 풀어요. 표기가 갈리는 글자(l/r · p/b · k/g · t/d)는 같은 것으로 봐요 */
  const RI=["g","kk","n","d","tt","r","m","b","pp","s","ss","","j","jj","ch","k","t","p","h"],RM=["a","ae","ya","yae","eo","e","yeo","ye","o","wa","wae","oe","yo","u","wo","we","wi","yu","eu","ui","i"],RF=["","k","k","k","n","n","n","t","l","k","m","l","l","l","p","l","m","p","p","t","t","ng","t","t","k","t","p","t"];
  const snd=v=>[...nrm(v)].map(ch=>{const c=ch.charCodeAt(0)-0xAC00;return c<0||c>11171?ch:RI[Math.floor(c/588)]+RM[Math.floor(c%588/28)]+RF[c%28]}).join("").replace(/[^a-z0-9]/g,"").replace(/l/g,"r").replace(/p/g,"b").replace(/k/g,"g").replace(/t/g,"d");
  const isMine=(x,p)=>!!x.per&&!!p&&[p.nickname,p.name,p.name_en,String(p.email||"").split("@")[0]].some(v=>v&&(nrm(v)===nrm(x.per)||(snd(v).length>1&&snd(v)===snd(x.per))));
  /* 문서 한 줄: 체크 · 번호 · 이름 · 미리 보기 */
  const cks=VD.map(d=>{const g=grp(d),per=g==="lab"?perOf(d):"",c=el("input",{type:"checkbox",checked:g==="common"}),pb=el("button",{type:"button",className:"btn small ghost",textContent:"미리 보기"}),li=el("li",{},[el("label",{},[c,el("span",{className:"no",textContent:d.doc_no}),el("span",{},per?[d.title+" ",el("span",{className:"chip wt",textContent:"개인 특약 · "+per})]:[d.title])]),pb]);
    pb.onclick=()=>preview(d,pvBox);c.onchange=()=>{if(g==="lab")labTouched=true;upd()};return {c,d,g,li,per}});
  const of=g=>cks.filter(x=>x.g===g),list=g=>el("ul",{className:"dl"},of(g).map(x=>x.li)),gdoc=of("minor")[0];
  if(gdoc)gdoc.c.disabled=true;
  const picked=()=>cks.filter(x=>x.c.checked);
  const upd=()=>{if(gdoc)gdoc.c.checked=minor.checked;cks.forEach(x=>x.li.classList.toggle("on",x.c.checked));const p=picked();
    const line=g=>{const a=p.filter(x=>x.g===g);return a.length?el("li",{},[el("b",{textContent:GN[g]+" "}),a.map(x=>x.d.title+" ("+x.d.doc_no+")").join(", ")]):null};
    sum.replaceChildren(el("b",{textContent:p.length?"이 계약으로 보내는 문서 "+p.length+"개":"아직 고른 문서가 없어요"}),...(p.length?[el("ul",{},["common","lab","minor","etc"].map(line).filter(Boolean))]:[]),
      ...(minor.checked?[el("div",{textContent:"미성년 파트너 — 서명할 때 법정대리인의 성명 · 관계 · 서명도 함께 받아요."})]:[]),...(p.length&&!p.some(x=>x.g==="common")?[el("div",{style:"color:var(--bad)",textContent:"공통 약속서가 빠져 있어요. 특약만 보내는 것이 맞는지 확인해 주세요."})]:[]),...perNote(p))};
  /* 개인 특약을 골랐을 때: 누구의 특약을 누구에게 보내는지 한 줄로 보여 주고, 어긋나 보이면 빨갛게 알려요 */
  const perNote=p=>{const pl=p.filter(x=>x.g==="lab"),pp=pl.filter(x=>x.per),t=pOf(),tn=t?(t.nickname||t.name)+(t.nickname&&t.name?" ("+t.name+")":""):"(파트너를 아직 고르지 않았어요)",out=[];
    if(pp.length>1)out.push(el("div",{style:"color:var(--bad)",textContent:"개인 특약이 "+pp.length+"개 골라져 있어요 ("+pp.map(x=>x.per).join(", ")+"). 한 사람의 특약만 보낼 수 있어요."}));
    else if(pp.length===1){const ok=isMine(pp[0],t);out.push(el("div",{style:ok?"":"color:var(--bad)",textContent:"개인 특약 '"+pp[0].per+"' → 받는 사람 "+tn+(ok?"":" · 이 사람의 특약이 맞는지 꼭 확인해 주세요.")}))}
    if(pp.length&&pl.length>pp.length)out.push(el("div",{style:"color:var(--bad)",textContent:"공방 공통 특약과 개인 특약을 함께 골랐어요. 내용이 겹칠 수 있으니 하나만 보내는 것이 맞는지 확인해 주세요."}));
    return out};
  minor.onchange=()=>{if(minor.checked&&!gdoc){minor.checked=false;return alert("문서 보관함에 '미성년 파트너 법정대리인 동의서'가 없어요. 먼저 문서 탭에 올려 주세요.")}upd()};
  const ok=el("button",{type:"button",className:"btn",textContent:"서명하고 보내기"}),no=el("button",{type:"button",className:"btn ghost",textContent:"닫기"});no.onclick=()=>{$("aform").replaceChildren()};
  const L=(t,x,c)=>el("label",{className:c||""},[el("span",{textContent:t}),x]);
  const mailBox=el("div",{className:"w2",hidden:true});let MF=null;
  const pOf=()=>DIR.find(r=>r.email.toLowerCase()===who.value),nameOf=()=>{const p=pOf();return p?(p.nickname||p.name):""};
  const mv=()=>({sub:mSub(ti.value.trim()),body:mBody(nameOf(),ti.value.trim())});
  /* 파트너를 고르면 그 사람의 공방 특약을 미리 골라 둬요 (직접 고친 뒤에는 건드리지 않아요) */
  /* 공방 특약을 미리 골라 두는 규칙: 그 공방의 특약이 하나뿐이면 그것을, 개인 특약은 받는 사람 이름과 맞을 때만.
     특약이 여러 개인 공방(개인 특약이 있거나, 이름을 달리 붙인 특약이 함께 있는 경우)은 나머지를 미리 고르지 않아요 — 엉뚱한 특약이 딸려 나가지 않게 */
  const labNote=el("small",{}),labShow=()=>{const p=pOf(),t=p&&p.team||"",LB=of("lab"),IN=LB.filter(x=>!!t&&lk(x.d.scope)===lk(t)),hasPer=IN.some(x=>x.per),n=IN.length;
    LB.forEach(x=>{const m=IN.includes(x);x.li.hidden=!m;if(!m)x.c.checked=false;else if(!labTouched)x.c.checked=x.per?isMine(x,p):n===1});
    labNote.textContent=!p?"파트너를 고르면 그 사람이 속한 공방의 특약만 여기에 나와요.":!t?"이 파트너는 소속 공방이 적혀 있지 않아 특약이 없어요. 직원 명부에서 소속을 먼저 적어 주세요.":!n?t+"의 특약이 문서 보관함에 없어요.":hasPer?(IN.some(x=>isMine(x,p))?t+"에는 개인 특약이 있어요. 이 파트너 이름의 특약만 미리 골라 두었어요. 다른 사람의 개인 특약은 고르지 마세요.":t+"에는 개인 특약이 있어요. 이 파트너에게 보낼 특약을 직접 골라 주세요. 다른 사람의 개인 특약은 고르지 마세요."):n>1?t+"에는 특약이 "+n+"개 있어요. 이 파트너에게 보낼 특약을 직접 골라 주세요.":t+"의 특약이에요."};
  who.onchange=()=>{labTouched=false;labShow();upd();if(MF)MF.fill(Object.assign({to:who.value},mv()))};
  ti.oninput=()=>{if(MF)MF.fill(mv())};
  bizBox().then(b=>{if(!b||!mailBox.isConnected)return;MF=mailForm(Object.assign({to:who.value},mv()));
    mailBox.replaceChildren(el("span",{style:"font-size:13px;font-weight:700",textContent:"메일로 바로 알리기"}),el("p",{className:"note",style:"margin:4px 0 10px;font-size:12.5px;color:var(--mut);line-height:1.55",textContent:"'서명하고 보내기'를 누르면 계약을 보내면서 "+BIZ+"에서 파트너에게 서명 요청 메일이 바로 나가요. 받는 사람을 비우면 메일 없이 계약만 보내요."}),MF.box);mailBox.hidden=false});
  ok.onclick=async()=>{const ds=picked().map(x=>x.d),p=pOf();
    if(!p)return alert("파트너를 골라 주세요.");if(!ti.value.trim())return alert("계약 이름을 적어 주세요.");if(!ds.length)return alert("문서를 하나 이상 골라 주세요.");if(ds.length>8)return alert("문서는 8개까지 함께 보낼 수 있어요.");
    const pers=picked().filter(x=>x.per);if(pers.length>1)return alert("개인 특약은 한 사람 것만 보낼 수 있어요.\n지금 "+pers.map(x=>x.per).join(", ")+"의 특약이 함께 골라져 있어요.");if(en.value&&st.value&&en.value<st.value)return alert("만료일이 시작일보다 빨라요.");
    const s=useSaved&&saved?saved:sg.get();if(!s)return alert("서명 칸에 서명해 주세요.");
    const viaMail=!!(MF&&MF.to.value.trim());if(viaMail){const c=MF.check();if(c)return alert(c)}
    if(!confirm((p.nickname||p.name)+"에게 '"+ti.value.trim()+"'을 보낼까요?\n\n"+["common","lab","minor","etc"].map(g=>{const a=picked().filter(x=>x.g===g);return a.length?GN[g]+": "+a.map(x=>x.d.title).join(", "):""}).filter(Boolean).join("\n")+(minor.checked?"\n(미성년 파트너 — 법정대리인 서명도 받아요)":"")+(pers.length?"\n※ 개인 특약 '"+pers[0].per+"'을(를) "+(p.nickname||p.name)+"에게 보내요. 이 사람의 특약이 맞는지 확인해 주세요.":"")+"\n"+(viaMail?"서명 요청 메일: "+MF.to.value.trim()+" ("+BIZ+"에서 바로 나가요)":MF?"받는 사람 이메일이 비어 있어 메일은 보내지 않아요.":"")+"\n\n보낸 뒤에는 내용을 바꿀 수 없어요. 고치려면 취소하고 다시 보내야 해요."))return;
    ok.disabled=true;ok.textContent="문서 지문을 계산하는 중…";
    try{const docs=[];for(const d of ds)docs.push({id:d.id,sha256:await shaOf(d.path)});
      const {data,error}=await db.rpc("pa_issue",{p:{partner_email:who.value,partner_name:p.nickname||p.name,title:ti.value.trim(),docs,start_on:st.value,end_on:en.value,auto_renew:ar.checked,memo:mm.value.trim(),minor:minor.checked,boss_sig:s,boss_name:(window.RIFAPP&&RIFAPP.myName)||""}});
      if(error)throw new Error(error.message);
      if(viaMail){ok.textContent="메일을 보내는 중…";try{const t=await MF.send(data.id);toast("계약을 보내고 "+t+" 주소로 알렸어요 · "+data.no)}catch(e){alert("계약("+data.no+")은 보냈지만 메일은 보내지 못했어요.\n"+e.message+"\n목록에서 계약을 열면 '메일 보내기'로 다시 보낼 수 있어요.")}}else toast("계약을 보냈어요 · "+data.no);
      $("aform").replaceChildren();open=data.id;load()}
    catch(e){alert("보내지 못했어요: "+e.message);ok.disabled=false;ok.textContent="서명하고 보내기"}};
  const G=(g,note)=>of(g).length?el("div",{className:"grp"},[el("b",{textContent:GN[g]}),...(note?[el("small",{textContent:note})]:[]),list(g)]):null;
  const etc=of("etc").length?el("details",{className:"grp"},[el("summary",{style:"font-size:13px;cursor:pointer;margin:0 0 6px",textContent:"그 밖의 규정도 함께 서명받기 (필요할 때만)"}),list("etc")]):null;
  $("aform").replaceChildren(el("div",{className:"af"},[L("파트너",who),L("계약 이름",ti),L("시작일",st),L("만료일 (비우면 기한 없음)",en),el("label",{className:"ck w2"},[ar,el("span",{textContent:"만료 30일 전까지 어느 쪽도 끝내겠다고 알리지 않으면 1년씩 자동 갱신"})]),
    el("div",{className:"w2"},[el("span",{style:"display:block;font-size:14px;font-weight:700;margin:0 0 8px",textContent:"보낼 계약 문서"}),
      ...(VD.length?[G("common","모든 파트너가 서명하는 기본 약속서예요."),of("lab").length?el("div",{className:"grp"},[el("b",{textContent:GN.lab}),labNote,list("lab")]):null,
        el("div",{className:"grp"},[el("b",{textContent:GN.minor}),el("label",{className:"ck",style:"margin:0 0 6px"},[minor,el("span",{textContent:"미성년 파트너예요 — 법정대리인 동의서를 함께 보내고, 서명할 때 법정대리인의 성명 · 서명도 받아요"})]),...(gdoc?[list("minor")]:[el("small",{textContent:"문서 보관함에 법정대리인 동의서가 아직 없어요."})])]),etc].filter(Boolean)
        :[el("p",{className:"note",textContent:"문서 보관함에 올린 계약 문서가 없어요. 먼저 '문서' 탭에 약속서와 공방 특약 PDF를 올려 주세요."})]),pvBox]),
    el("div",{className:"w2"},[sum]),L("파트너에게 남길 말",mm,"w2"),mailBox,el("div",{className:"w2"},[el("span",{style:"display:block;font-size:13px;margin:0 0 4px",textContent:"대표 서명"}),sgBox]),el("div",{className:"abar w2",style:"margin:0"},[ok,no])]));labShow();upd()}
function detail(r){const mine=r.partner_email.toLowerCase()===me(),canSign=mine&&r.status==="sent",seen=new Set();
  const w=el("div",{className:"card"+(r.status==="signed"?" pr":"")}),[sl,sc]=ST[r.status]||[r.status,""];
  const pvBox=el("div",{className:"noprint"});
  const docs=el("ul",{className:"dl"},r.docs.map(d=>{const b=el("button",{type:"button",className:"btn small",textContent:canSign?"열어 읽기":"미리 보기"}),mk=el("span",{className:"chip off",textContent:"아직 안 읽음"});
    b.onclick=()=>preview(d,pvBox,()=>{seen.add(d.id);mk.className="chip on";mk.textContent="읽음";upd()});
    return el("li",{},[el("span",{className:"chip",textContent:GN[gOf(d)]}),el("span",{className:"no",textContent:d.doc_no}),el("span",{textContent:d.title}),...(canSign?[mk]:[]),el("span",{className:"sp"}),el("span",{className:"noprint"},[b]),el("small",{style:"flex:1 1 100%",textContent:"파일 지문 "+d.sha256})])}));
  w.append(el("div",{className:"abar",style:"margin:0 0 4px"},[el("h3",{textContent:r.title}),el("span",{className:"chip "+sc,textContent:sl})]),
    el("div",{className:"kv"},[el("span",{textContent:"계약 번호"}),el("b",{textContent:r.no}),el("span",{textContent:"회사"}),el("div",{textContent:"리후 스튜디오 (RIF STUDIO) · 대표 "+(r.boss_name||"")}),el("span",{textContent:"파트너"}),el("div",{textContent:(r.partner_name||"")+" · "+r.partner_email}),
      el("span",{textContent:"기간"}),el("div",{textContent:(r.start_on||"서명일")+" ~ "+(r.end_on||"기한 없음")+(r.auto_renew?" · 1년씩 자동 갱신":"")}),...(r.memo?[el("span",{textContent:"남긴 말"}),el("div",{textContent:r.memo})]:[]),...(ROLE.boss&&r.mailed_at?[el("span",{textContent:"메일 보낸 때"}),el("div",{textContent:dt(r.mailed_at)+" · "+r.mailed_to+(r.mail_n>1?" · 모두 "+r.mail_n+"번":"")})]:[]),el("span",{textContent:"계약 지문"}),el("small",{style:"word-break:break-all",textContent:r.sha||""})]),
    el("h4",{textContent:"함께 서명하는 문서"+(r.minor?" (미성년 파트너 — 법정대리인 서명 포함)":"")}),docs,pvBox);
  const sigs=el("div",{className:"sigs"},[el("div",{},[el("b",{textContent:"회사 (대표)"}),...(r.boss_sig?[el("img",{src:r.boss_sig,alt:"대표 서명"})]:[]),el("div",{textContent:(r.boss_name||"")+" · "+dt(r.boss_signed_at)})]),
    el("div",{},[el("b",{textContent:"파트너"}),...(r.partner_sig?[el("img",{src:r.partner_sig,alt:"파트너 서명"}),el("div",{textContent:(r.partner_sign_name||"")+" · "+dt(r.partner_signed_at)})]:[el("div",{style:"color:var(--mut);margin-top:6px",textContent:r.status==="declined"?"거절"+(r.decline_reason?" · "+r.decline_reason:""):r.status==="cancelled"?"회사가 취소함":"아직 서명 전"})])]),
    ...(r.minor?[el("div",{},[el("b",{textContent:"법정대리인"}),...(r.guardian&&r.guardian.sig?[el("img",{src:r.guardian.sig,alt:"법정대리인 서명"}),el("div",{textContent:(r.guardian.name||"")+" ("+(r.guardian.rel||"")+")"+(r.guardian.contact?" · "+r.guardian.contact:"")+" · "+dt(r.guardian.signed_at)})]:[el("div",{style:"color:var(--mut);margin-top:6px",textContent:"아직 서명 전"})])])]:[])]);
  w.append(el("h4",{textContent:"서명"}),sigs);
  let upd=()=>{};
  if(canSign){const need=[];/* 적어야 할 노란 칸: [확인 함수, 칸] */
    const yck=t=>{const c=el("input",{type:"checkbox"}),l=el("label",{className:"yf"},[c,el("span",{textContent:t})]);c.onchange=()=>upd();need.push([()=>c.checked,l]);return {c,l}};
    const yin=(t,ph,max,opt)=>{const i=el("input",{maxLength:max||60,placeholder:ph||"",className:"yf"}),l=el("label",{className:"fl"},[el("span",{textContent:t}),i]);i.oninput=()=>{if(opt)i.classList.toggle("ok",!!i.value.trim());upd()};if(opt)i.classList.add("yo");else need.push([()=>!!i.value.trim(),i]);return {i,l}};
    const ysg=t=>{let v="";const b=el("button",{type:"button",className:"sgb yf",textContent:"여기를 눌러 서명"}),l=el("div",{className:"fl"},[el("span",{textContent:t}),b]);
      b.onclick=async()=>{let x="";if(window.RIFDOC&&RIFDOC.signPad){x=await RIFDOC.signPad({title:t,ui:RIFDOC.UI.ko})}else{x=prompt("서명 창을 열지 못했어요. 새로고침한 뒤 다시 해 주세요.")&&""}if(x){v=x;b.replaceChildren(el("img",{src:x,alt:t}));upd()}};need.push([()=>!!v,b]);return {get:()=>v,l}};
    const c1=yck("위 문서를 모두 열어 끝까지 읽었습니다."),c2=yck("문서의 내용에 동의하며, 이 전자서명이 종이 계약서의 서명과 같은 효력을 갖는 데 동의합니다."),c3=yck("본인이 직접 서명합니다."),nm=yin("이름 (본명)","이름"),sg=ysg("파트너 서명");
    let G=null;if(r.minor){G={n:yin("법정대리인 성명","성명"),r:yin("파트너와의 관계","예: 부, 모",30),t:yin("법정대리인 연락처 (선택)","전화번호",80,true),a:yck("법정대리인 본인이 위 문서(법정대리인 동의서 포함)를 읽었고, 이 계약에 동의하며 직접 서명합니다."),s:ysg("법정대리인 서명")}}
    const ok=el("button",{type:"button",className:"btn",textContent:"동의하고 서명",disabled:true}),dc=el("button",{type:"button",className:"btn ghost",textContent:"거절"}),left=el("div",{className:"left"});
    upd=()=>{const unread=r.docs.length-seen.size;let n=0;need.forEach(([f,e])=>{const d=f();e.classList.toggle("ok",d);if(!d)n++});
      left.className="left"+(!unread&&!n?" ok":"");left.textContent=unread?"문서 "+unread+"개를 아직 읽지 않았어요. 위에서 모두 열어 끝까지 읽어 주세요.":n?"노란 칸 "+n+"곳이 남았어요.":"모두 적었어요. 아래 '동의하고 서명'을 눌러 주세요.";ok.disabled=!!unread||!!n};upd();
    ok.onclick=async()=>{if(ok.disabled)return;if(!confirm("'"+r.title+"'에 서명할까요?\n서명한 뒤에는 되돌릴 수 없어요."))return;ok.disabled=true;
      const checks={read:true,agree:true,self:true,opened:[...seen]};if(G)checks.guardian={name:G.n.i.value.trim(),rel:G.r.i.value.trim(),contact:G.t.i.value.trim(),sig:G.s.get(),agree:true};
      const {error}=await db.rpc("pa_sign",{p_id:r.id,p_name:nm.i.value.trim(),p_sig:sg.get(),p_checks:checks,p_ua:navigator.userAgent});
      if(error){ok.disabled=false;return alert("서명하지 못했어요: "+error.message)}toast("서명했어요. 계약이 맺어졌어요");open=r.id;load()};
    dc.onclick=async()=>{const why=prompt("거절하는 이유를 적어 주세요 (대표에게 전달돼요).","");if(why===null)return;const {error}=await db.rpc("pa_close",{p_id:r.id,p_action:"decline",p_reason:why});if(error)return alert(error.message);toast("거절했어요");load()};
    w.append(el("div",{className:"ps noprint"},[el("h4",{textContent:"확인하고 서명"}),el("p",{textContent:"노란 칸이 적을 곳이에요. 위의 문서를 모두 열어 읽은 뒤, 노란 칸에 체크하고 이름과 서명을 남겨 주세요. 다 적으면 칸이 초록색으로 바뀌어요."}),
      el("h5",{textContent:"동의"}),c1.l,c2.l,c3.l,el("h5",{textContent:"파트너"}),el("div",{className:"fg"},[nm.l,sg.l]),
      ...(G?[el("h5",{textContent:"법정대리인 (미성년 파트너)"}),el("p",{textContent:"파트너가 미성년자여서 법정대리인(부모 등)의 동의와 서명이 함께 필요해요. 법정대리인이 직접 읽고 적어 주세요."}),G.a.l,el("div",{className:"fg"},[G.n.l,G.r.l,G.t.l,G.s.l])]:[]),
      left,el("div",{className:"abar",style:"margin:12px 0 0"},[ok,dc])]))}
  if(ROLE.boss&&r.status==="sent"&&!mine){const slot=el("div",{className:"noprint"});w.append(slot);
    bizBox().then(b=>{if(!b||!slot.isConnected)return;const MF=mailForm({to:r.mailed_to||r.partner_email,sub:mSub(r.title),body:mBody(r.partner_name,r.title,r.no)}),bs=el("button",{type:"button",className:"btn small",textContent:r.mailed_at?"메일 다시 보내기":"메일 보내기"});
      bs.onclick=async()=>{const c=MF.check();if(c)return alert(c);if(!confirm(r.no+" 서명 요청을 "+MF.to.value.trim()+" 주소로 보낼까요?\n"+BIZ+"에서 메일이 바로 나가요."))return;bs.disabled=true;const t0=bs.textContent;bs.textContent="메일을 보내는 중…";
        try{const t=await MF.send(r.id);toast(t+" 주소로 보냈어요");open=r.id;load()}catch(e){alert(e.message);bs.textContent=t0;bs.disabled=false}};
      slot.replaceChildren(el("h4",{textContent:"메일로 서명 요청 알리기"}),MF.box,el("div",{className:"abar",style:"margin:10px 0 0"},[bs]))})}
  const acts=[];
  if(r.status==="signed"){const pr=el("button",{type:"button",className:"btn ghost",textContent:"인쇄 · PDF로 저장"});pr.onclick=()=>window.print();acts.push(pr)}
  if(ROLE.boss&&r.status==="sent"){const x=el("button",{type:"button",className:"btn ghost",textContent:"보낸 계약 취소"});x.onclick=async()=>{if(!confirm(r.no+" 계약을 취소할까요? 파트너 화면에서 사라져요."))return;const {error}=await db.rpc("pa_close",{p_id:r.id,p_action:"cancel"});if(error)return alert(error.message);toast("취소했어요");open=null;load()};acts.push(x)}
  const cl=el("button",{type:"button",className:"btn ghost",textContent:"닫기"});cl.onclick=()=>{open=null;draw()};acts.push(cl);
  w.append(el("div",{className:"abar noprint",style:"margin:14px 0 0"},acts));return w}
function draw(){const box=$("pa"),nm=e=>{const r=DIR.find(x=>x.email.toLowerCase()===String(e).toLowerCase());return r?(r.nickname||r.name):""};
  const add=el("button",{type:"button",className:"btn",textContent:"＋ 계약 보내기"});add.onclick=issueForm;
  const cur=open&&rows.find(r=>r.id===open);
  const trs=rows.map(r=>{const [sl,sc]=ST[r.status]||[r.status,""];const tr=el("tr",{className:"row"},[el("td",{textContent:r.no}),el("td",{},[el("b",{textContent:r.title})]),...(ROLE.boss?[el("td",{textContent:r.partner_name||nm(r.partner_email)||r.partner_email})]:[]),
      el("td",{textContent:r.docs.map(d=>d.doc_no).join(", ")}),el("td",{textContent:(r.start_on||"")+" ~ "+(r.end_on||"")}),el("td",{},[el("span",{className:"chip "+sc,textContent:sl})]),el("td",{textContent:dt(r.partner_signed_at||r.created_at)})]);tr.onclick=()=>{open=r.id;draw();$("pa").scrollIntoView({block:"start"})};return tr});
  box.replaceChildren(el("p",{className:"ahint",textContent:ROLE.boss?"파트너 약속서와 공방 특약을 여기서 보내고 전자서명으로 맺어요. 문서 보관함에 올린 문서를 골라 대표가 먼저 서명해 보내면, 파트너가 문서를 모두 읽고 서명해요. 보낸 뒤에는 내용을 바꿀 수 없고, 서명이 끝나면 '작업·단가 › 파트너 계약' 대장에 기간이 자동으로 적혀요.":"회사가 보낸 계약을 여기서 확인하고 서명해요. 문서를 모두 열어 읽은 뒤 동의 항목에 체크하고 이름과 서명을 남기면 계약이 맺어져요. 서명한 계약은 언제든 다시 보고 인쇄할 수 있어요."}),
    ...(ROLE.boss?[el("div",{className:"abar"},[add]),el("div",{id:"aform"})]:[]),...(cur?[detail(cur)]:[]),
    rows.length?el("div",{className:"mtw"},[el("table",{className:"mt"},[el("thead",{},[el("tr",{},["번호","계약",...(ROLE.boss?["파트너"]:[]),"문서","기간","상태","날짜"].map(t=>el("th",{textContent:t})))]),el("tbody",{},trs)])]):el("p",{className:"note",textContent:ROLE.boss?"아직 보낸 계약이 없어요.":"받은 계약이 없어요."}))}
function start(){const tb=document.querySelector('#tabs button[data-t="a"]');if(tb)tb.addEventListener("click",load);
  /* 배지 숫자는 로그인한 뒤에만 물어봐요 (로그인 화면에서 실패하는 요청을 보내지 않게). 다른 계정으로 다시 로그인해도 새로 세요. */
  let who="";setInterval(()=>{const m=((window.RIFAPP&&RIFAPP.me)||"").toLowerCase();if(m===who)return;who=m;if(m)count();else{const b=$("ab");if(b)b.hidden=true}},1500)}
start();
return {load,count,reset(){MYSIG=undefined;ROLE=null;rows=[];DIR=[];VD=[];open=null}};
})();
