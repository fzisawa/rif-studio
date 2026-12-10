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
    const v=await db.from("doc_vault").select("id,doc_no,code,rev,kind,title,filename,path,bucket").eq("bucket","doc-vault").in("kind",["standard","contract","policy"]).order("created_at",{ascending:false});
    const latest={};(v.data||[]).forEach(r=>{if(!latest[r.code]||latest[r.code].rev<r.rev)latest[r.code]=r});VD=Object.values(latest)}
  badge();draw()}
function badge(){const b=$("ab");if(!b)return;const n=rows.filter(r=>r.status==="sent"&&r.partner_email.toLowerCase()===me()).length;b.hidden=!n;b.textContent=n}
async function count(){try{const {count:n}=await db.from("partner_agreements").select("id",{count:"exact",head:true}).eq("status","sent").eq("partner_email",me());const b=$("ab");if(b){b.hidden=!n;b.textContent=n||""}}catch(_){}}
function issueForm(){const who=sel([["","파트너 고르기"],...DIR.map(r=>[r.email.toLowerCase(),(r.nickname||r.name)+" · "+r.email])]),ti=el("input",{maxLength:200,value:new Date().getFullYear()+1+"년 파트너 약속서"}),
    st=el("input",{type:"date",value:today()}),en=el("input",{type:"date",value:(new Date().getFullYear()+1)+"-12-31"}),ar=el("input",{type:"checkbox",checked:true}),mm=el("input",{maxLength:500,placeholder:"파트너에게 남길 말 (선택)"}),sg=pad();
  const cks=VD.map(d=>{const c=el("input",{type:"checkbox"});return [c,d,el("li",{},[c,el("span",{className:"no",textContent:d.doc_no}),el("span",{textContent:d.title}),el("span",{className:"sp"}),(()=>{const b=el("button",{type:"button",className:"btn small ghost",textContent:"열어 보기"});b.onclick=()=>openDoc(d);return b})()])]});
  const ok=el("button",{type:"button",className:"btn",textContent:"서명하고 보내기"}),no=el("button",{type:"button",className:"btn ghost",textContent:"닫기"});no.onclick=()=>{$("aform").replaceChildren()};
  const L=(t,x,c)=>el("label",{className:c||""},[el("span",{textContent:t}),x]);
  const mailBox=el("div",{className:"w2",hidden:true});let MF=null;
  const nameOf=()=>{const p=DIR.find(r=>r.email.toLowerCase()===who.value);return p?(p.nickname||p.name):""};
  bizBox().then(b=>{if(!b||!mailBox.isConnected)return;MF=mailForm({to:who.value,sub:mSub(ti.value.trim()),body:mBody(nameOf(),ti.value.trim())});
    who.onchange=()=>MF.fill({to:who.value,sub:mSub(ti.value.trim()),body:mBody(nameOf(),ti.value.trim())});ti.oninput=()=>MF.fill({sub:mSub(ti.value.trim()),body:mBody(nameOf(),ti.value.trim())});
    mailBox.replaceChildren(el("span",{style:"font-size:13px;font-weight:700",textContent:"메일로 바로 알리기"}),el("p",{className:"note",style:"margin:4px 0 10px",textContent:"'서명하고 보내기'를 누르면 계약을 보내면서 "+BIZ+"에서 파트너에게 서명 요청 메일이 바로 나가요. 받는 사람을 비우면 메일 없이 계약만 보내요."}),MF.box);mailBox.hidden=false});
  ok.onclick=async()=>{const ds=cks.filter(x=>x[0].checked).map(x=>x[1]),p=DIR.find(r=>r.email.toLowerCase()===who.value);
    if(!p)return alert("파트너를 골라 주세요.");if(!ti.value.trim())return alert("계약 이름을 적어 주세요.");if(!ds.length)return alert("문서를 하나 이상 골라 주세요.");if(en.value&&st.value&&en.value<st.value)return alert("만료일이 시작일보다 빨라요.");
    const s=sg.get();if(!s)return alert("서명 칸에 서명해 주세요.");
    const viaMail=!!(MF&&MF.to.value.trim());if(viaMail){const c=MF.check();if(c)return alert(c)}
    if(!confirm((p.nickname||p.name)+"에게 '"+ti.value.trim()+"'을 보낼까요?\n문서 "+ds.length+"개: "+ds.map(d=>d.doc_no).join(", ")+"\n"+(viaMail?"서명 요청 메일: "+MF.to.value.trim()+" ("+BIZ+"에서 바로 나가요)":MF?"받는 사람 이메일이 비어 있어 메일은 보내지 않아요.":"")+"\n\n보낸 뒤에는 내용을 바꿀 수 없어요. 고치려면 취소하고 다시 보내야 해요."))return;
    ok.disabled=true;ok.textContent="문서 지문을 계산하는 중…";
    try{const docs=[];for(const d of ds)docs.push({id:d.id,sha256:await shaOf(d.path)});
      const {data,error}=await db.rpc("pa_issue",{p:{partner_email:who.value,partner_name:p.nickname||p.name,title:ti.value.trim(),docs,start_on:st.value,end_on:en.value,auto_renew:ar.checked,memo:mm.value.trim(),boss_sig:s,boss_name:(window.RIFAPP&&RIFAPP.myName)||""}});
      if(error)throw new Error(error.message);
      if(viaMail){ok.textContent="메일을 보내는 중…";try{const t=await MF.send(data.id);toast("계약을 보내고 "+t+" 주소로 알렸어요 · "+data.no)}catch(e){alert("계약("+data.no+")은 보냈지만 메일은 보내지 못했어요.\n"+e.message+"\n목록에서 계약을 열면 '메일 보내기'로 다시 보낼 수 있어요.")}}else toast("계약을 보냈어요 · "+data.no);
      $("aform").replaceChildren();open=data.id;load()}
    catch(e){alert("보내지 못했어요: "+e.message);ok.disabled=false;ok.textContent="서명하고 보내기"}};
  $("aform").replaceChildren(el("div",{className:"af"},[L("파트너",who),L("계약 이름",ti),L("시작일",st),L("만료일 (비우면 기한 없음)",en),el("label",{className:"ck w2"},[ar,el("span",{textContent:"만료 30일 전까지 어느 쪽도 끝내겠다고 알리지 않으면 1년씩 자동 갱신"})]),
    el("div",{className:"w2"},[el("span",{style:"font-size:13px",textContent:"함께 서명할 문서 (문서 보관함의 표준 문서 · 계약서 · 규정)"}),VD.length?el("ul",{className:"dl",style:"margin-top:4px"},cks.map(x=>x[2])):el("p",{className:"note",textContent:"문서 보관함에 올린 문서가 없어요. 먼저 '문서' 탭에 약속서와 공방 특약 PDF를 올려 주세요."})]),
    L("파트너에게 남길 말",mm,"w2"),mailBox,el("div",{className:"w2"},[el("span",{style:"font-size:13px",textContent:"대표 서명"}),sg.box]),el("div",{className:"abar w2",style:"margin:0"},[ok,no])]))}
