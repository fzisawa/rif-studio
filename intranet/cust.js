/* 고객 계약: 고객에게 보낼 견적서 · 제작 의뢰 계약서를 만들고, 링크로 보내 전자서명을 받는 곳 (대표 · 경영지원만 보여요)
   - 견적을 적고(작성 중) → 대표가 서명해서 보내면(보냄) 고객용 링크가 생겨요. 보낸 뒤에는 내용을 바꿀 수 없어요.
   - 고객은 링크에서 내용을 확인하고 동의(서명) 또는 미동의를 눌러요. 결과는 여기 목록에 바로 나타나요.
   - 서명이 끝난 실제 계약은 지울 수 없어요(5년 보관). 연습은 '시험용'으로 만들면 언제든 지울 수 있어요.
   - 문서 모양과 PDF는 고객 화면과 같은 모듈(/contract/doc.js)로 그려요. */
window.RIFCUST=(()=>{
"use strict";
const $=id=>document.getElementById(id);
const E=(t,p,k)=>{const e=Object.assign(document.createElement(t),p||{});[].concat(k==null?[]:k).forEach(c=>{if(c!=null&&c!==false)e.append(c)});return e};
const toast=t=>{try{RIFAPP.toast(t)}catch(_){}};
const me=()=>((window.RIFAPP&&RIFAPP.me)||"").toLowerCase();
const LIST="id,no,status,test,lang,cust_name,title,quote,quote_date,valid_until,sent_at,viewed_at,views,decided_at,staff_seen_at,created_at,updated_at,quoted_at";
const ST={draft:["작성 중",""],quoted:["견적 보냄","wt"],sent:["계약 서명 기다리는 중","wt"],signed:["서명 완료","on"],declined:["미동의","off"],void:["취소","off"]};
const LN={ko:"한국어",ja:"일본어",en:"영어"};
const CATS=[["package","패키지"],["mix","믹싱"],["compose","작곡 · 편곡"],["illust","일러스트"],["video","영상"],["goods","굿즈"],["direct","디렉팅"],["other","기타"]];
const OPTS=[["goods","굿즈 포함 (일러스트를 판매용 상품에 사용)"],["copy","저작권 양도 (일러스트 · 영상)"],["files","작업 파일 제공 (레이어 · 프로젝트 · 세션)"],["rush","급행 (마감일을 앞당김)"],["direct","디렉팅(프로듀싱)"]];
const pad2=n=>String(n).padStart(2,"0");
const ymd=d=>d.getFullYear()+"-"+pad2(d.getMonth()+1)+"-"+pad2(d.getDate());
const today=()=>ymd(new Date()),plus=(s,n)=>{const d=new Date(s+"T00:00:00");d.setDate(d.getDate()+n);return ymd(d)};
const dt=s=>s?new Date(s).toLocaleString("ko-KR",{year:"numeric",month:"numeric",day:"numeric",hour:"2-digit",minute:"2-digit"}):"";
const dd=s=>s?String(s).slice(0,10).replace(/^(\d{4})-(\d{2})-(\d{2})$/,(_,y,m,d)=>y+". "+(+m)+". "+(+d)+"."):"";
const money=(n,c)=>window.RIFDOC?RIFDOC.money(n,c):String(n);
let ROLE=null,rows=[],cur=null,mode="list",F=null,TERMS={},SIGNS=null,busy=false,chan=null,showDoc=false,docLang=null;
const css=`#pg [hidden]{display:none!important}
#pg .gq-hint{font-size:13px;color:var(--mut);margin:0 0 14px;line-height:1.6;padding:10px 14px;border:1px dashed var(--ln2)}
#pg .gq-bar{display:flex;flex-wrap:wrap;gap:8px 10px;align-items:center;margin:0 0 14px}
#pg .gq-card{border:1px solid var(--ln);padding:18px 20px;margin:0 0 18px}
#pg .gq-card h3{margin:0 0 4px;font-size:18px;line-height:1.4}
#pg .gq-card h4{margin:20px 0 8px;font-size:14px;letter-spacing:.02em;border-bottom:1px solid var(--ln);padding-bottom:5px}
#pg .gq-f{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px 14px;align-items:end}
#pg .gq-f label,#pg .gq-lab{display:flex;flex-direction:column;gap:4px;font-size:13px;min-width:0}
#pg .gq-f .w2{grid-column:1/-1}
#pg .gq-card input:not([type=checkbox]):not([type=radio]),#pg .gq-card select,#pg .gq-card textarea{box-sizing:border-box;width:100%;max-width:100%;min-width:0}
#pg .gq-link input{width:auto}
#pg .gq-pdf{display:grid;gap:12px;justify-items:center;margin:6px 0 12px;padding:12px;background:var(--hv);border:1px solid var(--ln)}#pg .gq-pdf:empty{display:none}#pg .gq-pdf img{display:block;width:100%;max-width:794px;height:auto;background:#fff;border:1px solid var(--ln2);box-shadow:0 2px 10px #0002}
#pg .gq-mw{display:grid;gap:3px;min-width:0}#pg .gq-cv{font-size:12.5px;color:var(--mut);font-variant-numeric:tabular-nums;min-height:1em}
#pg .gq-note{font-size:12.5px;color:var(--mut);line-height:1.55;margin:6px 0 0}
#pg .gq-it{display:grid;grid-template-columns:minmax(110px,.8fr) minmax(180px,2.2fr) minmax(90px,.9fr) 74px minmax(110px,1fr) auto;gap:8px;align-items:start;margin:0 0 8px}
#pg .gq-it.h{font-size:12px;color:var(--mut);font-weight:700;margin-bottom:4px}
#pg .gq-it textarea{min-height:42px;resize:vertical}
#pg .gq-op{display:grid;grid-template-columns:1fr minmax(110px,180px);gap:8px;align-items:center;margin:0 0 6px;font-size:14px}
#pg .gq-op label{display:flex;gap:8px;align-items:center}
#pg .gq-sum{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;margin:12px 0 0}
#pg .gq-sum div{border:1px solid var(--ln);padding:9px 12px;font-size:13px;color:var(--mut)}
#pg .gq-sum b{display:block;font-size:17px;color:var(--fg);font-variant-numeric:tabular-nums}
#pg .gq-ck{display:flex;gap:8px;align-items:flex-start;font-size:14px;margin:6px 0}
#pg .gq-chip{display:inline-block;font-size:12px;padding:1px 9px;border:1px solid var(--ln2);border-radius:99px;white-space:nowrap}
#pg .gq-chip.on{border-color:#2f855a;color:#2f855a}#pg .gq-chip.wt{border-color:#b7791f;color:#b7791f}#pg .gq-chip.off{color:var(--mut)}#pg .gq-chip.bad{border-color:var(--bad);color:var(--bad)}
#pg .gq-kv{display:grid;grid-template-columns:8.5em 1fr;gap:5px 12px;font-size:14px;margin:10px 0}
#pg .gq-kv span{color:var(--mut)}#pg .gq-kv div{min-width:0;overflow-wrap:anywhere}
#pg .gq-link{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
#pg .gq-link input{flex:1 1 260px;min-width:0;font-family:ui-monospace,Menlo,Consolas,monospace;font-size:12.5px}
#pg .gq-msg{border:1px solid var(--ln2);padding:12px 14px;font-size:13.5px;line-height:1.65;white-space:pre-wrap;overflow-wrap:anywhere;user-select:text}
#pg .gq-mail{display:grid;gap:10px;margin:0}#pg .gq-mail textarea{min-height:230px;line-height:1.6;resize:vertical;font:inherit;font-size:13.5px}#pg .gq-mail .gq-ck{margin:0}
#pg .gq-ko{font-size:13px;color:var(--mut);line-height:1.6;white-space:pre-line;border-left:2px solid var(--ln2);padding:2px 0 2px 12px;margin:8px 0 0}
#pg .gq-doc{background:#e9eaee;padding:16px;margin:14px 0 0;border:1px solid var(--ln)}
#pg .gq-sg{display:flex;gap:14px;flex-wrap:wrap;align-items:center;margin:8px 0}
#pg .gq-sg img{height:64px;max-width:240px;background:#fff;border:1px solid var(--ln2);object-fit:contain;padding:3px}
#pg .mt td{white-space:normal;overflow:visible;text-overflow:clip;max-width:none;overflow-wrap:anywhere}
#pg .mt td.nw{white-space:nowrap}#pg .mt tr.r{cursor:pointer}
@media (max-width:760px){#pg .gq-it{grid-template-columns:1fr 1fr}#pg .gq-it.h{display:none}#pg .gq-it>:nth-child(2){grid-column:1/-1;grid-row:1}#pg .gq-it{border:1px solid var(--ln);padding:10px}#pg .gq-doc{padding:6px}#pg .gq-card{padding:14px}}`;
const sel=(opts,v)=>{const s=E("select",{},opts.map(([a,b])=>E("option",{value:a,textContent:b})));if(v!=null)s.value=v;return s};
const btn=(t,cls,fn)=>{const b=E("button",{type:"button",className:cls||"btn ghost",textContent:t});b.onclick=fn;return b};
const lab=(t,inp,cls)=>E("label",cls?{className:cls}:{},[E("span",{textContent:t}),inp]);
const chip=r=>{const [t,c]=ST[r.status]||[r.status,""];const out=[E("span",{className:"gq-chip "+c,textContent:t})];
  const wait=r.status==="sent"||r.status==="quoted";
  if(wait&&r.valid_until<today())out.push(" ",E("span",{className:"gq-chip bad",textContent:"기한 지남"}));else if(wait&&r.viewed_at)out.push(" ",E("span",{className:"gq-chip",textContent:"열람함"}));
  if(r.test)out.push(" ",E("span",{className:"gq-chip",textContent:"시험용"}));if((r.status==="signed"||r.status==="declined")&&!r.staff_seen_at)out.push(" ",E("span",{className:"gq-chip wt",textContent:"새 소식"}));return out};
const err=e=>alert((e&&e.message)||"처리하지 못했어요. 잠시 뒤 다시 해 주세요.");
/* 고객용 링크는 늘 공개 사이트 주소로 (앱으로 열었을 때도 같은 주소가 나오게) */
const SITE=/^(https:\/\/(www\.)?rif-studio\.com|http:\/\/localhost(:\d+)?)$/.test(location.origin)?location.origin:"https://rif-studio.com";
const link=r=>SITE+"/contract/#t="+r.token;
const termsOf=async v=>{if(TERMS[v])return TERMS[v];const {data,error}=await db.from("cust_terms").select("ver,body").eq("ver",v).maybeSingle();if(error||!data)throw new Error("조건 문구를 불러오지 못했어요");return TERMS[v]=data.body};
/* 문서 미리 보기는 따로 떨어진 상자(그림자 DOM) 안에 그려요. 인트라넷의 제목 · 표 스타일이 종이 문서 모양을 바꾸지 않게 */
const paper=el=>{const host=E("div",{className:"gq-doc"}),sh=host.attachShadow({mode:"open"});sh.append(E("link",{rel:"stylesheet",href:RIFDOC.cssHref}),el);return host};
const docData=async r=>{const b=await termsOf(r.terms_ver),t={ko:b.ko};t[r.lang]=b[r.lang];return Object.assign({},r,{terms:t,expired:(r.status==="sent"||r.status==="quoted")&&r.valid_until<today()})};

/* 고객에게 보낼 안내 문구 (고객 언어) + 한국어 뜻 */
const MSG={
  en:r=>["Hello "+r.cust_name+",\n\nThank you for reaching out to RIF STUDIO. Your quote and agreement ("+r.no+") are ready for review.\nPlease take a look at the link below and sign by "+RIFDOC.date(r.valid_until,"en")+" if everything looks good.\n\n"+link(r)+"\n\nIf anything needs adjusting, just reply to this message and we'll sort it out.\n\nWarm regards,\nRIF STUDIO",
    r.cust_name+" 님, 안녕하세요.\n리후 스튜디오에 문의해 주셔서 감사합니다. 견적서와 계약서("+r.no+")가 준비되었습니다.\n아래 링크에서 내용을 확인하시고, 괜찮으시면 "+dd(r.valid_until)+"까지 서명해 주세요.\n조정이 필요한 부분이 있으면 이 메시지에 답장해 주세요. 바로 도와드리겠습니다."],
  ja:r=>[r.cust_name+" 様\n\nこのたびは RIF STUDIO にお問い合わせいただき、誠にありがとうございます。\nお見積書と契約書（"+r.no+"）をご用意いたしました。\n下記のリンクより内容をご確認のうえ、"+RIFDOC.date(r.valid_until,"ja")+"までにご署名をお願いいたします。\n\n"+link(r)+"\n\n調整が必要な点がございましたら、このメッセージにご返信ください。\nどうぞよろしくお願いいたします。\n\nRIF STUDIO",
    r.cust_name+" 님\n이번에 리후 스튜디오에 문의해 주셔서 진심으로 감사합니다.\n견적서와 계약서("+r.no+")를 준비했습니다.\n아래 링크에서 내용을 확인하신 뒤 "+dd(r.valid_until)+"까지 서명을 부탁드립니다.\n조정이 필요한 부분이 있으면 이 메시지에 답장해 주세요. 잘 부탁드립니다."],
  ko:r=>[r.cust_name+" 님, 안녕하세요. 리후 스튜디오입니다.\n문의해 주신 작업의 견적서와 계약서("+r.no+")를 준비했습니다.\n아래 링크에서 내용을 확인하시고 "+dd(r.valid_until)+"까지 서명해 주시기 바랍니다.\n\n"+link(r)+"\n\n조정이 필요한 부분이 있으면 편하게 말씀해 주세요.\n감사합니다.",""]};
const MSGQ={
  en:r=>["Hello "+r.cust_name+",\n\nThank you for reaching out to RIF STUDIO. Your quote ("+r.no+") is ready.\nPlease take a look at the link below. The quote is valid until "+RIFDOC.date(r.valid_until,"en")+".\n\n"+link(r)+"\n\nIf you'd like to go ahead, just reply to this message and we'll send the agreement to the same link for your signature. If anything needs adjusting, let us know and we'll sort it out.\n\nWarm regards,\nRIF STUDIO",
    r.cust_name+" 님, 안녕하세요.\n리후 스튜디오에 문의해 주셔서 감사합니다. 견적서("+r.no+")가 준비되었습니다.\n아래 링크에서 확인해 주세요. 견적은 "+dd(r.valid_until)+"까지 유효합니다.\n진행을 원하시면 이 메시지에 답장해 주세요. 같은 링크로 서명하실 계약서를 보내 드리겠습니다. 조정이 필요한 부분이 있으면 알려 주세요."],
  ja:r=>[r.cust_name+" 様\n\nこのたびは RIF STUDIO にお問い合わせいただき、誠にありがとうございます。\nお見積書（"+r.no+"）をご用意いたしました。下記のリンクよりご確認ください。\nお見積りの有効期限は"+RIFDOC.date(r.valid_until,"ja")+"です。\n\n"+link(r)+"\n\nこの内容で進める場合は、このメッセージにご返信ください。同じリンクにご署名用の契約書をお送りいたします。\n調整が必要な点がございましたら、お気軽にお知らせください。\nどうぞよろしくお願いいたします。\n\nRIF STUDIO",
    r.cust_name+" 님\n이번에 리후 스튜디오에 문의해 주셔서 진심으로 감사합니다.\n견적서("+r.no+")를 준비했습니다. 아래 링크에서 확인해 주세요.\n견적의 유효기간은 "+dd(r.valid_until)+"입니다.\n이 내용으로 진행하시려면 이 메시지에 답장해 주세요. 같은 링크로 서명용 계약서를 보내 드리겠습니다.\n조정이 필요한 부분이 있으면 편하게 알려 주세요. 잘 부탁드립니다."],
  ko:r=>[r.cust_name+" 님, 안녕하세요. 리후 스튜디오입니다.\n문의해 주신 작업의 견적서("+r.no+")를 준비했습니다. 아래 링크에서 확인해 주세요.\n견적은 "+dd(r.valid_until)+"까지 유효합니다.\n\n"+link(r)+"\n\n이 견적대로 진행을 원하시면 말씀해 주세요. 같은 링크로 서명하실 계약서를 보내 드리겠습니다.\n조정이 필요한 부분이 있으면 편하게 말씀해 주세요.\n감사합니다.",""]};
/* ── biz@ 메일로 바로 보내기 ──
   안내 문구를 고쳐 쓸 수 있는 칸. biz@ 메일함을 쓸 수 있는 사람(대표 · 메일함 멤버)에게만 보여요 */
const BIZ="biz@rif-studio.com";let BOX;
const bizBox=async()=>{if(BOX!==undefined)return BOX;try{const {data}=await db.from("mail_boxes").select("id,addr").eq("addr",BIZ).maybeSingle();BOX=data?data.id:null}catch(_){BOX=null}return BOX};
const EM=/^[^@\s,;<>]+@[^@\s,;<>]+\.[^@\s,;<>]+$/;
const SUBJ={ko:(r,q)=>"[RIF STUDIO] "+(q?"견적서":"견적서 · 계약서")+" 안내 ("+r.no+")",en:(r,q)=>"[RIF STUDIO] Your "+(q?"quote":"quote and agreement")+" ("+r.no+")",ja:(r,q)=>"[RIF STUDIO] "+(q?"お見積書":"お見積書・契約書")+"のご案内（"+r.no+"）"};
const b64=blob=>new Promise((res,rej)=>{const f=new FileReader();f.onload=()=>res(String(f.result).split(",")[1]||"");f.onerror=rej;f.readAsDataURL(blob)});
function mailForm(r,QD){const m=((QD?MSGQ:MSG)[r.lang]||(QD?MSGQ:MSG).ko)(r),found=splitC(r).e;
  const to=E("input",{type:"email",inputMode:"email",autocomplete:"off",placeholder:"고객 이메일 주소",value:r.mailed_to||found}),sub=E("input",{maxLength:200,value:(SUBJ[r.lang]||SUBJ.ko)(r,QD)}),body=E("textarea",{value:m[0]}),att=E("input",{type:"checkbox",checked:true});
  const el=E("div",{className:"gq-mail"},[lab("받는 사람",to,"gq-lab"),lab("제목",sub,"gq-lab"),lab("내용 ("+LN[r.lang]+") — 고쳐 써도 돼요",body,"gq-lab"),
    E("label",{className:"gq-ck"},[att,E("span",{textContent:(QD?"견적서":"견적서 · 계약서")+" PDF도 메일에 붙이기"})]),
    E("p",{className:"gq-note",style:"margin:0",textContent:"보내는 곳은 "+BIZ+"예요. 고객이 답장하면 biz@ 메일함으로 들어오고, 보낸 메일은 메일 탭의 biz@ 보낸 메일에 남아요."}),
    m[1]?E("div",{className:"gq-ko",style:"margin:0"},["한국어 뜻 (처음 문구)\n"+m[1]]):null]);
  const check=()=>{const t=to.value.trim();if(!EM.test(t)){to.focus();return"받는 사람 이메일 주소를 확인해 주세요."}if(!sub.value.trim()){sub.focus();return"제목을 적어 주세요."}if(!body.value.trim()){body.focus();return"내용을 적어 주세요."}
    if(!body.value.includes(link(r))&&!confirm("내용에 고객 링크가 빠져 있어요. 이대로 보낼까요?"))return"stop";return""};
  /* pdf: 이미 만들어 둔 PDF가 있으면 그것을, 없으면 지금 만들어 붙여요 */
  const send=async(pdf,note)=>{const box=await bizBox();if(!box)throw new Error("biz@ 메일함을 쓸 수 없는 계정이에요");let attachments=[],skipped=false;
    if(att.checked){try{if(!pdf){note&&note("PDF를 만드는 중이에요…");const d=await docData(r);pdf=await RIFDOC.pdf(d,{lang:r.lang,part:QD?"q":"all"})}const c=await b64(pdf.blob);if(c&&c.length<9e6)attachments=[{filename:pdf.name,content:c}];else skipped=true}catch(_){skipped=true}}
    note&&note("메일을 보내는 중이에요…");const t=to.value.trim();
    const {data,error}=await db.functions.invoke("send-mail",{body:{to:t,subject:sub.value.trim(),body:body.value.trim(),as:"box:"+box,...(attachments.length?{attachments}:{})}});
    if(error||!data||!data.ok){let msg=data&&data.error;if(!msg&&error&&error.context&&error.context.json){try{msg=(await error.context.json()).error}catch(_){}}throw new Error(msg||"메일을 보내지 못했어요. 잠시 뒤 다시 해 주세요.")}
    try{await db.rpc("cc_mailed",{p_id:r.id,p_to:t})}catch(_){}
    return {to:t,skipped}};
  return {el,to,check,send}}
const copy=async(t,ok)=>{try{await navigator.clipboard.writeText(t)}catch(_){const a=E("textarea",{value:t,style:"position:fixed;opacity:0"});document.body.append(a);a.select();try{document.execCommand("copy")}catch(e){}a.remove()}toast(ok||"복사했어요")};

async function load(keep){const box=$("pg");if(!box)return;
  if(!$("gqcss")){document.head.append(E("style",{id:"gqcss",textContent:css}));RIFDOC.css()}
  if(!ROLE){const {data}=await db.rpc("my_roles");ROLE=data||{}}
  if(!(ROLE.mgmt||ROLE.boss||ROLE.owner))return box.replaceChildren(E("p",{className:"note",textContent:"대표와 경영지원만 볼 수 있어요."}));
  const {data,error}=await db.from("cust_contracts").select(LIST).order("created_at",{ascending:false}).limit(400);
  if(error)return box.replaceChildren(E("p",{className:"note err",textContent:"고객 계약을 불러오지 못했어요: "+error.message}));
  rows=data||[];
  if(keep&&cur&&cur.id){const f=await full(cur.id);if(f)cur=f;else{cur=null;mode="list"}}
  draw();live();
  if(rows.some(r=>(r.status==="signed"||r.status==="declined")&&!r.staff_seen_at)){try{await db.rpc("cc_seen")}catch(_){}}
  badge(0)}
const full=async id=>{const {data}=await db.from("cust_contracts").select("*").eq("id",id).maybeSingle();return data||null};
function badge(n){const b=$("gb");if(!b)return;b.hidden=!n;b.textContent=n||""}
async function count(){try{const {count:n}=await db.from("cust_contracts").select("id",{count:"exact",head:true}).in("status",["signed","declined"]).is("staff_seen_at",null);badge(n||0)}catch(_){}}
function live(){if(chan)return;try{chan=db.channel("cust-feed").on("postgres_changes",{event:"INSERT",schema:"public",table:"erp_feed"},p=>{const r=p.new||{};if(r.kind!=="cc")return;const tb=document.querySelector('#tabs button[data-t="g"]');if(tb&&tb.getAttribute("aria-pressed")==="true"&&mode!=="edit")load(true);else count()}).subscribe()}catch(_){}}

/* ── 작성 화면 ── */
/* 담당자 · 연락처 · 이메일은 따로 적고, 문서에는 한 칸("담당자 · 연락처")으로 이어 붙여요. 나눈 값은 src.c 에 둬요 */
const EMF=/[^@\s,;<>()·]+@[^@\s,;<>()·]+\.[A-Za-z]{2,}/;
const splitC=r=>{const c=r.src&&typeof r.src==="object"&&r.src.c;if(c&&typeof c==="object")return {p:c.p||"",t:c.t||"",e:c.e||""};
  const all=String(r.cust_contact||""),e=(all.match(EMF)||[""])[0];return {p:all.replace(e,"").replace(/\s*[·,\/|]\s*$|^\s*[·,\/|]\s*/g,"").replace(/\s*·\s*·\s*/g," · ").trim(),t:"",e}};
const joinC=F=>[F.c_p,F.c_t,F.c_e].map(x=>String(x||"").trim()).filter(Boolean).join(" · ").slice(0,200);
const blank=()=>({id:null,auto:true,lang:"ko",cust_name:"",cust_contact:"",c_p:"",c_t:"",c_e:"",title:"",quote_date:today(),valid_until:plus(today(),14),memo:"",test:false,
  quote:{region:"kr",cur:"KRW",items:[{cat:"mix",desc:"",creator:"",rev:"2",amt:""}],opts:{},prepay:false,due:"",files:"",excl:"y",credit:"",pub:"open",pub_when:"",rev_price:"",rush_rate:"",fix_days:14,sub:"",special:""}});
/* 원화로 적은 기준 금액(src)이 저장돼 있으면 되살려요. 없으면: 원화 문서는 자동 환산을 켜 두고, 외화로 직접 적은 문서는 꺼 둬요 */
const fromRow=r=>{const f=fromRow0(r),s=r.src&&typeof r.src==="object"?r.src:null,q=f.quote,c=splitC(r);f.c_p=c.p;f.c_t=c.t;f.c_e=c.e;f.auto=s?!!s.auto:(q.cur||"KRW")==="KRW";
  if(s&&s.auto){(s.items||[]).forEach((v,i)=>{if(q.items[i])q.items[i].krw=v});Object.keys(s.opts||{}).forEach(k=>{if(q.opts[k])q.opts[k].krw=s.opts[k]});q.rev_price_krw=s.rev}return f};
const fromRow0=r=>({id:r.id,no:r.no,lang:r.lang,cust_name:r.cust_name,cust_contact:r.cust_contact,title:r.title,quote_date:r.quote_date,valid_until:r.valid_until,memo:r.memo||"",test:!!r.test,
  quote:(q=>{if(!Array.isArray(q.items)||!q.items.length)q.items=[{cat:"mix",desc:"",creator:"",rev:"2",amt:""}];if(!q.opts||typeof q.opts!=="object")q.opts={};return q})(JSON.parse(JSON.stringify(r.quote||{})))});
/* 해외 판매가 환산: 스토어와 같은 식. 원화에 가산율을 더해 100원 단위로 올리고, 그 금액을 환율로 나눠요 (달러는 센트 올림, 엔은 1엔 올림) */
let FX=null;
const fxLoad=async()=>{if(FX)return FX;try{const {data}=await db.from("store_settings").select("usd_rate,jpy_rate,ovs_markup").eq("id",1).maybeSingle();FX={usd:Number(data&&data.usd_rate)||0,jpy:Number(data&&data.jpy_rate)||0,m:Number(data&&data.ovs_markup)||0}}catch(_){FX={usd:0,jpy:0,m:0}}return FX};
const ovs=krw=>{const v=Math.max(0,Math.round(Number(krw)||0)),m=Math.round(((FX&&FX.m)||0)*10);return m>0&&v>0?Math.ceil(v*(1000+m)/100000)*100:v};
const conv=(krw,cur)=>{if(krw===""||krw==null)return"";const p=ovs(krw);if(cur==="USD")return FX&&FX.usd?Math.ceil(p/FX.usd*100-1e-9)/100:"";if(cur==="JPY")return FX&&FX.jpy?Math.ceil(p/FX.jpy-1e-9):"";return p};
const REG={kr:"KRW",jp:"JPY",ov:"USD"};
const calc=q=>{const usd=q.cur==="USD",r=v=>{const n=Math.max(0,Number(v)||0);return usd?Math.round(n*100)/100:Math.round(n)};
  let tot=0;(q.items||[]).forEach(i=>tot+=r(i.amt));OPTS.forEach(([k])=>{const o=q.opts&&q.opts[k];if(o&&o.on)tot+=r(o.amt)});tot=usd?Math.round(tot*100)/100:tot;
  const dep=q.prepay?tot:usd?Math.round(tot*50)/100:Math.ceil(tot/2);return {tot,dep,bal:usd?Math.round((tot-dep)*100)/100:tot-dep}};
function editor(){const q=F.quote,w=E("div",{className:"gq-card"});
  const bind=(o,k,inp,ev)=>{inp[ev||"oninput"]=()=>{o[k]=inp.type==="checkbox"?inp.checked:inp.value;sums()};return inp};
  const tx=(o,k,p)=>bind(o,k,E("input",Object.assign({value:o[k]==null?"":o[k]},p||{})));
  const num=(o,k,p)=>bind(o,k,E("input",Object.assign({type:"number",min:0,step:"any",inputMode:"decimal",value:o[k]==null||o[k]===0?"":o[k]},p||{})));
  /* 금액 칸: 해외 주문에서 '원화로 적기'가 켜져 있으면 원화를 적고, 바로 아래에 고객 통화로 바뀐 금액을 보여 줘요 */
  const A=()=>!!F.auto&&q.region!=="kr"&&!!FX&&(q.cur==="KRW"||(q.cur==="USD"&&FX.usd>0)||(q.cur==="JPY"&&FX.jpy>0));
  const kk=k=>k==="amt"?"krw":k+"_krw";
  const mnum=(o,k,p)=>{if(!A())return num(o,k,p);const K=kk(k),out=E("small",{className:"gq-cv",style:"display:block"}),inp=E("input",Object.assign({type:"number",min:0,step:"1",inputMode:"numeric",value:o[K]==null?"":o[K]},p||{},{placeholder:"원화 (₩)"}));
    const show=()=>{out.textContent=o[k]===""||o[k]==null?"":"→ "+money(o[k],q.cur)};inp.oninput=()=>{o[K]=inp.value;o[k]=conv(inp.value,q.cur);show();sums()};show();return E("span",{className:"gq-mw"},[inp,out])};
  const holders=()=>[...q.items.map(it=>[it,"amt"]),...OPTS.map(([k])=>[q.opts[k]||(q.opts[k]={on:false,amt:""}),"amt"]),[q,"rev_price"]];
  /* 지역 · 통화 · 자동 환산이 바뀔 때 금액을 다시 맞춰요. was = 바뀌기 전 통화 */
  const resync=(was,wa)=>{holders().forEach(([o,k])=>{const K=kk(k),has=v=>v!=null&&v!=="";
      if(A()){if(!wa&&was==="KRW")o[K]=has(o[k])?o[k]:"";if(has(o[K]))o[k]=conv(o[K],q.cur)}       /* 원화로 직접 적던 금액은 기준 금액이 돼요 */
      else if(wa&&q.region==="kr"&&q.cur==="KRW"&&has(o[K]))o[k]=o[K]});                                /* 대한민국으로 돌아오면 적어 둔 원화 그대로 */
    drawItems();drawOpts();drawRev();fxNote();sums()};
  const sumBox=E("div",{className:"gq-sum"});
  function sums(){const c=calc(q);sumBox.replaceChildren(E("div",{},["합계 (부가세 포함)",E("b",{textContent:money(c.tot,q.cur)})]),...(q.prepay?[E("div",{},["전액 선결제",E("b",{textContent:money(c.tot,q.cur)})])]:[E("div",{},["착수금 (50%)",E("b",{textContent:money(c.dep,q.cur)})]),E("div",{},["잔금",E("b",{textContent:money(c.bal,q.cur)})])]))}
  const lang=bind(F,"lang",sel([["ko","한국어"],["ja","일본어"],["en","영어"]],F.lang),"onchange");
  const region=sel([["kr","대한민국"],["jp","일본 (해외 판매가)"],["ov","그 밖의 해외 (해외 판매가)"]],q.region||"kr"),curS=sel([["KRW","원 (KRW)"],["JPY","일본 엔 (JPY)"],["USD","미국 달러 (USD)"]],q.cur||"KRW");
  /* 주문 지역을 바꾸면 통화가 따라 바뀌어요 (대한민국 → 원, 일본 → 엔, 그 밖 → 달러). 통화는 따로 고칠 수도 있어요 */
  region.onchange=()=>{const was=q.cur,wa=A();q.region=region.value;q.cur=REG[q.region]||"KRW";curS.value=q.cur;resync(was,wa)};curS.onchange=()=>{const was=q.cur,wa=A();q.cur=curS.value;resync(was,wa)};
  const auto=E("input",{type:"checkbox",checked:!!F.auto}),autoRow=E("label",{className:"gq-ck"},[auto,E("span",{textContent:"금액을 원화로 적으면 고객 통화로 자동으로 바꾸기 (해외 판매가 기준)"})]),fxBox=E("p",{className:"gq-note"});
  auto.onchange=()=>{const was=q.cur,wa=A();F.auto=auto.checked;resync(was,wa)};
  function fxNote(){autoRow.hidden=q.region==="kr";const n=FX||{};fxBox.hidden=q.region==="kr";
    fxBox.textContent=A()?"금액 칸에 국내 판매가(원)를 적어 주세요. 가산율 "+n.m+"%를 더해 100원 단위로 올린 뒤"+(q.cur==="USD"?" 1달러 = "+n.usd.toLocaleString("ko-KR",{maximumFractionDigits:4})+"원으로 나눠요 (센트 올림).":q.cur==="JPY"?" 1엔 = "+n.jpy.toLocaleString("ko-KR",{maximumFractionDigits:4})+"원으로 나눠요 (1엔 단위 올림).":" 원화 그대로 적어요.")+" 가산율과 환율은 스토어 설정의 값이에요. 고객 문서에는 바뀐 금액만 나와요."
      :F.auto&&q.region!=="kr"?"스토어 설정에 환율이 없어서 자동으로 바꾸지 못해요. 금액을 "+q.cur+"로 직접 적어 주세요.":"금액을 "+q.cur+"로 직접 적어요."}
  const itBox=E("div");
  function drawItems(){itBox.replaceChildren(E("div",{className:"gq-it h"},["구분","작업 내용 · 사양","작업자 (지명 시)","수정 횟수","금액",""].map(t=>E("span",{textContent:t}))),
    ...q.items.map((it,i)=>{const known=CATS.some(c=>c[0]===it.cat)||!it.cat,cs=sel([...CATS,["_","직접 입력"]],known?(it.cat||"mix"):"_"),ct=E("input",{value:known?"":it.cat,placeholder:"구분 (고객 언어로)",hidden:known,maxLength:40,style:"margin-top:6px"});
      if(!it.cat)it.cat=cs.value;cs.onchange=()=>{ct.hidden=cs.value!=="_";it.cat=cs.value==="_"?ct.value:cs.value};ct.oninput=()=>{it.cat=ct.value};
      const de=bind(it,"desc",E("textarea",{value:it.desc||"",maxLength:600,placeholder:"예: 1曲のミックス（ボーカル補正込み）/ WAV 48kHz 24bit"})),rm=btn("빼기","btn small",()=>{q.items.splice(i,1);if(!q.items.length)q.items.push({cat:"mix",desc:"",creator:"",rev:"2",amt:""});drawItems();sums()});
      return E("div",{className:"gq-it"},[E("div",{},[cs,ct]),de,tx(it,"creator",{maxLength:80,placeholder:"활동명"}),tx(it,"rev",{maxLength:20,inputMode:"numeric",placeholder:"2"}),mnum(it,"amt",{placeholder:"금액"}),rm])}))}
  drawItems();
  const add=btn("＋ 줄 추가","btn small",()=>{if(q.items.length>=20)return alert("작업은 20줄까지 넣을 수 있어요.");q.items.push({cat:"mix",desc:"",creator:"",rev:"2",amt:""});drawItems()});
  const opBox=E("div"),revBox=E("span",{style:"display:block"});
  function drawOpts(){opBox.replaceChildren(...OPTS.map(([k,t])=>{const o=q.opts[k]||(q.opts[k]={on:false,amt:""}),c=E("input",{type:"checkbox",checked:!!o.on}),a=mnum(o,"amt",{placeholder:"추가 금액"}),ai=a.tagName==="INPUT"?a:a.querySelector("input");ai.disabled=!o.on;c.onchange=()=>{o.on=c.checked;ai.disabled=!o.on;sums()};return E("div",{className:"gq-op"},[E("label",{},[c,E("span",{textContent:t})]),a])}))}
  function drawRev(){revBox.replaceChildren(mnum(q,"rev_price"))}
  drawOpts();drawRev();
  const pre=bind(q,"prepay",E("input",{type:"checkbox",checked:!!q.prepay}),"onchange"),tst=bind(F,"test",E("input",{type:"checkbox",checked:!!F.test}),"onchange");
  const pub=sel([["open","공개 예정"],["private","비공개 요청"]],q.pub||"open"),pw=bind(q,"pub_when",E("input",{type:"month",value:q.pub_when||""}));pub.onchange=()=>{q.pub=pub.value;pw.disabled=q.pub==="private"};pw.disabled=q.pub==="private";
  const excl=sel([["y","독점 (고객만 이용)"],["n","비독점"]],q.excl||"y");excl.onchange=()=>{q.excl=excl.value};
  const pv=E("div");
  const save=async()=>{if(busy)return null;F.c_e=String(F.c_e||"").trim();if(F.c_e&&!EM.test(F.c_e)){alert("이메일 주소를 확인해 주세요.");return null}F.cust_contact=joinC(F);busy=true;try{const {data,error}=await db.rpc("cc_save",{p:{id:F.id,lang:F.lang,cust_name:F.cust_name,cust_contact:F.cust_contact,title:F.title,quote_date:F.quote_date,valid_until:F.valid_until,memo:F.memo,test:F.test,quote:q,src:{c:{p:String(F.c_p||"").trim(),t:String(F.c_t||"").trim(),e:F.c_e},auto:!!F.auto,m:(FX||{}).m||0,usd:(FX||{}).usd||0,jpy:(FX||{}).jpy||0,items:q.items.map(i=>i.krw==null?"":i.krw),opts:OPTS.reduce((a,[k])=>{const o=q.opts[k];if(o&&o.krw!=null&&o.krw!=="")a[k]=o.krw;return a},{}),rev:q.rev_price_krw==null?"":q.rev_price_krw}}});if(error)throw error;F.id=data.id;F.no=data.no;return data}catch(e){err(e);return null}finally{busy=false}};
  const bSave=btn("저장","btn",async()=>{if(await save()){toast("저장했어요");const f=await full(F.id);if(f){cur=f;F=fromRow(f)}await load();mode="edit";draw()}});
  const bPrev=btn("저장하고 미리 보기","btn ghost",async()=>{if(!(await save()))return;const f=await full(F.id);if(!f)return;cur=f;try{const d=await docData(f);pv.replaceChildren(E("p",{className:"gq-note",textContent:"고객에게 보이는 모습이에요 ("+LN[f.lang]+"). 먼저 견적서만 보내고, 고객이 진행하겠다고 알려 오면 계약서를 서명해서 보내요."}),paper(RIFDOC.render(d,{lang:f.lang,mode:"view"}).el));pv.scrollIntoView({block:"start",behavior:"smooth"})}catch(e){err(e)}});
  /* 보내기 전에 고객이 받을 견적서 PDF를 그대로 보여 주고, 사람이 확인한 뒤에만 보내요. 경영지원은 PDF 미리 보기까지만 할 수 있어요 */
  const bSend=btn(ROLE.boss||ROLE.owner?"PDF로 확인하고 견적서 보내기":"견적서 PDF 미리 보기",ROLE.boss||ROLE.owner?"btn":"btn ghost",async()=>{if(!(await save()))return;const f=await full(F.id);if(!f)return;cur=f;mode="qsend";draw();$("pg").scrollIntoView({block:"start"})});
  const bDel=F.id?btn("지우기","btn danger",async()=>{if(!confirm((F.no||"이 문서")+"를 지울까요? 되돌릴 수 없어요."))return;const {error}=await db.rpc("cc_delete",{p_id:F.id});if(error)return err(error);toast("지웠어요");cur=null;F=null;mode="list";load()}):null;
  const bClose=btn("닫기","btn ghost",()=>{cur=null;F=null;mode="list";load()});
  w.append(E("h3",{textContent:F.no?F.no+" 고치기":"새 견적 · 계약"}),E("p",{className:"gq-note",textContent:"작업 내용 · 크레딧 · 납품 파일 · 특별 조건처럼 직접 적는 칸은 적은 그대로 고객에게 보여요. 고객 언어로 적어 주세요. 조문과 항목 이름은 고른 언어로 자동으로 나와요."}),
    E("h4",{textContent:"기본"}),E("div",{className:"gq-f"},[lab("문서 언어",lang),lab("고객 (상호 · 활동명)",tx(F,"cust_name",{maxLength:120})),lab("담당자",tx(F,"c_p",{maxLength:60,placeholder:"이름"})),lab("연락처",tx(F,"c_t",{maxLength:60,placeholder:"전화 또는 디스코드"})),lab("이메일 (견적서를 보낼 주소)",tx(F,"c_e",{type:"email",inputMode:"email",maxLength:70,autocomplete:"off",placeholder:"name@example.com"})),lab("작업명",tx(F,"title",{maxLength:200})),lab("주문 지역",region),lab("통화 (지역을 바꾸면 따라 바뀌어요)",curS),lab("견적일",tx(F,"quote_date",{type:"date"})),lab("서명 기한 (유효기간)",tx(F,"valid_until",{type:"date"}))]),
    E("h4",{textContent:"작업 내용과 금액"}),autoRow,fxBox,itBox,add,E("h4",{textContent:"옵션"}),opBox,E("label",{className:"gq-ck"},[pre,E("span",{textContent:"전액 선결제 (착수금 · 잔금으로 나누지 않아요)"})]),sumBox,
    E("h4",{textContent:"조건"}),E("div",{className:"gq-f"},[lab("마감일 (납품 예정일)",tx(q,"due",{type:"date"})),lab("납품 파일",tx(q,"files",{maxLength:200,placeholder:"예: WAV 48kHz/24bit · MP3"})),lab("독점 여부",excl),lab("크레딧 표기 (꼭 적어요)",tx(q,"credit",{maxLength:200,placeholder:"예: Mix: 활동명 (RIF STUDIO)"})),lab("공개",pub),lab("공개 시기",pw),
      lab("추가 수정 단가 (1회당)",revBox),lab("급행 가산",tx(q,"rush_rate",{maxLength:80,placeholder:"예: +30%"})),lab("오류 수정 기간 (승인 후 며칠, 14일 이상)",bind(q,"fix_days",E("input",{type:"number",min:14,max:730,step:1,value:q.fix_days||14}))),lab("정기 주문 (해당할 때만)",tx(q,"sub",{maxLength:300,placeholder:"월 분량 · 결제일 · 남은 분량 · 해지 방법"})),
      lab("특별 조건",bind(q,"special",E("textarea",{value:q.special||"",maxLength:1500,rows:3})),"w2")]),
    E("h4",{textContent:"안에서만 보는 것"}),E("div",{className:"gq-f"},[lab("내부 메모 (고객에게 보이지 않아요)",bind(F,"memo",E("textarea",{value:F.memo||"",maxLength:1000,rows:2})),"w2")]),
    E("label",{className:"gq-ck"},[tst,E("span",{textContent:"시험용 문서로 만들기 (문서에 '시험용 · 효력 없음'이 찍히고, 서명이 끝나도 대표가 지울 수 있어요)"})]),
    E("div",{className:"gq-bar",style:"margin:16px 0 0"},[bSave,bPrev,bSend,bDel,bClose]),pv);
  fxNote();sums();return w}

/* ── 견적서 PDF 확인하고 보내기 ──
   고객이 받을 견적서를 PDF로 만들어 쪽 그림 그대로 보여 줘요. 요약 표와 PDF를 사람이 확인하고 체크해야 보내기 단추가 켜져요 */
function quoteSender(){const r=cur,q=r.quote||{},boss=!!(ROLE.boss||ROLE.owner),w=E("div",{className:"gq-card"}),pv=E("div",{className:"gq-pdf"}),st=E("p",{className:"gq-note",textContent:"PDF를 만드는 중이에요…"});
  const kv=[],add=(k,v)=>{kv.push(E("span",{textContent:k}),E("div",{},v==null||v===""?"(비어 있어요)":v))};
  add("고객",r.cust_name);const C=splitC(r);add("담당자",C.p);add("연락처",C.t);add("이메일",C.e);add("작업명",r.title);add("문서 언어",LN[r.lang]||r.lang);
  add("합계",money(q.total,q.cur)+(q.prepay?" (전액 선결제)":" · 착수금 "+money(q.deposit,q.cur)+" · 잔금 "+money(q.balance,q.cur)));
  add("견적일 · 유효기간",dd(r.quote_date)+" · "+dd(r.valid_until)+"까지");add("마감일 (납품 예정일)",q.due?dd(q.due):"");add("크레딧 표기",q.credit);
  const ok=E("input",{type:"checkbox",disabled:true}),okRow=E("label",{className:"gq-ck"},[ok,E("span",{textContent:"위 요약과 PDF를 끝까지 읽었고, 고객 이름 · 금액 · 마감일 · 조건이 맞는 것을 확인했어요."})]);
  let made=null,MF=null;const mailBox=E("div");
  const go=btn("견적서 보내기","btn",async()=>{if(busy||!made)return;if(!ok.checked)return alert("PDF를 확인한 뒤 확인 항목에 체크해 주세요.");
    const viaMail=!!(MF&&MF.to.value.trim());
    if(viaMail){const c=MF.check();if(c){if(c!=="stop")alert(c);return}
      if(!confirm(r.no+" 견적서를 "+MF.to.value.trim()+" 주소로 보낼까요?\n"+BIZ+"에서 메일이 바로 나가요. 보낸 뒤에는 내용을 고칠 수 없어요 (고치려면 취소하고 복사해서 새로 만들어요)."))return}
    else if(!confirm((MF?"받는 사람 이메일이 비어 있어요. 메일은 보내지 않고 ":"")+r.no+" 견적서를 고객에게 보낼 링크만 만들까요? 보낸 뒤에는 내용을 고칠 수 없어요 (고치려면 취소하고 복사해서 새로 만들어요)."))return;
    busy=true;go.disabled=true;const t0=go.textContent;let done=false;
    try{const {error}=await db.rpc("cc_quote_send",{p_id:r.id});if(error)throw error;done=true;
      if(viaMail){const res=await MF.send(made,t=>{go.textContent=t});toast(res.to+" 주소로 견적서를 보냈어요"+(res.skipped?" (PDF는 붙이지 못했어요)":""))}else toast("견적서 링크를 만들었어요. 고객에게 보내 주세요")}
    catch(e){if(done)alert("견적서 링크는 만들었지만 메일은 보내지 못했어요.\n"+((e&&e.message)||"")+"\n다음 화면의 '메일 보내기'에서 다시 보낼 수 있어요.");else err(e)}
    finally{busy=false;go.textContent=t0;go.disabled=false}
    if(done){cur=await full(r.id);F=null;mode="view";showDoc=false;await load();$("pg").scrollIntoView({block:"start"})}});
  go.disabled=true;ok.onchange=()=>{go.disabled=!(ok.checked&&made)};
  const dl=btn("PDF 파일로 저장","btn ghost",async()=>{if(!made)return;try{await RIFDOC.deliver(made)}catch(e){alert("PDF를 저장하지 못했어요. 잠시 뒤 다시 해 주세요.")}});dl.disabled=true;
  const back=btn("돌아가서 고치기","btn ghost",()=>{F=fromRow(cur);mode="edit";draw()});
  w.append(E("h3",{textContent:r.no+(boss?" 견적서 확인하고 보내기":" 견적서 PDF 미리 보기")}),
    E("p",{className:"gq-note",textContent:"고객이 링크에서 내려받게 될 견적서 PDF와 같은 모습이에요 ("+LN[r.lang]+"). "+(boss?"잘못 적힌 곳이 없는지 사람이 직접 확인한 뒤에 보내 주세요. 보낸 뒤에는 고칠 수 없어요.":"보내기는 대표만 할 수 있어요. 잘못 적힌 곳이 있으면 돌아가서 고쳐 주세요.")}),
    E("div",{className:"gq-kv"},kv),E("h4",{textContent:"견적서 PDF"}),st,pv,...(boss?[mailBox,okRow]:[]),E("div",{className:"gq-bar",style:"margin:14px 0 0"},[...(boss?[go]:[]),dl,back]));
  if(boss)bizBox().then(b=>{if(!b||cur!==r||mode!=="qsend")return;MF=mailForm(r,true);mailBox.replaceChildren(E("h4",{textContent:"메일로 바로 보내기"}),E("p",{className:"gq-note",style:"margin:0 0 10px",textContent:"받는 사람을 적고 아래 '견적서 보내기'를 누르면 "+BIZ+"에서 고객에게 바로 나가요. 비워 두면 링크만 만들어요."}),MF.el)});
  (async()=>{try{const d=await docData(r);const res=await RIFDOC.pdf(d,{lang:r.lang,part:"q",images:true,onPage:(a,n)=>{st.textContent="PDF를 만드는 중이에요… "+a+" / "+n}});
      if(cur!==r||mode!=="qsend")return;made=res;st.textContent="모두 "+res.pages+"쪽이에요. 아래로 내려 끝까지 확인해 주세요.";
      pv.replaceChildren(...res.imgs.map((u,i)=>{const im=E("img",{src:u,alt:r.no+" 견적서 "+(i+1)+"쪽"});return im}));ok.disabled=false;dl.disabled=false}
    catch(e){st.textContent="PDF를 만들지 못했어요. 통신 상태를 확인하고 '돌아가서 고치기'를 누른 뒤 다시 해 주세요.";st.classList.add("err")}})();
  return w}

/* ── 서명하고 보내기 (대표) ── */
function sender(){const r=cur,w=E("div",{className:"gq-card"}),pv=E("div");
  const saved=SIGNS&&SIGNS.sign,seal=SIGNS&&SIGNS.seal;let drawn="";
  const rSaved=E("input",{type:"radio",name:"gqsg",checked:!!saved,disabled:!saved}),rDraw=E("input",{type:"radio",name:"gqsg",checked:!saved});
  const dImg=E("img",{alt:"",hidden:true}),bDraw=btn("서명하기","btn small",async()=>{const v=await RIFDOC.signPad({title:"회사 서명",ui:RIFDOC.UI.ko});if(v){drawn=v;dImg.src=v;dImg.hidden=false;rDraw.checked=true;bDraw.textContent="다시 서명하기"}});
  const st=E("input",{type:"checkbox",disabled:!seal}),ok=E("input",{type:"checkbox"});
  const until=E("input",{type:"date",value:r.valid_until>plus(today(),7)?r.valid_until:plus(today(),7),min:today(),max:plus(today(),90)});
  const go=btn("서명하고 보내기","btn",async()=>{if(busy)return;const useSaved=rSaved.checked&&!!saved;if(!useSaved&&!drawn)return alert("서명을 먼저 해 주세요.");if(!ok.checked)return alert("확인 항목에 체크해 주세요.");
    if(r.status==="quoted"&&!until.value)return alert("서명 기한을 정해 주세요.");
    if(!confirm(r.no+" 계약서에 서명하고 고객에게 보낼까요? 고객이 같은 링크를 열면 계약서에 서명할 수 있게 돼요."))return;busy=true;
    try{if(r.status==="quoted"){const u=await db.rpc("cc_until",{p_id:r.id,p_until:until.value});if(u.error)throw u.error}
      const {error}=await db.rpc("cc_send",{p_id:r.id,p_sign:useSaved?null:drawn,p_saved:useSaved,p_stamp:st.checked});if(error)throw error;toast("서명했어요. 고객에게 알려 주세요");cur=await full(r.id);mode="view";showDoc=false;await load()}catch(e){err(e)}finally{busy=false}});
  w.append(E("h3",{textContent:r.no+" 계약서 서명하고 보내기"}),E("p",{className:"gq-note",textContent:"고객이 견적대로 진행하겠다고 알려 온 뒤에 보내요. 아래 문서를 끝까지 확인하고 서명하면, 고객이 받은 것과 같은 링크에서 계약서가 열리고 고객이 서명할 수 있어요."}),pv,
    r.status==="quoted"?E("h4",{textContent:"고객이 서명할 기한"}):null,r.status==="quoted"?E("div",{className:"gq-sg"},[until]):null,
    E("h4",{textContent:"회사 서명"}),E("label",{className:"gq-ck"},[rSaved,E("span",{textContent:saved?"저장해 둔 서명 쓰기":"저장해 둔 서명이 없어요 (문서 탭에서 등록할 수 있어요)"})]),saved?E("div",{className:"gq-sg"},[E("img",{src:saved,alt:"저장한 서명"})]):null,
    E("label",{className:"gq-ck"},[rDraw,E("span",{textContent:"지금 직접 서명하기"})]),E("div",{className:"gq-sg"},[bDraw,dImg]),
    E("label",{className:"gq-ck"},[st,E("span",{textContent:seal?"회사 도장도 함께 찍기 (고객이 받는 문서에 도장 그림이 들어가요)":"회사 도장이 등록되어 있지 않아요"})]),
    E("label",{className:"gq-ck"},[ok,E("span",{textContent:"금액 · 마감일 · 조건을 모두 확인했고, 보낸 뒤에는 고칠 수 없다는 것을 알고 있어요."})]),
    E("div",{className:"gq-bar",style:"margin:14px 0 0"},[go,r.status==="draft"?btn("돌아가서 고치기","btn ghost",()=>{F=fromRow(cur);mode="edit";draw()}):btn("돌아가기","btn ghost",()=>{mode="view";draw()})]));
  docData(r).then(d=>pv.replaceChildren(paper(RIFDOC.render(d,{lang:r.lang,mode:"view",part:"all"}).el))).catch(e=>pv.replaceChildren(E("p",{className:"note err",textContent:e.message})));
  return w}

/* ── 보낸 문서 보기 ── */
function viewer(){const r=cur,w=E("div",{className:"gq-card"}),q=r.quote||{},ex=r.sign_extra||{},kv=[],add=(k,v)=>{if(v!=null&&v!=="")kv.push(E("span",{textContent:k}),E("div",{},v))};
  add("상태",chip(r));add("언어",LN[r.lang]||r.lang);add("합계",money(q.total,q.cur)+(q.prepay?" (전액 선결제)":" · 착수금 "+money(q.deposit,q.cur)));add("견적일 · 기한",dd(r.quote_date)+" · "+dd(r.valid_until)+"까지");add("마감일",dd(q.due));
  const seen=r.viewed_at?"처음 "+dt(r.viewed_at)+" · 모두 "+r.views+"회"+(r.last_view_at?" · 마지막 "+dt(r.last_view_at):""):"아직 열지 않았어요";
  add("견적 보낸 때",r.quoted_at?dt(r.quoted_at):"");
  if(r.status==="quoted")add("고객 열람 (견적서)",seen);else if(r.quoted_at)add("고객 열람 (견적서)",r.q_viewed_at?"처음 "+dt(r.q_viewed_at)+" · 모두 "+r.q_views+"회":"열지 않았어요");
  if(r.mailed_at)add("메일 보낸 때",dt(r.mailed_at)+" · "+r.mailed_to+(r.mail_n>1?" · 모두 "+r.mail_n+"번":""));
  add("계약서 보낸 때",r.sent_at?dt(r.sent_at)+(r.co_name?" · "+r.co_name:""):"");if(r.sent_at)add("고객 열람"+(r.quoted_at?" (계약서)":""),r.viewed_at||r.status==="sent"?seen:"");
  if(r.status==="signed"){add("서명한 때",dt(r.decided_at));add("서명한 사람",(r.sign_name||"")+(ex.display?" ("+ex.display+")":""));add("연락처",ex.contact);add("사업자등록번호",ex.biz_no);add("주소",ex.addr);if(ex.minor)add("법정대리인",ex.guardian_name);add("고객 링크",r.link_until?(new Date(r.link_until)>new Date()?dt(r.link_until)+"까지 열려 있어요":"열람 기간이 끝났어요 ("+dt(r.link_until)+"까지였어요)"):"")}
  if(r.status==="declined"){add("미동의한 때",dt(r.decided_at));add("고객이 적은 말",r.decline_reason||"(적지 않았어요)")}
  if(r.status==="void"){add("취소한 때",dt(r.void_at));add("취소 이유",r.void_reason)}
  add("내부 메모",r.memo);
  w.append(E("h3",{textContent:r.no+" · "+r.cust_name+" — "+r.title}),E("div",{className:"gq-kv"},kv));
  if(r.status==="sent"||r.status==="quoted"){const QD=r.status==="quoted",li=E("input",{readOnly:true,value:link(r)});li.onfocus=()=>li.select();const m=((QD?MSGQ:MSG)[r.lang]||(QD?MSGQ:MSG).ko)(r),ta=E("div",{className:"gq-msg",textContent:m[0]});
    w.append(E("h4",{textContent:"고객에게 보낼 링크"}),E("div",{className:"gq-link"},[li,btn("링크 복사","btn small p",()=>copy(link(r),"링크를 복사했어요"))]),E("p",{className:"gq-note",textContent:QD?"지금은 이 링크에서 견적서만 보여요 (고객이 입력하거나 서명하는 것은 없어요). 고객이 이 견적대로 진행하겠다고 알려 오면 아래 '계약서 보내기'를 눌러 주세요. 같은 링크에서 계약서가 열려요. 직접 열어 봐도 열람 횟수에 들어가요.":"이 링크를 가진 사람은 누구나 문서를 열고 서명할 수 있어요. 고객 본인에게만 보내 주세요 (메일 · 디스코드 DM 등). 견적서를 보낼 때와 같은 링크예요. 직접 열어 봐도 열람 횟수에 들어가요."}),
      E("h4",{textContent:"함께 보낼 안내 문구 ("+LN[r.lang]+")"}));
    const plain=[ta,E("div",{className:"gq-bar",style:"margin:8px 0 0"},[btn("문구 복사","btn small p",()=>copy(m[0],"안내 문구를 복사했어요"))]),...(m[1]?[E("div",{className:"gq-ko"},["한국어 뜻\n"+m[1]])]:[])],slot=E("div",{},plain);w.append(slot);
    bizBox().then(b=>{if(!b||cur!==r||mode!=="view")return;const MF=mailForm(r,QD),head=slot.previousElementSibling;if(head)head.textContent="메일로 보내기 ("+LN[r.lang]+")";
      const bs=btn(r.mailed_at?"메일 다시 보내기":"메일 보내기","btn small",async()=>{if(busy)return;const c=MF.check();if(c){if(c!=="stop")alert(c);return}
        if(!confirm(r.no+(QD?" 견적서":" 견적서 · 계약서")+" 안내를 "+MF.to.value.trim()+" 주소로 보낼까요?\n"+BIZ+"에서 메일이 바로 나가요."))return;busy=true;bs.disabled=true;const t0=bs.textContent;
        try{const res=await MF.send(null,t=>{bs.textContent=t});toast(res.to+" 주소로 보냈어요"+(res.skipped?" (PDF는 붙이지 못했어요)":""));busy=false;await load(true)}catch(e){err(e);bs.textContent=t0;bs.disabled=false}finally{busy=false}});
      slot.replaceChildren(MF.el,E("div",{className:"gq-bar",style:"margin:10px 0 0"},[bs,btn("문구 복사","btn small p",()=>copy(MF.el.querySelector("textarea").value,"안내 문구를 복사했어요"))]))})}
  const docBox=E("div"),langs=r.lang==="ko"?["ko"]:[r.lang,"ko"];docLang=langs.includes(docLang)?docLang:r.lang;
  const paint=async()=>{if(!showDoc)return docBox.replaceChildren();try{const d=await docData(r);docBox.replaceChildren(paper(RIFDOC.render(d,{lang:docLang,mode:"view"}).el))}catch(e){docBox.replaceChildren(E("p",{className:"note err",textContent:e.message}))}};
  const bDoc=btn(showDoc?"문서 접기":"문서 보기","btn ghost",()=>{showDoc=!showDoc;bDoc.textContent=showDoc?"문서 접기":"문서 보기";paint()});
  const pdfB=l=>{const t="PDF 저장"+(langs.length>1?" ("+(l==="ko"?"한국어 원문":LN[l])+")":""),b=btn(t,"btn ghost",async()=>{if(b.disabled)return;b.disabled=true;try{const d=await docData(r);await RIFDOC.save(d,{lang:l,onPage:(a,n)=>{b.textContent="PDF 만드는 중 "+a+" / "+n}})}catch(e){alert("PDF를 만들지 못했어요. 잠시 뒤 다시 해 주세요.")}b.textContent=t;b.disabled=false});return b};
  const acts=[bDoc,...langs.map(pdfB)];
  if(r.status==="quoted"&&(ROLE.boss||ROLE.owner))acts.unshift(btn("계약서 보내기","btn",()=>{mode="send";draw();$("pg").scrollIntoView({block:"start"})}));
  if(langs.length>1&&showDoc)acts.splice(1,0,btn(docLang==="ko"?LN[r.lang]+"로 보기":"한국어 원문으로 보기","btn ghost",()=>{docLang=docLang==="ko"?r.lang:"ko";draw()}));
  acts.push(btn("복사해서 새로 만들기","btn ghost",async()=>{const {data,error}=await db.rpc("cc_copy",{p_id:r.id});if(error)return err(error);toast(data.no+"로 복사했어요");const f=await full(data.id);await load();if(f){cur=f;F=fromRow(f);mode="edit";draw();$("pg").scrollIntoView({block:"start"})}}));
  if(r.status==="sent"||r.status==="quoted")acts.push(btn("보낸 문서 취소","btn danger",async()=>{const why=prompt(r.no+" 문서를 취소할까요? 고객이 링크를 열면 '취소되었습니다'로 보여요.\n취소 이유를 적어 주세요 (안에서만 봐요).","");if(why===null)return;const {error}=await db.rpc("cc_void",{p_id:r.id,p_reason:why});if(error)return err(error);toast("취소했어요");load(true)}));
  if(r.status==="signed")acts.push(btn("고객 링크 30일 더 열기","btn ghost",async()=>{const {error}=await db.rpc("cc_relink",{p_id:r.id});if(error)return err(error);toast("오늘부터 30일 동안 다시 열려요");load(true)}));
  if((ROLE.boss||ROLE.owner)&&(r.status!=="signed"||r.test))acts.push(btn("지우기","btn danger",async()=>{if(!confirm(r.no+" 문서를 지울까요? 고객 링크도 함께 사라지고, 되돌릴 수 없어요."))return;const {error}=await db.rpc("cc_delete",{p_id:r.id});if(error)return err(error);toast("지웠어요");cur=null;mode="list";load()}));
  acts.push(btn("닫기","btn ghost",()=>{cur=null;mode="list";showDoc=false;draw()}));
  w.append(E("div",{className:"gq-bar",style:"margin:16px 0 0"},acts),docBox);paint();return w}

function draw(){const box=$("pg");if(!box)return;
  const add=btn("＋ 새 견적 · 계약","btn",()=>{cur=null;F=blank();mode="edit";draw()});
  const open=async r=>{const f=await full(r.id);if(!f)return load();cur=f;showDoc=false;if(f.status==="draft"){F=fromRow(f);mode="edit"}else mode="view";draw();$("pg").scrollIntoView({block:"start"})};
  const trs=rows.map(r=>{const q=r.quote||{},when=r.status==="draft"?r.updated_at:r.status==="quoted"?r.quoted_at:r.status==="sent"?r.sent_at:r.decided_at||r.updated_at,tr=E("tr",{className:"r"},[E("td",{className:"nw",textContent:r.no}),E("td",{},[E("b",{textContent:r.cust_name||"(고객 미정)"}),E("br"),r.title||""]),E("td",{className:"nw",textContent:LN[r.lang]||r.lang}),E("td",{className:"nw",textContent:money(q.total,q.cur)}),E("td",{},chip(r)),E("td",{className:"nw",textContent:dt(when)})]);tr.onclick=()=>open(r);return tr});
  const panel=mode==="edit"&&F?editor():mode==="qsend"&&cur?quoteSender():mode==="send"&&cur?sender():mode==="view"&&cur?viewer():null;
  box.replaceChildren(E("p",{className:"gq-hint",textContent:"고객에게 보낼 견적서와 제작 의뢰 계약서를 여기서 만들어요. 먼저 견적서 링크를 보내고, 고객이 그 견적대로 진행하겠다고 알려 오면 대표가 서명해서 계약서를 보내요. 고객은 같은 링크에서 동의(서명) 또는 미동의를 눌러요. 보낸 뒤에는 내용을 바꿀 수 없고, 서명이 끝난 계약은 지울 수 없어요 (5년 보관). 처음에는 '시험용'으로 만들어 직접 눌러 보세요."}),
    E("div",{className:"gq-bar"},[add]),...(panel?[panel]:[]),
    rows.length?E("div",{className:"mtw"},[E("table",{className:"mt"},[E("thead",{},[E("tr",{},["번호","고객 · 작업","언어","합계","상태","날짜"].map(t=>E("th",{textContent:t})))]),E("tbody",{},trs)])]):E("p",{className:"note",textContent:"아직 만든 문서가 없어요."}))}

async function signs(){try{const {data}=await db.from("doc_signs").select("kind,img");SIGNS={};(data||[]).forEach(x=>{if(typeof x.img==="string"&&x.img.startsWith("data:image/png;base64,"))SIGNS[x.kind]=x.img})}catch(_){SIGNS={}}}
function start(){const tb=document.querySelector('#tabs button[data-t="g"]');if(!tb)return;tb.addEventListener("click",async()=>{if(!SIGNS)await signs();await fxLoad();load(true)});
  /* 직책은 로그인한 뒤에만 물어봐요. 대표 · 경영지원이면 탭을 보이고, 다른 계정으로 바뀌면 다시 확인해요.
     - 로그인이 확인되면 바로(0.4초마다 살핌) 물어보고, 물어보다 실패하면 다음 차례에 다시 물어봐요 (예전에는 한 번 실패하면 새로 고칠 때까지 탭이 안 보였어요)
     - 지난번에 탭이 보였던 계정이면 답을 기다리지 않고 먼저 보여요. 서버가 아니라고 하면 바로 숨겨요 (내용은 서버가 따로 막아요) */
  let who="",seen="",asking=false,blank=0;const KEY=m=>"rifcc:tab:"+m;
  const check=async()=>{const m=me();
    /* 로그인 확인이 다시 도는 동안 계정이 잠깐 빈 값으로 보일 때가 있어요. 그때마다 탭을 숨기면 깜빡이니, 1.2초 넘게 비어 있을 때만 로그아웃으로 봐요 */
    if(!m&&seen){if(!blank)blank=Date.now();if(Date.now()-blank<1200)return}else blank=0;
    if(m!==seen){seen=m;who="";ROLE=null;rows=[];cur=null;F=null;mode="list";SIGNS=null;badge(0);if(chan){try{db.removeChannel(chan)}catch(_){}chan=null}
      if(!m){tb.hidden=true;return}
      try{if(localStorage.getItem(KEY(m))==="1")tb.hidden=false;else tb.hidden=true}catch(_){tb.hidden=true}}
    if(!m||who===m||asking)return;asking=true;
    try{const {data,error}=await db.rpc("my_roles");if(error||!data||typeof data!=="object")throw new Error("roles");if(me()!==m)return;
      who=m;ROLE=data;const ok=!!(ROLE.mgmt||ROLE.boss||ROLE.owner);tb.hidden=!ok;try{if(ok)localStorage.setItem(KEY(m),"1");else localStorage.removeItem(KEY(m))}catch(_){}
      if(ok){count();live()}}catch(_){}finally{asking=false}};
  /* 페이지를 연 직후 5초는 자주(0.06초마다) 살펴서 다른 탭과 같은 때에 나타나게 하고, 그 뒤로는 0.4초마다 살펴요 */
  check();const fast=setInterval(check,60);setTimeout(()=>clearInterval(fast),5000);setInterval(check,400)}
start();
return {load,count,full,docData};
})();
