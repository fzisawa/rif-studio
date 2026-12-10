/* 인트라넷 앱 화면(폰) — 하단 탭 · 상단 바 · 더보기 · 뒤로가기. PC 화면에는 영향을 주지 않아요.
   이 파일이 없어도 인트라넷은 예전 모양 그대로 동작해요. */
(()=>{try{
const $=i=>document.getElementById(i),H=document.documentElement,mq=matchMedia("(max-width:760px)");
const tabs=$("tabs"),app=$("app"),box=$("box");if(!tabs||!app||!box)return;
const mk=(t,p,c)=>{const e=Object.assign(document.createElement(t),p||{});(c||[]).forEach(x=>e.append(x));return e};
const ZN=window.RIFZONE||{id:"home",zones:{},badge:()=>0,others:()=>[]},ZID=ZN.id;
const NAME={b:"게시판",t:ZID==="sales"?"스토어 주문":"업무",k:"작업·단가",m:"정산",i:"메일",c:"채팅",q:"문의 게시판",e:"사원 정보",s:"내 프로필",v:ZID==="erp"?"문서 결재":"문서",a:"계약",g:"고객 계약",d:"드라이브"};
/* 더보기 창의 그림 (24칸 선 그림) */
const IC={
  d:"<path d='M3.5 7.5a2 2 0 0 1 2-2h4l2 2.5h7a2 2 0 0 1 2 2v7.5a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z'/><path d='M3.5 11h17'/>",
  v:"<path d='M7 3.5h7l4.5 4.5v11a1.5 1.5 0 0 1-1.5 1.5H7A1.5 1.5 0 0 1 5.5 19V5A1.5 1.5 0 0 1 7 3.5z'/><path d='M14 3.5V8h4.5'/><path d='M9 12.5h6M9 16h6'/>",
  a:"<path d='M7 3.5h7l4.5 4.5v11a1.5 1.5 0 0 1-1.5 1.5H7A1.5 1.5 0 0 1 5.5 19V5A1.5 1.5 0 0 1 7 3.5z'/><path d='M14 3.5V8h4.5'/><path d='M8.5 11.5h3.5'/><path d='M8.5 16.8c.9-2.4 1.8-2.4 2.3-.9s1.2 1.4 1.9 0 1.5-1 2.8.3'/>",
  g:"<path d='M3.5 20V6.5a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1V20'/><path d='M2.5 20h19'/><path d='M6.5 9h2M6.5 12.5h2M6.5 16h2'/><circle cx='17' cy='10.5' r='2.3'/><path d='M13.5 20v-1.3a3.5 3.5 0 0 1 7 0V20'/>",
  k:"<rect x='5.5' y='4.5' width='13' height='16' rx='2'/><path d='M9.5 4.5v-1h5v1'/><path d='M9 10h6M9 13.5h6M9 17h3.5'/>",
  m:"<path d='M4 20h16'/><rect x='6' y='11' width='3' height='6.5' rx='.8'/><rect x='10.5' y='6' width='3' height='11.5' rx='.8'/><rect x='15' y='9' width='3' height='8.5' rx='.8'/>",
  q:"<path d='M5 5h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-7l-4.5 3.5V17H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z'/><path d='M10 9.6a2 2 0 1 1 3 1.7c-.6.4-1 .8-1 1.4'/><path d='M12 14.9v.1'/>",
  e:"<circle cx='9' cy='9' r='3'/><path d='M3.5 19v-.5a5.5 5.5 0 0 1 11 0v.5'/><circle cx='17' cy='10' r='2.3'/><path d='M16.8 14.6a4.2 4.2 0 0 1 3.7 4.2v.2'/>",
  s:"<circle cx='12' cy='12' r='8.5'/><circle cx='12' cy='10' r='2.8'/><path d='M6.8 18.2a5.5 5.5 0 0 1 10.4 0'/>",
  adm:"<path d='M5 7h9M18 7h1M5 12h2M11 12h8M5 17h7M16 17h3'/><circle cx='16' cy='7' r='2'/><circle cx='9' cy='12' r='2'/><circle cx='14' cy='17' r='2'/>",
  inst:"<rect x='7' y='3' width='10' height='18' rx='2.5'/><path d='M12 8v6M9.5 11.5L12 14l2.5-2.5'/>",
  site:"<circle cx='12' cy='12' r='8.5'/><path d='M3.5 12h17'/><path d='M12 3.5c2.4 2.5 3.5 5.4 3.5 8.5s-1.1 6-3.5 8.5c-2.4-2.5-3.5-5.4-3.5-8.5s1.1-6 3.5-8.5z'/>",
  out:"<path d='M14 4.5H7a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h7'/><path d='M10.5 12H20M17 8.5l3.5 3.5-3.5 3.5'/>",
  zhome:"<path d='M4 11l8-6.5 8 6.5'/><path d='M6 9.8V19.5h12V9.8'/><path d='M10 19.5v-5h4v5'/>",
  zsales:"<path d='M6 8h12l-1 11.5H7z'/><path d='M9 8V7a3 3 0 0 1 6 0v1'/>",
  zerp:"<path d='M4 20h16'/><path d='M5 15.5l4.5-4.5 3 3 6-6.5'/><path d='M15 7.5h3.5V11'/>"};
const svg=k=>{const t=document.createElement("template");t.innerHTML="<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'>"+IC[k]+"</svg>";return t.content.firstChild};
/* 아래 탭에는 이 구역의 주요 탭(최대 4개)과 가운데 더보기를 두고, 나머지 탭과 다른 구역은 더보기 창 안에 있어요.
   어느 탭이 아래 줄에 오는지는 zone.js 가 data-bar 로 표시해 둬요 */
const tb=t=>tabs.querySelector('button[data-t="'+t+'"]'),live=b=>!!b&&!b.hidden&&!b.hasAttribute("data-zx");
const barTabs=()=>[...tabs.querySelectorAll("button[data-t][data-bar]")].filter(live).sort((a,b)=>a.dataset.bar-b.dataset.bar);
const sheetTabs=()=>[...tabs.querySelectorAll("button[data-t]:not([data-bar])")].filter(live).map(b=>b.dataset.t);
H.classList.add("ash");
const sa=matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;if(sa)H.classList.add("ash-sa");
/* 상단 바 */
const ttl=mk("b",{className:"ash-ttl",textContent:"게시판"}),av=mk("button",{type:"button",className:"ash-av",ariaLabel:"더보기"});
const bar=mk("div",{className:"ash-bar"},[mk("span",{className:"ash-logo"}),ttl,av]);box.prepend(bar);
/* 더보기 버튼 (하단 탭 5번째) */
const mbd=mk("span",{className:"bd",hidden:true}),more=mk("button",{type:"button",className:"ash-more"},["더보기 ",mbd]);more.setAttribute("aria-pressed","false");tabs.append(more);
/* 더보기 안으로 들어간 탭의 알림 수를 더해 더보기 버튼에 보여 줘요 */
const bdOf=t=>{const b=tabs.querySelector('button[data-t="'+t+'"]');if(!b||b.hidden)return 0;const x=b.querySelector(".bd");return x&&!x.hidden?(parseInt(x.textContent,10)||0):0};
/* 아래 줄 배치: 더보기가 가운데 오게 순서를 매겨요 (탭 수는 권한에 따라 달라져요) */
/* 탭이 짝수 개면 더보기가 한가운데, 홀수 개면 맨 끝에 와요. 순서는 폰 앱 화면에서만 쓰여요 (--o) */
const layout=()=>{const bs=barTabs(),mid=bs.length%2?bs.length:bs.length/2;bs.forEach((b,i)=>{const o=String(i<mid?i+1:i+2);if(b.style.getPropertyValue("--o")!==o)b.style.setProperty("--o",o)});const mo=String(mid+1);if(more.style.getPropertyValue("--o")!==mo)more.style.setProperty("--o",mo);
  const c=String(bs.length+1);if(tabs.style.getPropertyValue("--bar-n")!==c)tabs.style.setProperty("--bar-n",c)};
const sumBd=()=>{layout();const n=sheetTabs().reduce((a,t)=>a+bdOf(t),0)+ZN.others().reduce((a,z)=>a+ZN.badge(z),0),tx=n>99?"99+":String(n||"");if(mbd.hidden!==!n)mbd.hidden=!n;if(mbd.textContent!==tx)mbd.textContent=tx};
new MutationObserver(sumBd).observe(tabs,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:["hidden"]});sumBd();
const cur=()=>{const b=tabs.querySelector('button[data-t][aria-pressed="true"]');return b?b.dataset.t:"b"};
const sync=()=>{const t=cur();H.dataset.tab=t;ttl.textContent=NAME[t]||"";more.setAttribute("aria-pressed",String(!(tb(t)&&tb(t).hasAttribute("data-bar"))));
  const pa=$("pfav");if(pa){av.style.backgroundImage=pa.style.backgroundImage;av.textContent=pa.style.backgroundImage?"":pa.textContent}};
const inSync=()=>{H.classList.toggle("ash-in",!app.hidden&&!box.hidden);sync()};
new MutationObserver(inSync).observe(app,{attributes:true,attributeFilter:["hidden"]});
new MutationObserver(inSync).observe(box,{attributes:true,attributeFilter:["hidden"]});
{const pa=$("pfav");if(pa)new MutationObserver(sync).observe(pa,{attributes:true,childList:true,characterData:true,subtree:true})}
/* 더보기 시트: 아래에서 올라오고, 아래로 끌어 내리거나 바깥을 누르면 닫혀요 */
let sheet=null;
const closeSheet=()=>{if(!sheet)return;const el=sheet;sheet=null;H.classList.remove("ash-lock");el.classList.add("closing");setTimeout(()=>el.remove(),220)};
function openSheet(){if(sheet)return closeSheet();
  const go=t=>()=>{const b=tabs.querySelector('button[data-t="'+t+'"]');if(b)b.click();scrollTo(0,0)};
  const shown=t=>{const b=tabs.querySelector('button[data-t="'+t+'"]');return !!b&&!b.hidden},now=cur();
  const tile=(t,label)=>{const n=bdOf(t),b=mk("button",{type:"button",className:"ash-tile"+(now===t?" on":"")},[mk("i",{},[svg(t)]),mk("span",{textContent:label}),...(n?[mk("em",{textContent:n>99?"99+":String(n)})]:[])]);b.onclick=()=>{closeSheet();go(t)()};return b};
  const row=(ic,t,fn,cls)=>{const b=mk("button",{type:"button",className:"ash-row "+(cls||"")},[mk("span",{className:"ash-ic"},[svg(ic)]),mk("span",{textContent:t})]);b.onclick=()=>{closeSheet();fn()};return b};
  const TL={v:NAME.v,d:"드라이브",a:"계약",g:"고객 계약",k:"작업 · 단가",m:"ERP",q:"문의 게시판",e:"사원 정보",s:"내 프로필",t:NAME.t,b:"게시판",i:"메일",c:"채팅"};
  const tiles=sheetTabs().map(t=>tile(t,TL[t]||NAME[t]||t));
  /* 다른 구역으로 가는 칸 */
  const ztile=z=>{const n=ZN.badge(z),b=mk("button",{type:"button",className:"ash-tile zone"},[mk("i",{},[svg("z"+z)]),mk("span",{textContent:ZN.zones[z].name}),...(n?[mk("em",{textContent:n>99?"99+":String(n)})]:[])]);b.onclick=()=>{location.href=ZN.zones[z].url};return b};
  const ztiles=ZN.others().map(ztile);
  const who=($("who")||{}).textContent||"",rows=[];
  const adm=$("admlink");if(adm&&!adm.hidden)rows.push(row("adm","관리자 페이지",()=>{location.href=adm.href}));
  if(!sa)rows.push(row("inst","앱으로 설치하기",()=>{const d=document.querySelector("details.inst");if(!d)return;const pm=$("pm"),pb=$("pmb");if(pm&&pb){pb.replaceChildren(mk("h2",{textContent:"앱으로 설치하기"}),d.querySelector(".instb").cloneNode(true));pm.hidden=false}}));
  rows.push(row("site","RIF STUDIO 사이트",()=>{location.href="../"}),row("out","로그아웃",()=>{const o=$("out");if(o&&confirm("로그아웃할까요?"))o.click()},"out"));
  const pa=mk("span",{className:"ash-av big"});pa.style.backgroundImage=av.style.backgroundImage;pa.textContent=av.textContent;
  const sbox=mk("div",{className:"ash-sbox"},[mk("div",{className:"ash-grip"}),mk("div",{className:"ash-me"},[pa,mk("div",{},[mk("b",{textContent:"RIF Intranet"}),mk("span",{textContent:who})])]),...(tiles.length?[mk("div",{className:"ash-grid"},tiles)]:[]),...(ztiles.length?[mk("p",{className:"ash-sec",textContent:"다른 화면으로"}),mk("div",{className:"ash-grid"},ztiles)]:[]),mk("div",{className:"ash-rows"},rows)]);
  const el=mk("div",{className:"ash-sheet"},[sbox]);sheet=el;
  el.onclick=e=>{if(e.target===el)closeSheet()};
  /* 아래로 끌어 내려 닫기: 손가락을 따라 내려가고, 조금만 내렸으면 제자리로 돌아와요 */
  let y0=null,dy=0,t0=0;
  sbox.addEventListener("touchstart",e=>{if(sbox.scrollTop>0||e.touches.length!==1){y0=null;return}y0=e.touches[0].clientY;dy=0;t0=Date.now()},{passive:true});
  sbox.addEventListener("touchmove",e=>{if(y0===null)return;dy=e.touches[0].clientY-y0;if(dy<=0){dy=0;sbox.style.transform="";return}if(e.cancelable)e.preventDefault();sbox.style.transition="none";sbox.style.transform="translateY("+dy+"px)";el.style.backgroundColor="rgba(0,0,0,"+Math.max(0,.5*(1-dy/sbox.offsetHeight)).toFixed(3)+")"},{passive:false});
  const end=()=>{if(y0===null)return;y0=null;sbox.style.transition="";const fast=dy>24&&dy/(Date.now()-t0||1)>.6;
    if(dy>sbox.offsetHeight*.28||fast){el.style.backgroundColor="";closeSheet()}else{sbox.style.transform="";el.style.backgroundColor=""}dy=0};
  sbox.addEventListener("touchend",end);sbox.addEventListener("touchcancel",end);
  /* 아이폰: 어두운 바깥을 문질러도 뒤 화면이 움직이지 않게 */
  el.addEventListener("touchmove",e=>{if(e.target===el&&e.cancelable)e.preventDefault()},{passive:false});
  H.classList.add("ash-lock");document.body.append(el)}
/* 아이폰 사파리는 터치 듣는 곳이 있어야 누르는 동안의 모양(:active)이 보여요 */
document.addEventListener("touchstart",()=>{},{passive:true});
more.onclick=e=>{e.stopPropagation();openSheet()};av.onclick=openSheet;
/* 채팅: 목록 → 대화방 */
const chat=document.querySelector("#pc .chat"),ch2=$("ch2");
if(chat&&ch2){const bk=mk("button",{type:"button",className:"ash-cbk",textContent:"‹",ariaLabel:"대화 목록"}),hd=mk("div",{className:"ash-chd"});ch2.before(hd);hd.append(bk,ch2);
  bk.onclick=()=>{H.dataset.chat="list"};
  $("cp").addEventListener("click",e=>{const b=e.target.closest(".cpi");if(b&&!b.classList.contains("cnew"))H.dataset.chat="room"})}
H.dataset.chat="list";
tabs.addEventListener("click",e=>{const b=e.target.closest("button[data-t]");if(!b)return;if(b.dataset.t==="c")H.dataset.chat=e.isTrusted?"list":"room";setTimeout(sync,0);if(e.isTrusted&&mq.matches)scrollTo(0,0)});
/* 글자 입력 중에는 하단 탭을 숨겨요 (키보드 위에 떠서 자리를 차지하지 않게) */
const typing=e=>e&&(e.tagName==="TEXTAREA"||e.isContentEditable||(e.tagName==="INPUT"&&!/^(checkbox|radio|file|button|submit|date)$/.test(e.type)));
document.addEventListener("focusin",e=>{if(typing(e.target))H.classList.add("ash-kb")});
document.addEventListener("focusout",()=>setTimeout(()=>{if(!typing(document.activeElement))H.classList.remove("ash-kb")},120));
/* 뒤로가기(안드로이드 버튼·스와이프): 열린 것부터 닫고, 첫 탭에서만 앱이 닫혀요 */
const top=()=>{const lb=document.querySelector(".lb");if(lb)return()=>lb.click();
  if(sheet)return closeSheet;
  const m=[...document.querySelectorAll(".mod:not([hidden])")].pop();if(m)return()=>{const x=m.querySelector(".mx");if(x)x.click();else if(m.id==="wm"||m.id==="pm")m.hidden=true;else m.remove()};
  if(!H.classList.contains("ash-in"))return null;const t=cur();
  if(t==="i"){const b=document.querySelector("#om .orp .bk");if(b)return()=>b.click()}
  if(t==="c"&&H.dataset.chat==="room")return()=>{H.dataset.chat="list"};
  {const f=barTabs()[0];if(f&&f.dataset.t!==t)return()=>f.click()}
  return null};
let trap=false,skip=false;
const arm=()=>{if(!mq.matches&&!sa)return;const need=!!top();if(need&&!trap){history.pushState({ash:1},"",location.href);trap=true}else if(!need&&trap){trap=false;skip=true;history.back()}};
addEventListener("popstate",()=>{if(skip){skip=false;return}trap=false;const f=top();if(f){try{f()}catch(_){}}setTimeout(arm,60)});
document.addEventListener("click",()=>setTimeout(arm,80),true);
inSync();
}catch(e){console.error("shell",e)}})();
