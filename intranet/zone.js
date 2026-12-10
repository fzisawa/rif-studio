/* 인트라넷을 세 구역(페이지)으로 나눠 보여 줘요. 로그인 · 앱 · 데이터는 그대로 하나예요.
   - 인트라넷      /intranet/          게시판 · 업무 · 메일 · 채팅 · 문서(읽기 · 수신 확인) · 사원 정보 · 내 프로필
   - 주문 · 작업   /intranet/orders/   스토어 주문 · 문의 게시판 · 고객 계약 · 작업 배정서 · 단가
   - 경영 · 정산   /intranet/erp/      ERP(정산) · 계약 · 문서 결재
   세 페이지는 같은 화면 파일을 쓰고(orders · erp 는 index.html 을 그대로 베낀 것 — .github/scripts/zones.py 가 만들어요),
   이 파일이 주소를 보고 그 구역의 탭만 남겨요. 다른 구역의 탭을 누르면(코드가 대신 눌러도) 그 구역 페이지로 옮겨 가요.
   권한은 여기서 정하지 않아요 — 탭이 보이는지는 예전처럼 각 기능이 정하고, 내용은 서버가 막아요. */
(()=>{try{
const H=document.documentElement,Z=H.dataset.zone||"home",$=i=>document.getElementById(i),tabs=$("tabs"),box=$("box"),app=$("app");if(!tabs||!box)return;
const ZONES={
  home:{name:"인트라넷",url:"/intranet/",tabs:["b","t","i","c","v","d","e","s"],bar:["b","t","i","c"]},
  sales:{name:"주문 · 작업",url:"/intranet/orders/",tabs:["t","q","g","k"],bar:["t","q","g","k"]},
  erp:{name:"경영 · 정산",url:"/intranet/erp/",tabs:["m","a","v"],bar:["m","a","v"]}};
/* 탭이 원래 속한 구역 (업무 t · 문서 v 는 두 구역에 있고, 다른 곳에서 부르면 인트라넷으로 가요) */
const HOME={b:"home",t:"home",i:"home",c:"home",v:"home",e:"home",s:"home",q:"sales",g:"sales",k:"sales",m:"erp",a:"erp",d:"home"};
const me=ZONES[Z]||ZONES.home,btn=t=>tabs.querySelector('button[data-t="'+t+'"]'),all=()=>[...tabs.querySelectorAll("button[data-t]")];
const label=(b,t)=>{const n=[...b.childNodes].find(x=>x.nodeType===3);if(n)n.nodeValue=t+" ";else b.prepend(t+" ")};
all().forEach(b=>{const t=b.dataset.t,i=me.bar.indexOf(t);if(!me.tabs.includes(t))b.setAttribute("data-zx","1");else if(i>=0)b.setAttribute("data-bar",String(i+1))});
if(Z==="sales"){const b=btn("t");if(b){label(b,"스토어 주문");b.setAttribute("data-zx","w")}}
if(Z==="erp"){const b=btn("v");if(b){label(b,"문서 결재");b.setAttribute("data-zx","w")}}
/* 여기까지 오기 전에는 index.html 머리의 규칙이 다른 구역 탭을 가려 둬요 (이 파일이 늦게 실행돼도 탭이 번쩍 보였다 사라지지 않게) */
H.setAttribute("data-zinit","1");
/* 스토어 주문(주문 · 작업)과 문서 결재(경영 · 정산)는 대표 · 경영지원 화면이 준비된 뒤에만 탭을 보여요 */
const subO=()=>document.querySelector('#msub button[data-k="o"]');
/* 로그인 확인이 다시 돌 때 그 화면이 잠깐 없어졌다 다시 만들어져요. 그때마다 탭을 숨기면 깜빡이니, 1.5초 넘게 없을 때만 숨겨요 */
let offAt=0,offT=0;
const gate=()=>{const b=Z==="sales"?btn("t"):Z==="erp"?btn("v"):null;if(!b)return;const ok=Z==="sales"?!!subO():!!$("msub");
  if(ok){offAt=0;if(b.getAttribute("data-zx")==="w")b.removeAttribute("data-zx");
    /* 스토어 주문 탭을 보고 있는데 화면이 새로 만들어졌으면 스토어 주문 칸을 다시 열어요 */
    if(Z==="sales"&&b.getAttribute("aria-pressed")==="true"){const o=subO();if(o&&o.getAttribute("aria-pressed")!=="true")o.click()}}
  else if(!b.hasAttribute("data-zx")){if(!offAt){offAt=Date.now();clearTimeout(offT);offT=setTimeout(gate,1600)}else if(Date.now()-offAt>=1500){offAt=0;b.setAttribute("data-zx","w")}}};
const go=(z,t)=>{const u=(ZONES[z]||ZONES.home).url+(t?"#t="+t:"");if(z===Z&&!t)return;location.href=u};
/* 다른 구역의 탭이 눌리면 그 구역 페이지로 */
let touched=false;
tabs.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("button[data-t]");if(!b)return;if(e.isTrusted)touched=true;
  if(b.hasAttribute("data-zx")){e.stopImmediatePropagation();e.preventDefault();const t=b.dataset.t,z=HOME[t]||"home";if(z!==Z)go(z,t)}},true);
/* 주문 · 작업의 '스토어 주문' 탭은 업무 화면의 스토어 주문 칸을 바로 열어요 */
if(Z==="sales"){const b=btn("t");if(b)b.addEventListener("click",()=>setTimeout(()=>{const o=subO();if(o&&o.getAttribute("aria-pressed")!=="true")o.click()},0))}
/* 문의 게시판 · 고객 계약 탭도 로그인 확인이 다시 도는 동안 잠깐 숨겨졌다 나타나요. 1.5초 안에 다시 나타나면 숨기지 않고 그대로 둬요 */
["q","g"].forEach(t=>{const b=btn(t);if(!b||b.hasAttribute("data-zx"))return;let was=!b.hidden,tm=0;
  new MutationObserver(()=>{if(b.hidden&&was){b.setAttribute("data-keep","");clearTimeout(tm);tm=setTimeout(()=>b.removeAttribute("data-keep"),1500)}else if(!b.hidden){clearTimeout(tm);b.removeAttribute("data-keep")}was=!b.hidden}).observe(b,{attributes:true,attributeFilter:["hidden"]})});
/* 알림 숫자: 탭에 붙은 숫자를 구역별로 더해요 */
const num=x=>x&&!x.hidden?(parseInt(x.textContent,10)||0):0;
const bdOf=t=>{const b=btn(t);return b&&!b.hidden?num(b.querySelector(".bd")):0};
/* 문서 탭의 숫자는 구역마다 뜻이 달라요 (인트라넷: 수신 확인할 문서, 경영: 결재할 건). vault.js 가 두 숫자를 #vb 에 적어 둬요 */
const vn=k=>{const x=$("vb");return x?(parseInt(x.dataset[k],10)||0):0};
const badge=z=>z==="home"?["b","i","c"].reduce((a,t)=>a+bdOf(t),0)+vn("rcpt"):z==="sales"?["q","g","k"].reduce((a,t)=>a+bdOf(t),0)+num(subO()&&subO().querySelector(".bd")):bdOf("a")+vn("todo");
/* 구역 바꾸는 줄 (PC · 넓은 화면). 폰 앱 화면에서는 '더보기' 창 안에 있어요 */
const sw=document.createElement("div");sw.className="zsw";sw.setAttribute("role","navigation");sw.setAttribute("aria-label","화면 구역");
const links={};Object.keys(ZONES).forEach(z=>{const a=document.createElement("a"),n=document.createElement("span");a.href=ZONES[z].url;ZONES[z].name.split(" · ").forEach((w,i)=>{if(i){const d=document.createElement("i");d.className="zd";d.textContent="·";a.append(d,document.createElement("br"))}a.append(w)});a.setAttribute("aria-label",ZONES[z].name);n.className="zn";n.hidden=true;a.append(n);
  if(z===Z)a.setAttribute("aria-current","page");links[z]=n;sw.append(a)});
tabs.prepend(sw);
const paint=()=>{gate();Object.keys(links).forEach(z=>{const n=z===Z?0:badge(z),x=links[z],tx=n>99?"99+":String(n||"");if(x.hidden!==!n)x.hidden=!n;if(x.textContent!==tx)x.textContent=tx})};
new MutationObserver(paint).observe(tabs,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:["hidden","data-todo","data-rcpt"]});
{const pt=$("pt");if(pt)new MutationObserver(paint).observe(pt,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:["hidden"]})}
/* 처음 열 탭: 주소 끝의 #t=… 가 있으면 그 탭, 없으면 그 구역의 첫 탭 */
const usable=t=>{const b=btn(t);return !!b&&!b.hidden&&!b.hasAttribute("data-zx")};
const want=(()=>{const m=/[#&]t=([a-z])\b/.exec(location.hash);return m?m[1]:""})();
let started=false;
const open=t=>{const b=btn(t);if(b)b.click()};
function start(){if(started||box.hidden||(app&&app.hidden))return;started=true;touched=false;gate();
  const clearHash=()=>{if(want)try{history.replaceState(null,"",location.pathname+location.search)}catch(_){}};
  if(want&&HOME[want]&&!me.tabs.includes(want)){go(HOME[want],want);return}
  if(Z==="home"&&!want){H.classList.add("zready");return}
  /* 열려는 탭(goal)이 권한 확인 뒤에야 나타날 수 있어요 (스토어 주문 · 문의 게시판 · 고객 계약 · 문서 결재).
     다른 탭을 먼저 열었다가 바꾸면 화면이 번쩍이니, 그 탭이 나올 때까지 잠깐 기다려요.
     지난번에 다른 탭으로 열렸던 계정(예: 파트너)은 기다리지 않고 그 탭을 바로 열어요. */
  const KEY="rifzone:first:"+Z,goal=want&&me.tabs.includes(want)?want:me.tabs[0],first=()=>me.tabs.find(usable);
  let memo="";try{memo=localStorage.getItem(KEY)||""}catch(_){}
  const done=t=>{if(t)open(t);H.classList.add("zready");clearHash();if(!want&&t)try{localStorage.setItem(KEY,t)}catch(_){}};
  if(usable(goal))return done(goal);
  const quick=!want&&memo&&memo!==goal&&usable(memo);if(quick){open(memo);H.classList.add("zready")}
  let n=0;const lim=quick?24:10,iv=setInterval(()=>{gate();
    if(touched){clearInterval(iv);H.classList.add("zready");clearHash();return}
    if(usable(goal)){clearInterval(iv);done(goal);return}
    if(++n>=lim){clearInterval(iv);if(H.classList.contains("zready"))clearHash();else done(first())}},250)}
const watch=()=>{if(box.hidden||(app&&app.hidden)){started=false;H.classList.remove("zready")}else start()};
new MutationObserver(watch).observe(box,{attributes:true,attributeFilter:["hidden"]});
if(app)new MutationObserver(watch).observe(app,{attributes:true,attributeFilter:["hidden"]});
document.title=(Z==="home"?"Intranet":me.name)+" · RIF STUDIO";
{const tg=document.querySelector("#mn .hero>.tag");if(tg&&Z!=="home")tg.textContent="RIF STUDIO · "+me.name}
window.RIFZONE={id:Z,zones:ZONES,name:me.name,badge,go,inZone:t=>usable(t),others:()=>Object.keys(ZONES).filter(z=>z!==Z)};
paint();watch();
}catch(e){console.error("zone",e)}})();
