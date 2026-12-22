/* 인트라넷 › 작업·단가
   - 패키지 단가표: 대표가 게시하면 버전 기록이 남아요. 작업자는 자기 몫(지급액)을 확인해요.
   - 작업 배정서: 구두로 정한 작업을 대표가 배정서로 올리면, 작업자가 내용을 확인하고 이름을 넣어 "동의"해요.
     동의하면 그 시각·이름·내용 지문(sha256)이 서버에 남고, 이후에는 내용을 바꿀 수 없어요 (서버 트리거로 막아요).
   - 모든 저장·동의는 서버 함수(pkg_save · wo_offer · wo_accept · wo_decline · wo_set)로만 해요. */
window.RIFWORK=(()=>{
const $=id=>document.getElementById(id);
const won=n=>n==null||n===""?"-":Number(n).toLocaleString("ko-KR")+"원";
const wh=a=>{const t=Math.floor(a*0.03);return t+Math.floor(t*0.1)};
const ST={offered:["결재 완료 · 동의 대기","wt"],accepted:["동의함 · 계약 성립","on"],declined:["거절","x"],cancelled:["취소","x"],done:["완료","x"],stopped:["중도 종료 · 킬피 정산","x"]};
const dt=s=>s?new Date(s).toLocaleString("ko-KR",{year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit"}):"";
let pk=null,orders=[],dir=[],view="o",edit=false,started=false,realBoss=false,asWho="",calM="",calSel="";
const me=()=>((window.RIFAPP&&RIFAPP.me)||"").toLowerCase();
const css=`#pk .wkbar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0 0 14px}
#pk .wkbar .sp{flex:1}#pk .seg button{padding:7px 14px;border:1px solid var(--ln2);background:var(--bg);color:var(--fg);border-radius:99px;font:inherit;font-size:14px;cursor:pointer}
#pk .seg button[aria-pressed=true]{background:var(--ac);border-color:var(--ac);color:#fff}
#pk .wkhint{font-size:13px;color:var(--mut);margin:0 0 14px;line-height:1.6;padding:10px 14px;border:1px dashed var(--ln2);border-radius:12px}
#pk .stb{display:inline-block;padding:2px 10px;border-radius:99px;font-size:12px;font-weight:700;background:var(--hv)}
#pk .stb.wt{background:#e8a33a2e;color:#b8741a}#pk .stb.on{background:#2fa36b22;color:#1f7a4f}#pk .stb.x{color:var(--mut)}
#pk .pgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:14px}
#pk .pcard{border:1px solid var(--ln);border-radius:16px;padding:16px 18px;background:var(--bg)}
#pk .pcard h3{margin:0;font-size:17px}#pk .pcard .pd{color:var(--mut);font-size:13px;margin:2px 0 10px}
#pk .pcard table{width:100%;border-collapse:collapse;font-size:13px}#pk .pcard td{padding:6px 4px;border-top:1px solid var(--ln);vertical-align:top}
#pk .pcard td.a{text-align:right;white-space:nowrap}#pk .pcard tr.mine td{background:color-mix(in srgb,var(--ac) 12%,transparent);font-weight:700}
#pk .pcard .pf{display:flex;justify-content:space-between;font-size:13px;margin-top:8px;padding-top:8px;border-top:2px solid var(--ln2)}
#pk .pcard .pf b.ok{color:#1f7a4f}#pk .pcard .pf b.no{color:#c0392b}
#pk .ped input{width:100%;box-sizing:border-box;padding:5px 8px;font-size:13px;border:1px solid var(--ln2);border-radius:8px;background:var(--bg);color:var(--fg)}
#pk .ped .num{text-align:right}#pk .ped .row3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px}
#pk .ped .row4{display:grid;grid-template-columns:1fr 2fr 110px 1fr;gap:8px}#pk .lk{display:block;box-sizing:border-box;padding:8px 10px;border:1px dashed var(--ln);border-radius:10px;background:color-mix(in srgb,var(--mut) 8%,transparent);text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap;min-height:38px}
#pk .c7 .lk{font-weight:700}#pk .c8 .lk{color:var(--ac,#7c5cd6);font-weight:700}#pk td.net{color:var(--mut);font-size:12px;white-space:nowrap}
#pk .lrows{margin-top:6px}#pk .lrow{display:grid;grid-template-columns:70px 110px 1fr 1fr 110px 92px 92px 104px 36px;gap:6px;align-items:end;padding:8px 0;border-top:1px solid var(--ln)}
#pk .lf{display:flex;flex-direction:column;gap:3px;min-width:0}#pk .lf span{font-size:11px;color:var(--mut)}#pk .lrow .lx{padding:6px 0;min-width:0}
@media(max-width:700px){#pk .ped input{font-size:16px;padding:9px 10px}#pk .ped .row3{grid-template-columns:1fr 1fr}#pk .ped .row3>:first-child{grid-column:1/-1}
#pk .ped .row4{grid-template-columns:1fr 1fr}#pk .lrow{grid-template-columns:1fr 1fr 44px;gap:8px}#pk .lrow .c3,#pk .lrow .c4,#pk .lrow .c5{grid-column:1/-1}#pk .lrow .c6{grid-column:1/2}#pk .lrow .c7{grid-column:2/-1}#pk .lrow .c8{grid-column:1/-1}#pk .lrow .lx{grid-row:1;grid-column:3;align-self:end;height:42px}
#pk .ped .wkbar{flex-wrap:wrap}}
.wodoc{font-size:14px;line-height:1.7}.wodoc h2{margin:0 0 2px}.wodoc .sub{color:var(--mut);font-size:13px;margin:0 0 14px}
.wodoc dl{display:grid;grid-template-columns:auto 1fr;gap:6px 16px;margin:0 0 14px}.wodoc dt{color:var(--mut)}.wodoc dd{margin:0;white-space:pre-wrap;overflow-wrap:anywhere}
.wodoc .terms{white-space:pre-wrap;font-size:12.5px;background:var(--hv);border-radius:12px;padding:12px 14px;max-height:220px;overflow:auto;margin:0 0 14px}
.wodoc .sign{border:2px solid var(--ac);border-radius:14px;padding:14px;display:grid;gap:10px}
.wodoc .sign label{display:flex;gap:8px;align-items:flex-start;font-size:13.5px}
.wodoc .rec{border:1px solid #2fa36b77;background:#2fa36b14;border-radius:14px;padding:12px 14px;font-size:13px}
.wodoc .acts{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}
.wof{display:grid;gap:10px}.wof label{display:grid;gap:4px;font-size:13px;color:var(--mut)}.wof .row2{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.wof .calc{font-size:13px;color:var(--mut)}
#pk .dd{display:inline-block;margin-left:6px;padding:1px 8px;border-radius:99px;font-size:11px;font-weight:700;background:#e8a33a2e;color:#b8741a}#pk .dd.late{background:#d6454522;color:#c0392b}
#pk .calh{margin:16px 0 6px;font-size:14px}#pk .calh.late{color:#c0392b}#pk .calr{display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center;padding:8px 2px;border-bottom:1px solid var(--ln);font-size:14px}#pk .calr b{min-width:78px}#pk .calr .dd{margin-left:0}#pk .calr .calt{font-size:12px;color:var(--mut);min-width:96px}#pk .calr small{color:var(--mut)}
#pk .calnav{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:4px 0 10px}#pk .calnav b{font-size:17px;min-width:118px;text-align:center}#pk .calnav button{min-width:38px;padding:7px 10px;border:1px solid var(--ln2);background:var(--bg);color:var(--fg);font:inherit;font-size:14px;cursor:pointer}#pk .calnav button:hover{background:var(--hv)}
#pk .calleg{display:flex;flex-wrap:wrap;gap:4px 14px;margin-left:auto;font-size:12px;color:var(--mut)}#pk .calleg i{display:inline-block;width:9px;height:9px;margin-right:5px;vertical-align:-1px}
#pk .calg{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));border-top:2px solid var(--rule,var(--fg));border-left:1px solid var(--ln)}
#pk .calg .wd{padding:6px 4px;font-size:12px;font-weight:700;text-align:center;color:var(--mut);border-right:1px solid var(--ln);border-bottom:1px solid var(--ln)}#pk .calg .wd.su,#pk .cald.su>b{color:#c0392b}#pk .calg .wd.sa,#pk .cald.sa>b{color:#2f6fd0}
#pk .cald{display:flex;flex-direction:column;align-items:stretch;gap:3px;min-width:0;min-height:86px;padding:5px 5px 6px;border:0;border-right:1px solid var(--ln);border-bottom:1px solid var(--ln);background:var(--bg);color:var(--fg);font:inherit;text-align:left;cursor:pointer}
#pk .cald.out{background:var(--hv);cursor:default}#pk .cald:not(.out):hover{background:var(--hv)}#pk .cald>b{font-size:13px;font-weight:600;line-height:1.5}
#pk .cald.today>b{align-self:flex-start;min-width:23px;padding:0 5px;background:var(--fg);color:var(--bg)!important;text-align:center}#pk .cald.sel{box-shadow:inset 0 0 0 2px var(--ac)}
#pk .cald .ce{display:block;padding:2px 5px;font-size:11.5px;line-height:1.35;word-break:break-all;border-left:3px solid var(--ac);background:var(--soft)}
#pk .cald .ce.c{border-left-color:#c0392b;background:#d6454518}#pk .cald .ce.n{border-left-color:#b8741a;background:#e8a33a22}#pk .cald .ce.late{border-left-color:#c0392b;background:#d6454518;color:#c0392b;font-weight:700}
#pk .cald .dots{display:none;flex-wrap:wrap;gap:3px}#pk .cald .dots i{width:8px;height:8px;background:var(--ac)}#pk .cald .dots i.c,#pk .cald .dots i.late{background:#c0392b}#pk .cald .dots i.n{background:#b8741a}
#pk .calleg i.o{background:var(--ac)}#pk .calleg i.c{background:#c0392b}#pk .calleg i.n{background:#b8741a}
#pk .calday{margin:14px 0 4px;padding:10px 12px;border:1px solid var(--ln2)}#pk .calday h3{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:0 0 4px;font-size:15px}#pk .calday h3 button{margin-left:auto;padding:4px 10px;border:1px solid var(--ln2);background:none;color:inherit;font:inherit;font-size:12px;cursor:pointer}
@media(max-width:640px){#pk .cald{min-height:54px;padding:4px 3px;align-items:center}#pk .cald>b{font-size:12.5px}#pk .cald .ce{display:none}#pk .cald .dots{display:flex;justify-content:center}#pk .calleg{margin-left:0;flex-basis:100%}#pk .calnav b{min-width:104px}}
#pk .pcf{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px 12px;align-items:end;margin:0 0 14px;padding:12px;border:1px solid var(--ln);border-radius:12px}
#pk .wksum{margin:0 0 10px;font-size:13px;color:var(--mut)}
.stg{border:2px solid var(--ac);border-radius:14px;padding:12px 14px;margin:0 0 14px;font-size:14px}.stgh{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:8px}.stgh small{color:var(--mut)}
.stgp{display:inline-block;padding:2px 10px;border-radius:99px;font-size:12px;font-weight:700;background:#e8a33a2e;color:#b8741a}.stgp.on{background:#2fa36b22;color:#1f7a4f}
.stgb{display:flex;flex-wrap:wrap;gap:6px}.stgn{margin:8px 0 0;font-size:12.5px;color:var(--mut);line-height:1.55}.stgl{margin-top:8px;font-size:12px;color:var(--mut);display:grid;gap:2px}.stgl:empty{display:none}
@media(max-width:700px){.stgb .mbtn{flex:1 1 100%;padding:11px 12px;font-size:15px}}`;
function shell(){
  if($("pk").dataset.ok)return;$("pk").dataset.ok=1;
  document.head.append(el("style",{textContent:css+DOCCSS}));
  const seg=el("div",{className:"seg"},[["o","작업 배정서"],["p","패키지 단가표"],["c","마감 달력"],["k","파트너 계약"]].map(([k,t])=>{const b=el("button",{type:"button",textContent:t});b.dataset.k=k;b.onclick=()=>{view=k;edit=false;draw()};return b}));
  $("pk").append(el("div",{className:"wkbar"},[seg,el("span",{className:"sp"}),el("button",{type:"button",className:"btn",id:"wknew",textContent:"＋ 작업 배정",hidden:true}),el("select",{id:"wkas",hidden:true,title:"크루 한 사람의 화면으로 보기 (보기만 해요)"}),el("button",{type:"button",className:"btn",id:"wkedit",textContent:"단가표 편집",hidden:true})]),
    el("p",{className:"wkhint",id:"wkhint"}),el("div",{id:"wkbody"}));
  $("wknew").onclick=offerForm;$("wkedit").onclick=()=>{edit=!edit;draw()};
  $("wkas").onchange=async e=>{asWho=e.target.value;edit=false;await load()};
}
async function load(){
  shell();
  const [a,b]=await Promise.all([asWho?db.rpc("pkg_view_as",{p_as:asWho}):db.rpc("pkg_view"),db.rpc("wo_list")]);
  if(!asWho&&a.data)realBoss=!!a.data.boss;
  /* 대표: '크루 화면으로 보기' — 그 사람에게 실제로 보이는 단가표를 그대로 보여 줘요 (서버가 같은 규칙으로 걸러요) */
  if(realBoss&&!$("wkas").options.length){if(!dir.length){const {data}=await db.rpc("staff_directory");dir=(data||[]).filter(r=>r.email)}
    $("wkas").replaceChildren(el("option",{value:"",textContent:"대표 화면 (전체)"}),...dir.filter(r=>r.email.toLowerCase()!==me()).map(r=>el("option",{value:r.email.toLowerCase(),textContent:""+(r.nickname||r.name)+" 화면으로 보기"})))}
  if(a.error||b.error){$("wkbody").replaceChildren(el("p",{className:"note err",textContent:"불러오지 못했어요: "+((a.error||b.error).message)}));return}
  pk=a.data||{boss:false,plans:[]};orders=b.data||[];
  if(pk.boss){const c=await db.from("partner_contracts").select("*");contracts=c.data||[];if(!dir.length){const {data}=await db.rpc("staff_directory");dir=(data||[]).filter(r=>r.email)}}
  badge();draw();
}
function badge(){const n=orders.filter(o=>o.status==="offered"&&o.assignee_email.toLowerCase()===me()).length,bd=$("kb");if(bd){bd.hidden=!n;bd.textContent=n}}
function draw(){
  if(view==="o"&&asWho){asWho="";load();return}
  const boss=pk&&pk.boss;
  document.querySelectorAll("#pk .seg button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.k===view)));
  $("wkas").hidden=!(realBoss&&view==="p");$("wkas").value=asWho;
  $("wknew").hidden=!(boss&&view==="o");$("wkedit").hidden=!(boss&&view==="p");$("wkedit").textContent=edit?"✕ 편집 취소":"단가표 편집";
  $("wkhint").textContent=view==="o"
    ?(boss?"'＋ 작업 배정'에서 배정서를 쓰고 서명(직인)해 결재를 올리면 파트너에게 가요. 결재 뒤에는 내용을 바꿀 수 없어요. 파트너가 동의 항목에 체크하고 서명하면 약정이 성립하고, 양쪽 서명이 담긴 PDF가 자동으로 보관돼요 (PDF 표시). 조건을 바꾸려면 새 배정서를 올려 주세요. 파트너가 고른 진행 단계는 여기와 스토어 주문의 파트별 정산에 바로 반영돼요."
          :"대표님이 결재한 작업 배정서가 올라와요. 내용(보수 · 마감 · 배분 · 킬피 · 공통 조건)을 확인하고, 동의 항목에 체크한 뒤 이름과 서명을 남기면 서명한 계약서와 같은 효력이 생겨요. 서명하면 PDF가 보관되고 언제든 내려받을 수 있어요. 다르면 '거절'하거나 대표님께 말해 주세요. 동의한 배정서를 열면 '진행 단계'를 고를 수 있어요. 결과물을 전달할 때마다 골라 주세요 (대표 화면에 바로 반영되고, 0%로는 되돌릴 수 없어요).")
    :"현재 게시된 패키지 단가표예요"+(pk&&pk.ver?" (게시 v"+pk.ver+" · "+dt(pk.published_at)+")":"")+". 게시할 때마다 버전 기록이 남아요. 실제 작업 조건은 작업 배정서에 동의할 때 확정돼요."+(boss?" 크루에게는 각자 맡은 항목과 금액만 보여요 (판매가 · 다른 사람 이름과 몫은 안 보여요). 오른쪽 위에서 크루 한 사람을 고르면 그 사람 화면을 그대로 볼 수 있어요.":asWho?" 지금은 '"+(($("wkas").selectedOptions[0]||{}).textContent||"").replace(/^| 화면으로 보기$/g,"")+"' 님에게 보이는 화면이에요. 다른 사람 이름 · 판매가 · 다른 사람 몫은 보이지 않아요.":" 내가 맡는 항목과 내 몫만 보여요.");
  const kb=document.querySelector('#pk .seg button[data-k="k"]');if(kb){kb.hidden=!boss;const n=contracts.filter(c=>{const d=cDay(c);return d!==null&&d<=(c.notice_days||0)}).length;kb.textContent="파트너 계약"+(n?" ("+n+")":"")}
  if(view==="k"&&!boss)view="o";
  if(view==="c"||view==="k"){$("wknew").hidden=true;$("wkedit").hidden=true;$("wkas").hidden=true;
    $("wkhint").textContent=view==="c"?"진행 중인 배정서의 마감"+(boss?"과 파트너 계약의 만료 · 통지 기한":"")+"을 날짜순으로 모아 보여요. 지난 것은 맨 위에 빨갛게 나와요."
      :"파트너와 맺은 계약(약속서 · 운영 계약 등)의 기간을 적어 두면, 만료나 갱신 통지 기한이 다가올 때 여기와 마감 달력에 표시돼요. 대표만 볼 수 있어요.";
    return view==="c"?drawCal():drawContracts()}
  view==="o"?drawOrders():drawPlans();
}
/* ---------- 마감 달력 · 파트너 계약 ---------- */
const dleft=d=>d?Math.round((new Date(d+"T00:00:00")-new Date(new Date().toDateString()))/864e5):null;
const cDay=c=>c.end_on?dleft(c.end_on):null;
const chip=n=>el("span",{className:"dd"+(n<0?" late":""),textContent:n<0?(-n)+"일 지남":n===0?"오늘":"D-"+n});
function drawCal(){const boss=pk&&pk.boss,nm=e=>{const r=dir.find(x=>x.email.toLowerCase()===String(e).toLowerCase());return r?(r.nickname||r.name):String(e).split("@")[0]};
  const ev=orders.filter(o=>o.status==="accepted"&&o.due&&(+o.stage||0)<100).map(o=>({d:o.due,k:"o",t:"배정서 마감",x:o.no+" · "+o.title+(boss?" · "+nm(o.assignee_email):""),s:stageLab(o),o,lab:o.title||o.no}));
  if(boss)contracts.forEach(c=>{if(!c.end_on)return;ev.push({d:c.end_on,k:"c",t:c.auto_renew?"계약 자동 갱신일":"계약 만료",x:(c.partner_name||"")+" · "+c.title,s:"",lab:(c.partner_name||c.title)+" "+(c.auto_renew?"갱신":"만료")});
    if(c.notice_days>0){const n=new Date(c.end_on+"T00:00:00");n.setDate(n.getDate()-c.notice_days);const nd=n.getFullYear()+"-"+String(n.getMonth()+1).padStart(2,"0")+"-"+String(n.getDate()).padStart(2,"0");
      ev.push({d:nd,k:"n",t:c.auto_renew?"갱신 거절 통지 기한":"갱신 협의 시작",x:(c.partner_name||"")+" · "+c.title,s:"만료 "+c.notice_days+"일 전",lab:(c.partner_name||c.title)+" 통지"})}});
  ev.sort((a,b)=>a.d.localeCompare(b.d));const b=$("wkbody");
  const p2=n=>String(n).padStart(2,"0"),ymd=d=>d.getFullYear()+"-"+p2(d.getMonth()+1)+"-"+p2(d.getDate()),today=ymd(new Date()),WD="일월화수목금토";
  const dayName=d=>Number(d.slice(5,7))+"월 "+Number(d.slice(8))+"일 ("+WD[new Date(d+"T00:00:00").getDay()]+")";
  const line=e=>{const r=el("div",{className:"calr"},[el("b",{textContent:e.d.slice(5).replace("-",". ")+" ("+WD[new Date(e.d+"T00:00:00").getDay()]+")"}),chip(dleft(e.d)),el("span",{className:"calt",textContent:e.t}),el("span",{textContent:e.x}),el("small",{textContent:e.s})]);
    if(e.o){r.style.cursor="pointer";r.onclick=()=>openDoc(e.o)}return r};
  /* 달력: 달을 넘겨 가며 날짜 칸에서 마감을 봐요. 날짜를 누르면 그날의 마감이 아래에 나와요 (좁은 화면에서는 칸에 점으로만 표시해요) */
  if(!/^\d{4}-\d{2}$/.test(calM))calM=today.slice(0,7);
  const Y=Number(calM.slice(0,4)),M=Number(calM.slice(5)),lead=new Date(Y,M-1,1).getDay(),days=new Date(Y,M,0).getDate(),byDay={};
  ev.forEach(e=>(byDay[e.d]=byDay[e.d]||[]).push(e));
  const move=n=>{const d=new Date(Y,M-1+n,1);calM=d.getFullYear()+"-"+p2(d.getMonth()+1);calSel="";drawCal()};
  const nb=(t,lab,fn)=>{const x=el("button",{type:"button",textContent:t});x.setAttribute("aria-label",lab);x.onclick=fn;return x};
  const nav=el("div",{className:"calnav"},[nb("‹","이전 달",()=>move(-1)),el("b",{textContent:Y+"년 "+M+"월"}),nb("›","다음 달",()=>move(1)),nb("오늘","이번 달로",()=>{calM=today.slice(0,7);calSel=today;drawCal()}),
    el("div",{className:"calleg"},[el("span",{},[el("i",{className:"o"}),"배정서 마감"]),...(boss?[el("span",{},[el("i",{className:"c"}),"계약 만료 · 갱신"]),el("span",{},[el("i",{className:"n"}),"통지 기한"])]:[])])]);
  const cells=[...WD].map((w,i)=>el("div",{className:"wd"+(i===0?" su":i===6?" sa":""),textContent:w}));
  for(let i=0;i<lead;i++)cells.push(el("div",{className:"cald out"}));
  for(let d=1;d<=days;d++){const key=calM+"-"+p2(d),list=byDay[key]||[],wd=(lead+d-1)%7,late=e=>e.k==="o"&&key<today;
    const c=el("button",{type:"button",className:"cald"+(key===today?" today":"")+(key===calSel?" sel":"")+(wd===0?" su":wd===6?" sa":"")},[el("b",{textContent:d}),
      ...list.map(e=>el("span",{className:"ce "+e.k+(late(e)?" late":""),textContent:e.lab})),...(list.length?[el("span",{className:"dots"},list.map(e=>el("i",{className:e.k+(late(e)?" late":"")})))]:[])]);
    c.setAttribute("aria-label",dayName(key)+(list.length?" · 마감 "+list.length+"건":""));c.onclick=()=>{calSel=calSel===key?"":key;drawCal()};cells.push(c)}
  for(let i=(lead+days)%7;i&&i<7;i++)cells.push(el("div",{className:"cald out"}));
  const sel=calSel&&calSel.slice(0,7)===calM?(byDay[calSel]||[]):null;
  const dayBox=sel?el("div",{className:"calday"},[el("h3",{},[dayName(calSel),chip(dleft(calSel)),nb("닫기","그날 보기 닫기",()=>{calSel="";drawCal()})]),...(sel.length?sel.map(line):[el("p",{className:"note",style:"margin:4px 0 0",textContent:"이 날은 마감이 없어요."})])]):null;
  const past=ev.filter(e=>dleft(e.d)<0&&e.t==="배정서 마감"),rest=ev.filter(e=>dleft(e.d)>=0),groups={};
  rest.forEach(e=>(groups[e.d.slice(0,7)]=groups[e.d.slice(0,7)]||[]).push(e));
  b.replaceChildren(nav,el("div",{className:"calg"},cells),...(dayBox?[dayBox]:[]),
    ...(ev.length?[]:[el("p",{className:"note",textContent:"다가오는 마감이 없어요."})]),
    ...(past.length?[el("h3",{className:"calh late",textContent:"마감이 지난 배정서 "+past.length+"건"}),...past.map(line)]:[]),
    ...Object.keys(groups).sort().flatMap(m=>[el("h3",{className:"calh",textContent:m.slice(0,4)+"년 "+Number(m.slice(5))+"월"}),...groups[m].map(line)]))}
function drawContracts(){const b=$("wkbody"),form=el("div",{id:"pcform"});
  const edit=c=>{c=c||{};const who=el("select",{},[el("option",{value:"",textContent:"파트너 고르기 (명부에 없으면 비워 두고 이름만)"}),...dir.map(r=>el("option",{value:r.email.toLowerCase(),textContent:(r.nickname||r.name)+" · "+r.email}))]),
      nmI=el("input",{placeholder:"파트너 이름",maxLength:60,value:c.partner_name||""}),ti=el("input",{placeholder:"계약 이름 (예: 프리랜서 약속서 · SNS 운영 계약)",maxLength:120,value:c.title||""}),
      st=el("input",{type:"date",value:c.start_on||""}),en=el("input",{type:"date",value:c.end_on||""}),ar=el("input",{type:"checkbox",checked:!!c.auto_renew}),nd=el("input",{type:"number",min:0,max:365,value:c.notice_days==null?30:c.notice_days}),
      mm=el("input",{placeholder:"메모 (선택)",maxLength:300,value:c.memo||""}),ok=el("button",{type:"button",className:"btn",textContent:c.id?"고치기":"추가"}),no=el("button",{type:"button",className:"mbtn",textContent:"닫기"});
    who.value=c.partner_email||"";who.onchange=()=>{const r=dir.find(x=>x.email.toLowerCase()===who.value);if(r&&!nmI.value)nmI.value=r.nickname||r.name};
    const L=(t,x)=>el("label",{className:"lf"},[el("span",{textContent:t}),x]);
    ok.onclick=async()=>{if(!ti.value.trim())return alert("계약 이름을 적어 주세요.");if(!nmI.value.trim()&&!who.value)return alert("파트너를 고르거나 이름을 적어 주세요.");if(st.value&&en.value&&en.value<st.value)return alert("끝나는 날이 시작하는 날보다 빨라요.");
      const row={partner_email:who.value||null,partner_name:nmI.value.trim(),title:ti.value.trim(),start_on:st.value||null,end_on:en.value||null,auto_renew:ar.checked,notice_days:Math.min(365,Math.max(0,parseInt(nd.value)||0)),memo:mm.value.trim(),updated_at:new Date().toISOString()};
      const {error}=c.id?await db.from("partner_contracts").update(row).eq("id",c.id):await db.from("partner_contracts").insert(row);if(error)return alert("저장하지 못했어요: "+error.message);toast("저장했어요 ✓");load()};
    no.onclick=()=>form.replaceChildren();
    form.replaceChildren(el("div",{className:"pcf"},[L("파트너",who),L("이름",nmI),L("계약 이름",ti),L("시작일",st),L("만료일",en),L("만료 며칠 전에 알릴까요",nd),el("label",{className:"sigkeep"},[ar," 자동 갱신 계약"]),L("메모",mm),el("div",{className:"wkbar",style:"margin:0"},[ok,no])]))};
  const add=el("button",{type:"button",className:"btn",textContent:"＋ 계약 추가"});add.onclick=()=>edit();
  const rows=[...contracts].sort((a,c)=>String(a.end_on||"9999").localeCompare(String(c.end_on||"9999"))).map(c=>{const d=cDay(c),warn=d!==null&&d<=(c.notice_days||0);
    const ed=el("button",{type:"button",className:"mbtn",textContent:"수정"}),del=el("button",{type:"button",className:"mbtn",textContent:"삭제"});ed.onclick=()=>edit(c);
    del.onclick=async()=>{if(!confirm((c.partner_name||"")+" · "+c.title+" 계약 기록을 삭제할까요? 되돌릴 수 없어요."))return;const {error}=await db.from("partner_contracts").delete().eq("id",c.id);if(error)return alert("삭제하지 못했어요: "+error.message);toast("삭제했어요");load()};
    return el("tr",{},[el("td",{textContent:c.partner_name||"-"}),el("td",{textContent:c.title}),el("td",{textContent:(c.start_on||"-")+" ~ "+(c.end_on||"기한 없음")}),el("td",{textContent:c.auto_renew?"자동 갱신":"만료"}),
      el("td",{},d===null?["-"]:[chip(d),...(warn&&d>=0?[el("small",{textContent:c.auto_renew?" 갱신 거절은 지금 통지":" 갱신 협의 필요"})]:[])]),el("td",{className:"dt",textContent:c.memo||""}),el("td",{},[ed," ",del])])});
  b.replaceChildren(el("div",{className:"wkbar"},[add]),form,contracts.length?el("div",{className:"mtw"},[el("table",{className:"mt"},[el("thead",{},[el("tr",{},["파트너","계약","기간","끝나면","남은 날","메모",""].map(t=>el("th",{textContent:t})))]),el("tbody",{},rows)])])
    :el("p",{className:"note",textContent:"아직 적어 둔 계약이 없어요. '＋ 계약 추가'로 파트너 약속서나 운영 계약의 기간을 적어 두세요."}))}
let contracts=[];
/* ---------- 진행 단계 (킬피 기준) ----------
   파트너가 결과물을 전달할 때마다 배정서에서 단계를 골라요. 고르면 대표 화면에 바로 반영되고,
   한 번 고른 뒤에는 '착수 전(0%)'으로 되돌릴 수 없어요 (서버에서도 막아요). */
const SIGNED=["accepted","done","stopped"];
const DEFK=[{stage:"1단계 결과물 전달 후",pct:30},{stage:"2단계 결과물 전달 후",pct:60},{stage:"최종 전달 후",pct:100}];
const stagesOf=o=>{const k=o.snapshot&&Array.isArray(o.snapshot.kill)?o.snapshot.kill.filter(x=>x&&+x.pct>0).map(x=>({stage:String(x.stage||"단계"),pct:+x.pct})):[];return k.length?k:DEFK};
/* 마감까지 남은 날 (진행 중이고 최종 전달 전인 배정서만) */
const dday=o=>o.status==="accepted"&&o.due&&(+o.stage||0)<100?Math.round((new Date(o.due+"T00:00:00")-new Date(new Date().toDateString()))/864e5):null;
const stageLab=o=>{const n=+o.stage||0;if(!n)return "착수 전 · 0%";const k=stagesOf(o).find(x=>x.pct===n);return (k?k.stage:"단계")+" · "+n+"%"};
/* 주의 팝업: 되돌릴 수 없는 선택 앞에서 한 번 더 확인해요. check 문장에 체크해야 확인 버튼이 켜져요 */
function caution({title,rows,warn,check,okText,input}){return new Promise(res=>{
  const mod=el("div",{className:"mod",role:"alertdialog",ariaModal:"true",ariaLabel:title}),box=el("div",{className:"mbox wd",style:"max-width:460px;width:100%"});
  const done=v=>{mod.remove();document.removeEventListener("keydown",key,true);res(v)},key=e=>{if(e.key==="Escape"){e.stopImmediatePropagation();done(false)}};document.addEventListener("keydown",key,true);
  mod.onclick=e=>{if(e.target===mod)done(false)};
  const no=el("button",{type:"button",className:"mbtn",textContent:"닫기"}),go=el("button",{type:"button",className:"mbtn p",textContent:okText||"확인",disabled:!!check});
  let cb=null;if(check){cb=el("input",{type:"checkbox"});cb.onchange=()=>{go.disabled=!cb.checked}}
  const ip=input?el("input",{placeholder:input.placeholder||"",maxLength:300,style:"width:100%;box-sizing:border-box;padding:8px 10px;border:1px solid var(--ln2);border-radius:8px;background:var(--bg);color:var(--fg);font:inherit"}):null;
  no.onclick=()=>done(false);go.onclick=()=>done({value:ip?ip.value.trim():""});
  box.append(el("h3",{textContent:"주의: "+title,style:"margin:0 0 10px"}),
    el("dl",{style:"display:grid;grid-template-columns:auto 1fr;gap:4px 14px;margin:0 0 12px;font-size:14px"},(rows||[]).flatMap(([k,v])=>[el("dt",{textContent:k,style:"color:var(--mut)"}),el("dd",{textContent:v,style:"margin:0;font-weight:600;overflow-wrap:anywhere"})])),
    ...(warn||[]).map(w=>el("p",{textContent:w,style:"margin:0 0 8px;padding:8px 12px;border-radius:10px;background:color-mix(in srgb,var(--bad,#d64545) 10%,transparent);color:var(--bad,#d64545);font-size:13px;line-height:1.55"})),
    ...(ip?[el("label",{style:"display:grid;gap:4px;font-size:13px;color:var(--mut);margin:0 0 10px"},[input.label,ip])]:[]),
    ...(check?[el("label",{style:"display:flex;gap:8px;align-items:flex-start;padding:10px 12px;border:1px solid var(--ln);border-radius:10px;cursor:pointer;font-size:14px;line-height:1.5;margin-top:4px"},[cb,el("span",{textContent:check})])]:[]),
    el("div",{style:"display:flex;gap:8px;justify-content:flex-end;margin-top:14px"},[no,go]));
  mod.append(box);document.body.append(mod);(cb||no).focus()})}
function stageBox(o,boss,mine,close){
  const K=stagesOf(o),cur=+o.stage||0,live=o.status==="accepted";
  const w=el("div",{className:"stg"},[el("div",{className:"stgh"},[el("b",{textContent:"진행 단계"}),el("span",{className:"stgp"+(cur?" on":""),textContent:stageLab(o)}),
    ...(o.stage_at?[el("small",{textContent:dt(o.stage_at)+" 선택"})]:[])])]);
  if(live){
    const bs=K.map(k=>el("button",{type:"button",className:"mbtn"+(k.pct===cur?" p":""),textContent:(k.pct===cur?"✓ ":"")+k.stage+" "+k.pct+"%",disabled:k.pct===cur}));
    bs.forEach((b,i)=>{const k=K[i];b.onclick=async()=>{
      const ok=await caution({title:"진행 단계 선택",okText:"이 단계로 선택",
        rows:[["배정서",o.no+" · "+o.title],["지금 단계",stageLab(o)],["고른 단계",k.stage+" · "+k.pct+"%"],["취소되면 정산",won(Math.round((o.amount||0)*k.pct/100))+" (보수의 "+k.pct+"%)"]],
        warn:["한 번 선택하면 '착수 전(0%)'으로 되돌릴 수 없어요.","선택한 단계는 대표 화면에 바로 반영되고, 손님이 취소하면 이 단계 기준으로 정산해요."+(k.pct<cur?" 지금보다 낮은 단계로 바꾸는 선택이에요.":"")],
        input:{label:"어디로 전달했는지 · 링크 (선택)",placeholder:"예: 디스코드 DM · 드라이브 링크"},
        check:mine?"이 단계의 결과물을 실제로 전달했고, 0%로 되돌릴 수 없다는 것을 확인했어요.":"이 단계가 맞는지 확인했고, 0%로 되돌릴 수 없다는 것을 알고 있어요."});
      if(!ok)return;bs.forEach(x=>x.disabled=true);
      const {error}=await db.rpc("wo_stage_set",{p_id:o.id,p_stage:k.pct,p_note:ok.value||null});
      if(error){bs.forEach((x,j)=>x.disabled=K[j].pct===cur);return alert("단계를 바꾸지 못했어요: "+error.message)}
      close();toast("단계를 선택했어요 · "+k.stage+" "+k.pct+"% ✓");load()}});
    w.append(el("div",{className:"stgb"},bs),el("p",{className:"stgn",textContent:"결과물을 전달한 뒤에 골라 주세요. 고르면 대표 화면에 바로 반영되고, 착수 전(0%)으로는 되돌릴 수 없어요."}));
  }else w.append(el("p",{className:"stgn",textContent:o.status==="stopped"?"중도 종료한 배정서예요. 이 단계 기준으로 정산해요 ("+won(Math.round((o.amount||0)*cur/100))+").":"납품을 마친 배정서예요."}));
  /* 수정 횟수: 수정 요청을 받을 때마다 한 번씩 기록해요 (줄일 수 없어요). 기본 횟수를 넘으면 추가 비용을 협의해요 */
  const used=+o.rev_used||0,base=+o.revisions||0,rv=el("div",{className:"stgh",style:"margin-top:10px"},[el("b",{textContent:"수정"}),el("span",{className:"stgp"+(used>base?"":" on"),textContent:used+"회 사용 / 기본 "+base+"회"+(used>base?" · "+(used-base)+"회 초과":"")})]);
  if(live){const rb=el("button",{type:"button",className:"mbtn",textContent:"수정 1회 기록"});rb.onclick=async()=>{
      const ok=await caution({title:"수정 횟수 기록",okText:"기록",rows:[["배정서",o.no+" · "+o.title],["지금까지",used+"회 / 기본 "+base+"회"],["기록 뒤",(used+1)+"회"+(used+1>base?" (기본 횟수 초과)":"")]],
        warn:["기록한 횟수는 줄일 수 없어요."+(used+1>base?" 기본 횟수를 넘는 수정이에요. 추가 비용은 대표와 손님이 협의해요.":"")],input:{label:"어떤 수정인지 (선택)",placeholder:"예: 색감 조정 · 가사 자막 오타"},check:"손님의 수정 요청을 받은 것이 맞아요."});
      if(!ok)return;const {error}=await db.rpc("wo_rev_add",{p_id:o.id,p_note:ok.value||null});if(error)return alert("기록하지 못했어요: "+error.message);close();toast("수정 "+(used+1)+"회차를 기록했어요 ✓");load()};rv.append(rb)}
  w.append(rv);
  const lg=el("div",{className:"stgl"});w.append(lg);
  db.rpc("wo_stage_log",{p_id:o.id}).then(({data})=>{if(!(data||[]).length)return;
    /* 메모 속 링크만 누를 수 있게 하고, 나머지는 글자 그대로 보여 줘요 */
    const noteEl=t=>String(t).split(/(https?:\/\/[^\s]+)/g).filter(Boolean).map(x=>/^https?:\/\//.test(x)?el("a",{href:x,textContent:x,target:"_blank",rel:"noopener noreferrer"}):document.createTextNode(x));
    lg.replaceChildren(el("b",{textContent:"단계 기록"}),...data.map(r=>el("div",{},[dt(r.at)+" · "+r.who+(r.by_role==="boss"?" (대표)":"")+" · "+(r.kind==="rev"?(r.label||"수정"):r.from_stage+"% → "+r.to_stage+"% "+(r.label||"")),...(r.note?[r.kind==="rev"?" · ":" · 전달: ",...noteEl(r.note)]:[])])))});
  return w}
/* ---------- 작업 배정서 ---------- */
function drawOrders(){
  const boss=pk.boss,b=$("wkbody");
  if(!orders.length){b.replaceChildren(el("p",{className:"note",textContent:boss?"아직 보낸 작업 배정서가 없어요.":"아직 받은 작업 배정서가 없어요."}));return}
  const tb=el("tbody");
  orders.forEach(o=>{const [t,c]=ST[o.status]||[o.status,""];
    const tr=el("tr",{className:"r"},[el("td",{className:"dt",textContent:o.no}),el("td",{className:"wd",textContent:o.title}),...(boss?[el("td",{textContent:(o.snapshot&&o.snapshot.assignee)||o.assignee_email})]:[]),
      el("td",{textContent:won(o.amount)}),el("td",{},[o.due||"-",...(()=>{const d=dday(o);return d===null||d>3?[]:[el("span",{className:"dd"+(d<0?" late":""),textContent:d<0?(-d)+"일 지남":d===0?"오늘 마감":"D-"+d})]})()]),el("td",{},[el("span",{className:"stb "+c,textContent:t+(o.pdf_path?" · PDF":"")})]),
      el("td",{},[SIGNED.includes(o.status)?el("span",{className:"stb "+(+o.stage?"on":"wt"),textContent:stageLab(o),title:o.stage_at?dt(o.stage_at)+" 선택":"아직 고르지 않았어요"}):el("span",{className:"dt",textContent:"-"})]),
      el("td",{className:"dt",textContent:dt(o.stage_at||o.accepted_at||o.created_at)})]);
    tr.onclick=()=>openDoc(o);tb.append(tr)});
  const run=orders.filter(o=>o.status==="accepted"),soon=run.filter(o=>{const d=dday(o);return d!==null&&d>=0&&d<=3}).length,late=run.filter(o=>{const d=dday(o);return d!==null&&d<0}).length;
  b.replaceChildren(...(run.length?[el("p",{className:"wksum",textContent:"진행 중 "+run.length+"건"+(soon?" · 마감 3일 이내 "+soon+"건":"")+(late?" · 마감 지남 "+late+"건":"")+(orders.some(o=>o.status==="offered")?" · 동의 대기 "+orders.filter(o=>o.status==="offered").length+"건":"")})]:[]),
    el("div",{className:"mtw"},[el("table",{className:"mt"},[el("thead",{},[el("tr",{},["번호","작업",...(boss?["작업자"]:[]),"보수","마감","상태","진행 단계","최근"].map(t=>el("th",{textContent:t})))]),tb])]));
}
function modal(){const mod=el("div",{className:"mod",role:"dialog"}),box=el("div",{className:"mbox wd",style:"max-width:640px;width:100%;max-height:92vh;overflow:auto"});
  const close=()=>{mod.remove();document.removeEventListener("keydown",esc)},esc=e=>{if(e.key==="Escape")close()};document.addEventListener("keydown",esc);
  const x=el("button",{type:"button",className:"mx",textContent:"×",ariaLabel:"닫기"});x.onclick=close;mod.onclick=e=>{if(e.target===mod)close()};
  box.append(x);mod.append(box);document.body.append(mod);return {box,close}}
/* ---------- 작업 배정서 v2: 대표 결재(전자서명·직인) → 파트너 동의(체크·전자서명) → PDF 자동 보관 ---------- */
const E=t=>String(t??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const okImg=s=>typeof s==="string"&&/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(s);
const LABS=["소리공방","붓끝공방","장면공방","연결공방","울림공방","펜끝공방","기타"];
const KILL={"소리공방":["데모(가이드) 전달 후","1차 결과물 전달 후"],"붓끝공방":["러프 전달 후","선화 전달 후"],"장면공방":["구성안(콘티) 전달 후","1차 편집본 전달 후"]};
/* 소리공방은 상품마다 단계가 달라요 (소리공방 특약 제2조 · 스토어 규정 제4조). '환불 불가'는 100% */
const SK={"곡 판매 올인원":[["첫 작곡 데모 전달",20],["전곡 제작 (1차 데모 이후)",40],["보컬 녹음 완료",60],["믹싱 데모 수령",85],["믹싱 컨펌",95],["마스터링 작업 돌입 (환불 불가)",100]],
  "믹싱":[["튠 작업",50],["믹싱 데모 수령",80],["믹싱 컨펌",95],["마스터링 작업 돌입 (환불 불가)",100]],
  "작곡":[["1절 데모 전달",50],["전곡 제작 (1차 데모 이후 · 환불 불가)",100]],
  "그 외 (편곡 · 녹음 등)":[["데모(가이드) 전달 후",30],["1차 결과물 전달 후",60],["최종 전달 후",100]]};
const SKFIX=["착수 전","최종 전달 후"];
const skOf=n=>[{stage:"착수 전",pct:0},...(SK[n]||SK["믹싱"]).map(x=>({stage:x[0],pct:x[1]}))];
const killOf=lab=>KILL[lab]?[{stage:"착수 전",pct:0},{stage:KILL[lab][0],pct:30},{stage:KILL[lab][1],pct:60},{stage:"최종 전달 후",pct:100}]:[{stage:"착수 전",pct:0},{stage:"중간 결과물 전달 후",pct:50},{stage:"최종 전달 후",pct:100}];
const CHECKS=["위 작업 내용 · 보수 · 일정과 공통 조건을 확인했으며, 파트너 약속서에 따라 작업합니다.","패키지 배분 비율(있는 경우)에 동의하며, 개별 단가와의 차액을 회사에 청구하지 않습니다.","공개 전에는 작업물을 SNS 등에 올리지 않고, 회사를 통해 만난 고객과 직접 연락하거나 직접 거래하지 않습니다.","결과물과 작업 중에 받은 자료를 인공지능(AI) 학습에 쓰지 않습니다."];
const PAYM=["3.3% 원천징수","세금계산서","현금영수증 (지출증빙)","계산서"];
let stamp=undefined;
async function getStamp(){if(stamp!==undefined)return stamp;const {data}=await db.rpc("asset_get",{p_key:"stamp_round"});stamp=okImg(data)?data:null;return stamp}
const dtk=s=>s?new Date(s).toLocaleString("ko-KR",{timeZone:"Asia/Seoul",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit"}):"";

/* 서명 패드: 손가락 · 마우스로 그려요. 저장해 둔 서명을 불러오거나, 다음에도 쓰게 저장할 수 있어요. */
function sigPad(){
  const cv=el("canvas",{className:"sigcv"}),ctx=cv.getContext("2d");let drawn=false,down=false,last=null;
  const fit=()=>{const w=Math.max(200,Math.min((cv.parentElement&&cv.parentElement.clientWidth)||460,520)),h=150,img=drawn?cv.toDataURL():null;cv.width=w*2;cv.height=h*2;cv.style.width=w+"px";cv.style.height=h+"px";ctx.setTransform(2,0,0,2,0,0);ctx.lineCap="round";ctx.lineJoin="round";ctx.lineWidth=2.6;ctx.strokeStyle="#1d1b26";if(img){const i=new Image();i.onload=()=>ctx.drawImage(i,0,0,w,h);i.src=img}};
  const pos=e=>{const r=cv.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]};
  cv.addEventListener("pointerdown",e=>{e.preventDefault();cv.setPointerCapture(e.pointerId);down=true;last=pos(e);ctx.beginPath();ctx.arc(last[0],last[1],1.2,0,7);ctx.fillStyle="#1d1b26";ctx.fill();drawn=true;hint.hidden=true});
  cv.addEventListener("pointermove",e=>{if(!down)return;e.preventDefault();const p=pos(e);ctx.beginPath();ctx.moveTo(last[0],last[1]);ctx.lineTo(p[0],p[1]);ctx.stroke();last=p});
  ["pointerup","pointercancel","pointerleave"].forEach(t=>cv.addEventListener(t,()=>{down=false}));
  const hint=el("span",{className:"sighint",textContent:"여기에 서명해 주세요"});
  const clr=el("button",{type:"button",className:"mbtn",textContent:"지우기"});clr.onclick=()=>{ctx.clearRect(0,0,cv.width,cv.height);drawn=false;hint.hidden=false};
  const load=el("button",{type:"button",className:"mbtn",textContent:"저장한 서명 불러오기"});
  load.onclick=async()=>{const {data}=await db.rpc("sig_get");if(!okImg(data))return alert("저장한 서명이 없어요. 한 번 그린 뒤 '다음에도 이 서명 쓰기'를 켜고 서명하면 저장돼요.");
    const i=new Image();i.onload=()=>{clr.onclick();const w=cv.width/2,h=cv.height/2,k=Math.min(w/i.width,h/i.height,1);ctx.drawImage(i,(w-i.width*k)/2,(h-i.height*k)/2,i.width*k,i.height*k);drawn=true;hint.hidden=true};i.src=data};
  const keep=el("input",{type:"checkbox"});
  const box=el("div",{className:"sigbox"},[el("div",{className:"sigwrap"},[cv,hint]),el("div",{className:"sigtools"},[clr,load,el("label",{className:"sigkeep"},[keep," 다음에도 이 서명 쓰기"])])]);
  requestAnimationFrame(fit);addEventListener("resize",()=>{if(cv.isConnected)fit()});
  /* 빈 여백을 잘라 낸 PNG로 내보내요 */
  const png=()=>{if(!drawn)return null;const W=cv.width,H=cv.height,d=ctx.getImageData(0,0,W,H).data;let x0=W,y0=H,x1=0,y1=0;
    for(let y=0;y<H;y+=2)for(let x=0;x<W;x+=2){if(d[(y*W+x)*4+3]>20){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}}
    if(x1<=x0||y1<=y0)return null;const p=12,c=document.createElement("canvas");x0=Math.max(0,x0-p);y0=Math.max(0,y0-p);x1=Math.min(W,x1+p);y1=Math.min(H,y1+p);
    const k=Math.min(1,600/(x1-x0));c.width=Math.round((x1-x0)*k);c.height=Math.round((y1-y0)*k);c.getContext("2d").drawImage(cv,x0,y0,x1-x0,y1-y0,0,0,c.width,c.height);return c.toDataURL("image/png")};
  return {box,png,keep:()=>keep.checked}}

/* 배정서 본문(화면 · PDF 공용) — 모든 값은 이스케이프해서 넣어요 */
function docHTML(o,st){const s=o.snapshot||{},v2=s.v===2;
  const row=(k,v)=>`<tr><th>${E(k)}</th><td>${v}</td></tr>`,tx=v=>E(v||"-").replace(/\n/g,"<br>");
  const usage=s.usage&&s.usage.type?E(s.usage.type)+(s.usage.extra?" (추가 대금 "+E(won(s.usage.extra))+")":""):"기본 (영상 · 방송 · SNS · 홍보)";
  const src=s.source&&s.source.type==="제공"?"제공 (추가 대금 "+E(won(s.source.extra||0))+")":"제공하지 않음 (파트너 소유)";
  /* 수수료 기준 금액 = 판매가 − 회사가 직접 한 디렉팅(프로듀싱) 대가 − 결제 수수료 · 환전 비용 */
  const bs=s.price!=null?s.price-(s.direct_fee||0)-(s.pay_cost||0):null;
  const pub=s.publish==="3개월"?"납품일부터 3개월 안에 고객이 공개 · 그때까지 공개하지 않으면 회사와 파트너가 포트폴리오로 사용":(s.publish==="비공개"||s.private)?"고객 비공개 요청 (포트폴리오 사용 불가)":"고객이 공개한 뒤 포트폴리오 사용 가능";
  const mineRows=(s.split||[]).filter(r=>r&&r.mine===true);
  const split=mineRows.length?`<h3>패키지 배분 <small>(이 파트너 몫만 표시 · 다른 파트너의 배분은 보이지 않아요)</small></h3><table class="g"><tr><th>역할</th><th>담당</th><th>비율</th><th>금액</th></tr>${mineRows.map(r=>`<tr><td>${E(r.role)}</td><td>${E(r.who)}</td><td>${E(r.pct)}%</td><td>${E(won(bs?Math.round(bs*r.pct/100):null))}</td></tr>`).join("")}<tr class="sum"><td>패키지 전체</td><td></td><td>100%</td><td>${E(won(bs))}</td></tr></table>`:"";
  const kill=(s.kill||[]).length?`<h3>5. 취소 정산 (킬피)</h3><table class="g"><tr>${s.kill.map(k=>`<th>${E(k.stage)}</th>`).join("")}</tr><tr>${s.kill.map(k=>`<td>${E(k.pct)}%</td>`).join("")}</tr></table>`:"";
  const acc=SIGNED.includes(o.status);
  const checks=(s.checks||[]).map((c,i)=>`<li><span class="ck">${acc&&o.accept_checks&&o.accept_checks[i]===true?"☑":"☐"}</span>${E(c)}</li>`).join("");
  const bossSig=okImg(s.boss_sig)?`<img class="sg" src="${s.boss_sig}" alt="">`:"",stp=s.stamp&&st?`<img class="stp" src="${st}" alt="">`:"";
  const pSig=acc&&okImg(o.accept_sig)?`<img class="sg" src="${o.accept_sig}" alt="">`:"";
  return `<div class="wo2"><div class="hd"><img src="../img/logo-mark-dark.png" alt=""><b>RIF STUDIO</b><span>${E(s.no)}</span></div>
  <div class="pill">WORK ORDER · PARTNER CONSENT</div><h1><span>작업 배정서</span> &amp; 동의서</h1>
  <p class="lead">이 배정서는 회사와 파트너가 맺은 파트너 약속서의 일부이며, 파트너가 동의하면 이 작업에 대해 효력이 생깁니다.</p>
  <h3>1. 작업 정보</h3><table>${row("배정 번호",E(s.no))}${row("공방",E(s.lab||"-"))}${row("작업",E(s.title))}${row("작업 내용 · 범위",tx(s.scope))}${row("파트너",E(s.assignee)+" · "+E(s.assignee_email))}${s.plan_code?row("패키지",E(s.plan_code)):""}</table>
  <h3>2. 보수</h3><table>${v2&&s.price!=null?row("판매가",E(won(s.price))+" · 회사 수수료 "+E(s.fee_pct)+"%"):""}${v2&&s.direct_fee?row("디렉팅(프로듀싱) 대가",E(won(s.direct_fee))+" · 회사가 직접 수행 (수수료가 아니에요)"):""}${v2&&s.pay_cost?row("결제 수수료 · 환전 비용",E(won(s.pay_cost))):""}${v2&&bs!=null&&bs!==s.price?row("수수료 기준 금액",E(won(bs))+" (판매가에서 위 금액을 뺀 금액)"):""}${row("파트너 보수",E(won(s.amount))+(v2?" (부가세 포함)":" (세전)"))}${s.withholding?row("원천징수 3.3%",E(won(s.withholding))+" → 실지급 "+E(won(s.net))):""}${row("지급",E(s.pay_rule))}</table>${split}
  <h3>3. 일정 · 납품</h3><table>${row("마감일",E(s.due||"협의"))}${row("기본 수정",E((s.revisions??2)+"회"))}${v2?row("납품 파일",tx(s.deliver))+row("원본 파일",src):""}</table>
  ${v2?`<h3>4. 권리 · 크레딧</h3><table>${row("이용 범위",usage)}${s.exclusive?row("독점 여부",E(s.exclusive)):""}${row("크레딧 표기",tx(s.credit))}${row("공개 · 포트폴리오",E(pub))}${s.nominated?row("지명 주문","고객이 이 파트너를 지명한 주문"):""}</table>${kill}`:""}
  ${s.cond?`<h3>고객 특별 조건</h3><p class="memo">${tx(s.cond)}</p>`:""}
  ${s.memo?`<h3>특약 · 메모</h3><p class="memo">${tx(s.memo)}</p>`:""}
  <h3>${v2?"6":"4"}. 공통 조건 <small>(${E(s.terms_ver)})</small></h3><div class="terms">${tx(s.terms)}</div>
  ${checks?`<h3>7. 동의 항목</h3><ul class="cks">${checks}</ul>`:""}
  <table class="sigt"><tr><th></th><th>회사 (결재)</th><th>파트너 (동의)</th></tr>
  <tr><th>이름</th><td>리후 스튜디오 대표 ${E(s.boss_name||"")}</td><td>${acc?E(o.accept_name):""}</td></tr>
  <tr class="sr"><th>서명</th><td><div class="sbox">${bossSig}${stp}</div></td><td><div class="sbox">${pSig||(o.status==="offered"?'<span class="wait">동의 대기</span>':"")}</div></td></tr>
  <tr><th>시각</th><td>${E(dtk(o.boss_signed_at||s.issued_at))}</td><td>${acc?E(dtk(o.accepted_at)):""}</td></tr></table>
  <div class="rec">내용 지문(sha256) ${E(o.sha)}${o.final_sha?`<br>서명 완료 지문 ${E(o.final_sha)}`:""}${acc&&o.accept_ua?`<br>동의 기기 ${E(o.accept_ua)}`:""}<br>리후 스튜디오(RIF STUDIO) · 사업자등록번호 698-32-01786 · 경기도 성남시 분당구 판교역로 136, B1030호 가21호</div></div>`}
const DOCCSS=`.wo2{font-family:Pretendard Variable,Pretendard,"Noto Sans KR",sans-serif;color:#1d1b26;font-size:13px;line-height:1.6;word-break:keep-all;overflow-wrap:anywhere}
.wo2 .hd{display:flex;align-items:center;gap:8px;border-bottom:2px solid #6b4fbb;padding-bottom:8px}.wo2 .hd img{height:30px}.wo2 .hd b{letter-spacing:.14em;font-size:13px}.wo2 .hd span{margin-left:auto;color:#888;font-size:12px}
.wo2 .pill{width:max-content;margin:14px auto 4px;padding:2px 14px;border-radius:99px;background:#f3f0fa;color:#6b4fbb;font-weight:800;font-size:10.5px;letter-spacing:.18em}
.wo2 h1{text-align:center;font-size:22px;margin:2px 0 4px}.wo2 h1 span{color:#6b4fbb}.wo2 .lead{text-align:center;color:#666;font-size:12px;margin:0 0 10px}
.wo2 h3{color:#6b4fbb;font-size:13.5px;margin:14px 0 5px;text-align:left}.wo2 h3 small{color:#999;font-weight:400}
.wo2 table{width:100%;border-collapse:collapse;table-layout:fixed}.wo2 th,.wo2 td{border:1px solid #d9d2ee;padding:6px 9px;text-align:left;vertical-align:top}
.wo2 th{background:#f3f0fa;color:#4b3a85;font-weight:600;width:24%}.wo2 table.g th,.wo2 table.g td{text-align:center;width:auto}.wo2 tr.sum td{font-weight:700;background:#faf9fd}
.wo2 .terms{white-space:normal;font-size:11.5px;color:#444;background:#faf9fd;border:1px solid #e6e1f3;border-radius:8px;padding:9px 12px}
.wo2 .memo{margin:0;padding:8px 12px;border:1px solid #e6e1f3;border-radius:8px}
.wo2 .cks{list-style:none;padding:0;margin:0}.wo2 .cks li{display:flex;gap:6px;margin:3px 0;padding:0;border:0;text-align:left}.wo2 .ck{color:#6b4fbb;font-size:15px;line-height:1.3}
.wo2 .sigt{margin-top:14px}.wo2 .sigt th:first-child{width:12%}.wo2 .sigt tr:first-child th{text-align:center}.wo2 .sr td{height:92px}
.wo2 .sbox{position:relative;height:86px;display:flex;align-items:center;justify-content:center}.wo2 .sg{max-height:78px;max-width:88%;position:relative;z-index:1}
.wo2 .stp{position:absolute;right:6%;top:50%;transform:translateY(-50%);height:80px;opacity:.88;z-index:2;mix-blend-mode:multiply}.wo2 .wait{color:#b8741a;font-weight:700}
.wo2 .rec{margin-top:10px;font-size:10.5px;color:#888;line-height:1.5;word-break:break-all}
.sigbox{display:grid;gap:8px}.sigwrap{position:relative;border:2px dashed var(--ln2,#ccc);border-radius:12px;background:#fff;overflow:hidden;touch-action:none}
.sigcv{display:block;touch-action:none;cursor:crosshair}.sighint{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#aaa;pointer-events:none;font-size:14px}
.sigtools{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.sigkeep,.wof label.sigkeep{display:flex;gap:6px;align-items:center;font-size:13px;color:var(--fg)}
.wof fieldset{border:1px solid var(--ln);border-radius:12px;padding:10px 12px;display:grid;gap:10px;margin:0;min-width:0}.wof input,.wof select,.wof textarea{min-width:0;max-width:100%;box-sizing:border-box}.wof label{min-width:0}.sign .sigbox,.wof .sigbox{min-width:0}.wof legend{font-weight:700;font-size:13px;padding:0 6px;color:var(--fg)}
.wof .row3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px}.wof .spl{display:grid;grid-template-columns:58px 1.2fr 1.2fr 80px 1fr 36px;gap:6px;align-items:center;font-size:13px}
.wof .spl input{min-width:0}.wof .ok{color:#1f7a4f;font-weight:700}.wof .bad{color:#c0392b;font-weight:700}.wof .kl{display:flex;flex-wrap:wrap;gap:8px}.wof .kl label{display:flex;gap:4px;align-items:center}.wof .kl input{width:64px}
@media(max-width:640px){.wof .row3{grid-template-columns:1fr 1fr}.wof .spl{grid-template-columns:58px 1fr 1fr 64px;}.wof .spl .am{grid-column:2/4}}`;

function docBody(o){return [el("div",{className:"wodoc2",innerHTML:docHTML(o,stamp)})]}

/* PDF: 배정서를 A4로 그려 PDF로 만들고, 비공개 저장소(work-orders)에 보관해요 */
const loadJs=src=>new Promise((ok,no)=>{if(document.querySelector('script[src="'+src+'"]'))return ok();const s=el("script",{src});s.onload=ok;s.onerror=()=>no(new Error("load "+src));document.head.append(s)});
async function makePdf(o){
  await loadJs("https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js");await loadJs("https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js");
  const st=await getStamp(),W=794,P=Math.round(W*297/210),M=40;
  const host=el("div",{style:"position:fixed;left:-10000px;top:0;width:"+W+"px;background:#fff;padding:"+M+"px "+M+"px;box-sizing:border-box"});
  host.innerHTML=docHTML(o,st);document.body.append(host);
  await Promise.all([...host.querySelectorAll("img")].map(i=>i.complete?0:new Promise(r=>{i.onload=i.onerror=r})));try{await document.fonts.ready}catch(_){}
  /* 줄 · 문단이 페이지 경계(아래 여백)에 걸리면 다음 페이지 위 여백 뒤로 밀어요. 표는 그 줄부터 새 표로 나눠요 */
  const top0=()=>host.getBoundingClientRect().top;
  for(const n of host.querySelectorAll("h3,tr,li,.rec,.terms,.memo,.lead,.cks")){
    const r=n.getBoundingClientRect(),t=r.top-top0(),b=r.bottom-top0(),kk=Math.floor(t/P)+1,end=kk*P-M,start=(kk-1)*P+M;
    let to=null;if(kk>1&&t<start)to=start;else if(b>end&&r.height<P*0.6)to=kk*P+M;if(to==null)continue;
    const pad=to-t,sp=el("div",{style:"height:"+pad+"px"});
    if(n.tagName==="TR"){const sec=n.parentElement,tbl=n.closest("table");if(sec.firstElementChild===n&&tbl.firstElementChild===sec){tbl.before(sp)}
      else{const nt=tbl.cloneNode(false),ns=sec.cloneNode(false);nt.append(ns);let x=n;while(x){const nx=x.nextElementSibling;ns.append(x);x=nx}
        let ss=sec.nextElementSibling;while(ss){const nx=ss.nextElementSibling;nt.append(ss);ss=nx}tbl.after(sp,nt)}}
    else n.before(sp);
    /* 제목이 페이지 끝에 홀로 남지 않게: 바로 앞이 h3면 같이 넘겨요 */
    const pv=sp.previousElementSibling;if(pv&&pv.tagName==="H3"){sp.after(pv)}}
  const cvs=await html2canvas(host,{scale:2,backgroundColor:"#ffffff",useCORS:true,logging:false});host.remove();
  const {jsPDF}=window.jspdf,pdf=new jsPDF({unit:"pt",format:"a4",compress:true}),pw=pdf.internal.pageSize.getWidth(),ph=pdf.internal.pageSize.getHeight();
  const sliceH=Math.round(cvs.width*297/210),pages=Math.max(1,Math.ceil(cvs.height/sliceH-0.02));
  for(let i=0;i<pages;i++){const c=document.createElement("canvas");c.width=cvs.width;c.height=sliceH;const g=c.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,c.width,c.height);g.drawImage(cvs,0,i*sliceH,cvs.width,Math.min(sliceH,cvs.height-i*sliceH),0,0,cvs.width,Math.min(sliceH,cvs.height-i*sliceH));
    if(i)pdf.addPage();pdf.addImage(c.toDataURL("image/jpeg",0.92),"JPEG",0,0,pw,ph);pdf.setFontSize(7);pdf.setTextColor(150);pdf.text((i+1)+" / "+pages,pw/2,ph-12,{align:"center"})}
  pdf.setProperties({title:(o.no||"")+" 작업 배정서",subject:"RIF STUDIO work order",creator:"RIF STUDIO Intranet"});
  return pdf.output("blob")}
async function archivePdf(o,quiet){
  try{if(!quiet)toast("PDF를 만들어 보관하는 중이에요…");const blob=await makePdf(o);
    const {error}=await db.storage.from("work-orders").upload(o.no+".pdf",blob,{contentType:"application/pdf",upsert:true});if(error)throw error;
    const r=await db.rpc("wo_pdf_set",{p_id:o.id});if(r.error)throw r.error;toast("서명한 배정서 PDF를 보관했어요 ✓");return true}
  catch(e){console.error(e);alert("PDF를 보관하지 못했어요: "+(e.message||e)+"\n배정서를 다시 열고 'PDF 보관하기'를 눌러 주세요.");return false}}
async function openPdf(o){const {data,error}=await db.storage.from("work-orders").createSignedUrl(o.pdf_path||o.no+".pdf",600,{download:o.no+"_작업배정서.pdf"});if(error)return alert("PDF를 열지 못했어요: "+error.message);open(data.signedUrl,"_blank")}

async function openDoc(o){
  await getStamp();
  const {box,close}=modal(),boss=pk.boss,mine=o.assignee_email.toLowerCase()===me(),s=o.snapshot||{},v2=s.v===2;
  const d=el("div",{className:"wodoc"},docBody(o));if(SIGNED.includes(o.status)&&(boss||mine))box.append(stageBox(o,boss,mine,close));box.append(d);
  if(o.status==="declined")d.append(el("p",{className:"note",textContent:"거절함"+(o.decline_reason?" — "+o.decline_reason:"")}));
  const acts=el("div",{className:"acts"});
  if(mine&&o.status==="offered"){
    if(v2){
      const cks=(s.checks||[]).map(t=>el("input",{type:"checkbox"})),nm=el("input",{placeholder:"본인 이름 (실명)",maxLength:60,autocomplete:"name"}),pad=sigPad();
      const ok=el("button",{type:"button",className:"btn",textContent:"동의하고 서명하기"});
      const no=el("button",{type:"button",className:"btn",style:"background:transparent;color:var(--fg);border:1px solid var(--ln2)",textContent:"거절"});
      ok.onclick=async()=>{if(!cks.every(c=>c.checked))return alert("동의 항목을 모두 체크해 주세요.");if(nm.value.trim().length<2)return alert("이름을 적어 주세요.");const sig=pad.png();if(!sig)return alert("서명을 그려 주세요.");
        if(!confirm("이 배정서에 동의하고 서명할까요?\n서명하면 약정이 성립하고, 내용을 바꿀 수 없어요."))return;ok.disabled=true;
        const {data,error}=await db.rpc("wo_accept2",{p_id:o.id,p_name:nm.value.trim(),p_sig:sig,p_checks:cks.map(()=>true),p_ua:navigator.userAgent});
        if(error){ok.disabled=false;return alert("동의하지 못했어요: "+error.message)}
        if(pad.keep())db.rpc("sig_set",{p_sig:sig});close();toast("동의했어요 · 약정이 성립했어요 ✓");await archivePdf(data);load()};
      no.onclick=async()=>{const r=prompt("거절 이유를 적어 주세요 (선택)");if(r===null)return;const {error}=await db.rpc("wo_decline",{p_id:o.id,p_reason:r});if(error)return alert(error.message);close();load()};
      d.append(el("div",{className:"sign"},[el("b",{textContent:"동의 · 서명"}),...(s.checks||[]).map((t,i)=>el("label",{},[cks[i],el("span",{textContent:t})])),
        el("p",{className:"note",style:"margin:0",textContent:"로그인한 상태에서 이름을 적고 서명해 동의하면 전자서명으로 인정돼요. 동의 시각 · 서명 · 기기 정보가 함께 보관돼요."}),nm,pad.box,el("div",{className:"acts",style:"margin:0"},[ok,no])]));
    }else{
      const ck=el("input",{type:"checkbox"}),nm=el("input",{placeholder:"본인 이름 (실명)",maxLength:60,autocomplete:"off"}),ok=el("button",{type:"button",className:"btn",textContent:"동의하고 서명하기",disabled:true});
      const upd=()=>{ok.disabled=!(ck.checked&&nm.value.trim().length>=2)};ck.onchange=upd;nm.oninput=upd;
      ok.onclick=async()=>{if(!confirm("이 배정서 내용에 동의할까요?"))return;ok.disabled=true;const {error}=await db.rpc("wo_accept",{p_id:o.id,p_name:nm.value.trim(),p_ua:navigator.userAgent});if(error){ok.disabled=false;return alert("동의하지 못했어요: "+error.message)}close();toast("동의했어요 ✓");load()};
      d.append(el("div",{className:"sign"},[el("label",{},[ck,el("span",{textContent:"위 작업 내용과 공통 조건을 모두 읽었고, 이 배정서에 동의합니다."})]),nm,el("div",{className:"acts",style:"margin:0"},[ok])]));
    }
  }
  if(boss&&o.status==="offered"){const c=el("button",{type:"button",className:"mbtn",textContent:"배정 취소"});c.onclick=async()=>{if(!confirm("이 배정서를 취소할까요? (동의 전이라 취소할 수 있어요)"))return;const {error}=await db.rpc("wo_set",{p_id:o.id,p_status:"cancelled"});if(error)return alert(error.message);close();load()};acts.append(c)}
  if(boss&&o.status==="accepted"){
    const who=(s.assignee)||o.assignee_email,c=el("button",{type:"button",className:"mbtn p",textContent:"✓ 납품 완료 처리"});
    c.onclick=async()=>{const ok=await caution({title:"납품 완료 처리",okText:"완료 처리",rows:[["배정서",o.no+" · "+o.title],["작업자",who],["지금 단계",stageLab(o)],["정산 금액",won(o.amount)+" (보수 전액)"]],
        warn:["완료로 바꾸면 진행 단계가 '최종 전달(100%)'로 기록되고 정산 대상이 돼요. 되돌릴 수 없어요."],check:"최종 결과물을 받았고 납품을 승인해요."});
      if(!ok)return;const {error}=await db.rpc("wo_set",{p_id:o.id,p_status:"done"});if(error)return alert(error.message);close();toast("납품 완료로 바꿨어요 ✓");load()};acts.append(c);
    const pay=Math.round((o.amount||0)*(+o.stage||0)/100),k=el("button",{type:"button",className:"mbtn",textContent:"중도 종료 (킬피 정산)"});
    k.onclick=async()=>{const ok=await caution({title:"배정서 중도 종료",okText:"중도 종료",rows:[["배정서",o.no+" · "+o.title],["작업자",who],["지금 단계",stageLab(o)],["정산 금액",won(pay)+" (보수 "+won(o.amount)+"의 "+(+o.stage||0)+"%)"]],
        warn:["손님 취소 등으로 작업을 중간에 끝낼 때 써요. 종료하면 되돌릴 수 없고, 단계도 더 바꿀 수 없어요.","정산(프리랜서 지급)에 이미 올라간 미지급 건은 위 금액으로 바뀌어요."+(pay?"":" 0원이라 지급 취소로 표시돼요.")],check:"지금 단계가 맞는지 확인했어요."});
      if(!ok)return;const {error}=await db.rpc("wo_set",{p_id:o.id,p_status:"stopped"});if(error)return alert(error.message);close();toast("중도 종료했어요 · 정산 "+won(pay));load()};acts.append(k)}
  if(SIGNED.includes(o.status)&&(boss||mine)){
    if(o.pdf_path){const b=el("button",{type:"button",className:"mbtn p",textContent:"보관된 PDF 열기"});b.onclick=()=>openPdf(o);acts.append(b)}
    const g=el("button",{type:"button",className:"mbtn",textContent:o.pdf_path?"PDF 다시 보관":"PDF 보관하기"});g.onclick=async()=>{g.disabled=true;if(await archivePdf(o)){close();load()}else g.disabled=false};acts.append(g)}
  const pr=el("button",{type:"button",className:"mbtn",textContent:"인쇄"});pr.onclick=()=>printDoc(o);acts.append(pr);d.append(acts);
}
function printDoc(o){const w=open("","_blank");if(!w)return alert("팝업이 막혀 있어요.");
  w.document.write(`<!doctype html><meta charset="utf-8"><base href="${E(document.baseURI)}"><title>${E(o.no)} 작업 배정서</title><link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/pretendard@1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.css"><style>@page{size:A4;margin:12mm}body{margin:0}${DOCCSS}.wo2 tr,.wo2 li{break-inside:avoid}</style>${docHTML(o,stamp)}<script>onload=()=>setTimeout(()=>print(),400)<\/script>`);w.document.close()}

async function offerForm(pre){
  pre=pre&&pre.part&&pre.order?pre:null;                 /* 버튼으로 열면 클릭 이벤트가 들어오므로 걸러요 */
  if(!pk)return alert("단가표를 불러오지 못했어요. '작업·단가' 탭을 한 번 열고 다시 해 주세요.");
  if(!dir.length){const {data}=await db.rpc("staff_directory");dir=(data||[]).filter(r=>r.email);}
  const st=await getStamp();
  const {box,close}=modal(),f=el("div",{className:"wof"});box.style.maxWidth="760px";
  box.append(el("h2",{textContent:"＋ 작업 배정서 작성 · 결재"}),el("p",{className:"note",textContent:"내용을 채우고 아래에 서명해 결재를 올리면 파트너에게 배정서가 가요. 결재를 올린 뒤에는 대표님도 내용을 바꿀 수 없어요. 파트너가 동의 · 서명하면 양쪽 서명이 담긴 PDF가 자동으로 보관돼요."}),f);
  const plans=(pk.plans||[]).filter(p=>p.active);
  const inp=(p={})=>el("input",p),num=(p={})=>el("input",Object.assign({type:"number",min:0,inputMode:"numeric"},p));
  const labs=[...new Set([...LABS.slice(0,-1),...dir.map(r=>r.team).filter(t=>t&&!/경영지원/.test(t)),"기타"])];
  const lab=el("select",{},labs.map(t=>el("option",{value:t,textContent:t})));
  const ln=el("select",{},[el("option",{value:"",textContent:"직접 입력 (패키지 아님)"}),...plans.flatMap(p=>p.lines.map((l,i)=>el("option",{value:p.code+"|"+i,textContent:p.name+" · "+l.field+" · "+l.who+" · "+won(l.amount)})))]);
  const who=el("select",{},[el("option",{value:"",textContent:"파트너 선택"}),...dir.map(r=>el("option",{value:r.email.toLowerCase(),textContent:(r.nickname||r.name)+" · "+(r.team||"")+" ("+r.email+")"}))]);
  const ti=inp({maxLength:120,placeholder:"예: ○○님 커버곡 믹싱 (STANDARD 패키지)"}),sc=el("textarea",{rows:3,maxLength:2000,placeholder:"작업 내용 · 범위"});
  const pr=num({step:1000,placeholder:"고객 판매가"}),fee=num({step:0.5,max:13,value:13}),am=num({step:1000,placeholder:"파트너 보수 (부가세 포함)"});
  const pm=el("select",{},PAYM.map(t=>el("option",{value:t,textContent:t}))),calc=el("div",{className:"calc"});
  const du=inp({type:"date"}),rv=num({max:20,value:2}),dv=inp({maxLength:500,placeholder:"예: 마스터 WAV 24bit/48kHz · 스템 · 멀티트랙"});
  const srcT=el("select",{},[el("option",{value:"제공하지 않음",textContent:"원본 파일 제공하지 않음 (파트너 소유)"}),el("option",{value:"제공",textContent:"원본 파일 제공 (추가 대금)"})]),srcX=num({step:1000,placeholder:"추가 대금",hidden:true});srcT.onchange=()=>{srcX.hidden=srcT.value!=="제공"};
  /* 이용 범위는 공방마다 달라요. 음악은 마스터가 고객에게 가고 용도를 나누지 않아요(곡 저작권은 양도하지 않음). 일러스트는 굿즈 · 양도 옵션, 영상은 양도 옵션이 있어요 */
  const USE0=["기본 (영상 · 방송 · SNS · 홍보)","굿즈 포함","저작권 양도"],USE={"소리공방":["기본 (마스터는 고객 귀속 · 용도 제한 없음)"],"장면공방":["기본 (영상 · 방송 · SNS · 홍보)","저작권 양도"]};
  const useT=el("select",{}),useX=num({step:1000,placeholder:"추가 대금 (선택)"});
  const exT=el("select",{},["독점 (고객만 이용)","비독점"].map(t=>el("option",{value:t,textContent:t}))),exRow=el("label",{},["독점 여부",exT]);
  const fillUse=()=>{const cur=useT.value,ops=USE[lab.value]||USE0;useT.replaceChildren(...ops.map(t=>el("option",{value:t,textContent:t})));if(ops.includes(cur))useT.value=cur;exRow.hidden=lab.value==="소리공방";exRow.style.display=lab.value==="소리공방"?"none":""};fillUse();
  const pubT=el("select",{},[["공개 후","고객이 공개한 뒤 포트폴리오 사용"],["3개월","납품 뒤 3개월 안에 공개 · 지나면 포트폴리오 사용 (패키지 기본)"],["비공개","고객 비공개 요청 (포트폴리오 사용 불가)"]].map(([v,x])=>el("option",{value:v,textContent:x})));
  const nom=el("input",{type:"checkbox"}),cond=el("textarea",{rows:2,maxLength:1000,placeholder:"고객이 따로 요구한 조건 (예: 지체상금, 무상 수정 기간 3개월). 여기 적은 조건은 파트너가 동의해야 효력이 있어요."});
  /* 디렉팅(프로듀싱)은 고객이 원할 때 회사가 직접 하는 일이라 수수료가 아니에요. 결제 수수료 · 환전 비용과 함께 판매가에서 먼저 빼고, 남은 금액을 기준으로 수수료(13% 이하)를 계산해요 */
  const dfee=num({step:1000,placeholder:"없으면 비워 두세요"}),pcost=num({step:100,placeholder:"없으면 비워 두세요"});
  const base=()=>Math.max(0,Math.round(Number(pr.value)||0)-Math.round(Number(dfee.value)||0)-Math.round(Number(pcost.value)||0));
  const cr=inp({maxLength:200,placeholder:"예: Mixed by ○○ / Illustration by ○○"}),pv=el("input",{type:"checkbox"}),mm=el("textarea",{rows:2,maxLength:1000,placeholder:"특약 · 메모 (선택)"});
  /* 패키지 배분 */
  let split=[];const spl=el("div",{style:"display:grid;gap:6px"}),splSum=el("div",{className:"calc"}),useSplit=el("input",{type:"checkbox"});
  const drawSplit=()=>{const P=base(),F=Number(fee.value)||0;
    spl.replaceChildren(...split.map((r,i)=>{const ro=el("input",{value:r.role,placeholder:"역할"}),wo=el("input",{value:r.who,placeholder:"담당"}),pc=num({step:0.5,value:r.pct}),x=el("button",{type:"button",className:"mbtn",textContent:"✕"});
      const mi=el("input",{type:"radio",name:"splmine",checked:!!r.mine,title:"이 배정서를 받는 파트너의 줄"});mi.onchange=()=>{split.forEach(z=>z.mine=false);r.mine=true};
      ro.oninput=()=>{r.role=ro.value};wo.oninput=()=>{r.who=wo.value};pc.oninput=()=>{r.pct=Number(pc.value)||0;sum()};x.onclick=()=>{split.splice(i,1);drawSplit()};
      const a=el("span",{className:"am",textContent:P?won(Math.round(P*r.pct/100)):"-"});r._a=a;return el("div",{className:"spl"},[el("label",{className:"sigkeep",title:"이 배정서를 받는 파트너"},[mi,"본인"]),ro,wo,pc,a,x])}),
      el("div",{className:"spl"},[el("span"),el("b",{textContent:"회사 (수수료)"}),el("span",{textContent:"RIF STUDIO"}),el("span",{textContent:F+"%"}),el("span",{className:"am",textContent:P?won(Math.round(P*F/100)):"-"}),el("span")]));sum()};
  const sum=()=>{const P=base(),F=Number(fee.value)||0,t=split.reduce((s,r)=>s+(Number(r.pct)||0),0)+F;split.forEach(r=>{if(r._a)r._a.textContent=P?won(Math.round(P*r.pct/100)):"-"});
    splSum.replaceChildren(el("span",{className:Math.abs(t-100)<0.01?"ok":"bad",textContent:"합계 "+(Math.round(t*100)/100)+"% "+(Math.abs(t-100)<0.01?"✓":"— 100%가 되어야 결재를 올릴 수 있어요")}))};
  const addS=el("button",{type:"button",className:"mbtn",textContent:"＋ 배분 줄"});addS.onclick=()=>{split.push({role:"",who:"",pct:0,mine:false});drawSplit()};
  const splBox=el("div",{hidden:true,style:"display:grid;gap:6px"},[el("p",{className:"note",style:"margin:0",textContent:"'본인'으로 고른 줄만 파트너에게 보여요. 다른 파트너의 이름 · 비율 · 금액은 배정서와 PDF 어디에도 나오지 않아요."}),spl,el("div",{className:"sigtools"},[addS,splSum])]);useSplit.onchange=()=>{splBox.hidden=!useSplit.checked;drawSplit()};
  /* 킬피 */
  const skSel=el("select",{ariaLabel:"소리공방 상품"},Object.keys(SK).map(n=>el("option",{value:n,textContent:n}))),skRow=el("label",{hidden:true,style:"display:flex;gap:8px;align-items:center;margin:0 0 8px"},["상품 ",skSel,el("span",{className:"note",textContent:"상품을 고르면 소리공방 특약의 단계와 비율이 들어가요"})]);
  const pickKill=()=>{const s=lab.value==="소리공방";skRow.hidden=!s;return s?skOf(skSel.value):killOf(lab.value)};
  let kill=pickKill();const kl=el("div",{className:"kl"});
  const drawKill=()=>kl.replaceChildren(...kill.map(k=>{const i=num({value:k.pct,max:100});i.disabled=SKFIX.includes(k.stage)||k.pct===100;i.oninput=()=>{k.pct=Math.min(100,Math.max(0,Number(i.value)||0))};return el("label",{},[k.stage+" ",i,"%"])}));drawKill();
  lab.onchange=()=>{kill=pickKill();drawKill();fillUse()};skSel.onchange=()=>{kill=pickKill();drawKill()};
  const upc=()=>{const P0=Math.round(Number(pr.value)||0),P=base(),A=Math.round(Number(am.value)||0),F=Number(fee.value)||0;const t=[];
    if(P0&&P!==P0)t.push("수수료 기준 금액 "+won(P)+" (판매가 − 디렉팅 대가 − 결제 비용)");
    if(F>13)t.push("주의: 회사 수수료는 13%를 넘을 수 없어요");if(P0&&A>P)t.push("주의: 보수가 수수료 기준 금액보다 커요");
    if(A&&pm.value.startsWith("3.3"))t.push("3.3% 원천징수 "+won(wh(A))+" → 실지급 "+won(A-wh(A)));if(P&&!useSplit.checked&&!A)t.push("수수료 "+F+"% 기준 파트너 몫은 "+won(Math.round(P*(1-F/100))));
    calc.textContent=t.join(" · ");if(useSplit.checked)drawSplit()};[pr,fee,am,dfee,pcost].forEach(x=>x.oninput=upc);pm.onchange=upc;
  ln.onchange=()=>{if(!ln.value)return;const [c,i]=ln.value.split("|"),p=plans.find(x=>x.code===c),l=p.lines[+i];ti.value=p.name+" 패키지 · "+l.field+" — "+l.item;am.value=l.amount;pubT.value="3개월";if(l.assignee_email)who.value=l.assignee_email.toLowerCase();
    if(p.price){pr.value=p.price;fee.value=Math.min(13,p.fee_pct==null?13:Number(p.fee_pct));const F=Number(fee.value);split=p.lines.map((x,j)=>({role:x.field,who:x.who,pct:Math.round((x.amount||0)/p.price*10000)/100,mine:j===+i}));
      if(split.length){const o=split.slice(0,-1).reduce((s,r)=>s+r.pct,0);split[split.length-1].pct=Math.round((100-F-o)*100)/100}useSplit.checked=p.lines.length>1;splBox.hidden=!useSplit.checked;drawSplit()}upc()};
  /* 직인 */
  const stOn=el("input",{type:"checkbox",checked:!!st,disabled:!st});
  const stUp=el("input",{type:"file",accept:"image/png",hidden:true}),stBtn=el("button",{type:"button",className:"mbtn",textContent:st?"직인 바꾸기":"직인 등록 (PNG)"});stBtn.onclick=()=>stUp.click();
  stUp.onchange=async()=>{const fl=stUp.files[0];if(!fl)return;const img=await new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=URL.createObjectURL(fl)});
    const c=document.createElement("canvas"),k=Math.min(1,360/Math.max(img.width,img.height));c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);c.getContext("2d").drawImage(img,0,0,c.width,c.height);
    const durl=c.toDataURL("image/png"),{error}=await db.rpc("asset_set",{p_key:"stamp_round",p_data:durl});if(error)return alert("직인을 등록하지 못했어요: "+error.message);stamp=durl;stOn.disabled=false;stOn.checked=true;stBtn.textContent="직인 바꾸기";toast("직인을 등록했어요 ✓")};
  const pad=sigPad(),go=el("button",{type:"button",className:"btn",textContent:"서명하고 결재 올리기"});
  go.onclick=async()=>{const A=Math.round(Number(am.value)||0),P=pr.value===""?null:Math.round(Number(pr.value)),F=Number(fee.value),D=Math.round(Number(dfee.value)||0),C=Math.round(Number(pcost.value)||0);
    if(!who.value)return alert("파트너를 골라 주세요.");if(!ti.value.trim())return alert("작업 이름을 적어 주세요.");if(A<=0)return alert("파트너 보수를 넣어 주세요.");
    if(!(F>=0&&F<=13))return alert("회사 수수료는 0~13% 사이여야 해요.");if(P!=null&&A>P-D-C)return alert("보수가 수수료 기준 금액(판매가 − 디렉팅 대가 − 결제 비용)보다 클 수 없어요.");
    if((D||C)&&P==null)return alert("디렉팅 대가나 결제 비용을 적으려면 판매가를 넣어 주세요.");
    if(!cr.value.trim())return alert("크레딧 표기를 적어 주세요. 크레딧 없이 납품하는 주문은 받지 않아요.");
    const sp=useSplit.checked?split.filter(r=>r.role||r.who||r.pct).map(r=>({role:r.role.trim(),who:r.who.trim(),pct:Number(r.pct)||0,mine:!!r.mine})):[];
    if(sp.length&&sp.filter(r=>r.mine).length!==1)return alert("패키지 배분에서 이 배정서를 받는 파트너의 줄에 '본인'을 하나 골라 주세요.\n파트너에게는 그 줄만 보여요.");
    if(sp.length){if(!P)return alert("패키지 배분을 쓰려면 판매가를 넣어 주세요.");sp.push({role:"회사 (수수료)",who:"RIF STUDIO",pct:F,mine:false});const t=sp.reduce((s,r)=>s+r.pct,0);if(Math.abs(t-100)>=0.01)return alert("패키지 배분 합계가 100%가 아니에요 (지금 "+t+"%).")}
    const sig=pad.png();if(!sig)return alert("대표님 서명을 그려 주세요.");
    if(!confirm(who.selectedOptions[0].textContent+"\n"+ti.value+"\n보수 "+won(A)+(P?" / 판매가 "+won(P):"")+"\n\n서명하고 결재를 올릴까요? 올린 뒤에는 내용을 바꿀 수 없어요."))return;go.disabled=true;
    const {data:made,error}=await db.rpc("wo_offer2",{p:{title:ti.value.trim(),scope:sc.value,assignee:who.value,amount:A,price:P,fee_pct:F,lab:lab.value,due:du.value||null,revisions:Math.round(Number(rv.value)||0),
      plan_code:ln.value?ln.value.split("|")[0]:null,memo:mm.value,pay_method:pm.value,deliver:dv.value,source:{type:srcT.value,extra:srcT.value==="제공"?Math.round(Number(srcX.value)||0):0},
      usage:{type:useT.value,extra:Math.round(Number(useX.value)||0)},credit:cr.value.trim(),private:pubT.value==="비공개",publish:pubT.value,exclusive:lab.value==="소리공방"?"":exT.value,nominated:nom.checked,cond:cond.value,direct_fee:D,pay_cost:C,split:sp,kill:kill.map(k=>({stage:k.stage,pct:k.pct})),checks:CHECKS,boss_sig:sig,stamp:stOn.checked&&!!stamp}});
    go.disabled=false;if(error)return alert("결재를 올리지 못했어요: "+error.message);if(pad.keep())db.rpc("sig_set",{p_sig:sig});close();toast("결재를 올렸어요 · 파트너에게 배정서가 갔어요 ✓");load();
    if(pre&&pre.onDone&&made)try{await pre.onDone(made)}catch(e){console.error(e)}};
  const L=(t,c)=>el("label",{},[t,c]);
  f.append(el("fieldset",{},[el("legend",{textContent:"1. 작업 정보"}),el("div",{className:"row2"},[L("공방",lab),L("패키지 항목에서 불러오기",ln)]),L("파트너",who),L("작업 이름",ti),L("작업 내용 · 범위",sc)]),
    el("fieldset",{},[el("legend",{textContent:"2. 보수"}),el("div",{className:"row3"},[L("판매가 (원)",pr),L("회사 수수료 (%, 13 이하)",fee),L("파트너 보수 (부가세 포함)",am)]),
      el("div",{className:"row2"},[L("디렉팅(프로듀싱) 대가 (원 · 고객이 원한 경우)",dfee),L("결제 수수료 · 환전 비용 (원 · 해외 결제 등)",pcost)]),L("지급 방식",pm),calc,
      el("label",{className:"sigkeep"},[useSplit," 패키지 배분 쓰기 (여러 파트너가 함께 하는 패키지)"]),splBox]),
    el("fieldset",{},[el("legend",{textContent:"3. 일정 · 납품"}),el("div",{className:"row2"},[L("마감일",du),L("기본 수정 횟수",rv)]),L("납품 파일",dv),el("div",{className:"row2"},[srcT,srcX])]),
    el("fieldset",{},[el("legend",{textContent:"4. 권리 · 크레딧"}),el("div",{className:"row2"},[useT,useX]),exRow,L("크레딧 표기 (필수)",cr),L("공개 · 포트폴리오",pubT),el("label",{className:"sigkeep"},[nom," 고객이 이 파트너를 지명한 주문"])]),
    el("fieldset",{},[el("legend",{textContent:"5. 취소 정산 (킬피)"}),skRow,kl]),
    el("fieldset",{},[el("legend",{textContent:"고객 특별 조건"}),cond]),
    el("fieldset",{},[el("legend",{textContent:"특약 · 메모"}),mm]),
    el("fieldset",{},[el("legend",{textContent:"대표 결재 서명"}),pad.box,el("div",{className:"sigtools"},[el("label",{className:"sigkeep"},[stOn," 회사 직인 함께 찍기"]),stBtn,stUp,...(st?[el("img",{src:st,alt:"",style:"height:40px"})]:[el("span",{className:"note",textContent:"직인을 한 번 등록하면 다음부터 자동으로 찍혀요"})])])]),go);
  /* 주문의 파트에서 열었을 때: 단가표 줄 · 공방 · 파트너 · 작업 이름을 미리 채워요 (모두 고칠 수 있어요) */
  if(pre){const F=pre.part.field,B=+pre.part.base||0,LABOF={"믹싱":"소리공방","일러":"붓끝공방","일러스트":"붓끝공방","영상":"장면공방"};
    const cand=[...ln.options].filter(o=>{if(!o.value)return false;const [c,i]=o.value.split("|"),p=plans.find(x=>x.code===c),l=p&&p.lines[+i];return l&&l.field===F&&(+l.amount||0)===B});
    const opt=cand.find(o=>{const p=plans.find(x=>x.code===o.value.split("|")[0]);return p&&+p.price===+pre.order.total})||(cand.length===1?cand[0]:null);
    let hint="";
    if(opt){ln.value=opt.value;ln.onchange();const [c,i]=opt.value.split("|");hint=String(plans.find(x=>x.code===c).lines[+i].who||"")}else am.value=B||"";
    if(LABOF[F]){lab.value=LABOF[F];lab.onchange()}
    ti.value=(opt?plans.find(x=>x.code===opt.value.split("|")[0]).name+" · ":"")+F+" (주문 "+pre.order.no+")";
    /* 손님이 고른 담당(옵션) → 없으면 단가표의 담당 이름으로 파트너를 골라 둬요 */
    const key=Object.keys(pre.opts||{}).find(k=>k.includes(F)||(F==="일러"&&k.includes("일러스트"))),guess=String((key&&pre.opts[key])||(hint.includes("/")?"":hint)).toLowerCase().trim();
    if(guess&&!who.value){const r=dir.find(r=>[r.nickname,r.name,r.name_en].some(n=>n&&(guess===String(n).toLowerCase()||guess.startsWith(String(n).toLowerCase()+" "))));if(r)who.value=r.email.toLowerCase()}
    box.querySelector("p.note").textContent="주문 "+pre.order.no+"의 '"+F+"' 파트 배정서예요. 미리 채운 내용을 확인하고 서명해 결재를 올리면, 그 파트에 자동으로 연결돼요. 결재를 올린 뒤에는 내용을 바꿀 수 없어요."}
  upc();
}

/* ---------- 패키지 단가표 ---------- */
/* 원천징수 3.3% = 소득세 3% + 지방소득세(소득세의 10%), 원 단위 내림 — 작업 배정서와 같은 계산 */
const net=a=>a-wh(a);
function drawPlans(){
  const b=$("wkbody"),boss=pk.boss,m=me();
  if(edit&&boss)return drawEditor();
  const plans=pk.plans||[];if(!plans.length){b.replaceChildren(el("p",{className:"note",textContent:boss?"아직 게시된 단가표가 없어요.":"지금 게시된 패키지 중 내가 맡는 항목이 없어요."}));return}
  b.replaceChildren(el("div",{className:"pgrid"},plans.map(p=>{const cost=p.lines.reduce((s,l)=>s+(l.amount||0),0);
    const rows=p.lines.map(l=>el("tr",{className:l.assignee_email&&l.assignee_email.toLowerCase()===m?"mine":""},[el("td",{textContent:l.field}),el("td",{textContent:l.who}),el("td",{textContent:l.item}),el("td",{className:"a",textContent:won(l.amount)}),el("td",{className:"a net",textContent:"실수령 "+won(net(l.amount||0))})]));
    /* 스토어 연결: 단가표 판매가와 스토어에서 지금 받는 값이 다르면 알려 주고, 한 번에 맞출 수 있어요 */
    const st=p.store,sync=[];
    if(boss&&st){const same=st.unit===p.price,ended=st.sale_price!=null&&st.unit!==st.sale_price;
      const row=el("div",{className:"pf",style:"border-top:1px dashed var(--ln2);font-size:12.5px;align-items:center;gap:8px;flex-wrap:wrap"},[el("span",{textContent:"스토어 「"+st.name+"」 "+won(st.unit)+(st.sale_price!=null&&st.unit===st.sale_price?" (정가 "+won(st.price)+")":"")+(ended?" · 세일 기간 아님":"")+(st.sale_until&&!ended?" · "+new Date(st.sale_until).toLocaleDateString("ko-KR",{month:"numeric",day:"numeric"})+"까지":"")+(st.status==="draft"?" · 숨김":"")}),el("b",{className:same?"ok":"no",textContent:same?"✓ 단가표와 같아요":"≠ 단가표 "+won(p.price)})]);
      if(!same){const bt=el("button",{type:"button",className:"mbtn",textContent:"스토어 판매가 맞추기"});bt.onclick=async()=>{if(!confirm("스토어 「"+st.name+"」의 판매가를 "+won(p.price)+"으로 바꿀까요?\n(정가 "+won(st.price)+"보다 낮으면 할인가로 들어가요)"))return;bt.disabled=true;const {error}=await db.rpc("pkg_push_price",{p_plan:p.id});if(error){bt.disabled=false;return alert("바꾸지 못했어요: "+error.message)}toast("스토어 판매가를 맞췄어요 ✓");load()};row.append(bt)}
      sync.push(row)}
    else if(boss)sync.push(el("div",{className:"pf",style:"border-top:1px dashed var(--ln2);font-size:12.5px;color:var(--mut)"},[el("span",{textContent:"스토어 상품과 연결되지 않았어요 (단가표 편집에서 연결)"})]));
    const foot=boss?[el("div",{className:"pf"},[el("span",{textContent:"판매가 "+won(p.price)+" · 원가 "+won(cost)}),el("b",{className:(p.price-cost)>=p.price*0.13?"ok":"no",textContent:"몫 "+won(p.price-cost)+(p.price?" ("+((p.price-cost)/p.price*100).toFixed(1)+"%)":"")})]),...sync]:[];
    return el("div",{className:"pcard",style:p.active?"":"opacity:.55"},[el("h3",{textContent:p.name+(p.active?"":" (숨김)")}),el("p",{className:"pd",textContent:p.descr}),el("table",{},[el("tbody",{},rows)]),...foot])})));
}
function drawEditor(){
  const b=$("wkbody"),data=JSON.parse(JSON.stringify(pk.plans||[]));
  /* 예전 단가표(파트 가격 없음)는 작업자 몫에서 파트 가격을 거꾸로 채워요 */
  data.forEach(p=>{p.fee_pct=p.fee_pct==null?13:Number(p.fee_pct);p.lines.forEach(l=>{if(!l.gross)l.gross=Math.round((l.amount||0)/(1-p.fee_pct/100)/100)*100})});
  const wrap=el("div");
  const render=()=>{wrap.replaceChildren(...data.map((p,pi)=>{
    const inp=(o,k,ph,num)=>{const i=el("input",{value:o[k]??"",placeholder:ph,className:num?"num":""});if(num)i.type="number";i.oninput=()=>{o[k]=num?Math.max(0,Number(i.value)||0):i.value;if(num&&p._calc)p._calc()};if(num)i.inputMode="decimal";return i};
    /* 잠긴 칸: 계산 결과만 보여 줘요 (직접 고칠 수 없음) */
    const lock=(lab,cl)=>{const o=el("output",{className:"lk"});return [el("label",{className:"lf "+cl},[el("span",{textContent:lab+" (잠금)"}),o]),o]};
    const outs=[];
    /* 항목 한 줄: 파트 가격을 적으면 회사 몫 · 작업자 몫 · 3.3% 뗀 실수령이 바로 계산돼요 */
    const rows=p.lines.map((l,li)=>{const x=el("button",{type:"button",className:"mbtn lx",textContent:"✕",title:"항목 삭제"});x.onclick=()=>{p.lines.splice(li,1);render()};
      const f=(k,lab,ph,num,cl)=>el("label",{className:"lf "+cl},[el("span",{textContent:lab}),inp(l,k,ph,num)]);
      const [cA,oC]=lock("회사 몫","c6"),[wA,oW]=lock("작업자 몫","c7"),[nA,oN]=lock("3.3% 뗀 실수령","c8");outs.push([l,oC,oW,oN]);
      return el("div",{className:"lrow"},[f("field","분야","믹싱",0,"c1"),f("who","담당","이름",0,"c2"),f("assignee_email","담당 메일 (선택)","name@rif-studio.com",0,"c3"),f("item","작업 내용","예: 소리 다듬기",0,"c4"),f("gross","파트 가격 (원)","100000",1,"c5"),cA,wA,nA,x])});
    const prO=el("output",{className:"lk"}),sum=el("div",{className:"pf"});
    const calc=()=>{const fp=Number(p.fee_pct)||0;let G=0,C=0,W=0,N=0;
      outs.forEach(([l,oC,oW,oN])=>{const g=Math.round(Number(l.gross)||0),c=Math.round(g*fp/100),w=g-c;l.amount=w;G+=g;C+=c;W+=w;N+=net(w);oC.textContent=won(c);oW.textContent=won(w);oN.textContent=won(net(w))});
      p.price=G;prO.textContent=won(G);
      sum.replaceChildren(el("span",{textContent:"판매가 "+won(G)+" = 작업자 몫 "+won(W)+" (3.3% 뗀 실수령 합계 "+won(N)+", 원천세 "+won(W-N)+")"}),el("b",{className:"ok",textContent:"회사 몫 "+won(C)+" ("+fp+"%)"}))};
    p._calc=calc;
    const add=el("button",{type:"button",className:"mbtn",textContent:"＋ 항목"});add.onclick=()=>{p.lines.push({field:"",who:"",assignee_email:"",item:"",gross:0,amount:0});render()};
    const act=el("input",{type:"checkbox",checked:p.active!==false});act.onchange=()=>{p.active=act.checked};
    const del=el("button",{type:"button",className:"mbtn",textContent:"플랜 삭제"});del.onclick=()=>{if(confirm(p.name+" 플랜을 지울까요? (게시해야 반영돼요)")){data.splice(pi,1);render()}};
    const fee=inp(p,"fee_pct","13",1);fee.step="0.5";fee.min="0";fee.max="100";
    const lk=el("select",{},[el("option",{value:"",textContent:"연결 안 함"}),...(pk.products||[]).map(x=>el("option",{value:x.id,textContent:x.name}))]);lk.value=p.product_id||"";lk.onchange=()=>{p.product_id=lk.value||null};
    return el("div",{className:"pcard ped",style:"margin-bottom:14px"},[el("div",{className:"row4"},[
        el("label",{className:"lf"},[el("span",{textContent:"코드"}),inp(p,"code","예: BASIC")]),el("label",{className:"lf"},[el("span",{textContent:"이름"}),inp(p,"name","이름")]),
        el("label",{className:"lf"},[el("span",{textContent:"회사 몫 (%)"}),fee]),el("label",{className:"lf"},[el("span",{textContent:"판매가 = 파트 가격 합계 (잠금)"}),prO])]),
      el("div",{style:"margin:6px 0;display:grid;grid-template-columns:1fr minmax(180px,260px);gap:8px;align-items:end"},[inp(p,"descr","설명"),el("label",{className:"lf"},[el("span",{textContent:"연결할 스토어 상품"}),lk])]),el("div",{className:"lrows"},rows),sum,el("div",{className:"wkbar",style:"margin:8px 0 0"},[add,el("label",{style:"display:flex;gap:6px;align-items:center;font-size:13px;white-space:nowrap"},[act,"게시"]),el("span",{className:"sp"}),del])])}));data.forEach(p=>p._calc&&p._calc())};
  render();
  const addp=el("button",{type:"button",className:"mbtn",textContent:"＋ 플랜 추가"});addp.onclick=()=>{data.push({code:"",name:"",descr:"",price:0,fee_pct:13,active:true,lines:[]});render()};
  const note=el("input",{placeholder:"이번 변경 메모 (예: 우듭 단가 반영)",style:"flex:1 1 240px"}),save=el("button",{type:"button",className:"btn",textContent:"새 버전으로 게시"});
  save.onclick=async()=>{if(data.some(p=>!String(p.code).trim()||!String(p.name).trim()))return alert("플랜마다 코드와 이름을 넣어 주세요.");
    if(!confirm("이 단가표를 새 버전으로 게시할까요?\n이미 동의한 작업 배정서에는 영향이 없어요."))return;save.disabled=true;
    const body=data.map(({_calc,store,...p})=>p);
    const {data:v,error}=await db.rpc("pkg_save",{p_plans:body,p_note:note.value});save.disabled=false;if(error)return alert("게시하지 못했어요: "+error.message);edit=false;toast("단가표 v"+v+" 게시 ✓");load()};
  b.replaceChildren(wrap,el("div",{className:"wkbar"},[addp,note,save]));
}
const toast=t=>{try{window.RIFAPP&&RIFAPP.toast(t)}catch(_){}};
/* 대표 화면: 파트너가 단계를 고르면 바로 반영해요 (단계 기록의 실시간 알림 → 목록 다시 읽기 · 스토어 주문에도 알림) */
let liveCh=null;
async function goLive(){if(liveCh)return;const {data:b}=await db.rpc("is_boss");if(!b)return;
  try{liveCh=db.channel("wo-stage").on("postgres_changes",{event:"INSERT",schema:"public",table:"work_stage_log"},async p=>{const r=p.new||{};
      if((r.by_email||"").toLowerCase()!==me())toast((r.who||"파트너")+" · "+(r.title||r.wo_no||"배정서")+" → "+(r.kind==="rev"?(r.label||"수정 기록"):(r.label||"단계")+" "+r.to_stage+"%"));
      try{window.dispatchEvent(new CustomEvent("rif:wostage",{detail:r}))}catch(_){}
      relist()})
    /* 파트너가 배정서에 동의 · 거절하면 바로 알려요 */
    .on("postgres_changes",{event:"INSERT",schema:"public",table:"erp_feed"},p=>{const r=p.new||{};if(r.scope!=="boss")return;toast(""+r.title);relist()}).subscribe()}catch(_){}}
async function relist(){const {data}=await db.rpc("wo_list");if(data){orders=data;badge();if(pk&&view==="o"&&$("pk")&&!$("pk").hidden&&$("wkbody")&&!asWho&&!document.querySelector(".mod .wodoc"))drawOrders()}}
function start(){if(started)return;started=true;
  const tb=document.querySelector('#tabs button[data-t="k"]');if(tb)tb.addEventListener("click",load);
  /* 로그인되면 받은 배정서 숫자(배지)를 먼저 채워요 */
  const t=setInterval(async()=>{if(!me())return;clearInterval(t);const {data}=await db.rpc("wo_list");if(data){orders=data;badge()}goLive()},1500)}
start();
return {load,makePdf,offer:async pre=>{if(!pk)await load();return offerForm(pre)}};
})();
