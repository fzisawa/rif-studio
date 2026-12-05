/* 인트라넷 › 정산 (ERP 1단계)
   - 경영지원 · 대표: 이번 달 한눈에 / 프리랜서 지급 / 장부(입출금) / 엑셀용 내려받기
   - 그 밖의 직원: 내 정산(나에게 줄 돈 · 받은 돈)만 보여요
   - 원천세(3.3%)와 지급 예정일(고객 입금 다음 달 10일)은 서버(트리거)가 계산해요. 화면 숫자는 미리보기예요.
   - 지급 완료로 바꾸면 장부에 '외주비(프리랜서)' 지출이 자동으로 한 줄 생겨요 (되돌리면 지워져요).
   - 권한은 서버(RLS)에서도 똑같이 막아요: 장부는 경영지원 · 대표만, 지급 내역은 본인 것만 */
window.RIFERP=(()=>{
const $=id=>document.getElementById(id);
const won=n=>(Number(n)||0).toLocaleString("ko-KR")+"원";
const wh=a=>{const t=Math.floor(a*0.03);return t+Math.floor(t*0.1)};
const today=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
const ym=d=>String(d||"").slice(0,7);
const me=()=>((window.RIFAPP&&RIFAPP.me)||"").toLowerCase();
const toast=t=>{try{RIFAPP.toast(t)}catch(_){}};
const CAT_OUT=["외주비(프리랜서)","스토어 환불","장비·소프트웨어","광고·홍보","임차료(사무실)","통신비","수수료(결제·플랫폼)","소모품","교통·출장","식대·접대","세금·공과금","기타 지출"];
const CAT_IN=["스토어 매출","용역 매출(외주 의뢰)","유튜브·플랫폼 수익","기타 수입"];
const EVID=["세금계산서","카드","현금영수증","계좌이체","간이영수증","없음"];
let ROLE={owner:false,boss:false,mgmt:false},AU=[],RL={granted:[],roster:[]},auTbl="";let FL={lots:[],loose:[],mine:[]},fstep="",OPS={cfg:[],caps:{},moves:[],wos:[],people:[]},openLot="";let mgmt=null,view="flow",month=today().slice(0,7),PO=[],LG=[],DIR=[],busy=false;let SO=[],SP=[];
const css=`#perp .ebar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0 0 14px}#perp .ebar .sp{flex:1}
#perp .mon{display:inline-flex;align-items:center;gap:6px;font-weight:700;font-size:16px}#perp .mon button{border:1px solid var(--ln2);background:var(--bg);color:var(--fg);width:32px;height:32px;cursor:pointer;font:inherit}
#perp .cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;margin:0 0 18px}
#perp .card{border:1px solid var(--ln);border-top:2px solid var(--fg);padding:14px 16px;background:var(--bg)}
#perp .card small{display:block;color:var(--mut);font-size:12px;margin-bottom:4px}#perp .card b{font-size:22px;letter-spacing:-.01em}
#perp .card i{display:block;font-style:normal;color:var(--mut);font-size:12px;margin-top:4px;line-height:1.5}
#perp .card.in b{color:var(--ok)}#perp .card.out b{color:var(--fg)}#perp .card.warn{border-top-color:var(--ac)}
#perp .ldb{display:inline-block;width:90px;height:8px;background:rgba(127,127,127,.2);vertical-align:middle;margin-right:6px}#perp .ldb i{display:block;height:100%;background:var(--fg)}#perp .flt .late{color:#c0392b;font-weight:700}
#perp .flc{grid-template-columns:repeat(auto-fit,minmax(118px,1fr))}#perp .flc .card{text-align:left;cursor:pointer;font:inherit;color:inherit}#perp .flc .card.sel{outline:2px solid var(--fg);outline-offset:-2px}
#perp .flt td,#perp .flt th{white-space:nowrap}#perp .flt small{display:block;color:var(--mut);font-size:11.5px;font-weight:400}#perp .fc{text-align:center;font-size:13px}#perp .fc.done{background:rgba(47,133,90,.16)}#perp .fc.run{background:rgba(214,158,46,.26);font-weight:700}#perp .fc.wait{color:var(--mut)}#perp .fc.na{color:var(--ln2)}#perp .flt td.late{color:#c0392b;font-weight:700}
#perp .ehint{font-size:13px;color:var(--mut);margin:0 0 14px;line-height:1.6;padding:10px 14px;border:1px dashed var(--ln2)}
#perp td.n{text-align:right;font-variant-numeric:tabular-nums;max-width:none}#perp td.ac{white-space:normal;max-width:none;min-width:150px}#perp td.ac .act{display:flex;flex-wrap:wrap;gap:4px;justify-content:flex-end}#perp td.ac .btn{margin:0!important}#perp td.wd{max-width:220px}
#perp .st{display:inline-block;padding:1px 9px;font-size:12px;font-weight:700;background:var(--hv);white-space:nowrap}
#perp .st.wait{background:#e8a33a2e;color:#b8741a}#perp .st.due{background:var(--soft);color:var(--ac)}#perp .st.done{background:#2fa36b22;color:#1f7a4f}#perp .st.x{color:var(--mut)}
#perp .ef{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;align-items:end;border:1px solid var(--ln);padding:14px;margin:0 0 16px;background:var(--hv)}
#perp .ef label{display:grid;gap:5px;font-size:12px;color:var(--mut);min-width:0}#perp .ef .wide{grid-column:1/-1}
#perp .ef .lock{padding:9px 12px;border:1px dashed var(--ln2);background:var(--bg);color:var(--fg);font-size:14px;font-variant-numeric:tabular-nums}
#perp .ef .row{grid-column:1/-1;display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap}
#perp .kin{color:var(--ok);font-weight:700}#perp .kout{font-weight:700}
#perp tfoot td{font-weight:700;border-top:2px solid var(--ln2)}
#perp .msum{display:none;font-weight:700;margin:8px 0 0}
@media(max-width:760px){#perp tfoot{display:none}#perp .msum{display:block}#perp .hm{display:none}#perp .card b{font-size:19px}}`;
function sty(){if($("erpcss"))return;const s=document.createElement("style");s.id="erpcss";s.textContent=css;document.head.append(s)}
const name=(e,fb)=>{const r=DIR.find(x=>x.email.toLowerCase()===String(e).toLowerCase());return r?(r.nickname||r.name):(fb||e)};
const stOf=p=>p.cancelled?["취소","x"]:p.paid_on?["지급 완료","done"]:p.customer_paid_on?["지급 예정","due"]:["고객 입금 대기","wait"];
const td=(t,c)=>el("td",{className:c||"",textContent:t==null?"":String(t)});
const inp=(type,v,ph)=>{const i=el("input",{type});if(v!=null)i.value=v;if(ph)i.placeholder=ph;return i};
const sel=(opts,v)=>{const s=el("select");opts.forEach(o=>s.append(el("option",{value:Array.isArray(o)?o[0]:o,textContent:Array.isArray(o)?o[1]:o})));if(v!=null)s.value=v;return s};
const lab=(t,c,cls)=>el("label",{className:cls||""},[document.createTextNode(t),c]);
const shift=(m,k)=>{const [y,mm]=m.split("-").map(Number),d=new Date(y,mm-1+k,1);return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")};
const mname=m=>{const [y,mm]=m.split("-");return y+"년 "+Number(mm)+"월"};

async function load(){const box=$("perp");if(!box||busy)return;busy=true;sty();
  try{
    if(mgmt===null){const {data}=await db.rpc("my_roles");if(data){ROLE=data;mgmt=data.mgmt===true}else{const r=await db.rpc("is_mgmt");mgmt=r.data===true}}
    if(!DIR.length){const {data}=await db.rpc("staff_directory");DIR=(data||[]).filter(r=>r.email)}
    const [a,b]=await Promise.all([db.from("erp_payouts").select("*").order("created_at",{ascending:false}),mgmt?db.from("erp_ledger").select("*").order("d",{ascending:false}).order("id",{ascending:false}):Promise.resolve({data:[]})]);
    if(a.error)throw a.error;if(b.error)throw b.error;PO=a.data||[];LG=b.data||[];
    /* 경영지원 · 대표: 스토어 주문과 입금 기록도 같이 읽어요 (받을 돈 · 장부에 안 적힌 입금을 보여 주려고) */
    if(mgmt){const [c,d]=await Promise.all([db.from("store_orders").select("id,no,name,total,deposit,paid_amount,status"),db.from("store_payments").select("id,order_id,method,status,krw_amount,created_at").in("status",["paid","refund"])]);SO=c.data||[];SP=d.data||[]}
    {const fr=await db.rpc("erp_flow");if(fr.data)FL=fr.data}
    if(mgmt){const op=await db.rpc("erp_ops");if(op.data)OPS=op.data}
    if(ROLE.boss){const [x,y]=await Promise.all([db.from("audit_log").select("*").order("id",{ascending:false}).limit(300),db.rpc("roles_list")]);AU=x.data||[];RL=y.data||RL}
    draw()}
  catch(e){box.replaceChildren(el("p",{className:"note err",textContent:"정산 정보를 불러오지 못했어요: "+(e.message||e)}))}
  busy=false}

function draw(){const box=$("perp");
  if(!mgmt)return box.replaceChildren(el("h2",{textContent:"내 공정"}),flowMine(),el("h2",{textContent:"내 정산",style:"margin-top:28px"}),mine());
  const tabs=el("div",{className:"sub"},[["flow","공정 현황"],["an","공정 분석"],["ld","투입 계획"],...(ROLE.boss?[["cf","기준 관리"]]:[]),["sum","이번 달 한눈에"],["po","프리랜서 지급"],["lg","장부 (입출금)"],...(ROLE.boss?[["au","변경 기록"],["ro","권한"]]:[])].map(([k,t])=>{const b=el("button",{type:"button",textContent:t});b.setAttribute("aria-pressed",String(view===k));b.onclick=()=>{view=k;draw()};return b}));
  const mon=el("span",{className:"mon"},[el("button",{type:"button",textContent:"◀",ariaLabel:"지난달",onclick:()=>{month=shift(month,-1);draw()}}),el("span",{textContent:mname(month)}),el("button",{type:"button",textContent:"▶",ariaLabel:"다음 달",onclick:()=>{month=shift(month,1);draw()}})]);
  box.replaceChildren(el("h2",{textContent:"ERP"}),tabs,...(view==="sum"||view==="lg"?[el("div",{className:"ebar"},[mon])]:[]),view==="flow"?flow():view==="an"?analysis():view==="ld"?loadPlan():view==="cf"?config():view==="sum"?summary():view==="po"?payouts():view==="au"?audit():view==="ro"?roles():ledger())}

/* ── 변경 기록 (대표만): 금액 · 상태 · 권한을 누가 언제 바꿨는지 서버가 자동으로 적어요. 화면에서는 고칠 수 없어요 ── */
const TB={store_orders:"스토어 주문",store_payments:"입금 · 환불",store_order_parts:"파트별 정산",work_orders:"작업 배정서",erp_payouts:"프리랜서 지급",erp_ledger:"장부",partner_contracts:"파트너 계약",app_roles:"권한",pkg_plans:"패키지",pkg_lines:"패키지 배분",store_coupons:"쿠폰",store_settings:"스토어 설정",staff_roster:"직원 명부",doc_vault:"문서 보관함",doc_changes:"문서 변경 결재",doc_receipts:"문서 수신 확인",partner_agreements:"계약 서명",erp_proc_cfg:"공정 기준",erp_capacity:"투입 한도"};
const OPN={insert:"추가",update:"수정",delete:"삭제"},BYK={boss:"대표",mgmt:"경영지원",staff:"직원",member:"회원",guest:"손님",system:"시스템"};
const short=v=>{const t=v===null||v===undefined?"없음":typeof v==="object"?JSON.stringify(v):String(v);return t.length>60?t.slice(0,60)+"…":t};
function audit(){const w=el("div"),f=sel([["","전체"],...Object.entries(TB)],auTbl);f.onchange=()=>{auTbl=f.value;draw()};
  const rows=AU.filter(r=>!auTbl||r.tbl===auTbl).map(r=>{const d=r.diff||{},txt=r.op==="update"?Object.keys(d).map(k=>k+": "+short(d[k][0])+" → "+short(d[k][1])).join(" · "):Object.keys(d).slice(0,6).map(k=>k+": "+short(d[k])).join(" · ");
    return el("tr",{},[td(new Date(r.at).toLocaleString("ko-KR",{month:"numeric",day:"numeric",hour:"2-digit",minute:"2-digit"})),td(r.by_email?name(r.by_email,r.by_email.split("@")[0])+" ("+(BYK[r.by_kind]||r.by_kind)+")":(BYK[r.by_kind]||r.by_kind)),td(TB[r.tbl]||r.tbl),td(OPN[r.op]||r.op),td(r.label||""),td(txt,"ac")])});
  w.append(el("p",{className:"ehint",textContent:"주문 금액 · 입금 · 환불 · 배정서 · 지급 · 장부 · 계약 · 권한 · 패키지 · 쿠폰 · 명부의 직책이 바뀔 때마다 서버가 자동으로 남겨요. 대표만 볼 수 있고, 누구도 고치거나 지울 수 없어요. 최근 300건을 보여 줘요."}),
    el("div",{className:"ebar"},[lab("대상 ",f)]),rows.length?el("div",{className:"mtw"},[el("table",{className:"mt"},[el("thead",{},[el("tr",{},["언제","누가","대상","종류","이름","바뀐 내용"].map(t=>el("th",{textContent:t})))]),el("tbody",{},rows)])]):el("p",{className:"note",textContent:"아직 기록이 없어요."}));return w}
/* ── 권한 (대표는 보기, 소유자만 바꾸기) ── */
const RN={owner:"소유자 (권한 관리 · 전체)",boss:"대표 권한 (정산 · 배정서 · 계약 전체)",mgmt:"경영지원 권한 (장부 · 지급 · 스토어 주문)"};
function roles(){const w=el("div");
  const rows=[...RL.granted.map(g=>({...g,src:"직접 준 권한"+(g.note?" · "+g.note:""),can:true})),...RL.roster.map(g=>({...g,src:g.why,can:false}))].map(g=>{const c=el("td",{className:"ac"});
    if(g.can&&ROLE.owner){const b=el("button",{type:"button",className:"btn small",textContent:"빼기"});b.onclick=async()=>{if(!confirm((g.name||g.email)+"의 '"+RN[g.role]+"'을 뺄까요?"))return;const {error}=await db.rpc("role_set",{p_email:g.email,p_role:g.role,p_on:false});if(error)return alert("바꾸지 못했어요: "+error.message);toast("권한을 뺐어요");load()};c.append(b)}
    else if(!g.can)c.textContent="명부에서 바꿔요";
    return el("tr",{},[td(g.name||g.email.split("@")[0]),td(g.email),td(RN[g.role]||g.role),td(g.src),c])});
  w.append(el("p",{className:"ehint",textContent:"누가 대표 · 경영지원 권한을 가졌는지 한곳에서 봐요. 권한은 직원 명부의 직책 · 팀에서 오거나, 여기서 직접 줄 수 있어요. 직접 주고 빼는 것은 소유자만 할 수 있고 모두 변경 기록에 남아요. 홈페이지 관리자 화면과 PIN은 지금처럼 대표 계정 하나에만 묶여 있어요."}));
  if(ROLE.owner){const who=sel([["","직원 고르기"],...DIR.map(r=>[r.email.toLowerCase(),(r.nickname||r.name)+" · "+r.email])]),ro=sel([["mgmt","경영지원 권한"],["boss","대표 권한"],["owner","소유자"]]),nt=inp("text","","메모 (선택 · 예: 공동 대표, 재무 담당)"),ok=el("button",{type:"button",className:"btn",textContent:"권한 주기"});
    ok.onclick=async()=>{if(!who.value)return alert("직원을 골라 주세요.");const lbl=who.options[who.selectedIndex].textContent;
      if(!confirm(lbl+"에게 '"+RN[ro.value]+"'을 줄까요?"+(ro.value==="mgmt"?"":"\n\n이 권한은 회사 몫 · 정산 금액 등 대외비를 모두 볼 수 있어요.")+(ro.value==="owner"?"\n소유자는 다른 사람의 권한도 바꿀 수 있어요.":"")))return;
      const {error}=await db.rpc("role_set",{p_email:who.value,p_role:ro.value,p_on:true,p_note:nt.value.trim()});if(error)return alert("주지 못했어요: "+error.message);toast("권한을 줬어요 ✓");load()};
    w.append(el("div",{className:"ef"},[lab("직원",who),lab("권한",ro),lab("메모",nt),el("div",{className:"row"},[ok])]))}
  w.append(el("div",{className:"mtw"},[el("table",{className:"mt"},[el("thead",{},[el("tr",{},["이름","계정","권한","어디서 온 권한인지",""].map(t=>el("th",{textContent:t})))]),el("tbody",{},rows)])]));return w}

/* ── 공정 현황: 주문 한 건을 Lot으로 보고, 수주 → 입금 → 믹싱 · 일러스트 · 영상 → 검수 · 출하 → 정산 공정을 어디까지 지났는지 보여 줘요.
   대표 · 경영지원은 전체 Lot을, 파트너는 본인 배정서(내 공정)만 봐요. 금액과 손님 정보는 파트너 화면에 내려오지 않아요 (서버에서 걸러요). ── */
const PF=[["sale","수주"],["pay","입금"],["mix","믹싱"],["art","일러스트"],["video","영상"],["ship","검수 · 출하"],["settle","정산"]];
const partKey=f=>/영상|video/i.test(f)?"video":/일러|illust|그림/i.test(f)?"art":"mix";
const dleft=d=>d?Math.round((new Date(d+"T00:00:00")-new Date(new Date().toDateString()))/864e5):null;
const dchip=d=>{const n=dleft(d);return n===null?"-":d.slice(5).replace("-",".")+" ("+(n<0?(-n)+"일 지남":n===0?"오늘":"D-"+n)+")"};
function lotCells(o){const c={},ps={};(o.parts||[]).forEach(p=>{ps[partKey(p.field||"")]=p});
  c.sale=o.status==="new"?["run","상담 중"]:["done","완료"];
  c.pay=o.status==="new"?["wait","대기"]:o.status==="deposit"?["run","입금 대기"]:["done",o.paid>=o.total?"완납":"착수금"];
  ["mix","art","video"].forEach(k=>{const p=ps[k];if(!p){c[k]=["na","-"];return}const st=+p.stage||0;
    c[k]=st>=100||p.wo_status==="done"?["done","완료"]:st>0?["run",st+"%"]:!p.wo?["wait","배정 전"]:p.wo_status==="offered"?["wait","동의 대기"]:["wait","착수 전"];c[k].push(p.who||"",p.wo||"")});
  const act=["mix","art","video"].filter(k=>c[k][0]!=="na"),allDone=act.length>0&&act.every(k=>c[k][0]==="done");
  c.ship=["shipped","paid","done"].includes(o.status)?["done","완료"]:o.status==="working"&&allDone?["run","출하 대기"]:["wait","대기"];
  c.settle=["paid","done"].includes(o.status)?(o.unpaid>0?["run","지급 대기 "+o.unpaid+"건"]:["done","완료"]):o.status==="shipped"?["run","잔금 대기"]:["wait","대기"];
  const cur=PF.find(([k])=>c[k][0]==="run")||PF.find(([k])=>c[k][0]==="wait"),dues=(o.parts||[]).filter(p=>p.due&&(+p.stage||0)<100).map(p=>p.due).sort();
  return {c,cur:cur?cur[0]:"end",due:dues[0]||null}}
const fcell=x=>el("td",{className:"fc "+x[0]},[x[1],...(x[2]?[el("small",{textContent:x[2]})]:[])]);
function flow(){const w=el("div"),L=FL.lots.map(o=>({o,...lotCells(o)})),cnt=k=>L.filter(x=>x.cur===k).length;
  const cards=el("div",{className:"cards flc"},[...PF,["end","완료"]].map(([k,t])=>{const b=el("button",{type:"button",className:"card"+(fstep===k?" sel":"")},[el("small",{textContent:t+" 공정"}),el("b",{textContent:cnt(k)+"건"})]);b.onclick=()=>{fstep=fstep===k?"":k;draw()};return b}));
  const list=L.filter(x=>!fstep||x.cur===fstep),late=L.filter(x=>x.due&&dleft(x.due)<0).length;
  const SP=spans(),rows=list.flatMap(x=>{const tr=el("tr",{style:"cursor:pointer",title:"누르면 공정 이동 이력을 보여 줘요"},[el("td",{},[el("b",{textContent:x.o.no}),el("small",{textContent:String(x.o.created_at).slice(0,10)})]),el("td",{},[x.o.item||"-",el("small",{textContent:x.o.name||""})]),...PF.map(([k])=>fcell(x.c[k])),
    el("td",{className:x.due&&dleft(x.due)<0?"late":"",textContent:x.due?dchip(x.due):"-"}),el("td",{},[el("b",{textContent:x.cur==="end"?"완료":(PF.find(p=>p[0]===x.cur)||["",""])[1]})])]);
    tr.onclick=()=>{openLot=openLot===x.o.no?"":x.o.no;draw()};
    return openLot===x.o.no?[tr,el("tr",{},[el("td",{colSpan:11,style:"background:var(--bg2,rgba(127,127,127,.06))"},[history(SP.filter(z=>z.lot===x.o.no))])])]:[tr]});
  w.append(el("p",{className:"ehint",textContent:"주문 한 건을 Lot 하나로 보고 공정을 따라 흘려 보내요. 공정 카드를 누르면 그 공정에 머물러 있는 Lot만 보여요. 칸 색: 초록 = 지남, 노랑 = 지금 머무는 공정, 흐림 = 아직. 믹싱 · 일러스트 · 영상 칸은 주문의 '파트별 정산'에 배정서를 연결하면 파트너가 고른 단계가 그대로 나와요."}),
    cards,...(late?[el("p",{className:"note err",textContent:"마감이 지난 Lot "+late+"건"})]:[]),
    list.length?el("div",{className:"mtw"},[el("table",{className:"mt flt"},[el("thead",{},[el("tr",{},["Lot (주문)","품목 · 고객",...PF.map(p=>p[1]),"가장 빠른 마감","현재 공정"].map(t=>el("th",{textContent:t})))]),el("tbody",{},rows)])]):el("p",{className:"note",textContent:FL.lots.length?"이 공정에 머물러 있는 Lot이 없어요.":"진행 중인 주문이 없어요. 스토어 주문이 들어오면 여기에 Lot으로 나타나요."}));
  if(FL.loose.length)w.append(el("h3",{textContent:"주문에 연결되지 않은 배정서",style:"margin-top:22px"}),woFlow(FL.loose,true));
  return w}
function woCells(o){const st=+o.stage||0,ac=o.status!=="offered";
  if(o.status==="stopped")return [["done","동의"],[st>=30?"done":"na",st>=30?"완료":"-"],[st>=60?"done":"na",st>=60?"완료":"-"],["na","중도 종료"],["na","-"],[o.paid?"done":"run",o.paid?"지급 완료":"정산 "+st+"%"]];
  return [ac?["done","동의"]:["run","동의 대기"],st>=30?["done","완료"]:ac?["run","작업 중"]:["wait","대기"],st>=60?["done","완료"]:st>=30?["run","작업 중"]:["wait","대기"],st>=100?["done","완료"]:st>=60?["run","작업 중"]:["wait","대기"],
    o.status==="done"?["done","승인"]:st>=100?["run","승인 대기"]:["wait","대기"],o.paid?["done","지급 완료"]:o.status==="done"?["run",o.payout?"지급 예정":"정산 등록 전"]:["wait","대기"]]}
function woFlow(arr,who){const rows=arr.map(o=>el("tr",{},[el("td",{},[el("b",{textContent:o.no}),...(who&&o.who?[el("small",{textContent:o.who})]:[])]),el("td",{textContent:o.title||""}),...woCells(o).map(fcell),
    el("td",{className:o.due&&st100(o)&&dleft(o.due)<0?"late":"",textContent:o.due?dchip(o.due):"-"}),...(who?[]:[el("td",{textContent:(o.rev_used||0)+" / "+(o.revisions||0)})])]));
  return el("div",{className:"mtw"},[el("table",{className:"mt flt"},[el("thead",{},[el("tr",{},["배정서","작업","배정","1단계","2단계","최종","납품 승인","지급","마감",...(who?[]:["수정"])].map(t=>el("th",{textContent:t})))]),el("tbody",{},rows)])])}
const st100=o=>(+o.stage||0)<100&&o.status==="accepted";
function flowMine(){return FL.mine.length?el("div",{},[el("p",{className:"ehint",textContent:"내가 맡은 배정서가 공정을 어디까지 지났는지 보여 줘요. 단계는 '작업·단가' 탭의 배정서에서 직접 고르고, 납품 승인과 지급은 회사가 처리해요."}),woFlow(FL.mine,false)]):el("p",{className:"note",textContent:"맡은 배정서가 없어요."})}

/* ── 공정 이동 이력 · 리드타임 · 재작업 · 투입 계획 · 기준 관리 ──
   서버가 주문 상태와 배정서 단계가 바뀔 때마다 시각을 남겨요(erp_moves). 여기서는 그 기록으로 공정마다 들어온 시각 · 나간 시각 · 체류 일수를 계산해요. */
const DAYMS=864e5,dd=ms=>Math.round(ms/DAYMS*10)/10,PN={sale:"수주",pay:"입금",mix:"믹싱",art:"일러스트",video:"영상",ship:"검수 · 출하",settle:"정산",etc:"기타 작업"};
const procOf=t=>/영상|video|mv/i.test(t)?"video":/일러|illust|그림|캐릭터|썸네일/i.test(t)?"art":/믹싱|mix|작곡|편곡|마스터|녹음|곡|음원/i.test(t)?"mix":"etc";
const tgt=p=>{const c=OPS.cfg.find(x=>x.proc===p);return c?+c.target_days:null};
const pname=e=>{const r=OPS.people.find(x=>x.email===e);return r?r.name:(e||"").split("@")[0]};
const tm=ms=>ms?new Date(ms).toLocaleString("ko-KR",{month:"numeric",day:"numeric",hour:"2-digit",minute:"2-digit"}):"";
function spans(){const by={},lotOf={};OPS.moves.forEach(m=>{(by[m.r]=by[m.r]||[]).push(m);if(m.k==="order")lotOf[m.r]=m.lot});
  const first=(a,c)=>{const x=(a||[]).find(m=>c.includes(m.c));return x?+new Date(x.at):null},out=[];
  const wsp=w=>{const a=by[w.id]||[];return {in:first(a,["accepted"]),out:first(a,["s100","done","stopped"])}};
  Object.keys(lotOf).forEach(id=>{const a=by[id],lot=lotOf[id],t=c=>first(a,c),tNew=t(["new"]),tDep=t(["deposit"]),tWork=t(["working"]),tShip=t(["shipped"]),tPaid=t(["paid","done"]),end=t(["cancel"]);
    if(tNew)out.push({proc:"sale",lot,in:tNew,out:tDep||tWork||end});if(tDep)out.push({proc:"pay",lot,in:tDep,out:tWork||end});
    const ws=OPS.wos.filter(w=>w.order===id);let last=0,all=ws.length>0;
    ws.forEach(w=>{const z=wsp(w);if(z.in)out.push({proc:procOf(w.field||w.title||""),lot,wo:w.no,who:w.who,in:z.in,out:z.out});if(z.out)last=Math.max(last,z.out);else all=false});
    if(all&&last)out.push({proc:"ship",lot,in:last,out:tShip||end});if(tShip)out.push({proc:"settle",lot,in:tShip,out:tPaid||end})});
  OPS.wos.filter(w=>!w.order).forEach(w=>{const z=wsp(w);if(z.in)out.push({proc:procOf(w.field||w.title||""),lot:w.no,wo:w.no,who:w.who,in:z.in,out:z.out})});
  return out}
function history(sp){if(!sp.length)return el("p",{className:"note",textContent:"아직 남은 이동 기록이 없어요."});const now=Date.now(),ord=["sale","pay","mix","art","video","etc","ship","settle"];
  return el("table",{className:"mt flt",style:"margin:6px 0"},[el("thead",{},[el("tr",{},["공정","담당","들어온 시각","나간 시각","체류","기준"].map(t=>el("th",{textContent:t})))]),
    el("tbody",{},[...sp].sort((a,b)=>ord.indexOf(a.proc)-ord.indexOf(b.proc)||a.in-b.in).map(z=>{const d=dd((z.out||now)-z.in),g=tgt(z.proc);return el("tr",{},[td(PN[z.proc]+(z.wo?" · "+z.wo:"")),td(z.who?pname(z.who):"회사"),td(tm(z.in)),td(z.out?tm(z.out):"머무는 중"),
      el("td",{className:g!==null&&d>g?"late":"",textContent:d+"일"}),td(g===null?"-":g+"일")])}))])}
function analysis(){const w=el("div"),SP=spans(),now=Date.now(),today0=today();
  const st=["sale","pay","mix","art","video","etc","ship","settle"].map(p=>{const a=SP.filter(z=>z.proc===p),done=a.filter(z=>z.out),open=a.filter(z=>!z.out),g=tgt(p),ages=open.map(z=>dd(now-z.in));
    return {p,done:done.length,avg:done.length?dd(done.reduce((t,z)=>t+(z.out-z.in),0)/done.length):null,max:done.length?dd(Math.max(...done.map(z=>z.out-z.in))):null,open:open.length,old:ages.length?Math.max(...ages):null,g,over:g===null?0:ages.filter(x=>x>g).length}}).filter(x=>x.p!=="etc"||x.done||x.open);
  const worst=[...st].sort((a,b)=>b.over-a.over||b.open-a.open||(b.old||0)-(a.old||0))[0],bn=worst&&(worst.over||worst.open>1)?worst.p:"";
  w.append(el("p",{className:"ehint",textContent:"공정마다 Lot이 얼마나 머무는지(리드타임)와 어디에 쌓이는지(병목)를 보여 줘요. '평균 체류'는 그 공정을 이미 지난 건의 평균이고, '기준 초과 재공'은 지금 머무는 건 중 기준 일수를 넘긴 것이에요. 기준 일수는 '기준 관리'에서 바꿔요."}),
    el("h3",{textContent:"공정별 리드타임 · 병목"}),el("div",{className:"mtw"},[el("table",{className:"mt flt"},[el("thead",{},[el("tr",{},["공정","지난 건","평균 체류","최장 체류","기준","지금 재공","가장 오래 머문 재공","기준 초과 재공",""].map(t=>el("th",{textContent:t})))]),
      el("tbody",{},st.map(x=>el("tr",{},[td(PN[x.p]),td(x.done+"건"),el("td",{className:x.g!==null&&x.avg!==null&&x.avg>x.g?"late":"",textContent:x.avg===null?"-":x.avg+"일"}),td(x.max===null?"-":x.max+"일"),td(x.g===null?"-":x.g+"일"),td(x.open+"건"),td(x.old===null?"-":x.old+"일"),
        el("td",{className:x.over?"late":"",textContent:x.over+"건"}),el("td",{},x.p===bn?[el("b",{textContent:"병목"})]:[])])))])]));
  /* 재작업: 수정 기록을 재작업으로 봐요 */
  const W=OPS.wos.filter(o=>["accepted","done","stopped"].includes(o.status)),grp=(key,lab)=>{const m={};W.forEach(o=>{const k=key(o);(m[k]=m[k]||[]).push(o)});
    return Object.keys(m).map(k=>{const a=m[k],fin=a.filter(o=>o.stage>=100||o.status==="done").length,rv=a.reduce((t,o)=>t+o.rev_used,0);
      return [lab(k),a.length,fin,rv,a.length?Math.round(rv/a.length*10)/10:0,a.filter(o=>o.rev_used>o.revisions).length,a.filter(o=>o.status==="accepted"&&o.stage<100&&o.due&&o.due<today0).length,a.filter(o=>o.status==="stopped").length]}).sort((x,y)=>y[4]-x[4]||y[1]-x[1])};
  const tbl=(head,rows)=>rows.length?el("div",{className:"mtw"},[el("table",{className:"mt flt"},[el("thead",{},[el("tr",{},[head,"배정 건","완료","수정(재작업) 횟수","건당 수정","기본 횟수 초과","마감 지남","중도 종료"].map(t=>el("th",{textContent:t})))]),
      el("tbody",{},rows.map(r=>el("tr",{},r.map((v,i)=>el("td",{className:(i===5||i===6)&&v?"late":"",textContent:i===0?v:i===4?v+"회":v+(i===3?"회":"건")}))))) ])]):el("p",{className:"note",textContent:"아직 집계할 배정서가 없어요."});
  w.append(el("h3",{textContent:"공정별 재작업",style:"margin-top:24px"}),tbl("공정",grp(o=>procOf(o.field||o.title||""),k=>PN[k])),el("h3",{textContent:"파트너별 재작업",style:"margin-top:24px"}),tbl("파트너",grp(o=>o.who,pname)));
  return w}
const capDef=()=>{const c=tgt("cap");return c===null?2:c},capOf=e=>OPS.caps[e]!=null?+OPS.caps[e]:capDef();
function loadRows(){const today0=today(),m={};OPS.wos.forEach(o=>{if(!["offered","accepted"].includes(o.status)||(o.status==="accepted"&&o.stage>=100))return;(m[o.who]=m[o.who]||[]).push(o)});
  Object.keys(OPS.caps).forEach(e2=>{m[e2]=m[e2]||[]});OPS.people.filter(p=>OPS.wos.some(o=>o.who===p.email)).forEach(p=>{m[p.email]=m[p.email]||[]});
  return Object.keys(m).map(e2=>{const a=m[e2],act=a.filter(o=>o.status==="accepted"),cap=capOf(e2),dues=act.filter(o=>o.due).map(o=>o.due).sort();
    return {e:e2,act:act.length,pend:a.length-act.length,cap,due:dues[0]||null,late:act.filter(o=>o.due&&o.due<today0).length,list:act.map(o=>o.no+" "+o.stage+"%").join(", ")}}).sort((a,b)=>(b.act/Math.max(1,b.cap))-(a.act/Math.max(1,a.cap))||b.act-a.act)}
function loadPlan(){const w=el("div"),R=loadRows();
  w.append(el("p",{className:"ehint",textContent:"파트너마다 지금 맡고 있는 작업 수(부하)와 한도를 보여 줘요. 새 배정서를 보내기 전에 여유가 있는 파트너를 여기서 확인하세요. 한도는 '기준 관리'에서 파트너별로 바꿀 수 있어요. 진행 중 = 동의하고 아직 최종본을 넘기지 않은 배정서."}),
    R.length?el("div",{className:"mtw"},[el("table",{className:"mt flt"},[el("thead",{},[el("tr",{},["파트너","진행 중","동의 대기","한도","부하","가장 빠른 마감","마감 지남","상태","진행 중인 배정서"].map(t=>el("th",{textContent:t})))]),
      el("tbody",{},R.map(r=>{const pct=r.cap?Math.round(r.act/r.cap*100):r.act?999:0,stt=r.act>r.cap?["late","한도 초과"]:r.act===r.cap&&r.cap>0?["","가득"]:["","여유 "+(r.cap-r.act)+"건"];
        return el("tr",{},[td(pname(r.e)),td(r.act+"건"),td(r.pend+"건"),td(r.cap+"건"),el("td",{},[el("div",{className:"ldb"},[el("i",{style:"width:"+Math.min(100,pct)+"%"+(pct>100?";background:#c0392b":"")})]),el("small",{textContent:pct+"%"})]),td(r.due?dchip(r.due):"-"),el("td",{className:r.late?"late":"",textContent:r.late+"건"}),el("td",{className:stt[0]},[el("b",{textContent:stt[1]})]),el("td",{style:"white-space:normal",textContent:r.list||"-"})])}))])]):el("p",{className:"note",textContent:"진행 중인 배정서가 없어요."}));
  return w}
function config(){const w=el("div");
  const rows=OPS.cfg.map(c=>{const i=inp("number",String(c.target_days),"");i.min=0;i.max=365;i.step=c.proc==="cap"?1:0.5;i.style.width="90px";const b=el("button",{type:"button",className:"btn small",textContent:"저장"});
    b.onclick=async()=>{const v=Number(i.value);if(!(v>=0))return alert("0 이상의 숫자를 넣어 주세요.");const {error}=await db.rpc("erp_cfg_set",{p_proc:c.proc,p_days:v});if(error)return alert("저장하지 못했어요: "+error.message);toast("기준을 바꿨어요");load()};
    return el("tr",{},[td(c.label),el("td",{},[i," ",c.proc==="cap"?"건":"일"]),el("td",{},[b])])});
  const ppl=OPS.people.filter(p=>OPS.wos.some(o=>o.who===p.email)||OPS.caps[p.email]!=null||!["경영지원부","경영지원팀"].includes(p.team)).sort((a,b)=>a.name.localeCompare(b.name));
  const prow=ppl.map(p=>{const has=OPS.caps[p.email]!=null,i=inp("number",has?String(OPS.caps[p.email]):"","기본 "+capDef());i.min=0;i.max=50;i.style.width="90px";const b=el("button",{type:"button",className:"btn small",textContent:"저장"});
    b.onclick=async()=>{const v=i.value===""?null:Math.floor(Number(i.value));if(v!==null&&!(v>=0&&v<=50))return alert("0~50 사이로 넣어 주세요.");const {error}=await db.rpc("erp_cap_set",{p_email:p.email,p_max:v});if(error)return alert("저장하지 못했어요: "+error.message);toast(v===null?"기본 한도로 돌렸어요":"한도를 바꿨어요");load()};
    return el("tr",{},[td(p.name),td(p.team||""),el("td",{},[i," 건"]),el("td",{},[b])])});
  w.append(el("p",{className:"ehint",textContent:"공정 분석과 투입 계획이 쓰는 기준이에요. 공정별 기준 일수를 넘긴 Lot은 빨갛게 표시되고, 파트너가 한도보다 많이 맡으면 '한도 초과'로 나와요. 대표만 바꿀 수 있고, 바꾼 내용은 변경 기록에 남아요."}),
    el("h3",{textContent:"공정별 기준 리드타임"}),el("div",{className:"mtw"},[el("table",{className:"mt"},[el("thead",{},[el("tr",{},["공정","기준",""].map(t=>el("th",{textContent:t})))]),el("tbody",{},rows)])]),
    el("h3",{textContent:"파트너별 동시 작업 한도",style:"margin-top:24px"}),el("p",{className:"note",textContent:"비워 두고 저장하면 기본 한도("+capDef()+"건)를 써요."}),el("div",{className:"mtw"},[el("table",{className:"mt"},[el("thead",{},[el("tr",{},["파트너","팀","한도",""].map(t=>el("th",{textContent:t})))]),el("tbody",{},prow)])]));
  return w}

/* ── 이번 달 한눈에 ── */
function summary(){const L=LG.filter(r=>ym(r.d)===month),sIn=L.filter(r=>r.kind==="in").reduce((s,r)=>s+r.amount,0),sOut=L.filter(r=>r.kind==="out").reduce((s,r)=>s+r.amount,0);
  const live=PO.filter(p=>!p.cancelled),due=live.filter(p=>!p.paid_on&&ym(p.due_on)===month),late=live.filter(p=>!p.paid_on&&p.due_on&&p.due_on<today());
  const paidPrev=live.filter(p=>p.paid_on&&ym(p.paid_on)===shift(month,-1)),taxPrev=paidPrev.reduce((s,p)=>s+p.tax,0);
  const waitCust=live.filter(p=>!p.customer_paid_on);
  const dueOf=o=>Math.max(0,o.status==="deposit"?(o.deposit||0)-(o.paid_amount||0):o.status==="shipped"?(o.total||0)-(o.paid_amount||0):0),dueNow=SO.filter(o=>dueOf(o)>0),
    later=SO.filter(o=>o.status==="working").reduce((s,o)=>s+Math.max(0,(o.total||0)-(o.paid_amount||0)),0);
  const card=(cls,t,v,s)=>el("div",{className:"card "+cls},[el("small",{textContent:t}),el("b",{textContent:v}),...(s?[el("i",{textContent:s})]:[])]);
  const w=el("div",{},[el("div",{className:"cards"},[
    card("in","들어온 돈",won(sIn),L.filter(r=>r.kind==="in").length+"건"),
    card("out","나간 돈",won(sOut),L.filter(r=>r.kind==="out").length+"건"),
    card("","남은 돈 (들어온 돈 − 나간 돈)",won(sIn-sOut),"세금 계산 전 금액이에요"),
    card("warn","이번 달 10일까지 지급할 돈",won(due.reduce((s,p)=>s+p.net,0)),due.length+"건 · 실지급액 기준"+(late.length?" · 날짜 지난 미지급 "+late.length+"건":"")),
    card("warn","이번 달 10일까지 신고할 원천세",won(taxPrev),"지난달("+Number(shift(month,-1).slice(5))+"월)에 지급한 "+paidPrev.length+"건의 3.3% · 홈택스 원천세 신고"),
    card("","고객 입금 기다리는 작업",waitCust.length+"건",won(waitCust.reduce((s,p)=>s+p.gross,0))+" (작업비 합계)"),
    card("in","손님에게 지금 받을 돈",won(dueNow.reduce((s,o)=>s+dueOf(o),0)),dueNow.length+"건 (착수금 · 납품 뒤 잔금)"+(later?" · 제작 중 주문의 잔금 "+won(later)+"은 납품 뒤":"")),
    ...(unposted().length?[card("warn","장부에 안 적힌 스토어 입금 · 환불",unposted().length+"건","'장부' 탭 › '스토어 입금 · 환불 가져오기'를 눌러 주세요")]:[])])]);
  /* 원천징수 신고 자료: 지난달 지급분을 표로 만들어 문서 보관함에 5년 보존으로 넣어요 (주민등록번호는 넣지 않아요) */
  if(mgmt&&window.RIFVAULT){const pm=shift(month,-1),wb=el("button",{type:"button",className:"btn ghost",textContent:""+Number(pm.slice(5))+"월 지급분 원천징수 자료를 문서 보관함에 저장"});
    wb.onclick=async()=>{if(!paidPrev.length)return alert(Number(pm.slice(5))+"월에 지급 완료한 건이 없어요.");if(!confirm(pm+" 지급분 "+paidPrev.length+"건의 원천징수 자료를 문서 보관함에 저장할까요?\n5년 보존으로 저장되며, 같은 달 자료가 이미 있으면 개정판으로 올라가요."))return;
      const qv=v=>{const t=String(v==null?"":v);return /[",\n]/.test(t)?'"'+t.replace(/"/g,'""')+'"':t},it=p=>Math.floor(p.gross*0.03),rowsW=[...paidPrev].sort((a,b)=>String(a.paid_on).localeCompare(String(b.paid_on))).map(p=>[p.paid_on,p.worker_name||name(p.worker_email,""),p.worker_email||"",p.title,p.gross,p.tax?it(p):0,p.tax?p.tax-it(p):0,p.tax,p.net,p.tax?"사업소득 3.3% 원천징수":"원천징수 없음 (세금계산서 등)"]);
      const sum=k=>paidPrev.reduce((t,p)=>t+(p[k]||0),0),txt="\ufeff"+[["리후 스튜디오 원천징수 신고 자료",pm+" 지급분","작성 "+today()],[],["지급일","소득자","이메일","작업","지급액(세전)","소득세","지방소득세","원천세 합계","실지급액","구분"],...rowsW,[],["합계",paidPrev.length+"건","","",sum("gross"),"","",sum("tax"),sum("net"),""],[],["※ 주민등록번호는 이 자료에 넣지 않습니다. 신고할 때 정산용 서식에서 확인합니다."]].map(r=>r.map(qv).join(",")).join("\r\n");
      wb.disabled=true;try{const r=await RIFVAULT.put({blob:new Blob([txt],{type:"text/csv;charset=utf-8"}),filename:"RIF_원천징수_"+pm+".csv",title:"원천징수 신고 자료 "+pm+" 지급분",note:paidPrev.length+"건 · 원천세 "+won(sum("tax")),kind:"tax",visibility:"mgmt",keep_years:5,ref_type:"withholding",ref_id:pm});toast("문서 보관함에 저장했어요 · "+r.doc_no)}catch(er){alert("저장하지 못했어요: "+er.message)}wb.disabled=false};
    w.append(el("div",{className:"ebar"},[wb]))}
  const up=live.filter(p=>!p.paid_on).sort((a,b)=>String(a.due_on||"9").localeCompare(String(b.due_on||"9"))).slice(0,8);
  w.append(el("h3",{textContent:"다가오는 지급"}),up.length?poTable(up,false):el("p",{className:"note",textContent:"지급할 작업이 없어요. '프리랜서 지급'에서 추가하거나 작업 배정서에서 가져올 수 있어요."}));
  return w}

/* ── 프리랜서 지급 ── */
function poTable(rows,act){const tb=el("tbody");
  rows.forEach(p=>{const [st,c]=stOf(p),tr=el("tr");
    tr.append(td(name(p.worker_email,p.worker_name)),el("td",{className:"wd",textContent:p.title,title:p.title+(p.memo?"\n"+p.memo:"")}),td(won(p.gross),"n hm"),td(won(p.tax),"n hm"),td(won(p.net),"n"),td(p.customer_paid_on||"-","hm"),td(p.paid_on||p.due_on||"-"),el("td",{},[el("span",{className:"st "+c,textContent:st})]));
    if(act){const a=el("div",{className:"act"});
      if(!p.cancelled&&!p.customer_paid_on)a.append(btn("고객 입금 확인",()=>setDate(p,"customer_paid_on","고객이 돈을 낸 날짜를 적어 주세요 (예: "+today()+")\n지급 예정일은 그다음 달 10일로 정해져요.")));
      if(!p.cancelled&&p.customer_paid_on&&!p.paid_on)a.append(btn("지급 완료",()=>setDate(p,"paid_on",name(p.worker_email,p.worker_name)+"님께 "+won(p.net)+"을 보낸 날짜를 적어 주세요\n장부에 외주비 지출이 자동으로 기록돼요.")));
      if(p.paid_on)a.append(btn("지급 취소",async()=>{if(!confirm("지급 완료를 되돌릴까요?\n장부에 자동으로 적힌 지출 줄도 함께 지워져요."))return;await upd(p,{paid_on:null})}));
      a.append(btn("수정",()=>poForm(p)));
      if(!p.paid_on)a.append(btn("삭제",async()=>{if(!confirm("'"+p.title+"' 지급 건을 삭제할까요? 되돌릴 수 없어요."))return;const {error}=await db.from("erp_payouts").delete().eq("id",p.id);if(error)return alert("삭제하지 못했어요: "+error.message);toast("삭제했어요");load()},"danger"));
      tr.append(el("td",{className:"ac"},[a]))}
    tb.append(tr)});
  const th=["작업자","작업","작업비","원천세 3.3%","실지급","고객 입금일","지급(예정)일","상태",...(act?[""]:[])].map((t,i)=>el("th",{className:[2,3,5].includes(i)?"hm":"",textContent:t}));
  const tot=rows.filter(p=>!p.cancelled);
  return el("div",{},[el("div",{className:"tbw"},[el("table",{className:"jt"},[el("thead",{},[el("tr",{},th)]),tb,el("tfoot",{},[el("tr",{},[td("합계"),td(tot.length+"건"),td(won(tot.reduce((s,p)=>s+p.gross,0)),"n hm"),td(won(tot.reduce((s,p)=>s+p.tax,0)),"n hm"),td(won(tot.reduce((s,p)=>s+p.net,0)),"n"),td("","hm"),td(""),td(""),...(act?[td("")]:[])])])])]),el("p",{className:"msum",textContent:"합계 "+tot.length+"건 · 실지급 "+won(tot.reduce((s,p)=>s+p.net,0))+" (원천세 "+won(tot.reduce((s,p)=>s+p.tax,0))+")"})])}
const btn=(t,f,c)=>{const b=el("button",{type:"button",className:"btn small"+(c?" "+c:""),textContent:t});b.onclick=f;b.style.marginRight="4px";return b};
async function upd(p,patch){const {error}=await db.from("erp_payouts").update(patch).eq("id",p.id);if(error)return alert("저장하지 못했어요: "+error.message);toast("저장했어요 ✓");load()}
async function setDate(p,k,q){const v=(prompt(q,today())||"").trim();if(!v)return;if(!/^\d{4}-\d{2}-\d{2}$/.test(v)||isNaN(new Date(v)))return alert("날짜는 2026-12-03 처럼 적어 주세요.");await upd(p,{[k]:v})}
let formHost=null;
function poForm(p){p=p||{};const f=el("div",{className:"ef"});
  const who=sel([["","작업자 고르기"],...DIR.map(r=>[r.email.toLowerCase(),(r.nickname||r.name)+" · "+r.email])],p.worker_email||"");
  if(p.worker_email&&!DIR.some(r=>r.email.toLowerCase()===p.worker_email))who.append(el("option",{value:p.worker_email,textContent:p.worker_email}));
  if(p.worker_email)who.value=p.worker_email;
  const t=inp("text",p.title||"","예: 12월 커버곡 믹싱"),g=inp("number",p.gross!=null?p.gross:"","작업비 (원)"),cp=inp("date",p.customer_paid_on||""),pd=inp("date",p.paid_on||""),m=inp("text",p.memo||"","메모 (선택)");
  g.min=0;g.step=1000;g.inputMode="numeric";
  const lk=el("div",{className:"lock"}),calc=()=>{const a=Math.max(0,Math.floor(Number(g.value)||0));lk.textContent="원천세 "+won(wh(a))+" · 실지급 "+won(a-wh(a))};g.oninput=calc;calc();
  const save=el("button",{type:"button",className:"btn",textContent:p.id?"저장":"지급 건 추가"}),cx=el("button",{type:"button",className:"btn ghost",textContent:"닫기"});
  cx.onclick=()=>{f.remove();formHost=null};
  save.onclick=async()=>{const a=Math.floor(Number(g.value));if(!who.value)return alert("작업자를 골라 주세요.");if(!t.value.trim())return alert("작업 이름을 적어 주세요.");if(!(a>0))return alert("작업비를 적어 주세요.");
    if(pd.value&&!cp.value)return alert("지급 완료일을 넣으려면 고객 입금일도 넣어 주세요.");
    const r=DIR.find(x=>x.email.toLowerCase()===who.value),row={worker_email:who.value,worker_name:r?(r.nickname||r.name):"",title:t.value.trim(),gross:a,customer_paid_on:cp.value||null,paid_on:pd.value||null,memo:m.value.trim()};
    save.disabled=true;const q=p.id?db.from("erp_payouts").update(row).eq("id",p.id):db.from("erp_payouts").insert(row);const {error}=await q;save.disabled=false;
    if(error)return alert("저장하지 못했어요: "+error.message);toast(p.id?"저장했어요 ✓":"지급 건을 추가했어요 ✓");formHost=null;load()};
  f.append(lab("작업자",who),lab("작업",t,"wide"),lab("작업비 (세전, 원)",g),lab("자동 계산 (바꿀 수 없어요)",lk),lab("고객 입금일 (선택)",cp),lab("지급 완료일 (선택)",pd),lab("메모",m,"wide"),el("div",{className:"row"},[cx,save]));
  const host=$("erpform");if(host){host.replaceChildren(f);formHost=f;f.scrollIntoView({block:"nearest"});who.focus()}}
function payouts(){const w=el("div");
  const add=el("button",{type:"button",className:"btn",textContent:"+ 지급 건 추가"});add.onclick=()=>poForm();
  const imp=el("button",{type:"button",className:"btn ghost",textContent:"작업 배정서에서 가져오기"});imp.onclick=importWO;
  const flt=sel([["open","지급 안 한 것"],["all","전체"],["done","지급 완료"]],w.dataset.f||"open");
  const list=el("div");const show=()=>{const v=flt.value,rows=PO.filter(p=>v==="all"?true:v==="done"?!!p.paid_on:!p.paid_on&&!p.cancelled);list.replaceChildren(rows.length?poTable(rows,true):el("p",{className:"note",textContent:"해당하는 지급 건이 없어요."}))};flt.onchange=show;show();
  w.append(el("p",{className:"ehint",textContent:"작업비(세전)만 적으면 원천세 3.3%와 실지급액은 자동으로 계산돼요. 고객이 돈을 내면 '고객 입금 확인'을 누르세요. 지급일은 그다음 달 10일로 정해져요. 돈을 보낸 뒤 '지급 완료'를 누르면 장부에 외주비 지출이 자동으로 기록돼요. 작업자는 인트라넷 '정산' 탭에서 자기 것만 볼 수 있어요."}),
    el("div",{className:"ebar"},[add,imp,el("span",{className:"sp"}),flt]),el("div",{id:"erpform"}),list);return w}
async function importWO(){const {data,error}=await db.rpc("wo_list");if(error)return alert("배정서를 불러오지 못했어요: "+error.message);
  const have=new Set(PO.map(p=>p.work_order_id).filter(Boolean)),gross=o=>o.status==="stopped"?Math.round((o.amount||0)*(+o.stage||0)/100):(o.amount||0),rows=(data||[]).filter(o=>["accepted","done","stopped"].includes(o.status)&&!have.has(o.id)&&gross(o)>0);
  if(!rows.length)return alert("가져올 배정서가 없어요.\n작업자가 '동의'한 배정서만 가져올 수 있어요. (이미 가져온 건 빼고)");
  if(!confirm("동의한 작업 배정서 "+rows.length+"건을 지급 목록에 추가할까요?\n"+rows.slice(0,8).map(o=>"· "+name(o.assignee_email)+" — "+o.title+" "+won(gross(o))+(o.status==="stopped"?" (중도 종료 · 킬피 "+o.stage+"%)":"")).join("\n")))return;
  const ins=rows.map(o=>({worker_email:o.assignee_email,worker_name:name(o.assignee_email),title:(o.no?o.no+" ":"")+o.title+(o.status==="stopped"?" (중도 종료 · 킬피 "+o.stage+"%)":""),gross:gross(o),memo:o.status==="stopped"?"중도 종료 · 킬피 "+o.stage+"%":"",work_order_id:o.id}));
  const {error:e2}=await db.from("erp_payouts").insert(ins);if(e2)return alert("가져오지 못했어요: "+e2.message);toast(rows.length+"건을 가져왔어요 ✓");load()}

/* ── 장부 ── */
function ledger(){const w=el("div"),L=LG.filter(r=>ym(r.d)===month);
  const add=el("button",{type:"button",className:"btn",textContent:"+ 한 줄 적기"});add.onclick=()=>lgForm();
  const imp=el("button",{type:"button",className:"btn ghost",textContent:"스토어 입금 · 환불 가져오기"});imp.onclick=importStore;
  const csvM=el("button",{type:"button",className:"btn ghost",textContent:"이 달 내려받기 (엑셀)"});csvM.onclick=()=>csv(L,"RIF_장부_"+month);
  const csvY=el("button",{type:"button",className:"btn ghost",textContent:month.slice(0,4)+"년 전체 내려받기"});csvY.onclick=()=>csv(LG.filter(r=>String(r.d).startsWith(month.slice(0,4))),"RIF_장부_"+month.slice(0,4));
  const tb=el("tbody");
  L.forEach(r=>{const tr=el("tr");tr.append(td(r.d),el("td",{className:r.kind==="in"?"kin":"kout",textContent:r.kind==="in"?"수입":"지출"}),td(r.cat),el("td",{className:"hm",textContent:r.party}),td(won(r.amount),"n"),el("td",{className:"hm",textContent:r.evidence}),el("td",{className:"wd hm",textContent:r.memo,title:r.memo}));
    const a=el("div",{className:"act"});
    if(r.ref_type==="payout")a.append(el("span",{className:"note",textContent:"지급에서 자동"}));
    else{a.append(btn("수정",()=>lgForm(r)),btn("삭제",async()=>{if(!confirm(r.d+" "+r.cat+" "+won(r.amount)+" 줄을 삭제할까요? 되돌릴 수 없어요."))return;const {error}=await db.from("erp_ledger").delete().eq("id",r.id);if(error)return alert("삭제하지 못했어요: "+error.message);toast("삭제했어요");load()},"danger"))}
    tr.append(el("td",{className:"ac"},[a]));tb.append(tr)});
  const sIn=L.filter(r=>r.kind==="in").reduce((s,r)=>s+r.amount,0),sOut=L.filter(r=>r.kind==="out").reduce((s,r)=>s+r.amount,0);
  w.append(el("p",{className:"ehint",textContent:"들어오고 나간 돈을 한 줄씩 적어요. 증빙(세금계산서 · 카드 · 현금영수증 등)을 같이 적어 두면 세무사님께 넘길 때 편해요. '내려받기'는 엑셀에서 바로 열리는 파일(CSV)이에요. 프리랜서 지급은 '지급 완료'를 누르면 여기에 자동으로 적혀요."}),
    el("div",{className:"ebar"},[add,imp,el("span",{className:"sp"}),csvM,csvY]),el("div",{id:"erpform"}),
    L.length?el("div",{},[el("div",{className:"tbw"},[el("table",{className:"jt"},[el("thead",{},[el("tr",{},["날짜","구분","항목","거래처","금액","증빙","메모",""].map((t,i)=>el("th",{className:[3,5,6].includes(i)?"hm":"",textContent:t})))]),tb,
      el("tfoot",{},[el("tr",{},[td("합계"),td(""),td("수입 "+won(sIn)),td("","hm"),td("지출 "+won(sOut),"n"),td("","hm"),td("남은 돈 "+won(sIn-sOut),"hm"),td("")])])])]),el("p",{className:"msum",textContent:"수입 "+won(sIn)+" · 지출 "+won(sOut)+" · 남은 돈 "+won(sIn-sOut)})]):el("p",{className:"note",textContent:mname(month)+"에는 적힌 내용이 없어요. '+ 한 줄 적기'로 시작해 보세요."}));
  return w}
function lgForm(r){r=r||{kind:"out",d:today()};const f=el("div",{className:"ef"});
  const d=inp("date",r.d),k=sel([["out","지출 (나간 돈)"],["in","수입 (들어온 돈)"]],r.kind),c=el("select"),a=inp("number",r.amount!=null?r.amount:"","금액 (원)"),p=inp("text",r.party||"","거래처 · 받는 곳"),ev=sel(EVID,r.evidence||"계좌이체"),m=inp("text",r.memo||"","메모 (선택)");
  a.min=0;a.inputMode="numeric";
  const fill=()=>{const list=k.value==="in"?CAT_IN:CAT_OUT,cur=r.cat&&list.includes(r.cat)?r.cat:c.value;c.replaceChildren(...list.map(x=>el("option",{value:x,textContent:x})));if(list.includes(cur))c.value=cur;else if(r.cat&&r.kind===k.value){c.append(el("option",{value:r.cat,textContent:r.cat}));c.value=r.cat}};k.onchange=fill;fill();
  const save=el("button",{type:"button",className:"btn",textContent:r.id?"저장":"적기"}),cx=el("button",{type:"button",className:"btn ghost",textContent:"닫기"});cx.onclick=()=>f.remove();
  save.onclick=async()=>{const n=Math.floor(Number(a.value));if(!d.value)return alert("날짜를 넣어 주세요.");if(!(n>0))return alert("금액을 적어 주세요.");
    const row={d:d.value,kind:k.value,cat:c.value,amount:n,party:p.value.trim(),evidence:ev.value,memo:m.value.trim()};save.disabled=true;
    const {error}=r.id?await db.from("erp_ledger").update(row).eq("id",r.id):await db.from("erp_ledger").insert(row);save.disabled=false;
    if(error)return alert("저장하지 못했어요: "+error.message);month=ym(d.value);toast("장부에 적었어요 ✓");load()};
  f.append(lab("날짜",d),lab("구분",k),lab("항목",c),lab("금액 (원)",a),lab("거래처",p),lab("증빙",ev),lab("메모",m,"wide"),el("div",{className:"row"},[cx,save]));
  const host=$("erpform");if(host){host.replaceChildren(f);f.scrollIntoView({block:"nearest"});a.focus()}}
/* 장부에 아직 안 적힌 스토어 입금 · 환불 (예전에 주문 단위로 적은 주문은 겹치지 않게 건너뛰어요) */
function unposted(){const have=new Set(LG.filter(r=>r.ref_type==="store_payment").map(r=>String(r.ref_id))),old=new Set(LG.filter(r=>r.ref_type==="store_order").map(r=>r.ref_id));
  return SP.filter(p=>(p.krw_amount||0)>0&&!have.has(String(p.id))&&!old.has(p.order_id))}
/* 스토어에서 실제로 들어온 돈(착수금 · 잔금)과 나간 돈(환불)을 한 건씩 장부에 적어요 — 받은 날 기준 */
async function importStore(){const rows=unposted();
  if(!rows.length)return alert("가져올 입금 · 환불이 없어요.\n스토어 주문에서 '결제 확인 기록'이나 '환불 기록'을 하면 여기로 가져올 수 있어요. (이미 가져온 건 빼고)");
  const ord=id=>SO.find(o=>o.id===id)||{},day=s=>new Date(s).toLocaleDateString("sv-SE",{timeZone:"Asia/Seoul"});
  const sIn=rows.filter(p=>p.status!=="refund"),sOut=rows.filter(p=>p.status==="refund");
  if(!confirm("스토어 입금 "+sIn.length+"건("+won(sIn.reduce((s,p)=>s+p.krw_amount,0))+")"+(sOut.length?"과 환불 "+sOut.length+"건("+won(sOut.reduce((s,p)=>s+p.krw_amount,0))+")":"")+"을 장부에 적을까요?\n받은 날 · 환불한 날 기준으로 한 건씩 적어요."))return;
  const ins=rows.map(p=>{const o=ord(p.order_id),rf=p.status==="refund";return {d:day(p.created_at),kind:rf?"out":"in",cat:rf?"스토어 환불":"스토어 매출",amount:p.krw_amount,party:o.name||"",
    evidence:p.method==="paypal"?"카드":"계좌이체",memo:"주문 "+(o.no||"")+(rf?" · 환불":""),ref_type:"store_payment",ref_id:String(p.id)}});
  const {error:e2}=await db.from("erp_ledger").insert(ins);if(e2)return alert("가져오지 못했어요: "+e2.message);toast(rows.length+"건을 적었어요 ✓");load()}
function csv(rows,fn){if(!rows.length)return alert("내려받을 내용이 없어요.");
  const q=v=>{const s=String(v==null?"":v);return /[",\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s};
  const head=["날짜","구분","항목","거래처","수입","지출","증빙","메모"],body=[...rows].sort((a,b)=>String(a.d).localeCompare(String(b.d))).map(r=>[r.d,r.kind==="in"?"수입":"지출",r.cat,r.party,r.kind==="in"?r.amount:"",r.kind==="out"?r.amount:"",r.evidence,r.memo]);
  const sIn=rows.filter(r=>r.kind==="in").reduce((s,r)=>s+r.amount,0),sOut=rows.filter(r=>r.kind==="out").reduce((s,r)=>s+r.amount,0);
  const txt="﻿"+[head,...body,[],["합계","","","",sIn,sOut,"",""]].map(r=>r.map(q).join(",")).join("\r\n");
  const u=URL.createObjectURL(new Blob([txt],{type:"text/csv;charset=utf-8"})),a=el("a",{href:u,download:fn+".csv"});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2000)}

/* ── 내 정산 (작업자) ── */
function mine(){const rows=PO.filter(p=>p.worker_email===me()&&!p.cancelled),y=today().slice(0,4),yr=rows.filter(p=>p.paid_on&&p.paid_on.startsWith(y));
  const card=(t,v,s)=>el("div",{className:"card"},[el("small",{textContent:t}),el("b",{textContent:v}),...(s?[el("i",{textContent:s})]:[])]);
  const soon=rows.filter(p=>!p.paid_on);
  const tb=el("tbody");rows.forEach(p=>{const [st,c]=stOf(p);tb.append(el("tr",{},[el("td",{className:"wd",textContent:p.title}),td(won(p.gross),"n hm"),td(won(p.tax),"n hm"),td(won(p.net),"n"),td(p.paid_on||p.due_on||"-"),el("td",{},[el("span",{className:"st "+c,textContent:st})])]))});
  return el("div",{},[el("p",{className:"ehint",textContent:"회사가 나에게 줄 돈과 이미 받은 돈이에요. 실지급액은 작업비에서 원천세 3.3%(소득세 3% + 지방소득세 0.3%)를 뺀 금액이에요. 지급일은 고객이 돈을 낸 다음 달 10일이에요. 숫자가 다르면 경영지원팀에 말씀해 주세요."}),
    el("div",{className:"cards"},[card("받을 돈",won(soon.reduce((s,p)=>s+p.net,0)),soon.length+"건 · 실지급액"),card(y+"년에 받은 돈",won(yr.reduce((s,p)=>s+p.net,0)),"원천세 "+won(yr.reduce((s,p)=>s+p.tax,0))+" 뗀 금액")]),
    rows.length?el("div",{className:"tbw"},[el("table",{className:"jt"},[el("thead",{},[el("tr",{},["작업","작업비","원천세","실지급","지급(예정)일","상태"].map((t,i)=>el("th",{className:[1,2].includes(i)?"hm":"",textContent:t})))]),tb])]):el("p",{className:"note",textContent:"아직 정산할 작업이 없어요."})])}

function start(){const tb=document.querySelector('#tabs button[data-t="m"]');if(tb)tb.addEventListener("click",load)}
start();
return {load,reset(){mgmt=null;PO=[];LG=[];DIR=[];view="flow";FL={lots:[],loose:[],mine:[]}}};
})();
