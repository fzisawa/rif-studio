/* 문서 보관함: 표준 문서 · 계약서 · 계약 서명본 · 세무 자료를 번호를 붙여 모아 두는 곳
   - 종류 "계약서"(pact)는 약속서 · 특약 · 동의서처럼 서명받는 데 쓰는 서식이고, "계약 서명본"(contract)은 양쪽 서명이 끝난 기록이에요.
   - 문서 번호는 서버가 붙여요: RIF-연도-개정번호-무작위 5자 (예: RIF-2026-01-K7QX2). 개정판은 무작위 부분이 같고 개정번호만 올라가요.
   - 표준 문서 · 계약서 · 규정 · 기타 문서는 결재(기안 → 검토 → 승인 → 수신 확인 → 종결)를 거쳐야 올리거나 바꿀 수 있어요. 서버가 막아요(인터락).
   - 계약 서명본 · 세무 자료는 기록 문서라 바로 등록돼요. 서명이 끝난 작업 배정서 PDF는 계약 서명본으로 자동 등록돼요 (5년 보존). */
window.RIFVAULT=(()=>{
const $=id=>document.getElementById(id);
const toast=t=>{try{RIFAPP.toast(t)}catch(_){}};
/* 문서 번호의 종류 칸 (RIF-연도개정-공방-종류일련). 문서 종류를 고르면 기본값이 따라 바뀌어요 */
const CLS=[["1","1 · 파트너 약속서 · 특약"],["2","2 · 고객용 양식 (견적서 · 계약서)"],["3","3 · 규정 · 방침"],["4","4 · 동의서 · 서식"],["5","5 · 작업 표준"],["9","9 · 기타"]],CLSOF={pact:1,policy:3,standard:5,etc:9};
const KIND={standard:"표준 문서",pact:"계약서",contract:"계약 서명본",tax:"세무 · 원천징수",policy:"규정 · 방침",etc:"기타"},KEEP={standard:"",pact:"",contract:"5",tax:"5",policy:"",etc:""};
const CTRL=k=>k!=="contract"&&k!=="tax";
const VIS={boss:"대표만",mgmt:"대표 · 경영지원",staff:"모든 직원"};
const ACT={new:"신규 등록",revise:"개정",retire:"폐기",meta:"정보 변경"};
const ST={review:"검토 대기",pending:"승인 대기",approved:"배포 중 · 수신 확인 대기",closed:"종결",rejected:"반려",withdrawn:"회수"};
const OPEN=s=>s==="review"||s==="pending"||s==="approved";
const sz=n=>!n?"":n<1024*1024?Math.max(1,Math.round(n/1024))+"KB":(n/1048576).toFixed(1)+"MB";
const today=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
const dt=s=>{if(!s)return "";const d=new Date(s);return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")+" "+String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0")};
const nm=(n,e)=>n||(e||"").split("@")[0];
const who=(v,sc)=>(VIS[v]||v)+(sc?(v==="staff"?" 중 "+sc+"만":" · "+sc):"");
let ROLE=null,ME="",rows=[],chg=[],rcp=[],revs=null,labs=null,tab=(document.documentElement.dataset.zone==="erp"?"flow":"list"),cf="todo",fk="",q="",old=false,busy=false,selId=null,shown=null,sig=[],mySig=[],sp=false;
const css=`#pv .vbar{position:static;transform:none;z-index:auto;max-width:none;padding:0;border:0;border-radius:0;background:none;box-shadow:none;display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;margin:0 0 14px}#pv .vbar .sp{flex:1}
#pv .vhint{font-size:13px;color:var(--mut);margin:0 0 14px;line-height:1.6;padding:10px 14px;border:1px dashed var(--ln2)}
#pv .vno{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:13px;white-space:nowrap;font-weight:600}
#pv .vf{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px 14px;align-items:end;margin:0 0 16px;padding:14px;border:1px solid var(--ln)}
#pv .vf label{display:flex;flex-direction:column;gap:4px;font-size:13px}#pv .vf .w2{grid-column:1/-1}
#pv .chip{display:inline-block;font-size:12px;padding:1px 8px;border:1px solid var(--ln2);border-radius:99px;white-space:nowrap}#pv .chip.lock{border-color:#b7791f;color:#b7791f}#pv .chip.old{color:var(--mut)}#pv .chip.bad{border-color:#c53030;color:#c53030}
#pv td small{color:var(--mut)}#pv .ac{white-space:nowrap}
#pv .vtabs{display:flex;gap:6px;margin:0 0 14px;border-bottom:1px solid var(--ln)}#pv .vtabs button{background:none;border:0;border-bottom:2px solid transparent;padding:8px 12px;font:inherit;color:var(--mut);cursor:pointer}
#pv .vtabs button[aria-pressed=true]{color:inherit;border-bottom-color:currentColor;font-weight:600}#pv .vtabs .n{display:inline-block;min-width:18px;padding:0 5px;margin-left:4px;border-radius:99px;background:#c53030;color:#fff;font-size:11px;line-height:18px;text-align:center}
#pv .dc{border:1px solid var(--ln);padding:14px;margin:0 0 12px}#pv .dc h4{margin:0 0 6px;font-size:15px;display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center}
#pv .dc .meta{font-size:13px;color:var(--mut);line-height:1.7;margin:0 0 8px}#pv .dc .meta b{color:inherit;font-weight:600}
#pv .steps{display:flex;flex-wrap:wrap;gap:4px;margin:8px 0 10px}#pv .steps span{font-size:12px;padding:3px 10px;border:1px solid var(--ln2);color:var(--mut);position:relative}
#pv .steps span.done{border-color:#2f855a;color:#2f855a}#pv .steps span.now{border-color:#b7791f;color:#b7791f;font-weight:600}#pv .steps span.bad{border-color:#c53030;color:#c53030;font-weight:600}
#pv .dc .lockmsg{font-size:13px;color:#b7791f;margin:0 0 8px}
#pv .mtw{overflow:visible;max-height:none}#pv .mt td{white-space:normal;max-width:none;overflow:visible;text-overflow:clip;word-break:keep-all;overflow-wrap:anywhere;padding:10px}#pv .mt th{padding:10px;position:static}#pv .mt td.ac{white-space:normal}
#pv .stamp{display:flex;width:fit-content;max-width:100%;margin:0 0 10px;border:1px solid var(--ln2)}#pv .stamp div{width:108px;text-align:center}#pv .stamp div+div{border-left:1px solid var(--ln2)}#pv .stamp b{display:block;font-size:12px;padding:3px 0;border-bottom:1px solid var(--ln2);background:rgba(128,128,128,.1)}#pv .stamp i{display:flex;height:66px;align-items:center;justify-content:center;background:#fff}#pv .stamp img{max-height:58px;max-width:96px}#pv .stamp small{display:block;font-size:11px;padding:3px 2px;color:var(--mut);border-top:1px solid var(--ln2);min-height:22px}
#pv .dsgp{grid-template-columns:repeat(auto-fit,minmax(260px,1fr));align-items:start}#pv .sgc{display:flex;flex-direction:column;gap:8px;font-size:13px}#pv .sgc i{display:flex;align-items:center;justify-content:center;height:92px;background:#fff;border:1px solid var(--ln2);font-style:normal;color:#666}#pv .sgc i img{max-height:82px;max-width:90%}#pv .pad{width:100%;max-width:360px;height:auto;border:1px dashed var(--ln2);background:#fff;touch-action:none;cursor:crosshair}
#pv .dcw{display:grid;grid-template-columns:minmax(230px,300px) minmax(0,1fr);gap:14px;align-items:start}#pv .dcl{display:flex;flex-direction:column;gap:6px;position:sticky;top:12px;max-height:calc(100vh - 40px);overflow:auto}
#pv .dci{text-align:left;background:none;border:1px solid var(--ln);padding:10px 12px;font:inherit;color:inherit;cursor:pointer;display:grid;gap:5px;border-radius:0}#pv .dci .tp{display:flex;justify-content:space-between;align-items:center;gap:6px}#pv .dci b{font-size:14px;font-weight:600;line-height:1.4}#pv .dci small{color:var(--mut);font-size:12px}
#pv .dci.on{border-color:currentColor;box-shadow:inset 4px 0 0 currentColor}#pv .dcd .dc{margin:0}
@media(max-width:900px){#pv .dcw{grid-template-columns:1fr}#pv .dcl{position:static;max-height:none}}#pv .rl{font-size:13px;line-height:1.8;margin:8px 0 0;padding:8px 12px;border:1px dashed var(--ln2)}`;
const sel=(opts,v)=>{const s=el("select",{},opts.map(([a,b])=>el("option",{value:a,textContent:b})));s.value=v==null?opts[0][0]:v;return s};
const btn=(t,c,f)=>{const b=el("button",{type:"button",className:"btn "+(c||""),textContent:t});b.onclick=f;return b};
async function sess(){const {data}=await db.auth.getSession();return data&&data.session?data.session.user:null}
async function sha(blob){const h=await crypto.subtle.digest("SHA-256",await blob.arrayBuffer());return [...new Uint8Array(h)].map(x=>x.toString(16).padStart(2,"0")).join("")}
function save(blob,name){const u=URL.createObjectURL(blob),a=el("a",{href:u,download:name});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000)}
/* 화면에서 바로 보기: PDF는 쪽마다 그려서 보여 주고, 그림은 그대로 보여 줘요. 다른 형식은 내려받기만 돼요 */
const PDFJS="https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/";let pdfP=null;
function pdfjs(){return pdfP||(pdfP=import(PDFJS+"build/pdf.min.mjs").then(m=>{m.GlobalWorkerOptions.workerSrc=PDFJS+"build/pdf.worker.min.mjs";return m}).catch(e=>{pdfP=null;throw e}))}
function vcss(){if($("vvcss"))return;document.head.append(el("style",{id:"vvcss",textContent:".vv{position:fixed;top:0;right:0;bottom:0;width:min(760px,56vw);z-index:1000;background:#2b2932;display:flex;flex-direction:column;box-shadow:-10px 0 30px rgba(0,0,0,.28)}@media(max-width:900px){.vv{width:100%}}.vv-h{display:flex;align-items:center;gap:8px;padding:10px 14px;background:var(--bg,#fff);color:var(--fg,#1b1a1f);border-bottom:1px solid rgba(0,0,0,.14)}.vv-h b{flex:1;min-width:0;font-size:14px;line-height:1.4;word-break:keep-all;overflow-wrap:anywhere}.vv-h small{opacity:.65;white-space:nowrap}.vv-b{flex:1;overflow:auto;-webkit-overflow-scrolling:touch;padding:14px 10px 40px;text-align:center}.vv-b canvas,.vv-b img{display:block;margin:0 auto 12px;max-width:100%;height:auto;background:#fff;box-shadow:0 2px 12px rgba(0,0,0,.3)}.vv-m{color:#fff;padding:40px 16px;line-height:1.7}.vv.vv-in{position:static;width:auto;z-index:auto;box-shadow:none;margin-top:12px;border:1px solid rgba(128,128,128,.4)}.vv-in .vv-b{flex:none;max-height:80vh}.vv-r{max-width:980px;margin:0 auto 12px;padding:8px 12px;background:#fff8e8;color:#8a5a12;border:1px solid #b7791f;font-weight:700;font-size:13px;text-align:left;box-sizing:border-box}.vdh{container-type:inline-size;box-sizing:border-box;background:#fff;color:#1b1a1f;max-width:980px;margin:0 auto 14px;padding:24px 26px 18px;text-align:left;box-shadow:0 2px 12px rgba(0,0,0,.3);font-size:13px;line-height:1.55;word-break:keep-all;overflow-wrap:anywhere}.vdh-t{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:12px;font-size:11px;color:#6b6874}.vdh-t span:first-child{display:flex;align-items:center;gap:8px;font-weight:800;letter-spacing:.14em;color:#1b1a1f;font-size:12px}.vv-b .vdh-t img{display:inline-block;margin:0;height:26px;width:auto;box-shadow:none;background:none}.vdh h3{margin:0 0 2px;font-size:19px;color:#5b3fa6;font-weight:800}.vdh .vdh-dn{font-size:14px;font-weight:700;margin:0 0 12px}.vdh dl{display:grid;grid-template-columns:repeat(auto-fit,minmax(118px,1fr));gap:8px 12px;margin:0 0 12px;padding:10px 12px;border:1px solid #b9a6e6;background:#f8f5fd;border-radius:6px}.vdh dt{font-size:11px;color:#6b6874}.vdh dd{margin:0;font-weight:700}.vdh .vdh-warn{margin:0 0 12px;padding:8px 12px;border:1px solid #b7791f;color:#8a5a12;background:#fff8e8;border-radius:6px;font-weight:600}.vdh table{width:100%;border-collapse:collapse}.vdh th{text-align:left;font-size:11px;color:#5b3fa6;border-bottom:2px solid #5b3fa6;padding:6px 8px;white-space:nowrap}.vdh td{vertical-align:top;padding:9px 8px;border-bottom:1px solid #dcd8e6}.vdh td.vdh-c,.vdh td.vdh-n{white-space:nowrap}.vdh td small{display:block;color:#77747f;font-size:11.5px}.vdh tr.vdh-me td{background:#f6f2ff}.vdh .vdh-hc{display:inline-block;font-size:11.5px;padding:0 8px;border:1px solid #a9a6b3;color:#66636e;border-radius:99px;margin-bottom:3px;white-space:nowrap}.vdh .vdh-hc.on{border-color:#5b3fa6;color:#5b3fa6}.vdh .vdh-hc.bad{border-color:#c53030;color:#c53030}.vdh .vdh-hc.now{border-color:#2f855a;color:#2f855a;margin:0}.vdh button{font:inherit;font-size:12px;font-weight:700;padding:5px 10px;border:1px solid #5b3fa6;background:#fff;color:#5b3fa6;border-radius:6px;cursor:pointer;white-space:nowrap}.vdh button:hover{background:#5b3fa6;color:#fff}.vdh .vdh-ft{margin:12px 0 0;font-size:11.5px;color:#77747f}@container (max-width:520px){.vdh thead{display:none}.vdh table,.vdh tbody,.vdh tr,.vdh td{display:block}.vdh tr{border:1px solid #dcd8e6;border-radius:6px;padding:8px 10px;margin:0 0 8px}.vdh td{border:0;padding:2px 0}.vdh td.vdh-c{display:inline-block;margin-right:10px}.vdh td.vdh-c small{display:inline;margin-left:4px}}"}))}
/* host를 주면 그 자리에 붙여서 보여 주고, 없으면 화면 오른쪽에 붙여요. 한 번에 하나만 열려요.
   opt.pre: 문서 앞에 먼저 보여 줄 것(개정 이력) · opt.ribbon: 문서 바로 위에 띠로 보여 줄 말 · opt.jump: 열자마자 문서 쪽으로 내려가기 */
