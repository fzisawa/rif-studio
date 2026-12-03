/* 인트라넷 › 업무 › 스토어 주문 (대표 · 경영지원부)
   - 주문이 어디서 들어왔는지(한국 · 일본 · 해외, 접속 IP 기준)와 결제 수단(계좌 · PayPal · 카드 PG …)을 한눈에 봐요.
   - 결제 기록은 store_payments 한 표에 쌓아서, 나중에 카드 PG가 들어와도 같은 화면에서 봐요.
   - 상태 바꾸기 · 입금 확인은 서버 함수(store_set_status · store_add_payment)로만 해요. */
window.RIFSTORE=(()=>{
const $=id=>document.getElementById(id);
let orders=[],pays={},mails={},open=null,started=false;
const MK={order:"주문 접수",deposit:"착수금 요청",working:"착수금 확인",shipped:"납품 · 발송",paid:"결제 완료",cancel:"취소",remind:"착수금 재안내 (3일 경과)",remind_staff:"대표 알림 (3일 경과)"};
const won=n=>"₩"+Number(n||0).toLocaleString("ko-KR");
const ST={new:["접수 · 상담 중","wt"],deposit:["착수금 결제 대기","wt"],working:["착수금 확인 · 제작 중","on"],shipped:["납품·발송 · 잔금 대기","wt"],paid:["결제 완료","on"],done:["완료","x"],cancel:["취소","x"]};
/* 지금 받아야 할 금액 — 서버 store_due 와 같은 규칙 (착수금 단계: 착수금-받은 돈, 납품·발송 단계: 합계-받은 돈) */
const dueOf=o=>Math.max(0,o.status==="deposit"?(o.deposit||0)-(o.paid_amount||0):o.status==="shipped"||o.status==="new"?(o.total||0)-(o.paid_amount||0):0);
/* 확인 팝업: 무엇이 바뀌는지 보여 주고, 손님에게 안내 메일을 보낼지 직접 고르게 해요 (실수로 바뀌지 않게)
   kind = 이 변경으로 나갈 수 있는 메일 종류 (없으면 null) */
function ask({title,rows,warn,kind,o,okText}){return new Promise(res=>{
  const mod=el("div",{className:"mod",role:"dialog",ariaModal:"true",ariaLabel:title}),box=el("div",{className:"mbox wd",style:"max-width:460px;width:100%"});
  const done=v=>{mod.remove();document.removeEventListener("keydown",key);res(v)},key=e=>{if(e.key==="Escape")done(null)};document.addEventListener("keydown",key);
  mod.onclick=e=>{if(e.target===mod)done(null)};
  const sent=kind&&(mails[o.id]||[]).some(m=>m.kind===kind);
  let cb=null,mailPart;
  if(!kind)mailPart=el("p",{className:"note",textContent:"✉ 이 변경으로는 손님에게 메일이 가지 않아요."});
  else if(!o.email)mailPart=el("p",{className:"note",textContent:"📵 이메일이 없는 주문이라 메일이 가지 않아요. 디스코드"+(o.discord?" ("+o.discord+")":"")+"로 직접 연락해 주세요."});
  else if(sent)mailPart=el("p",{className:"note",textContent:"✉ 「"+(MK[kind]||kind)+"」 메일은 이미 보낸 적이 있어 다시 가지 않아요. (필요하면 아래 메일 기록에서 다시 보내기)"});
  else{cb=el("input",{type:"checkbox",checked:true});mailPart=el("label",{style:"display:flex;gap:8px;align-items:flex-start;padding:10px 12px;border:1px solid var(--ln);border-radius:10px;cursor:pointer;font-size:14px"},[cb,el("span",{},[el("b",{textContent:"손님에게 「"+(MK[kind]||kind)+"」 메일 보내기"}),el("br"),el("small",{className:"note",textContent:o.email+" 로 보내요. 체크를 풀면 메일 없이 바꾸기만 해요."})])])}
  const no=el("button",{type:"button",className:"mbtn",textContent:"취소"}),go=el("button",{type:"button",className:"mbtn p",textContent:okText||"확인"});
  no.onclick=()=>done(null);go.onclick=()=>done({mail:cb?cb.checked:false});
  box.append(el("h3",{textContent:title,style:"margin:0 0 10px"}),
    el("dl",{style:"display:grid;grid-template-columns:auto 1fr;gap:4px 14px;margin:0 0 12px;font-size:14px"},rows.flatMap(([k,v])=>[el("dt",{textContent:k,style:"color:var(--mut)"}),el("dd",{textContent:v,style:"margin:0;font-weight:600"})])),
    ...(warn?[el("p",{textContent:"⚠ "+warn,style:"margin:0 0 12px;padding:8px 12px;border-radius:10px;background:color-mix(in srgb,var(--bad,#d64545) 10%,transparent);color:var(--bad,#d64545);font-size:13px"})]:[]),
    mailPart,el("div",{style:"display:flex;gap:8px;justify-content:flex-end;margin-top:14px"},[no,go]));
  mod.append(box);document.body.append(mod);go.focus()})}
const MAILST=["deposit","working","shipped","paid","cancel"];
/* 착수금 요청 후 지난 날 수 (착수금 대기 주문만) — 3일이 지나면 손님 재안내 메일 · 대표 알림이 자동으로 나가요 */
const waitDays=o=>o.status==="deposit"&&o.deposit_requested_at?Math.floor((Date.now()-new Date(o.deposit_requested_at))/864e5):-1;
/* 착수금 대기 건수를 업무 탭 · 스토어 주문 소메뉴에 숫자로 보여줘요 */
function badge(n){[document.querySelector('#tabs button[data-t="t"] .bd'),document.querySelector('#msub button[data-k="o"] .bd')].forEach(b=>{if(!b)return;b.textContent=n>0?String(n):"";b.hidden=!(n>0);b.title=n>0?"착수금 대기 "+n+"건":""})}
async function count(){try{const {count:n,error}=await db.from("store_orders").select("id",{count:"exact",head:true}).eq("status","deposit");if(!error)badge(n||0)}catch(_){}}
/* 결제 수단: 지금은 계좌 · PayPal, 카드 PG를 붙이면 card / easy(간편결제)로 같은 표에 들어와요 */
const PM={bank:"🏦 계좌 입금",paypal:"🅿 PayPal",card:"💳 카드",easy:"📱 간편결제",other:"기타"};
const REG=cc=>!cc?["❔","확인 불가","x"]:cc==="KR"?["🇰🇷","한국","kr"]:cc==="JP"?["🇯🇵","일본","jp"]:["🌐","해외 · "+cc,"ov"];
const regKey=cc=>!cc?"unknown":cc==="KR"?"kr":cc==="JP"?"jp":"ov";
const css=`.sod .sumr{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 12px}.sod .sumr span{padding:6px 12px;border:1px solid var(--ln);border-radius:99px;font-size:13px;background:var(--bg)}.sod .sumr b{margin-left:4px}
.sod .rg{white-space:nowrap}.sod .pmb{display:inline-block;padding:2px 8px;border-radius:99px;font-size:12px;background:var(--hv);white-space:nowrap}.sod .pmb.no{color:var(--mut)}
.sod tr.r{cursor:pointer}.sod tr.d td{background:var(--hv);white-space:normal}.sod .sdg{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:14px;padding:6px 2px}
.sod .sdg h4{margin:0 0 6px;font-size:13px;color:var(--mut)}.sod .sdg dl{display:grid;grid-template-columns:auto 1fr;gap:4px 12px;margin:0;font-size:13px}.sod .sdg dt{color:var(--mut)}.sod .sdg dd{margin:0;overflow-wrap:anywhere}
.sod .pyl{margin:0;padding:0;list-style:none;font-size:13px}.sod .pyl li{padding:6px 0;border-bottom:1px dashed var(--ln)}.sod .pyf{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:8px}.sod .pyf input,.sod .pyf select{min-width:0;width:auto;flex:1 1 110px}
.sod .od{display:inline-block;margin-left:6px;padding:1px 8px;border-radius:99px;font-size:11px;font-weight:700;background:color-mix(in srgb,var(--bad,#d64545) 14%,transparent);color:var(--bad,#d64545);white-space:nowrap}.sod .sumr span.hot{border-color:var(--ac);color:var(--ac)}
.sod .ptl .pyf{margin-top:4px}.sod .ptf{min-width:70px;text-align:right;font-size:13px;font-variant-numeric:tabular-nums}.sod .pts{margin-top:8px;font-size:13px;line-height:1.6}.sod select.ost{font-size:12px;padding:4px 6px}.sod td.en,.sod td.sm{white-space:nowrap}.sod .pyf input,.sod .pyf select{padding:6px 10px;font-size:13px}`;
function pane(){
  if(!$("sodcss"))document.head.append(el("style",{id:"sodcss",textContent:css}));
  const sel=(id,opts,title)=>el("select",{id,title},opts.map(([v,t])=>el("option",{value:v,textContent:t})));
  return el("div",{id:"pso",className:"sod",hidden:true},[
    el("div",{className:"mbar"},[el("b",{id:"soc"}),
      sel("sos",[["","전체 상태"],...Object.entries(ST).map(([k,[t]])=>[k,t])],"상태"),
      sel("sor",[["","전체 지역"],["kr","🇰🇷 한국"],["jp","🇯🇵 일본"],["ov","🌐 해외"],["unknown","❔ 확인 불가"]],"지역"),
      sel("sop",[["","전체 결제"],["none","미결제"],...Object.entries(PM)],"결제 수단"),
      el("input",{id:"soq",placeholder:"검색 (주문번호·이름·이메일·상품)"}),el("button",{className:"mbtn",type:"button",id:"sorf",textContent:"새로고침"}),
      el("span",{className:"mnote",textContent:"지역은 주문할 때 접속한 IP 기준이에요. 줄을 누르면 연락처 · 배송지 · 결제 기록이 열려요."})]),
    el("div",{className:"sumr",id:"sosum"}),
    el("div",{className:"mtw"},[el("table",{className:"mt"},[el("thead",{},[el("tr",{},["주문번호","주문일시","주문자","지역","상품","금액","결제","상태"].map(t=>el("th",{textContent:t})))]),el("tbody",{id:"sob"})])])])}
async function load(){
  if(!started){started=true;["sos","sor","sop"].forEach(i=>$(i).onchange=draw);$("soq").oninput=draw;$("sorf").onclick=load}
  $("soc").textContent="불러오는 중…";
  const [a,b]=await Promise.all([db.from("store_orders").select("id,no,name,email,discord,phone,zip,addr,memo,items,subtotal,ship,total,status,country,lang,pay_method,pp_amount,paid_at,admin_memo,created_at,deposit,paid_amount,deposit_paid_at,deposit_requested_at,parts").order("created_at",{ascending:false}).limit(500),
    db.from("store_payments").select("id,order_id,method,provider,status,amount,currency,krw_amount,ref,memo,created_by,created_at").order("created_at")]);
  const mq=await db.from("store_mail_queue").select("id,order_id,kind,created_at,sent_at,error").order("id");mails={};(mq.data||[]).forEach(m=>(mails[m.order_id]=mails[m.order_id]||[]).push(m));
  if(a.error){$("soc").textContent="주문을 불러오지 못했어요 (권한: 대표 · 경영지원부)";return}
  orders=a.data||[];pays={};(b.data||[]).forEach(p=>(pays[p.order_id]=pays[p.order_id]||[]).push(p));draw()}
const itemsTx=o=>(o.items||[]).map(i=>i.name+(Object.keys(i.opts||{}).length?"("+Object.values(i.opts).join("/")+")":"")+" ×"+i.qty).join(", ");
const payOf=o=>{const P=(pays[o.id]||[]).filter(p=>p.status!=="failed");return P.length?P[P.length-1]:null};
function draw(){
  const fs=$("sos").value,fr=$("sor").value,fp=$("sop").value,q=$("soq").value.trim().toLowerCase(),tb=$("sob");
  const V=orders.filter(o=>(!fs||o.status===fs)&&(!fr||regKey(o.country)===fr)&&(!fp||(fp==="none"?!payOf(o):(payOf(o)||{}).method===fp))&&
    (!q||[o.no,o.name,o.email,o.discord,itemsTx(o)].join(" ").toLowerCase().includes(q)));
  $("soc").textContent="주문 "+V.length+"건"+(V.length!==orders.length?" / 전체 "+orders.length+"건":"");
  /* 요약: 지역별 주문 수 · 결제 수단별 받은 금액(원화 환산) */
  const live=orders.filter(o=>o.status!=="cancel"),cnt=k=>live.filter(o=>regKey(o.country)===k).length;
  const byM={};orders.forEach(o=>(pays[o.id]||[]).filter(p=>p.status==="paid").forEach(p=>{byM[p.method]=(byM[p.method]||0)+(p.krw_amount||0)}));
  $("sosum").replaceChildren(...[["상담 중",live.filter(o=>o.status==="new").length+"건"],["착수금 대기",live.filter(o=>o.status==="deposit").length+"건"+(live.some(o=>waitDays(o)>=3)?" (3일 경과 "+live.filter(o=>waitDays(o)>=3).length+")":""),"hot"],["제작 중",live.filter(o=>o.status==="working").length+"건"],["잔금 · 결제 대기",live.filter(o=>o.status==="shipped").length+"건"],
    ["🇰🇷 한국",cnt("kr")+"건"],["🇯🇵 일본",cnt("jp")+"건"],["🌐 해외",cnt("ov")+"건"],
    ...Object.entries(byM).map(([m,v])=>[(PM[m]||m)+" 받은 금액",won(v)])].map(([k,v,c])=>el("span",{className:c||""},[document.createTextNode(k),el("b",{textContent:v})])));
  badge(live.filter(o=>o.status==="deposit").length);
  tb.replaceChildren();
  if(!V.length){tb.append(el("tr",{},[el("td",{colSpan:8,className:"note",textContent:orders.length?"조건에 맞는 주문이 없어요.":"아직 주문이 없어요."})]));return}
  V.forEach(o=>{const [fl,rn]=REG(o.country),p=payOf(o);
    const st=el("select",{className:"ost",title:"상태 바꾸기"},Object.entries(ST).map(([k,[t]])=>el("option",{value:k,textContent:t})));st.value=o.status;st.onclick=e=>e.stopPropagation();
    st.onchange=async()=>{const prev=o.status,nx=st.value;
      const warn=nx==="cancel"?"주문을 취소해요. 손님 주문 조회에 '취소'로 표시되고, 한정 수량 상품은 재고가 되돌아가요."+(o.paid_amount?" 받은 금액 "+won(o.paid_amount)+"은 취소 규정에 따라 따로 환불해 주세요.":"")
        :nx==="paid"&&(o.paid_amount||0)<(o.total||0)?"받은 금액("+won(o.paid_amount)+")이 합계("+won(o.total)+")보다 적어요. 입금 확인은 아래 '결제 확인 기록'으로 하는 게 정확해요."
        :nx==="working"&&(o.paid_amount||0)<(o.deposit||0)?"아직 착수금("+won(o.deposit)+") 입금이 기록되지 않았어요.":"";
      const a=await ask({title:"주문 상태 바꾸기",o,kind:MAILST.includes(nx)?nx:null,warn,okText:"상태 바꾸기",rows:[["주문",o.no+" · "+o.name],["상품",itemsTx(o)],["상태",(ST[prev]||[prev])[0]+"  →  "+(ST[nx]||[nx])[0]]]});
      if(!a){st.value=prev;return}
      const {error}=await db.rpc("store_set_status",{p_id:o.id,p_status:nx,p_mail:a.mail});if(error){st.value=prev;return alert("바꾸지 못했어요: "+error.message)}
      try{window.RIFAPP&&RIFAPP.toast("상태를 바꿨어요"+(a.mail?" · 메일 발송 ✓":" ✓"))}catch(_){}load()};
    const tr=el("tr",{className:"r"+(open===o.id?" on":"")},[el("td",{className:"en",textContent:o.no}),el("td",{className:"sm",textContent:new Date(o.created_at).toLocaleString("ko-KR",{dateStyle:"short",timeStyle:"short"})}),
      el("td",{textContent:o.name,title:[o.email,o.discord?"Discord "+o.discord:""].filter(Boolean).join(" · ")}),el("td",{className:"rg",textContent:fl+" "+rn}),el("td",{className:"wd",textContent:itemsTx(o),title:itemsTx(o)}),el("td",{textContent:won(o.total)}),
      el("td",{},[p?el("span",{className:"pmb",textContent:(PM[p.method]||p.method)+(p.currency!=="KRW"?" · "+p.currency+" "+Number(p.amount).toFixed(2):""),title:p.ref||""}):el("span",{className:"pmb no",textContent:"미결제"})]),el("td",{},[st,...(waitDays(o)>=0?[el("span",{className:"od",style:waitDays(o)>=3?"":"background:var(--hv);color:var(--mut)",textContent:waitDays(o)>=3?"⏰ "+waitDays(o)+"일 경과":"요청 "+waitDays(o)+"일째",title:"착수금 요청 후 3일이 지나도 입금이 없으면 손님 재안내 메일(취소 버튼 포함)과 대표 알림이 자동으로 나가요"})]:[])])]);
    tr.onclick=()=>{open=open===o.id?null:o.id;draw()};tb.append(tr);
    if(open===o.id)tb.append(detail(o))})}
/* 손님 메일: 상태를 바꿀 때 확인 팝업에서 보내기를 고르면 서버가 보내요 (주문 접수 · 재안내 · 손님 취소는 자동). 실패하면 여기서 다시 보내요. 이메일 없이 디스코드만 적은 주문은 직접 연락해 주세요 */
function mailBox(o){
  if(!o.email)return el("p",{className:"note",textContent:"📵 이메일 없음 — 디스코드"+(o.discord?" ("+o.discord+")":"")+"로 직접 연락해 주세요. 자동 메일은 가지 않아요."});
  const M=mails[o.id]||[];if(!M.length)return el("p",{className:"note",textContent:"아직 보낸 메일이 없어요."});
  return el("ul",{className:"pyl"},M.map(m=>{const li=el("li",{textContent:(m.sent_at?"✓ ":"✕ ")+(MK[m.kind]||m.kind)+" · "+new Date(m.sent_at||m.created_at).toLocaleString("ko-KR",{dateStyle:"short",timeStyle:"short"})+(m.sent_at?"":" · 보내지 못함"+(m.error?" ("+m.error+")":""))});
    if(!m.sent_at){const b=el("button",{type:"button",className:"mbtn",textContent:"다시 보내기",style:"margin-left:6px"});b.onclick=async e=>{e.stopPropagation();b.disabled=true;const {error}=await db.rpc("store_mail_retry",{p_id:m.id});if(error){b.disabled=false;return alert("다시 보내지 못했어요: "+error.message)}setTimeout(load,2500)};li.append(b)}
    return li}))}
function detail(o){
  const dl=rows=>el("dl",{},rows.filter(r=>r[1]).flatMap(([k,v])=>[el("dt",{textContent:k}),el("dd",{textContent:v})]));
  const [fl,rn]=REG(o.country);
  const P=pays[o.id]||[];
  const list=el("ul",{className:"pyl"},P.length?P.map(p=>el("li",{textContent:[new Date(p.created_at).toLocaleString("ko-KR",{dateStyle:"short",timeStyle:"short"}),PM[p.method]||p.method,p.provider,(p.currency==="KRW"?won(p.amount):p.currency+" "+Number(p.amount).toFixed(2)+(p.krw_amount?" (≈"+won(p.krw_amount)+")":"")),p.status==="paid"?"":p.status,p.ref?"참조 "+p.ref:"",p.memo||"",p.created_by&&p.created_by!=="paypal"?"기록 "+p.created_by.split("@")[0]:""].filter(Boolean).join(" · ")})):[el("li",{className:"note",textContent:"아직 결제 기록이 없어요."})]);
  /* 계좌 입금 확인 (카드 PG가 붙으면 PG 결제는 서버가 자동으로 기록해요) */
  const m=el("select",{},[["bank","🏦 계좌 입금"],["card","💳 카드 (수기)"],["other","기타"]].map(([v,t])=>el("option",{value:v,textContent:t})));
  const amt=el("input",{type:"number",min:0,step:1,value:dueOf(o)||o.total,title:"받은 금액 (원)"}),ref=el("input",{placeholder:"입금자명 · 거래번호"}),memo=el("input",{placeholder:"메모 (선택)"});
  const ok=el("button",{type:"button",className:"mbtn p",textContent:"✓ 결제 확인 기록"});
  ok.onclick=async e=>{e.stopPropagation();const a=Math.round(Number(amt.value)||0);if(a<=0)return alert("받은 금액을 넣어 주세요.");
    const after=(o.paid_amount||0)+a,nx=o.status==="deposit"&&after>=(o.deposit||0)?"working":["new","shipped"].includes(o.status)&&after>=(o.total||0)?"paid":null;
    const r=await ask({title:"결제 확인 기록",o,kind:nx,okText:"기록하기",rows:[["주문",o.no+" · "+o.name],["받은 금액",won(a)+" · "+(PM[m.value]||m.value)],...(ref.value.trim()?[["입금자명 · 참조",ref.value.trim()]]:[]),["받은 금액 합계",won(after)+" / 합계 "+won(o.total)],["상태",nx?(ST[o.status]||[o.status])[0]+"  →  "+ST[nx][0]:"그대로 ("+(ST[o.status]||[o.status])[0]+")"]],
      warn:a>dueOf(o)&&dueOf(o)>0?"지금 받을 금액("+won(dueOf(o))+")보다 많아요. 금액을 다시 확인해 주세요.":""});
    if(!r)return;ok.disabled=true;
    const {error}=await db.rpc("store_add_payment",{p_id:o.id,p_method:m.value,p_amount:a,p_currency:"KRW",p_ref:ref.value,p_memo:memo.value,p_provider:null,p_mail:r.mail});ok.disabled=false;
    if(error)return alert("기록하지 못했어요: "+error.message);try{window.RIFAPP&&RIFAPP.toast("결제를 기록했어요 ✓")}catch(_){}load()};
  const form=el("div",{className:"pyf"},[m,amt,ref,memo,ok]);[m,amt,ref,memo].forEach(x=>x.onclick=e=>e.stopPropagation());
  /* 착수금 요청: 상담으로 최종 금액이 정해지면 합계를 확정하고 착수금(기본 50%)을 요청해요 → 손님 주문 조회에 착수금 결제 안내가 떠요 */
  const tot=el("input",{type:"number",min:0,step:100,value:o.total,title:"최종 합계 (원)"}),dep=el("input",{type:"number",min:0,step:100,value:Math.round((o.deposit||o.total*0.5)/100)*100,title:"착수금 (원)"});
  tot.oninput=()=>{dep.value=Math.round((Number(tot.value)||0)*0.5/100)*100};
  const rq=el("button",{type:"button",className:"mbtn p",textContent:"착수금 요청"});
  rq.onclick=async e=>{e.stopPropagation();const T=Math.round(Number(tot.value)||0),D=Math.round(Number(dep.value)||0);if(D<=0||D>T)return alert("착수금은 0보다 크고 합계 이하여야 해요.");
    const r=await ask({title:"착수금 요청",o,kind:o.status==="new"?"deposit":null,okText:"착수금 요청",rows:[["주문",o.no+" · "+o.name],["최종 합계",won(T)],["착수금",won(D)+" ("+Math.round(D/T*100)+"%)"]],
      warn:o.status==="deposit"?"이미 착수금을 요청한 주문이에요. 금액만 고쳐지고 메일은 다시 가지 않아요.":""});
    if(!r)return;rq.disabled=true;
    const {error}=await db.rpc("store_request_deposit",{p_id:o.id,p_total:T,p_deposit:D,p_mail:r.mail});rq.disabled=false;if(error)return alert("요청하지 못했어요: "+error.message);try{window.RIFAPP&&RIFAPP.toast("착수금을 요청했어요 ✓")}catch(_){}load()};
  const depForm=el("div",{className:"pyf"},[el("span",{className:"note",textContent:"합계"}),tot,el("span",{className:"note",textContent:"착수금"}),dep,rq]);[tot,dep].forEach(x=>x.onclick=e=>e.stopPropagation());
  /* 파트별 정산: 약관 제4조 — 파트마다 기준 금액 × 진행 단계(0·30·60·100%), 미착수 파트는 0% */
  const partBox=(()=>{
    const SG=[[0,"미착수 0%"],[30,"1단계 전달 30%"],[60,"2단계 전달 60%"],[100,"최종 전달 100%"]];
    let P=(o.parts||[]).map(x=>({field:x.field,base:+x.base||0,stage:+x.stage||0}));
    const rows=el("div",{className:"ptl"}),sum=el("div",{className:"pts"}),msg=el("span",{className:"note"});
    const calc=()=>{const fee=P.reduce((t,x)=>t+Math.round(x.base*x.stage/100),0),base=P.reduce((t,x)=>t+x.base,0),paid=o.paid_amount||0,d=paid-fee;
      sum.replaceChildren(...(P.length?[el("div",{textContent:"킬피 합계 "+won(fee)+" · 받은 금액 "+won(paid)}),
        el("b",{textContent:d>0?"취소 시 환불 "+won(d):d<0?"취소 시 추가 청구 "+won(-d):"취소 시 환불 · 청구 없음"}),
        ...(base!==(o.total||0)?[el("div",{className:"note",textContent:"기준 금액 합계("+won(base)+")가 주문 합계("+won(o.total)+")와 달라요."})]:[])]:[]))};
    const draw=()=>{rows.replaceChildren(...P.map((x,i)=>{
        const f=el("input",{value:x.field,placeholder:"파트",maxLength:40,style:"width:60px"}),b=el("input",{type:"number",min:0,step:1000,value:x.base,title:"기준 금액 (원)",style:"width:88px"}),
          g=el("select",{},SG.map(([v,t])=>el("option",{value:v,textContent:t}))),fee=el("span",{className:"ptf"}),rm=el("button",{type:"button",className:"mbtn",textContent:"✕",title:"이 파트 지우기"});
        g.value=x.stage;const up=()=>{x.field=f.value.trim();x.base=Math.max(0,parseInt(b.value)||0);x.stage=+g.value;fee.textContent=won(Math.round(x.base*x.stage/100));calc();msg.textContent="저장 전"};
        [f,b,g].forEach(c=>{c.oninput=up;c.onchange=up;c.onclick=e=>e.stopPropagation()});rm.onclick=()=>{P.splice(i,1);draw();msg.textContent="저장 전"};
        fee.textContent=won(Math.round(x.base*x.stage/100));return el("div",{className:"pyf"},[f,b,g,fee,rm])}));calc()};
    const add=el("button",{type:"button",className:"mbtn",textContent:"+ 파트"}),ld=el("button",{type:"button",className:"mbtn",textContent:"단가표에서 불러오기"}),sv=el("button",{type:"button",className:"mbtn p",textContent:"저장"});
    add.onclick=()=>{P.push({field:"",base:0,stage:0});draw();msg.textContent="저장 전"};
    ld.onclick=async()=>{if(P.length&&!confirm("지금 적힌 파트를 단가표 금액으로 바꿀까요? 진행 단계는 미착수로 돌아가요."))return;ld.disabled=true;
      const {data,error}=await db.rpc("store_parts_default",{p_id:o.id});ld.disabled=false;if(error)return alert("불러오지 못했어요: "+error.message);
      if(!(data||[]).length)return alert("이 주문에는 단가표에 등록된 패키지가 없어요. '+ 파트'로 직접 적어 주세요.");P=data.map(x=>({field:x.field,base:+x.base||0,stage:0}));draw();msg.textContent="저장 전"};
    sv.onclick=async()=>{if(P.some(x=>!x.field))return alert("파트 이름을 적어 주세요.");sv.disabled=true;
      const {error}=await db.rpc("store_set_parts",{p_id:o.id,p_parts:P.length?P:null});sv.disabled=false;if(error)return alert("저장하지 못했어요: "+error.message);o.parts=P.length?P.map(x=>({...x})):null;msg.textContent="저장했어요"};
    draw();
    return el("div",{},[el("h4",{textContent:"파트별 정산 (취소 시 킬피)"}),rows,el("div",{className:"pyf"},[ld,add,sv,msg]),sum,
      el("div",{className:"note",style:"margin-top:6px",textContent:"파트마다 기준 금액 × 단계 비율로 계산해요. 미착수 파트는 0원이에요. 기준 금액은 내부 배분액이라 손님에게는 그 주문 견적으로만 알려 주세요."})])})();
  const box=el("div",{className:"sdg"},[
    el("div",{},[el("h4",{textContent:"주문자 · 배송"}),dl([["이름",o.name],["이메일",o.email],["디스코드",o.discord],["전화",o.phone],["우편번호",o.zip],["주소",o.addr],["요청 사항",o.memo]])]),
    el("div",{},[el("h4",{textContent:"주문 정보"}),dl([["지역",fl+" "+rn+(o.country?" ("+o.country+")":"")],["화면 언어",{ko:"한국어",ja:"日本語",en:"English"}[o.lang]||""],["상품 금액",won(o.subtotal)],["배송비",o.ship?won(o.ship):"없음"],["합계",won(o.total)],["착수금",o.deposit?won(o.deposit)+(o.deposit_paid_at?" (확인 "+new Date(o.deposit_paid_at).toLocaleDateString("ko-KR")+")":""):""],["받은 금액",o.paid_amount?won(o.paid_amount):""],["지금 받을 금액",dueOf(o)?won(dueOf(o)):""],["관리 메모",o.admin_memo]])]),
    el("div",{},[el("h4",{textContent:"손님에게 간 메일"}),mailBox(o)]),
    ...((o.items||[]).length?[partBox]:[]),
    el("div",{},[el("h4",{textContent:"결제 기록"}),list,...(["new","deposit"].includes(o.status)&&(o.items||[]).length?[el("h4",{textContent:"착수금 요청 (맞춤 제작)",style:"margin-top:10px"}),depForm]:[]),...(["new","deposit","shipped"].includes(o.status)?[el("h4",{textContent:"입금 확인",style:"margin-top:10px"}),form]:[])])]);
  box.onclick=e=>e.stopPropagation();
  return el("tr",{className:"d"},[el("td",{colSpan:8},[box])])}
return {pane,load,count};
})();