function detail(r){const mine=r.partner_email.toLowerCase()===me(),canSign=mine&&r.status==="sent",seen=new Set();
  const w=el("div",{className:"card"+(r.status==="signed"?" pr":"")}),[sl,sc]=ST[r.status]||[r.status,""];
  const docs=el("ul",{className:"dl"},r.docs.map(d=>{const b=el("button",{type:"button",className:"btn small",textContent:"열어 읽기"}),mk=el("span",{className:"chip off",textContent:"아직 안 읽음"});
    b.onclick=async()=>{await openDoc(d);seen.add(d.id);mk.className="chip on";mk.textContent="열어 봄";upd()};
    return el("li",{},[el("span",{className:"no",textContent:d.doc_no}),el("span",{textContent:d.title}),...(canSign?[mk]:[]),el("span",{className:"sp"}),el("span",{className:"noprint"},[b]),el("small",{style:"flex:1 1 100%",textContent:"파일 지문 "+d.sha256})])}));
  w.append(el("div",{className:"abar",style:"margin:0 0 4px"},[el("h3",{textContent:r.title}),el("span",{className:"chip "+sc,textContent:sl})]),
    el("div",{className:"kv"},[el("span",{textContent:"계약 번호"}),el("b",{textContent:r.no}),el("span",{textContent:"회사"}),el("div",{textContent:"리후 스튜디오 (RIF STUDIO) · 대표 "+(r.boss_name||"")}),el("span",{textContent:"파트너"}),el("div",{textContent:(r.partner_name||"")+" · "+r.partner_email}),
      el("span",{textContent:"기간"}),el("div",{textContent:(r.start_on||"서명일")+" ~ "+(r.end_on||"기한 없음")+(r.auto_renew?" · 1년씩 자동 갱신":"")}),...(r.memo?[el("span",{textContent:"남긴 말"}),el("div",{textContent:r.memo})]:[]),...(ROLE.boss&&r.mailed_at?[el("span",{textContent:"메일 보낸 때"}),el("div",{textContent:dt(r.mailed_at)+" · "+r.mailed_to+(r.mail_n>1?" · 모두 "+r.mail_n+"번":"")})]:[]),el("span",{textContent:"계약 지문"}),el("small",{style:"word-break:break-all",textContent:r.sha||""})]),
    el("h4",{textContent:"함께 서명하는 문서"}),docs);
  const sigs=el("div",{className:"sigs"},[el("div",{},[el("b",{textContent:"회사 (대표)"}),...(r.boss_sig?[el("img",{src:r.boss_sig,alt:"대표 서명"})]:[]),el("div",{textContent:(r.boss_name||"")+" · "+dt(r.boss_signed_at)})]),
    el("div",{},[el("b",{textContent:"파트너"}),...(r.partner_sig?[el("img",{src:r.partner_sig,alt:"파트너 서명"}),el("div",{textContent:(r.partner_sign_name||"")+" · "+dt(r.partner_signed_at)})]:[el("div",{style:"color:var(--mut);margin-top:6px",textContent:r.status==="declined"?"거절"+(r.decline_reason?" · "+r.decline_reason:""):r.status==="cancelled"?"회사가 취소함":"아직 서명 전"})])])]);
  w.append(el("h4",{textContent:"서명"}),sigs);
  let upd=()=>{};
  if(canSign){const c1=el("input",{type:"checkbox"}),c2=el("input",{type:"checkbox"}),c3=el("input",{type:"checkbox"}),nm=el("input",{maxLength:60,placeholder:"이름 (본명)"}),sg=pad(),ok=el("button",{type:"button",className:"btn",textContent:"동의하고 서명",disabled:true}),
      dc=el("button",{type:"button",className:"btn ghost",textContent:"거절"}),hint=el("p",{className:"note",textContent:""});
    upd=()=>{const left=r.docs.length-seen.size;hint.textContent=left?"문서 "+left+"개를 아직 열어 보지 않았어요. 모두 열어 읽어야 서명할 수 있어요.":"";ok.disabled=!!left};upd();
    ok.onclick=async()=>{if(!(c1.checked&&c2.checked&&c3.checked))return alert("동의 항목 세 가지에 모두 체크해 주세요.");if(!nm.value.trim())return alert("이름을 적어 주세요.");const s=sg.get();if(!s)return alert("서명 칸에 서명해 주세요.");
      if(!confirm("'"+r.title+"'에 서명할까요?\n서명한 뒤에는 되돌릴 수 없어요."))return;ok.disabled=true;
      const {error}=await db.rpc("pa_sign",{p_id:r.id,p_name:nm.value.trim(),p_sig:s,p_checks:{read:true,agree:true,self:true,opened:[...seen]},p_ua:navigator.userAgent});
      if(error){ok.disabled=false;return alert("서명하지 못했어요: "+error.message)}toast("서명했어요 ✓ 계약이 맺어졌어요");open=r.id;load()};
    dc.onclick=async()=>{const why=prompt("거절하는 이유를 적어 주세요 (대표에게 전달돼요).","");if(why===null)return;const {error}=await db.rpc("pa_close",{p_id:r.id,p_action:"decline",p_reason:why});if(error)return alert(error.message);toast("거절했어요");load()};
    w.append(el("h4",{textContent:"확인하고 서명"}),hint,el("label",{className:"ck"},[c1,el("span",{textContent:"위 문서를 모두 열어 끝까지 읽었습니다."})]),el("label",{className:"ck"},[c2,el("span",{textContent:"문서의 내용에 동의하며, 이 전자서명이 종이 계약서의 서명과 같은 효력을 갖는 데 동의합니다."})]),el("label",{className:"ck"},[c3,el("span",{textContent:"본인이 직접 서명합니다."})]),
      el("div",{className:"af",style:"margin-top:10px"},[el("label",{},[el("span",{textContent:"이름"}),nm]),el("div",{className:"w2"},[el("span",{style:"font-size:13px",textContent:"서명"}),sg.box]),el("div",{className:"abar w2",style:"margin:0"},[ok,dc])]))}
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
return {load,count,reset(){ROLE=null;rows=[];DIR=[];VD=[];open=null}};
})();