async function view(blob,title,name,host,onClose,opt){vcss();opt=opt||{};
  const body=el("div",{className:"vv-b"}),pages=el("div",{className:"vv-p"}),pg=el("small",{textContent:""}),box=el("div",{className:"vv"+(host?" vv-in":"")});let alive=true,doc=null;
  const close=()=>{alive=false;box.remove();document.removeEventListener("keydown",key);try{doc&&doc.destroy()}catch(_){};if(onClose)onClose()};
  const key=e=>{if(e.key==="Escape"&&!host)close()};
  const rib=opt.ribbon?el("div",{className:"vv-r",textContent:opt.ribbon}):null,toDoc=()=>{try{(rib||pages).scrollIntoView({block:"start",behavior:"smooth"})}catch(_){}},pre=typeof opt.pre==="function"?opt.pre({toDoc}):opt.pre||null;
  body.append(...[pre,rib,pages].filter(Boolean));
  box.append(el("div",{className:"vv-h"},[el("b",{textContent:title||name||"문서"}),pg,btn("내려받기","small ghost",()=>save(blob,name||"file")),btn("닫기","small",close)]),body);
  if(host)host.replaceChildren(box);else{document.querySelectorAll(".vv:not(.vv-in)").forEach(x=>{const b=[...x.querySelectorAll(".vv-h button")].pop();b?b.click():x.remove()});document.body.append(box);document.addEventListener("keydown",key)}
  const msg=s=>{pages.textContent="";pages.append(el("div",{className:"vv-m",textContent:s}))};
  const ext=String(name||"").split(".").pop().toLowerCase(),ty=blob.type||"";
  if(/^image\//.test(ty)||["png","jpg","jpeg","gif","webp"].includes(ext)){const u=URL.createObjectURL(blob),im=el("img",{src:u,alt:title||""});im.onload=()=>{URL.revokeObjectURL(u);if(opt.jump)toDoc()};pages.append(im);return}
  if(ty!=="application/pdf"&&ext!=="pdf")return msg("이 형식은 화면에서 볼 수 없어요. 위의 내려받기를 눌러 주세요.");
  msg("문서를 불러오는 중이에요.");
  try{const lib=await pdfjs();doc=await lib.getDocument({data:await blob.arrayBuffer(),cMapUrl:PDFJS+"cmaps/",cMapPacked:true,standardFontDataUrl:PDFJS+"standard_fonts/"}).promise;if(!alive||!box.isConnected)return;
    pages.textContent="";const n=doc.numPages,w=Math.max(280,Math.min(body.clientWidth-20,980)),dpr=Math.min(window.devicePixelRatio||1,2);pg.textContent=n+"쪽";
    for(let i=1;i<=n&&alive&&box.isConnected;i++){const page=await doc.getPage(i),v0=page.getViewport({scale:1}),vp=page.getViewport({scale:w/v0.width*dpr}),cv=el("canvas",{width:Math.floor(vp.width),height:Math.floor(vp.height)});cv.style.width=Math.floor(vp.width/dpr)+"px";pages.append(cv);await page.render({canvasContext:cv.getContext("2d"),viewport:vp}).promise;if(i===1&&opt.jump)toDoc()}
  }catch(e){if(alive)msg("화면에 그리지 못했어요. 위의 내려받기를 눌러 주세요.")}}
const HACT={first:"최초 등록",new:"신규 등록",revise:"개정",rereg:"다시 등록",meta:"정보 변경",retire:"폐기"};
/* 개정 이력 장: 문서를 열면 맨 앞에 나와요. 이 문서가 몇 판까지 왔는지, 판마다 언제 · 왜 바뀌었는지, 누가 기안하고 승인했는지를 결재 기록에서 가져와 보여 줘요.
   이전 판도 지우지 않고 남겨 두기 때문에, 여기서 "이 판 보기"를 누르면 그 판을 열 수 있어요 */
function histSheet(r,list,ctx){
  const revs=list.filter(x=>x.type==="rev"),cur=revs.reduce((m,x)=>Math.max(m,x.rev||0),0)||r.rev,n=revs.filter(x=>x.rev>1).length,
    first=revs.length?revs[revs.length-1]:null,last=revs.find(x=>x.rev===cur),retired=list.some(x=>x.act==="retire"),
    hb=(s,f)=>{const b=el("button",{type:"button",textContent:s});b.onclick=f;return b},fact=(k,v)=>el("div",{},[el("dt",{textContent:k}),el("dd",{textContent:v})]);
  const row=x=>{const isRev=x.type==="rev",me=isRev&&x.doc_id===r.id,
      reason=x.reason||(x.act==="first"?"결재 제도가 생기기 전에 등록한 문서":x.act==="new"?"새 문서 등록":x.act==="rereg"?"기록 문서를 다시 등록":"");
    return el("tr",{className:me?"vdh-me":""},[
      el("td",{className:"vdh-c"},[el("b",{textContent:isRev?x.rev+"판":"-"})]),
      el("td",{className:"vdh-c"},[dt(x.at).slice(0,10),el("small",{textContent:dt(x.at).slice(11)})]),
      el("td",{},[el("span",{className:"vdh-hc"+(x.act==="retire"?" bad":x.act==="revise"?" on":""),textContent:HACT[x.act]||x.act}),el("div",{textContent:reason}),el("small",{textContent:[x.no?"결재 "+x.no:"",isRev?x.doc_no:""].filter(Boolean).join(" · ")})]),
      el("td",{className:"vdh-n"},[...(x.req?[el("div",{textContent:"기안 "+x.req})]:[]),...(x.apr?[el("div",{textContent:"승인 "+x.apr+(x.self?" (전결)":"")})]:[])]),
      el("td",{className:"vdh-c"},!isRev?[]:me?[el("span",{className:"vdh-hc now",textContent:"지금 보는 판"})]:[hb("이 판 보기",()=>openDoc({id:x.doc_id,code:r.code,kind:r.kind,bucket:x.bucket,path:x.path,doc_no:x.doc_no,title:x.title,filename:x.filename,rev:x.rev},{jump:true}))])])};
  return el("div",{className:"vdh"},[
    el("div",{className:"vdh-t"},[el("span",{},[el("img",{src:"../img/logo-mark-light.png",alt:""}),"RIF STUDIO"]),el("span",{textContent:"문서 개정 이력"})]),
    el("h3",{textContent:"개정 이력"}),el("p",{className:"vdh-dn",textContent:r.title}),
    el("dl",{},[fact("지금 쓰는 판",retired?"폐기된 문서":cur+"판"),fact("개정 횟수",n+"회"),fact("처음 등록",first?dt(first.at).slice(0,10):"-"),fact("최근 개정",n&&last?dt(last.at).slice(0,10):"없음"),fact("지금 보는 판",r.rev+"판 · "+r.doc_no)]),
    ...(r.rev!==cur?[el("p",{className:"vdh-warn",textContent:"지금 보고 있는 것은 "+r.rev+"판(이전 판)이에요. 지금 쓰는 판은 "+cur+"판이에요."})]:[]),
    list.length?el("table",{},[el("thead",{},[el("tr",{},["판","일자","구분 · 개정 사유","기안 · 승인",""].map(s=>el("th",{textContent:s})))]),el("tbody",{},list.map(row))]):el("p",{textContent:"이력을 불러오지 못했어요."}),
    el("p",{className:"vdh-ft"},["이 이력은 결재 기록에서 저절로 만들어져요. 이전 판도 지우지 않고 남겨 둬요. 아래로 내리면 문서가 이어져요. ",hb("문서 보기",ctx.toDoc)])])}
/* 문서 열기: 표준 문서 · 규정 · 기타 문서는 개정 이력을 먼저 보여 주고 그 뒤에 문서를 보여 줘요. 계약 서명본 · 세무 자료(기록 문서)는 문서만 열어요 */
async function openDoc(r,o){o=o||{};const get=()=>o.blob?{data:o.blob}:db.storage.from(r.bucket).download(r.path);
  if(!CTRL(r.kind)){const f=await get();if(f.error||!f.data)return alert("파일을 열지 못했어요.");return view(f.data,r.doc_no+" · "+r.title,r.doc_no+"_"+r.filename)}
  const [h,f]=await Promise.all([db.rpc("doc_history",{p_code:r.code}),get()]);if(f.error||!f.data)return alert("파일을 열지 못했어요.");
  const list=Array.isArray(h.data)?h.data:[],cur=list.filter(x=>x.type==="rev").reduce((m,x)=>Math.max(m,x.rev||0),0)||r.rev;
  view(f.data,r.doc_no+" · "+r.title+" ("+r.rev+"판)",r.doc_no+"_"+r.filename,null,null,{pre:ctx=>histSheet(r,list,ctx),jump:!!o.jump,ribbon:r.rev!==cur?"이전 판 ("+r.rev+"판)이에요. 지금 쓰는 판은 "+cur+"판이니 참고용으로만 봐 주세요.":""})}
async function upload(blob,filename){const u=await sess();if(!u)throw new Error("로그인이 필요해요");
  if(blob.size>30*1024*1024)throw new Error("30MB 이하 파일만 올릴 수 있어요");
  const ext=(String(filename).split(".").pop()||"bin").replace(/[^a-zA-Z0-9]/g,"").slice(0,8)||"bin",path=u.id+"/"+Date.now()+"-"+Math.random().toString(36).slice(2,8)+"."+ext;
  const up=await db.storage.from("doc-vault").upload(path,blob,{contentType:blob.type||"application/octet-stream"});
  if(up.error)throw new Error("파일을 올리지 못했어요: "+up.error.message);return path}
/* 기록 문서(계약 서명본 · 세무 자료)를 바로 등록해요. ref_type · ref_id가 같은 문서가 이미 있으면 그 문서의 개정판으로 올려요 */
async function put({blob,filename,title,note,kind,visibility,keep_years,ref_type,ref_id,prev_id}){
  if(!prev_id&&ref_type&&ref_id){const {data}=await db.from("doc_vault").select("id,rev").eq("ref_type",ref_type).eq("ref_id",ref_id).order("rev",{ascending:false}).limit(1);if(data&&data.length)prev_id=data[0].id}
  const path=await upload(blob,filename);
  const {data,error}=await db.rpc("doc_register",{p:{kind,title,note:note||"",visibility,path,filename,size:String(blob.size),keep_years:keep_years?String(keep_years):"",ref_type:ref_type||"",ref_id:ref_id||"",prev_id:prev_id||"",by_name:(window.RIFAPP&&RIFAPP.myName)||""}});
  if(error){await db.storage.from("doc-vault").remove([path]);throw new Error(error.message)}
  return data}
/* 결재 대상 문서의 변경 기안. 파일이 있으면 올리고 지문(SHA-256)을 함께 적어요. 문서에는 승인된 뒤에야 반영돼요 */
async function draft({action,doc_id,blob,filename,kind,title,note,visibility,scope,keep_years,reason,reviewer_email,rcpt,cls,lang,base_id}){
  let path="",h="";
  if(blob){if(!(window.crypto&&crypto.subtle))throw new Error("이 브라우저에서는 파일 지문을 만들 수 없어요");h=await sha(blob);path=await upload(blob,filename)}
  const {data,error}=await db.rpc("doc_change_request",{p:{action,doc_id:doc_id||"",kind:kind||"",title:title||"",note:note||"",visibility:visibility||"",scope:scope||"",keep_years:keep_years?String(keep_years):"",path,filename:filename||"",sha256:h,reason:reason||"",reviewer_email:reviewer_email||"",rcpt:rcpt||"all",cls:cls||"",lang:lang||"",base_id:base_id||"",by_name:(window.RIFAPP&&RIFAPP.myName)||""}});
  if(error){if(path)await db.storage.from("doc-vault").remove([path]);throw new Error(error.message)}
  return data}
async function load(){const box=$("pv");if(!box)return;
  if(!$("vcss"))document.head.append(el("style",{id:"vcss",textContent:css}));
  if(!ROLE){const {data}=await db.rpc("my_roles");ROLE=data||{owner:false,boss:false,mgmt:false};const u=await sess();ME=u&&u.email?u.email.toLowerCase():""}
  const [a,b,c,d,e]=await Promise.all([db.from("doc_vault").select("*").order("created_at",{ascending:false}).limit(1000),db.from("doc_changes").select("*").order("req_at",{ascending:false}).limit(400),db.from("doc_receipts").select("*").order("created_at",{ascending:false}).limit(3000),db.from("doc_change_signs").select("*").order("at",{ascending:false}).limit(90),db.from("doc_signs").select("kind,img")]);
  if(a.error)return box.replaceChildren(el("p",{className:"note err",textContent:"문서를 불러오지 못했어요: "+a.error.message}));
  rows=a.data||[];chg=b.data||[];rcp=c.data||[];sig=d.data||[];mySig=e.data||[];badge();draw()}
const mine=c=>c.req_email===ME;
/* 내가 지금 처리해야 하는 결재 */
const todoOf=c=>(c.status==="review"&&c.rev_email===ME)||(c.status==="pending"&&ROLE.boss&&(!mine(c)||ROLE.owner));
const myRcp=()=>rcp.filter(r=>r.email===ME&&!r.ack_at&&(chg.find(c=>c.id===r.change_id)||{}).status==="approved");
/* 구역: 인트라넷(home)에서는 읽기 · 수신 확인만, 경영 · 정산(erp)에서는 기안 · 결재를 해요. 탭의 숫자도 구역에 맞춰요 */
const ZN=()=>document.documentElement.dataset.zone||"home";
const setBd=(todo,rcpt)=>{const b=$("vb");if(!b)return;b.dataset.todo=String(todo);b.dataset.rcpt=String(rcpt);const n=ZN()==="erp"?todo:rcpt;b.hidden=!n;b.textContent=n||""};
function badge(){if(!ROLE)return setBd(0,0);setBd(chg.filter(todoOf).length,myRcp().length)}
async function count(){try{const {data}=await db.rpc("doc_todo");setBd(data?(data.approve||0)+(data.review||0):0,data?(data.receipt||0):0)}catch(_){}}
async function labList(){if(labs)return labs;const {data}=await db.rpc("doc_labs");labs=Array.isArray(data)?data:[];return labs}
async function reviewers(){if(revs)return revs;const {data}=await db.rpc("doc_reviewers");revs=Array.isArray(data)?data:[];return revs}
/* 올리기 · 기안 폼. mode: new(새 문서) / revise(개정) / meta(제목 · 볼 수 있는 사람) / retire(폐기) */
async function form(mode,prev){const f=el("div",{className:"vf"}),L=(t,x,c)=>el("label",{className:c||""},[el("span",{textContent:t}),x]);
  const kind=sel(Object.entries(KIND),prev?prev.kind:"standard"),ti=el("input",{maxLength:200,placeholder:"문서 제목 (예: 표준 견적서 양식)",value:prev?prev.title:""}),nt=el("input",{maxLength:500,placeholder:"문서 목록에 보일 메모 (선택)"}),
    vis=sel(Object.entries(VIS).filter(([k])=>k!=="boss"||ROLE.boss),prev?prev.visibility:"staff"),keep=sel([["","보존 기한 "+(mode==="revise"?"그대로":"없음")],["3","3년 보존"],["5","5년 보존"],["10","10년 보존"]],""),file=el("input",{type:"file",multiple:mode==="new"}),
    lab=sel([["","전체 공통 (공방 구분 없음)"],...[...new Set([...(await labList()),...(prev&&prev.scope?[prev.scope]:[])])].map(x=>[x,x+"만"])],prev&&prev.scope?prev.scope:""),
    why=el("textarea",{rows:2,maxLength:1000,placeholder:mode==="new"?"기안 사유 (선택)":"변경 사유 (꼭 적어 주세요. 무엇을 왜 바꾸는지)"}),
    rv=sel([["","검토 없이 바로 승인 요청"],...(await reviewers()).map(r=>[r.email,"검토: "+nm(r.name,r.email)])],""),rc=sel([["all","볼 수 있는 사람 모두에게 수신 확인 받기"],["none","수신 확인 받지 않기"]],"all"),
    cls=sel(CLS,String(CLSOF[prev?prev.kind:"standard"]||9)),lng=sel([["","한국어 (원본)"],["JA","일본어 번역본"],["EN","영어 번역본"]],""),
    base=sel([["","원본 문서를 골라 주세요"],...(()=>{const lt={};rows.forEach(r=>{if(CTRL(r.kind)&&!r.lang&&r.status!=="retired"&&(!lt[r.code]||lt[r.code].rev<r.rev))lt[r.code]=r});return Object.values(lt).sort((a,b)=>a.code<b.code?-1:1).map(r=>[r.id,r.doc_no+" · "+r.title])})()],""),
    ok=btn("","",null),no=btn("닫기","ghost",()=>$("vform").replaceChildren()),tip=el("p",{className:"w2",style:"margin:0;font-size:13px;line-height:1.6"});
  const sync=()=>{const c=mode!=="new"||CTRL(kind.value);[why,rv,rc,lab,cls,lng].forEach(x=>x.parentNode&&(x.parentNode.style.display=c?"":"none"));if(base.parentNode)base.parentNode.style.display=c&&lng.value?"":"none";if(cls.parentNode&&lng.value)cls.parentNode.style.display="none";ok.textContent=!c?"올리고 번호 받기":"기안 올리기";
    tip.textContent=mode==="revise"?"'"+prev.doc_no+" · "+prev.title+"'의 개정 기안이에요. 승인되면 개정번호가 올라간 새 판이 등록되고, 이전 판은 그대로 남아요.":mode==="meta"?"'"+prev.doc_no+"'의 제목 · 볼 수 있는 사람 · 공방을 바꾸는 기안이에요. 파일은 그대로예요.":mode==="retire"?"'"+prev.doc_no+" · "+prev.title+"'를 폐기하는 기안이에요. 승인되면 폐기 표시가 붙고 계약에 쓸 수 없게 돼요. 파일은 남아요.":c?"표준 문서 · 규정 · 기타 문서는 결재를 거쳐야 등록돼요. 기안을 올리면 승인된 뒤에 문서 번호가 붙어요 (RIF-연도 · 개정-공방-종류 · 일련번호).":"계약 서명본 · 세무 자료는 기록 문서라 결재 없이 바로 등록돼요."};
  lng.onchange=sync;
  if(mode==="new")kind.onchange=()=>{cls.value=String(CLSOF[kind.value]||9);keep.value=KEEP[kind.value];vis.value=kind.value==="standard"||kind.value==="pact"||kind.value==="policy"?"staff":ROLE.boss&&kind.value==="contract"?"boss":"mgmt";sync()};
  ok.onclick=async()=>{if(busy)return;const many=[...file.files],fl=many[0],ctrl=mode!=="new"||CTRL(kind.value),reason=why.value.trim();
    if(mode!=="new"&&reason.length<2)return alert("변경 사유를 적어 주세요.");
    if((mode==="new"||mode==="revise")&&!fl)return alert("파일을 골라 주세요.");
    if(mode!=="retire"&&many.length<2&&!ti.value.trim())return alert("제목을 넣어 주세요.");
    if(mode==="new"&&ctrl&&lng.value&&!base.value)return alert("번역본의 원본 문서를 골라 주세요.");
    if(mode==="new"&&ctrl&&lng.value&&many.length>1)return alert("번역본은 한 번에 하나씩 기안해 주세요.");
    if(keep.value&&!confirm(keep.value+"년 보존으로 하면 그 기간에는 대표도 지우거나 폐기할 수 없어요. 계속할까요?"))return;
    if(many.length>1&&!confirm(many.length+"개 파일을 한꺼번에 "+(ctrl?"기안할까요? 파일마다 결재 건이 하나씩 만들어져요.":"올릴까요?")+"\n제목은 파일 이름으로 붙어요."))return;
    busy=true;ok.disabled=true;const done=[],fail=[],list=many.length?many:[null];
    for(const x of list){ok.textContent="올리는 중… "+(done.length+fail.length+1)+" / "+list.length;const t=many.length>1?x.name.replace(/\.[^.]+$/,"").replace(/_/g," "):ti.value.trim();
      try{if(!ctrl){const r=await put({blob:x,filename:x.name,title:t,note:nt.value.trim(),kind:kind.value,visibility:vis.value,keep_years:keep.value});done.push(r.doc_no)}
        else{const r=await draft({action:mode,doc_id:prev?prev.id:"",blob:mode==="new"||mode==="revise"?x:null,filename:x?x.name:"",kind:kind.value,title:t,note:nt.value.trim(),visibility:vis.value,scope:lab.value,keep_years:keep.value,reason,reviewer_email:rv.value,rcpt:rc.value,cls:mode==="new"&&!lng.value?cls.value:"",lang:mode==="new"?lng.value:"",base_id:mode==="new"&&lng.value?base.value:""});done.push(r.no)}}
      catch(e){fail.push((x?x.name+": ":"")+e.message)}}
    busy=false;if(fail.length){alert("처리하지 못했어요:\n"+fail.join("\n"));ok.disabled=false;sync();if(!done.length)return}
    toast(ctrl?"기안을 올렸어요 · "+done.join(", "):"문서 번호 "+done.join(", "));$("vform").replaceChildren();if(ctrl){tab="flow";cf="all"}load()};
  const parts=[tip];
  if(mode==="new")parts.push(L("종류",kind),L("문서 번호의 종류 칸",cls),L("언어",lng),L("번역본의 원본 (같은 번호 뒤에 -JA · -EN이 붙어요)",base,"w2"));
  if(mode!=="retire")parts.push(L("제목",ti),L("볼 수 있는 사람",vis),L("공방 (직원은 자기 공방 문서만 볼 수 있어요)",lab));
  if(mode==="new"||mode==="revise")parts.push(L("보존",keep),L("메모",nt,"w2"),L(mode==="new"?"파일 (30MB 이하 · 여러 개를 고르면 파일 이름을 제목으로 한꺼번에 올려요)":"새 판 파일 (30MB 이하)",file,"w2"));
  parts.push(L(mode==="new"?"기안 사유":"변경 사유",why,"w2"),L("결재선",rv),L("수신",rc),el("div",{className:"vbar w2",style:"margin:0"},[ok,no]));
  f.append(...parts);$("vform").replaceChildren(f);sync();f.scrollIntoView({block:"nearest"})}
function drawList(box){const t0=today(),latest={},openBy={};rows.forEach(r=>{if(!latest[r.code]||latest[r.code]<r.rev)latest[r.code]=r.rev});chg.forEach(c=>{if(c.code&&OPEN(c.status))openBy[c.code]=c});
  const list=rows.filter(r=>(!fk||r.kind===fk)&&(old||(latest[r.code]===r.rev&&r.status!=="retired")||(q.length>=5&&(r.doc_no+" "+(r.old_no||"")).toLowerCase().includes(q)))&&(!q||(r.doc_no+" "+(r.old_no||"")+" "+r.title+" "+r.note+" "+r.filename).toLowerCase().includes(q)));
  const kf=sel([["","전체 종류"],...Object.entries(KIND)],fk);kf.onchange=()=>{fk=kf.value;draw()};
  const sq=el("input",{type:"search",placeholder:"번호(이전 번호 포함) · 제목으로 찾기",value:q});sq.oninput=()=>{q=sq.value.trim().toLowerCase();clearTimeout(sq._t);sq._t=setTimeout(()=>{draw();const n=$("pv").querySelector('input[type=search]');if(n){n.focus();n.setSelectionRange(n.value.length,n.value.length)}},250)};
  const oc=el("input",{type:"checkbox",checked:old});oc.onchange=()=>{old=oc.checked;draw()};
  const trs=list.map(r=>{const locked=r.keep_until&&r.keep_until>=t0,isOld=latest[r.code]!==r.rev,ret=r.status==="retired",oc2=openBy[r.code],ctrl=CTRL(r.kind),acts=[],chips=[];
    if(isOld)chips.push("이전 판");if(ret)chips.push("폐기");
    acts.push(btn("보기","small",()=>openDoc(r)));
    if(ZN()==="erp"&&ctrl&&ROLE.mgmt&&!isOld&&!ret&&!oc2&&(r.visibility!=="boss"||ROLE.boss))acts.push(" ",btn("개정 기안","small ghost",()=>form("revise",r))," ",btn("정보 변경","small ghost",()=>form("meta",r))," ",btn("폐기 기안","small ghost",()=>form("retire",r)));
    if(ZN()==="erp"&&ROLE.boss&&!locked&&!oc2&&(!ctrl||ret))acts.push(" ",btn("삭제","small danger",async()=>{if(!confirm(r.doc_no+" · "+r.title+"\n이 문서를 삭제할까요? 되돌릴 수 없어요."))return;
        const {data,error}=await db.rpc("doc_delete",{p_id:r.id});if(error)return alert("삭제하지 못했어요: "+error.message);if(data&&data.bucket==="doc-vault")await db.storage.from("doc-vault").remove([data.path]);toast("삭제했어요");load()}));
    return el("tr",{},[el("td",{},[el("span",{className:"vno",textContent:r.doc_no}),...(r.old_no?[el("br"),el("small",{textContent:"이전 번호 "+r.old_no})]:[]),...chips.flatMap(c=>[" ",el("span",{className:"chip old",textContent:c})]),...(oc2&&!isOld?[el("br"),el("span",{className:"chip lock",textContent:(oc2.status==="approved"?"수신 확인 중 ":"결재 중 ")+oc2.no})]:[])]),el("td",{textContent:KIND[r.kind]||r.kind}),
      el("td",{},[el("b",{textContent:r.title}),...(ctrl||latest[r.code]>1?[" ",el("span",{className:"chip"+(isOld?" old":""),textContent:isOld?r.rev+"판 · 지금은 "+latest[r.code]+"판":r.rev+"판 · "+(r.rev>1?"개정 "+(r.rev-1)+"회":"개정 없음")})]:[]),...(r.note?[el("br"),el("small",{textContent:r.note})]:[]),el("br"),el("small",{textContent:r.filename+(r.size?" · "+sz(r.size):"")})]),
      el("td",{},r.keep_until?[el("span",{className:"chip"+(locked?" lock":""),textContent:(locked?"보존 ":"")+r.keep_until+" 까지"})]:["-"]),el("td",{textContent:who(r.visibility,r.scope)}),
      el("td",{},[r.created_by_name||(r.created_by||"").split("@")[0],el("br"),el("small",{textContent:String(r.created_at).slice(0,10)})]),el("td",{className:"ac"},acts)])});
  box.append(el("p",{className:"vhint",textContent:"문서에 번호를 붙여 모아 두는 곳이에요. 표준 문서 · 계약서(약속서 · 특약 · 동의서) · 규정 · 기타 문서는 결재(기안 → 검토 → 승인 → 수신 확인)를 거쳐야 올리거나 바꿀 수 있고, 결재가 걸린 문서는 끝날 때까지 다른 변경이나 계약에 쓸 수 없어요. 계약 서명본 · 세무 자료는 기록 문서라 바로 등록되고, 서명이 끝난 작업 배정서와 원천징수 자료는 자동으로 모여요. 보존 기한이 남은 문서는 누구도 지울 수 없어요. 공방이 정해진 문서는 그 공방 사람과 대표 · 경영지원에게만 보여요. 보기를 누르면 개정 이력(몇 판까지 왔고 판마다 왜 바뀌었는지)이 먼저 나오고 그 뒤에 문서가 이어져요. 이전 판은 지우지 않고 남겨 두니, 개정 이력에서 열거나 문서 번호로 찾아서 볼 수 있어요."+(ROLE.mgmt?"":" 올리기와 기안은 대표 · 경영지원만 할 수 있어요.")}),
    el("div",{className:"vbar"},[...(ROLE.mgmt&&ZN()==="erp"?[btn("＋ 문서 올리기 · 기안","",()=>form("new"))]:ROLE.mgmt?[el("a",{className:"btn ghost",href:"/intranet/erp/#t=v",textContent:"기안 · 결재는 경영 · 정산 화면에서"})]:[]),kf,sq,el("label",{style:"display:inline-flex;gap:6px;align-items:center;font-size:13px"},[oc,"이전 판 · 폐기 문서도 보기"]),el("span",{className:"sp"}),el("span",{className:"note",textContent:list.length+"건"})]),el("div",{id:"vform"}),
    list.length?el("div",{className:"mtw"},[el("table",{className:"mt"},[el("thead",{},[el("tr",{},["문서 번호","종류","제목","보존","볼 수 있는 사람","올린 사람",""].map(t=>el("th",{textContent:t})))]),el("tbody",{},trs)])]):el("p",{className:"note",textContent:rows.length?"조건에 맞는 문서가 없어요.":"아직 보관한 문서가 없어요."}))}
/* 결재선을 공정처럼: 기안 → 검토 → 승인 → 수신 확인 → 종결 */
/* 결재란: 기안 · 검토 · 승인 칸에 그때 찍은 서명(대표는 회사 도장)을 보여 줘요. 그림은 결재함을 보는 대표 · 경영지원만 받아 와요 */
function stamp(c){const ss=sig.filter(x=>x.change_id===c.id),cell=(t,role,who,at)=>{const s=ss.find(x=>x.role===role);return el("div",{},[el("b",{textContent:t}),el("i",{},s?[el("img",{src:s.img,alt:s.kind==="seal"?"회사 도장":"서명"})]:[]),el("small",{textContent:(who||"")+(s&&at?" · "+dt(at).slice(5,10):"")})])};
  const out=[cell("기안","req",nm(c.req_name,c.req_email),c.req_at)];if(c.rev_email)out.push(cell("검토","rev",nm(c.rev_name,c.rev_email),c.rev_at));
  out.push(cell("승인","apr",c.apr_email&&c.status!=="rejected"?nm(c.apr_name,c.apr_email):"",c.apr_at));return el("div",{className:"stamp"},out)}
/* 내 서명 · 회사 도장 등록. 서명은 칸에 직접 그리고, 회사 도장은 대표만 그림 파일로 올려요 */
function signPanel(){const w=el("div",{className:"vf dsgp"}),cur=k=>mySig.find(x=>x.kind===k);
  const mk=(k,title,body)=>{const s=cur(k);return el("div",{className:"sgc"},[el("b",{textContent:title}),el("i",{},s?[el("img",{src:s.img,alt:title})]:["등록된 것이 없어요"]),...body,...(s?[el("div",{},[btn("삭제","small ghost",async()=>{if(!confirm(title+" 등록을 지울까요? 지난 결재에 찍힌 것은 그대로 남아요."))return;if(await act("doc_sign_del",{p_kind:k},"지웠어요"))load()})])]:[])])};
  const cv=el("canvas",{width:360,height:150,className:"pad"}),cx=cv.getContext("2d");let down=false,drawn=false;cx.lineWidth=3;cx.lineCap="round";cx.lineJoin="round";cx.strokeStyle="#111";
  const pos=e=>{const r=cv.getBoundingClientRect();return [(e.clientX-r.left)*cv.width/r.width,(e.clientY-r.top)*cv.height/r.height]};
  cv.onpointerdown=e=>{down=true;drawn=true;try{cv.setPointerCapture(e.pointerId)}catch(_){}const [x,y]=pos(e);cx.beginPath();cx.moveTo(x,y);e.preventDefault()};
  cv.onpointermove=e=>{if(!down)return;const [x,y]=pos(e);cx.lineTo(x,y);cx.stroke()};cv.onpointerup=cv.onpointercancel=()=>{down=false};
  const parts=[mk("sign","내 서명",[el("small",{textContent:"아래 칸에 마우스나 손가락으로 서명을 그린 뒤 저장해 주세요."}),cv,el("div",{},[btn("서명 저장","small",async()=>{if(!drawn)return alert("칸 안에 서명을 그려 주세요.");if(await act("doc_sign_set",{p_kind:"sign",p_img:cv.toDataURL("image/png")},"서명을 저장했어요"))load()})," ",btn("다시 그리기","small ghost",()=>{cx.clearRect(0,0,cv.width,cv.height);drawn=false})])])];
  if(ROLE.boss){const fi=el("input",{type:"file",accept:"image/png,image/jpeg,image/webp"});
    fi.onchange=async()=>{const f=fi.files[0];if(!f)return;try{const bm=await createImageBitmap(f),sc=Math.min(1,300/Math.max(bm.width,bm.height)),c2=el("canvas",{width:Math.max(1,Math.round(bm.width*sc)),height:Math.max(1,Math.round(bm.height*sc))}),x2=c2.getContext("2d");x2.drawImage(bm,0,0,c2.width,c2.height);
        const im=x2.getImageData(0,0,c2.width,c2.height),a=im.data;for(let i=0;i<a.length;i+=4)if(a[i]>232&&a[i+1]>232&&a[i+2]>232)a[i+3]=0;x2.putImageData(im,0,0);
        if(await act("doc_sign_set",{p_kind:"seal",p_img:c2.toDataURL("image/png")},"회사 도장을 등록했어요"))load()}catch(_){alert("그림을 읽지 못했어요.")}fi.value=""};
    parts.push(mk("seal","회사 도장",[el("small",{textContent:"도장 그림 파일(PNG · JPG)을 고르면 바로 등록돼요. 흰 바탕은 투명하게 바뀌어요. 도장을 등록하면 대표의 기안과 승인에는 서명 대신 회사 도장이 찍혀요. 도장 그림은 결재함을 볼 수 있는 대표와 경영지원에게만 보여요."}),fi]))}
  w.append(...parts);return w}
function steps(c,rs){const s=c.status,dead=s==="rejected"||s==="withdrawn",out=[],add=(t,k)=>out.push(el("span",{className:k,textContent:t}));
  add("기안 "+nm(c.req_name,c.req_email),"done");
  if(c.rev_email)add("검토 "+nm(c.rev_name,c.rev_email),c.rev_at?(s==="rejected"&&!c.apr_at?"bad":"done"):s==="review"?"now":"");
  add("승인"+(c.apr_email?" "+nm(c.apr_name,c.apr_email)+(c.self_approved?" (전결)":""):""),c.apr_at?(s==="rejected"?"bad":"done"):s==="pending"?"now":"");
  if(c.rcpt==="all")add("수신 확인"+(rs.length?" "+rs.filter(r=>r.ack_at).length+"/"+rs.length:""),s==="closed"?"done":s==="approved"?"now":"");
  add(dead?ST[s]:"종결",dead?"bad":s==="closed"?"done":"");return el("div",{className:"steps"},out)}
async function act(name,args,okmsg){if(busy)return null;busy=true;const {data,error}=await db.rpc(name,args);busy=false;if(error){alert(error.message);return null}if(okmsg)toast(okmsg);return data||{}}
async function openFile(c){const p=c.payload||{};if(!p.path)return;
  const {data,error}=await db.storage.from("doc-vault").download(p.path);if(error||!data)return alert("파일을 열지 못했어요.");
  /* 인터락: 기안 때 적은 지문과 지금 파일이 같은지 확인하고, 같을 때만 열람으로 기록해요 */
  if(window.crypto&&crypto.subtle&&p.sha256){const h=await sha(data);if(h!==p.sha256)return alert("파일 지문이 기안 때와 달라요. 승인하지 말고 반려해 주세요.")}
  if(OPEN(c.status)&&c.status!=="approved"&&(ROLE.boss||c.rev_email===ME)){const {error:e}=await db.rpc("doc_change_open",{p_id:c.id});if(!e)c.views=Object.assign({},c.views,{[ME]:"now"})}
  shown={id:c.id,blob:data,title:c.no+" · "+(p.title||c.title||""),name:c.no+"_"+(p.filename||"file")};selId=c.id;draw()}
function card(c){const p=c.payload||{},o=p.old||null,rs=rcp.filter(r=>r.change_id===c.id),hasFile=!!p.path,seen=!!(c.views&&c.views[ME]),acts=[],msg=[];
  const meta=[["대상",o?o.doc_no+" · "+o.title:"새 문서 ("+(KIND[p.kind]||p.kind)+")"]];
  if(c.action==="meta"&&o)meta.push(["바꿀 내용",(o.title!==p.title?"제목: "+o.title+" → "+p.title+"  ":"")+(o.visibility!==p.visibility||(o.scope||"")!==(p.scope||"")?"볼 수 있는 사람: "+who(o.visibility,o.scope)+" → "+who(p.visibility,p.scope):"")||"바뀌는 내용 없음"]);
  else if(c.action!=="retire")meta.push(["볼 수 있는 사람",who(p.visibility,p.scope)]);
  if(hasFile)meta.push(["파일",p.filename+" · "+sz(p.size)+" · 지문 "+String(p.sha256||"").slice(0,12)+"…"]);
  if(p.keep_years)meta.push(["보존",p.keep_years+"년"]);
  if(c.reason)meta.push(["사유",c.reason]);
  meta.push(["기안",nm(c.req_name,c.req_email)+" · "+dt(c.req_at)]);
  if(c.rev_at)meta.push(["검토",nm(c.rev_name,c.rev_email)+" · "+dt(c.rev_at)+(c.rev_note?" · "+c.rev_note:"")]);
  if(c.apr_at)meta.push([c.status==="rejected"?"반려":"승인",nm(c.apr_name,c.apr_email)+(c.self_approved?" (전결)":"")+" · "+dt(c.apr_at)+(c.apr_note?" · "+c.apr_note:"")]);
  if(c.result_doc_no&&c.status!=="rejected")meta.push(["반영된 문서",c.result_doc_no]);
  if(c.close_note)meta.push(["종결",c.close_note+" · "+dt(c.closed_at)]);
  if(hasFile&&(c.status==="review"||c.status==="pending")&&(ROLE.boss||mine(c)||c.rev_email===ME))acts.push(btn(seen?"내용 다시 보기":"내용 보기","small",()=>openFile(c)));
  const drop=async d=>{if(d&&d.path)try{await db.storage.from("doc-vault").remove([d.path])}catch(_){}load()};
  const reject=name=>async()=>{const t=prompt("반려 사유를 적어 주세요.");if(t==null)return;if(t.trim().length<2)return alert("반려 사유를 적어 주세요.");const d=await act(name,name==="doc_change_review"?{p_id:c.id,p_ok:false,p_note:t.trim()}:{p_id:c.id,p_ok:false,p_note:t.trim(),p_confirm:""},"반려했어요");if(d)drop(d)};
  if(c.status==="review"&&c.rev_email===ME){if(hasFile&&!seen)msg.push("파일을 열어 본 뒤에 검토할 수 있어요.");
    const b=btn("검토 완료","small",async()=>{const t=prompt("검토 의견 (선택)","");if(t==null)return;if(await act("doc_change_review",{p_id:c.id,p_ok:true,p_note:t.trim()},"검토를 마쳤어요. 승인 대기로 넘어갔어요."))load()});b.disabled=hasFile&&!seen;acts.push(" ",b," ",btn("반려","small danger",reject("doc_change_review")))}
  if(c.status==="review"&&c.rev_email!==ME)msg.push("검토자("+nm(c.rev_name,c.rev_email)+")의 검토가 끝나야 승인으로 넘어가요.");
  if(c.status==="pending"&&ROLE.boss){const self=mine(c);
    if(self&&!ROLE.owner)msg.push("기안한 사람은 승인할 수 없어요. 다른 승인권자가 승인해야 해요.");
    else{if(hasFile&&!seen)msg.push("파일을 열어 지문이 맞는지 확인한 뒤에 승인할 수 있어요.");if(!mySig.length)msg.push("승인하려면 먼저 위의 \"내 서명 · 도장\"에서 서명이나 회사 도장을 등록해 주세요.");if(self)msg.push("본인이 기안한 건이라 전결로 기록돼요.");
      const b=btn(self?"전결 승인":"승인","small",async()=>{const how=mySig.some(x=>x.kind==="seal")?"회사 도장":"서명";
        if(!confirm(c.no+" · "+ACT[c.action]+"\n"+(self?"본인이 기안한 건이라 전결로 기록돼요. ":"")+"승인하면 결재란에 "+how+"이 찍히고 바로 문서에 반영돼요.\n정말 승인할까요?"))return;const cf2=self?c.no:"";
        const d=await act("doc_change_decide",{p_id:c.id,p_ok:true,p_note:"",p_confirm:cf2.trim()});if(d){toast(d.receipts?"승인했어요 · "+d.receipts+"명에게 수신 확인을 요청했어요":"승인했어요 · 종결");load()}});b.disabled=(hasFile&&!seen)||!mySig.length;acts.push(" ",b)}
    acts.push(" ",btn("반려","small danger",reject("doc_change_decide")))}
  if(mine(c)&&(c.status==="review"||c.status==="pending"))acts.push(" ",btn("회수","small ghost",async()=>{if(!confirm(c.no+" 기안을 회수할까요?"))return;const d=await act("doc_change_withdraw",{p_id:c.id},"회수했어요");if(d)drop(d)}));
  let rl=null;
  if(c.status==="approved"){msg.push("수신 확인이 모두 끝나야 종결돼요. 종결 전에는 이 문서를 다시 바꿀 수 없어요.");
    if(ROLE.mgmt&&rs.length){const wait=rs.filter(r=>!r.ack_at);rl=el("div",{className:"rl"},[el("b",{textContent:"아직 확인하지 않은 사람 "+wait.length+"명: "}),wait.map(r=>nm(r.name,r.email)+(r.opened_at?" (열어 봄)":"")).join(", ")||"없음"])}
    if(ROLE.boss)acts.push(btn("수신 미완료로 종결","small ghost",async()=>{const t=prompt("아직 확인하지 않은 사람이 있어도 종결해요. 사유를 적어 주세요.");if(t==null)return;if(t.trim().length<2)return alert("사유를 적어 주세요.");if(await act("doc_change_close",{p_id:c.id,p_reason:t.trim()},"종결했어요"))load()}))}
  return el("div",{className:"dc"},[el("h4",{},[el("span",{className:"vno",textContent:c.no}),el("span",{className:"chip",textContent:ACT[c.action]||c.action}),el("span",{textContent:c.title}),el("span",{className:"chip"+(c.status==="rejected"?" bad":OPEN(c.status)?" lock":" old"),textContent:ST[c.status]||c.status})]),
    steps(c,rs),stamp(c),el("div",{className:"meta"},meta.flatMap(([k,v])=>[el("b",{textContent:k+" "}),v,el("br")])),...msg.map(t=>el("p",{className:"lockmsg",textContent:t})),...(acts.length?[el("div",{className:"vbar",style:"margin:0"},acts)]:[]),...(rl?[rl]:[])])}
function drawFlow(box){const f=sel([["todo","내가 처리할 것"],["open","진행 중"],["done","끝난 것"],["all","전체"]],cf);f.onchange=()=>{cf=f.value;draw()};
  const list=chg.filter(c=>cf==="todo"?todoOf(c):cf==="open"?OPEN(c.status):cf==="done"?!OPEN(c.status):true);
  /* 왼쪽 목록에서 하나를 누르면 오른쪽에 그 결재 한 건만 보여요 */
  if(!list.some(c=>c.id===selId))selId=list.length?list[0].id:null;if(shown&&shown.id!==selId)shown=null;
  const cur=list.find(c=>c.id===selId),host=el("div",{}),items=list.map(c=>{const b=el("button",{type:"button",className:"dci"+(c.id===selId?" on":"")},[el("span",{className:"tp"},[el("span",{className:"vno",textContent:c.no}),el("span",{className:"chip"+(c.status==="rejected"?" bad":OPEN(c.status)?" lock":" old"),textContent:ST[c.status]||c.status})]),el("b",{textContent:c.title}),el("small",{textContent:(ACT[c.action]||c.action)+" · "+nm(c.req_name,c.req_email)+" · "+dt(c.req_at)})]);b.onclick=()=>{if(selId!==c.id){selId=c.id;shown=null;draw()}};return b});
  box.append(el("p",{className:"vhint",textContent:"문서 변경 결재함이에요. 기안 → (검토) → 승인 → 수신 확인 → 종결 순서로 흐르고, 앞 단계가 끝나야 다음으로 넘어가요. 승인은 대표 권한만, 기안한 사람은 승인할 수 없어요(대표 본인 기안은 전결로 기록). 검토자와 승인자는 파일을 열어 지문을 확인해야 처리할 수 있고, 기안 뒤에 파일이나 문서 판이 바뀌면 승인이 막혀요."}),
    el("div",{className:"vbar"},[f,btn(sp?"서명 · 도장 닫기":"내 서명 · 도장"+(mySig.length?"":" (미등록)"),"small ghost",()=>{sp=!sp;draw()}),el("span",{className:"sp"}),el("span",{className:"note",textContent:list.length+"건"})]),...(sp?[signPanel()]:[]),...(list.length?[el("div",{className:"dcw"},[el("div",{className:"dcl"},items),el("div",{className:"dcd"},[card(cur),host])])]:[el("p",{className:"note",textContent:cf==="todo"?"지금 처리할 결재가 없어요.":"해당하는 결재 건이 없어요."})]));
  if(cur&&shown&&shown.id===cur.id)view(shown.blob,shown.title,shown.name,host,()=>{shown=null})}
function drawInbox(box){const mineR=rcp.filter(r=>r.email===ME).map(r=>({r,c:chg.find(c=>c.id===r.change_id)})).filter(x=>x.c).sort((a,b)=>(a.r.ack_at?1:0)-(b.r.ack_at?1:0));
  const trs=mineR.map(({r,c})=>{const d=rows.find(x=>x.id===r.doc_id),needOpen=(c.action==="new"||c.action==="revise")&&!r.opened_at,acts=[];
    if(d&&c.action!=="retire")acts.push(btn(r.opened_at?"다시 열기":"문서 열기","small",async()=>{const {data,error}=await db.storage.from(d.bucket).download(d.path);if(error||!data)return alert("파일을 열지 못했어요.");
      if(!r.opened_at){const {error:e}=await db.rpc("doc_receipt_open",{p_id:r.id});if(!e){r.opened_at=new Date().toISOString();draw()}}openDoc(d,{blob:data})}));
    if(!r.ack_at){const b=btn("수신 확인","small",async()=>{if(await act("doc_receipt_ack",{p_id:r.id},"수신 확인했어요"))load()});b.disabled=needOpen;if(needOpen)b.title="문서를 먼저 열어 봐야 해요";acts.push(" ",b)}
    return el("tr",{},[el("td",{},[el("span",{className:"vno",textContent:c.result_doc_no||""}),el("br"),el("small",{textContent:c.no})]),el("td",{textContent:ACT[c.action]||c.action}),
      el("td",{},[el("b",{textContent:c.title}),...(c.reason?[el("br"),el("small",{textContent:"사유: "+c.reason})]:[])]),el("td",{},[nm(c.apr_name,c.apr_email),el("br"),el("small",{textContent:dt(c.apr_at)})]),
      el("td",{},r.ack_at?[el("span",{className:"chip old",textContent:"확인 "+dt(r.ack_at)})]:[el("span",{className:"chip lock",textContent:needOpen?"열람 전":"확인 전"})]),el("td",{className:"ac"},acts)])});
  box.append(el("p",{className:"vhint",textContent:"새로 등록되거나 바뀐 문서가 여기로 와요. 문서를 열어 본 뒤 '수신 확인'을 눌러 주세요. 받은 사람이 모두 확인해야 그 변경이 종결돼요."}),
    mineR.length?el("div",{className:"mtw"},[el("table",{className:"mt"},[el("thead",{},[el("tr",{},["문서 번호","변경","제목","승인","상태",""].map(t=>el("th",{textContent:t})))]),el("tbody",{},trs)])]):el("p",{className:"note",textContent:"받은 문서가 없어요."}))}
function draw(){const box=$("pv"),nt=chg.filter(todoOf).length,nr=myRcp().length,erp=ZN()==="erp";if(tab==="flow"&&(!ROLE.mgmt||!erp))tab="list";if(tab==="inbox"&&erp)tab=ROLE.mgmt?"flow":"list";
  const tb=(k,t,n)=>{const b=el("button",{type:"button"},[t,...(n?[el("span",{className:"n",textContent:n})]:[])]);b.setAttribute("aria-pressed",String(tab===k));b.onclick=()=>{tab=k;draw()};return b};
  box.replaceChildren(el("div",{className:"vtabs"},erp?[...(ROLE.mgmt?[tb("flow","결재함",nt)]:[]),tb("list","문서 목록 · 기안",0)]:[tb("list","문서 목록",0),tb("inbox","수신함",nr)]));
  (tab==="flow"?drawFlow:tab==="inbox"?drawInbox:drawList)(box)}
function start(){const tb=document.querySelector('#tabs button[data-t="v"]');if(tb)tb.addEventListener("click",load);
  /* 배지 숫자는 로그인한 뒤에만 물어봐요 (로그인 화면에서 실패하는 요청을 보내지 않게). 다른 계정으로 다시 로그인해도 새로 세요. */
  let who="";setInterval(()=>{const m=((window.RIFAPP&&RIFAPP.me)||"").toLowerCase();if(m===who)return;who=m;if(m)count();else{const b=$("vb");if(b)b.hidden=true}},1500)}
start();
return {load,put,draft,count,reset(){ROLE=null;ME="";rows=[];chg=[];rcp=[];revs=null;labs=null;tab=ZN()==="erp"?"flow":"list";selId=null;shown=null;sig=[];mySig=[];sp=false}};
})();
