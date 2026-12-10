/* 고객 견적서 · 제작 의뢰 계약서를 그리는 공통 모듈 (고객 서명 화면과 인트라넷이 같이 써요)
   - render(d,{lang,mode,state,onChange}) : 문서를 그려요. mode가 "fill"이면 고객이 작성할 칸(노란 칸)을 넣어요.
   - signPad({title,ui})                  : 손으로 서명하는 창. 서명 그림(PNG)을 돌려줘요.
   - pdf(d,{lang})                        : 문서를 A4 쪽으로 나눠 PDF로 만들어요.
   조문 문구는 서버에 등록해 둔 것(cust_terms)만 쓰고, 사람이 적은 내용(고객 이름 · 작업 내용 등)은 글자로만 넣어요. */
window.RIFDOC=(()=>{
"use strict";
const E=(t,p,k)=>{const e=Object.assign(document.createElement(t),p||{});[].concat(k==null?[]:k).forEach(c=>{if(c!=null&&c!==false)e.append(c)});return e};
const TH=(t,cls,html)=>{const e=document.createElement(t);if(cls)e.className=cls;e.innerHTML=html;return e}; /* 등록된 조문 문구에만 써요 */
const MARK="/img/logo-mark-light.png",CSS="/contract/doc.css?v=3";
/* 문서 스타일 파일이 이 페이지에 없으면 스스로 넣고, 다 읽힐 때까지 기다려요 (스타일 없이 그리면 PDF 모양이 깨져요) */
let cssP=null;
const css=()=>{if(cssP)return cssP;const has=[...document.querySelectorAll('link[rel="stylesheet"]')].find(l=>/(^|\/)doc\.css(\?|$)/.test(l.getAttribute("href")||""));
  if(has)return cssP=has.sheet?Promise.resolve():new Promise(r=>{has.addEventListener("load",r);has.addEventListener("error",r);setTimeout(r,4000)});
  return cssP=new Promise(r=>{const l=E("link",{rel:"stylesheet",href:CSS});l.onload=r;l.onerror=r;setTimeout(r,4000);document.head.append(l)})};
const UI={
  ko:{need:"필수",opt:"선택",tap:"눌러서 서명",redo:"눌러서 다시 서명",sigT:"서명",sigH:"아래 칸에 손가락이나 마우스로 서명해 주십시오.",sigG:"여기에 서명",clear:"지우기",cancel:"취소",ok:"서명 완료",gname:"법정대리인 성명",gsign:"법정대리인 서명",phName:"성명",phDisp:"상호 또는 활동명",phBiz:"사업자인 경우",phAddr:"사업자인 경우",phCont:"이메일 또는 연락처",making:"PDF를 만드는 중입니다"},
  ja:{need:"必須",opt:"任意",tap:"タップして署名",redo:"タップして署名し直す",sigT:"署名",sigH:"下の枠に指またはマウスで署名してください。",sigG:"こちらに署名",clear:"消去",cancel:"キャンセル",ok:"署名を確定",gname:"法定代理人の氏名",gsign:"法定代理人の署名",phName:"氏名",phDisp:"商号または活動名",phBiz:"事業者の場合",phAddr:"事業者の場合",phCont:"メールアドレスまたは連絡先",making:"PDFを作成しています"},
  en:{need:"Required",opt:"Optional",tap:"Tap to sign",redo:"Tap to sign again",sigT:"Signature",sigH:"Please sign in the box below with your finger or mouse.",sigG:"Sign here",clear:"Clear",cancel:"Cancel",ok:"Use this signature",gname:"Name of legal guardian",gsign:"Signature of legal guardian",phName:"Full name",phDisp:"Business or activity name",phBiz:"If a business",phAddr:"If a business",phCont:"Email or other contact",making:"Preparing your PDF"}};
const MON=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],MONF=["January","February","March","April","May","June","July","August","September","October","November","December"];
const money=(n,cur)=>{n=Number(n)||0;return cur==="JPY"?"¥"+Math.round(n).toLocaleString("en-US"):cur==="USD"?"US$"+n.toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2}):"₩"+Math.round(n).toLocaleString("en-US")};
const date=(s,L)=>{if(!s)return"";const m=/^(\d{4})-(\d{2})-(\d{2})/.exec(String(s));if(!m)return String(s);const y=+m[1],mo=+m[2],d=+m[3];return L==="ja"?y+"年"+mo+"月"+d+"日":L==="en"?MONF[mo-1]+" "+d+", "+y:y+". "+mo+". "+d+"."};
const month=(s,L)=>{const m=/^(\d{4})-(\d{2})$/.exec(String(s||""));if(!m)return"";const y=+m[1],mo=+m[2];return L==="ja"?y+"年"+mo+"月":L==="en"?MONF[mo-1]+" "+y:y+"년 "+mo+"월"};
/* 시각은 한국 시간으로 적어요 (어느 나라에서 열어도 같은 글자) */
const kst=ts=>{if(!ts)return"";const d=new Date(ts);if(isNaN(d))return"";const p=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Seoul",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hour12:false}).formatToParts(d).reduce((a,x)=>(a[x.type]=x.value,a),{});return p.year+"-"+p.month+"-"+p.day+" "+(p.hour==="24"?"00":p.hour)+":"+p.minute+" KST"};
const kstDay=ts=>kst(ts).slice(0,10);
const okImg=s=>typeof s==="string"&&s.startsWith("data:image/png;base64,");
const fontFor=L=>{if(L!=="ja"||document.getElementById("rdjpfont"))return;document.head.append(E("link",{id:"rdjpfont",rel:"stylesheet",href:"https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/packages/pretendard-jp/dist/web/variable/pretendardvariable-jp-dynamic-subset.min.css"}))};
const mk=on=>E("span",{className:"rd-mk"+(on?" rd-on":"")},on?[E("i")]:[]);
const cbBox=()=>{const s=document.createElementNS("http://www.w3.org/2000/svg","svg");s.setAttribute("viewBox","0 0 24 24");s.setAttribute("aria-hidden","true");const p=document.createElementNS("http://www.w3.org/2000/svg","path");p.setAttribute("d","M5 12.5l4.5 4.5L19 7.5");s.append(p);return E("span",{className:"rd-cb"},[s])};
const penIcon=()=>{const s=document.createElementNS("http://www.w3.org/2000/svg","svg");s.setAttribute("viewBox","0 0 24 24");s.setAttribute("aria-hidden","true");const p=document.createElementNS("http://www.w3.org/2000/svg","path");p.setAttribute("d","M4 20h4l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17v3zM13.5 7.5l3 3");s.append(p);return s};
const cols=(cls)=>E("colgroup",{},cls.map(c=>E("col",{className:c})));

/* 손으로 서명하는 창 */
function signPad(o){o=o||{};css();const u=o.ui||UI.ko;return new Promise(done=>{
  const cv=E("canvas"),ctx=cv.getContext("2d"),ghost=E("div",{className:"rd-ghost",textContent:u.sigG});
  const bClr=E("button",{type:"button",className:"rd-b",textContent:u.clear}),bNo=E("button",{type:"button",className:"rd-b",textContent:u.cancel}),bOk=E("button",{type:"button",className:"rd-b rd-pri",textContent:u.ok,disabled:true});
  const card=E("div",{className:"rd-sigcard"},[E("h3",{textContent:o.title||u.sigT}),E("p",{textContent:u.sigH}),E("div",{className:"rd-sigarea"},[cv,E("div",{className:"rd-base"}),ghost]),E("div",{className:"rd-sigbar"},[bClr,E("span",{className:"rd-grow"}),bNo,bOk])]);
  const mod=E("div",{className:"rd-sigmod"},[card]);mod.setAttribute("role","dialog");mod.setAttribute("aria-modal","true");mod.setAttribute("aria-label",o.title||u.sigT);
  const html=document.documentElement,prevOv=html.style.overflow;html.style.overflow="hidden";document.body.append(mod);
  let dpr=1,down=false,drawn=false,last=null,mid=null,bb=null;
  const fit=()=>{const r=cv.getBoundingClientRect();dpr=Math.min(3,Math.max(1,window.devicePixelRatio||1));cv.width=Math.round(r.width*dpr);cv.height=Math.round(r.height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);ctx.lineCap="round";ctx.lineJoin="round";ctx.lineWidth=2.6;ctx.strokeStyle="#14121c";ctx.fillStyle="#14121c"};
  fit();
  const pos=e=>{const r=cv.getBoundingClientRect();return [(e.clientX-r.left)*(cv.width/dpr)/r.width,(e.clientY-r.top)*(cv.height/dpr)/r.height]};
  const grow=(x,y)=>{bb=bb?[Math.min(bb[0],x),Math.min(bb[1],y),Math.max(bb[2],x),Math.max(bb[3],y)]:[x,y,x,y]};
  cv.addEventListener("pointerdown",e=>{e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(_){}down=true;last=pos(e);mid=last;ctx.beginPath();ctx.arc(last[0],last[1],1.3,0,Math.PI*2);ctx.fill();grow(last[0],last[1]);if(!drawn){drawn=true;ghost.hidden=true;bOk.disabled=false}});
  cv.addEventListener("pointermove",e=>{if(!down)return;e.preventDefault();const p=pos(e),m=[(last[0]+p[0])/2,(last[1]+p[1])/2];ctx.beginPath();ctx.moveTo(mid[0],mid[1]);ctx.quadraticCurveTo(last[0],last[1],m[0],m[1]);ctx.stroke();grow(p[0],p[1]);last=p;mid=m});
  const up=()=>{if(down&&last&&mid){ctx.beginPath();ctx.moveTo(mid[0],mid[1]);ctx.lineTo(last[0],last[1]);ctx.stroke()}down=false};
  ["pointerup","pointercancel"].forEach(n=>cv.addEventListener(n,up));
  /* 휴대폰에서 서명하는 동안 화면이 같이 밀리지 않게 */
  ["touchstart","touchmove"].forEach(n=>cv.addEventListener(n,e=>{e.preventDefault()},{passive:false}));
  const close=v=>{html.style.overflow=prevOv;document.removeEventListener("keydown",key);mod.remove();done(v)};
  const key=e=>{if(e.key==="Escape")close(null)};document.addEventListener("keydown",key);
  bClr.onclick=()=>{ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cv.width,cv.height);ctx.restore();drawn=false;bb=null;ghost.hidden=false;bOk.disabled=true};
  bNo.onclick=()=>close(null);
  bOk.onclick=()=>{if(!drawn||!bb)return;
    /* 서명한 부분만 잘라서 알맞은 크기(가로 640 · 세로 240 이하)의 투명 PNG로 */
    const pad=10,x0=Math.max(0,bb[0]-pad),y0=Math.max(0,bb[1]-pad),x1=Math.min(cv.width/dpr,bb[2]+pad),y1=Math.min(cv.height/dpr,bb[3]+pad),w=Math.max(24,x1-x0),h=Math.max(24,y1-y0),k=Math.min(2,640/w,240/h);
    const out=E("canvas",{width:Math.max(1,Math.round(w*k)),height:Math.max(1,Math.round(h*k))});out.getContext("2d").drawImage(cv,x0*dpr,y0*dpr,w*dpr,h*dpr,0,0,out.width,out.height);close(out.toDataURL("image/png"))};
  setTimeout(()=>{try{bNo.focus()}catch(_){}} ,0)})}

/* 문서 그리기 */
function render(d,o){o=o||{};
  const L=o.lang||d.lang||"ko",T=d.terms&&(d.terms[L]||d.terms[d.lang]||d.terms.ko);if(!T)throw new Error("terms missing");
  const u=UI[o.uiLang]||UI[L]||UI.ko,q=d.quote||{},cur=q.cur==="USD"||q.cur==="JPY"?q.cur:"KRW",W=T.w,Q=T.q,C=T.c,DOC=T.doc,signed=d.status==="signed",fill=o.mode==="fill"&&d.status==="sent"&&!d.expired,qOnly=o.part==="q"||(d.status==="quoted"&&o.part!=="all");   /* 견적만 보낸 단계에서는 견적서만 그려요 */
  const st=o.state||{},req=[],changed=()=>{if(o.onChange)try{o.onChange()}catch(_){}};
  fontFor(L);
  const root=E("div",{className:"rd rd-"+L+(fill?" rd-fillmode":""),lang:L});
  const top=()=>E("div",{className:"rd-top"},[E("div",{className:"rd-brand"},[E("img",{src:o.mark||MARK,alt:""}),"RIF STUDIO"]),E("div",{className:"rd-meta"},[DOC.meta,E("br"),d.no||""])]);
  const head=(tag,title,lead)=>[top(),E("span",{className:"rd-tag",textContent:tag}),E("h1",{textContent:title}),E("p",{className:"rd-lead",textContent:lead})];
  const kv=rows=>E("table",{className:"rd-f"},[cols(["rd-k","rd-v","rd-k","rd-v"]),E("tbody",{},rows.map(r=>{const tr=E("tr");for(let i=0;i<r.length;i+=2){const td=E("td",{},r[i+1]);if(r.length===2)td.colSpan=3;tr.append(E("td",{className:"rd-k",textContent:r[i]}),td)}return tr}))]);
  const dash=v=>v==null||v===""?"—":v;
  const tag=(on,t)=>E("span",{className:"rd-opt"+(on?"":" rd-off")},[mk(on),E("span",{textContent:t})]);
  const test=()=>d.test?E("div",{className:"rd-test",textContent:W.test}):null;
  /* 체크 한 줄: 작성 화면에서는 누르는 칸, 그 밖에는 표시만 */
  const ck=(key,idx,html,on)=>{
    if(!fill)return E("div",{className:"rd-ckrow"},[mk(on),TH("span","",html)]);
    const get=()=>idx==null?!!st[key]:!!(st[key]&&st[key][idx]);
    const inp=E("input",{type:"checkbox",checked:get()}),lab=E("label",{className:"rd-ckrow rd-fill"+(get()?" rd-done":"")},[inp,cbBox(),TH("span","rd-tx",html),E("span",{className:"rd-need",textContent:u.need})]);
    inp.onchange=()=>{if(idx==null)st[key]=inp.checked;else{if(!Array.isArray(st[key]))st[key]=[];st[key][idx]=inp.checked}lab.classList.toggle("rd-done",inp.checked);changed()};
    req.push({key:key+(idx==null?"":idx),el:lab,ok:get,focus:()=>{try{inp.focus({preventScroll:true})}catch(_){}}});return lab};
  const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));

  /* ── 견적서 ── */
  const qs=E("section",{className:"rd-sheet rd-q"+(d.test?" rd-istest":"")},[test(),...head(Q.tag,Q.title,Q.lead)]);
  qs.append(kv([[Q.no,d.no||"",Q.date,[E("span",{className:"rd-nw",textContent:date(d.quote_date,L)}),d.valid_until?" · ":null,d.valid_until?E("span",{className:"rd-nw",textContent:Q.until.replace("{d}",date(d.valid_until,L))}):null]],
    [Q.cust,d.cust_name||"",Q.contact,d.cust_contact||""],
    [Q.region,q.region==="jp"?(Q.region_jp||Q.region_ov):q.region==="ov"?Q.region_ov:Q.region_kr,Q.cur,Q["cur_"+cur]||cur],
    [Q.supplier,[DOC.supplier,E("br"),DOC.addr]]]));
  qs.append(E("h2",{textContent:Q.s1}));
  const cat=c=>(W.cats&&W.cats[c])||c||"",rev=r=>/^\d+$/.test(String(r||""))?W.rev_n.replace("{n}",r):(r||"");
  const items=(q.items||[]).map(it=>E("tr",{},[E("td",{className:"rd-x",textContent:cat(it.cat)}),E("td",{className:"rd-d",textContent:it.desc||""}),E("td",{className:"rd-x",textContent:it.creator||""}),E("td",{className:"rd-x",textContent:rev(it.rev)}),E("td",{className:"rd-r",textContent:money(it.amt,cur)})]));
  items.forEach(tr=>[...tr.children].forEach((td,i)=>td.setAttribute("data-l",Q.th[i])));
  qs.append(E("table",{className:"rd-items"},[cols(["rd-c1","rd-c2","rd-c3","rd-c4","rd-c5"]),E("tbody",{},[E("tr",{className:"rd-hd"},Q.th.map(t=>E("th",{textContent:t}))),...items])]));
  const OK=["goods","copy","files","rush","direct"],op=q.opts||{};
  const orow=OK.map((k,i)=>{const on=!!(op[k]&&op[k].on);return E("tr",{className:"rd-o"},[i===0?E("td",{className:"rd-k rd-x",rowSpan:OK.length,textContent:Q.opt}):null,E("td",{colSpan:3},[tag(on,Q.opts[k])]),E("td",{className:"rd-r",textContent:on?money(op[k].amt,cur):""})])});
  const sum=(label,v)=>E("tr",{className:"rd-sum"},[E("td",{className:"rd-k",colSpan:4,textContent:label}),E("td",{className:"rd-r",textContent:money(v,cur)})]);
  qs.append(E("table",{className:"rd-items rd-atom",style:"margin-top:-9px"},[cols(["rd-c1","rd-c2","rd-c3","rd-c4","rd-c5"]),E("tbody",{},[...orow,sum(Q.total,q.total),...(q.prepay?[sum(Q.prepay,q.total)]:[sum(Q.deposit,q.deposit),sum(Q.balance,q.balance)])])]));
  qs.append(E("h2",{textContent:Q.s2}));
  const useTags=E("div",{},[E("div",{className:"rd-tags"},[tag(true,Q.use_v.basic),tag(!!(op.goods&&op.goods.on),Q.use_v.goods),tag(!!(op.copy&&op.copy.on),Q.use_v.transfer)]),E("span",{className:"rd-hint",textContent:Q.use_v.master})]);
  const pubWhen=q.pub!=="private"&&q.pub_when?" ("+W.pub_when.replace("{m}",month(q.pub_when,L))+")":"";
  const pubTags=E("div",{},[E("div",{className:"rd-tags"},[tag(q.pub!=="private",Q.pub_v.open+pubWhen),tag(q.pub==="private",Q.pub_v.private)]),E("span",{className:"rd-hint",textContent:Q.pub_hint})]);
  qs.append(kv([[Q.due,date(q.due,L),Q.files,dash(q.files)],
    [Q.use,useTags,Q.excl,E("div",{className:"rd-tags"},[tag(q.excl!=="n",Q.excl_v.y),tag(q.excl==="n",Q.excl_v.n)])],
    [Q.credit,dash(q.credit),Q.pub,pubTags],
    [Q.rev_price,Number(q.rev_price)>0?W.per_rev.replace("{m}",money(q.rev_price,cur)):"—",Q.rush_rate,dash(q.rush_rate)],
    [Q.fix,Q.fix_v.replace("{n}",q.fix_days||14),Q.sub,dash(q.sub)],
    [Q.special,E("span",{className:"rd-pre",textContent:q.special||W.none})]]));
  qs.append(E("div",{className:"rd-box"},[E("b",{className:"rd-t",textContent:Q.must_t}),E("ol",{},Q.must.map(m=>E("li",{},[E("b",{textContent:m[0]})," — "+m[1]]))),E("p",{textContent:Q.must_tail})]));
  if(!qOnly)qs.append(E("div",{className:"rd-qok"},[ck("quote_ok",null,esc(Q.confirm),signed&&!!(d.checks&&d.checks.quote))]));

  /* ── 제작 의뢰 계약서 ── */
  const cs=E("section",{className:"rd-sheet rd-c"+(d.test?" rd-istest":"")},[test(),...head(C.tag,C.title,C.lead)]);
  cs.append(kv([[C.ref,d.no||"",C.work,d.title||""],[C.sum,money(q.total,cur),C.due,date(q.due,L)]]));
  const kill=()=>E("table",{className:"rd-kill"},[E("tbody",{},[E("tr",{className:"rd-hd"},C.kill.head.map(h=>E("th",{textContent:h}))),...C.kill.rows.map(r=>E("tr",{},r.map((c,i)=>{const td=E("td",{textContent:c});if(i){td.setAttribute("data-l",C.kill.head[i]);if(c==="-")td.className="rd-dash"}return td})))])]);
  C.arts.forEach(a=>{const ol=E("ol");a.items.forEach((it,i)=>{const li=TH("li","",it);if(a.kill===i)li.append(kill());ol.append(li)});cs.append(E("div",{className:"rd-art"},[E("h2",{textContent:a.h}),ol]))});
  const ckd=signed&&d.checks&&Array.isArray(d.checks.items)?d.checks.items:[];
  cs.append(E("div",{className:"rd-box rd-checks"},[E("b",{className:"rd-t",textContent:C.chk_t}),fill?null:" "+C.chk_h,E("ul",{className:"rd-cklist"},C.checks.map((t,i)=>E("li",{},[ck("checks",i,esc(t),!!ckd[i])])))]));
  cs.append(E("p",{className:"rd-agree",textContent:C.agree}),E("p",{className:"rd-dt",textContent:C.sign_date+": "+(signed?date(kstDay(d.decided_at),L):"—")}));
  const R=C.rows,ex=d.sign_extra||{};
  /* 서명 표: 한 줄에 [항목 · 회사 · (항목) · 고객]. 넓으면 줄이 맞는 표로, 좁으면 회사 묶음 다음에 고객 묶음으로 보여요 */
  const sgRows=[];
  const sg=(label,a,b,cls)=>sgRows.push([label,a,b,cls||""]);
  const coSig=[okImg(d.co_sign)?E("img",{className:"rd-s",src:d.co_sign,alt:""}):E("span",{className:"rd-ph",textContent:W.seal_ph}),okImg(d.co_stamp)?E("img",{className:"rd-st",src:d.co_stamp,alt:""}):null];
  if(fill){
    if(st.display==null)st.display=d.cust_name||"";if(st.contact==null)st.contact=d.cust_contact||"";
    const tf=(key,need,ph,auto)=>{const inp=E("input",{className:"rd-in",value:st[key]||"",placeholder:ph,maxLength:key==="addr"||key==="contact"?200:key==="display"?120:80,autocomplete:auto||"off"});inp.setAttribute("aria-label",ph);
      const w=E("div",{className:"rd-fill"+(need?"":" rd-o")+((st[key]||"").trim()?" rd-done":"")},[inp]);inp.oninput=()=>{st[key]=inp.value;w.classList.toggle("rd-done",!!inp.value.trim());changed()};
      if(need)req.push({key,el:w,ok:()=>!!String(st[key]||"").trim(),focus:()=>{try{inp.focus({preventScroll:true})}catch(_){}} ,on:need===true?null:need});return w};
    const sf=(key,title,on)=>{const btn=E("button",{type:"button",className:"rd-sigbtn"}),w=E("div",{className:"rd-fill"},[btn]);
      const paint=()=>{btn.replaceChildren(...(okImg(st[key])?[E("img",{src:st[key],alt:title}),E("span",{className:"rd-re",textContent:u.redo})]:[E("span",{className:"rd-pen"},[penIcon(),u.tap])]));w.classList.toggle("rd-done",okImg(st[key]))};
      btn.onclick=async()=>{const v=await signPad({title,ui:u});if(v){st[key]=v;paint();changed()}try{btn.focus({preventScroll:true})}catch(_){}} ;paint();
      req.push({key,el:w,ok:()=>okImg(st[key]),focus:()=>{try{btn.focus({preventScroll:true})}catch(_){}} ,on:on||null});return w};
    const gbox=E("div",{className:"rd-guard",hidden:!st.minor},[tf("guardian_name",()=>!!st.minor,u.gname,"off"),sf("guardian_sign",u.gsign,()=>!!st.minor)]);
    const mnr=E("input",{type:"checkbox",checked:!!st.minor});mnr.onchange=()=>{st.minor=mnr.checked;gbox.hidden=!st.minor;changed()};
    sg(R.name,DOC.co,tf("display",false,u.phDisp,"organization"),"rd-fl");sg(R.biz,DOC.biz_no,tf("biz_no",false,u.phBiz,"off"),"rd-fl");sg(R.rep,DOC.rep,tf("name",true,u.phName,"name"),"rd-fl");sg(R.addr,DOC.addr,tf("addr",false,u.phAddr,"street-address"),"rd-fl");sg(R.contact,DOC.contact,tf("contact",true,u.phCont,"email"),"rd-fl");
    sg(R.guardian,"—",[E("label",{className:"rd-minor"},[mnr,E("span",{textContent:W.minor})]),gbox],"rd-fl");sg(R.sign,coSig,sf("sign",u.sigT),"rd-fl sgc");
  }else{
    const hint=t=>signed?"—":E("span",{className:"rd-hint",textContent:t});
    sg(R.name,DOC.co,signed?(ex.display||d.cust_name||""):(d.cust_name||""));sg(R.biz,DOC.biz_no,signed&&ex.biz_no?ex.biz_no:hint(C.biz_h));sg(R.rep,DOC.rep,signed?(d.sign_name||""):"");sg(R.addr,DOC.addr,signed&&ex.addr?ex.addr:hint(C.biz_h));sg(R.contact,DOC.contact,signed?(ex.contact||""):"");
    sg(R.guardian,"—",signed&&ex.minor?[ex.guardian_name||"",okImg(ex.guardian_sign)?E("img",{className:"rd-gsig",src:ex.guardian_sign,alt:""}):null]:hint(C.guard_h));
    sg(R.sign,coSig,signed&&okImg(d.sign_img)?E("img",{className:"rd-s",src:d.sign_img,alt:""}):E("span",{className:"rd-ph",textContent:W.sign_ph}),"sgc");
  }
  const grid=E("div",{className:"rd-signgrid"}),cell=(cls,o,kids)=>{const c=E("div",{className:"rd-x "+cls},kids);c.style.setProperty("--o",o);return c};
  grid.append(cell("rd-h rd-hx",0,""),cell("rd-h rd-hco",0,C.co),cell("rd-h rd-h2x",100,""),cell("rd-h rd-hcu",100,C.cu));
  sgRows.forEach((r,i)=>{const sgc=/sgc/.test(r[3]),last=i===sgRows.length-1?" rd-last":"";grid.append(cell("rd-k"+last,2+i*2,r[0]),cell("rd-co"+(sgc?" rd-sg":"")+last,3+i*2,r[1]),cell("rd-k rd-k2"+last,102+i*2,r[0]),cell("rd-cu "+(sgc&&!fill?"rd-sg ":"")+r[3].replace("sgc","")+last,103+i*2,r[2]))});
  cs.append(grid,E("p",{className:"rd-note",textContent:C.note}));
  if(d.sent_at){const rec=[[W.rec.no,d.no],[W.rec.ver,d.terms_ver],[W.rec.sent,kst(d.sent_at)],[W.rec.sha,d.doc_sha]];if(signed){rec.push([W.rec.signed,kst(d.decided_at)],[W.rec.fsha,d.final_sha]);if(d.checks&&d.checks.esign)rec.push([W.rec.esign,W.esigned])}
    cs.append(E("div",{className:"rd-rec"},[E("b",{textContent:W.rec_t}),E("dl",{},rec.filter(r=>r[1]).flatMap(r=>[E("dt",{textContent:r[0]}),E("dd",{textContent:r[1]})]))]))}
  if(qOnly)root.append(qs);else root.append(qs,cs);
  const active=()=>req.filter(r=>!r.on||r.on()).sort((a,b)=>a.el.compareDocumentPosition(b.el)&Node.DOCUMENT_POSITION_FOLLOWING?-1:1);
  /* 좁은 화면에서는 표를 세로로 풀어요 (PDF로 만들 때는 늘 종이 너비) */
  if(o.auto!==false&&window.ResizeObserver){const ro=new ResizeObserver(()=>{const w=root.clientWidth;if(w)root.classList.toggle("rd-narrow",w<700)});ro.observe(root)}
  /* 인쇄할 때는 휴대폰에서도 종이 너비의 표 모양으로 (인쇄가 끝나면 화면 너비에 맞춰 되돌려요) */
  if(o.auto!==false){const bp=()=>{if(root.isConnected)root.classList.remove("rd-narrow")},ap=()=>{if(root.isConnected){const w=root.clientWidth;if(w)root.classList.toggle("rd-narrow",w<700)}};addEventListener("beforeprint",bp);addEventListener("afterprint",ap)}
  return {el:root,lang:L,fill,state:st,wm:W.test,req:active,left:()=>active().filter(r=>!r.ok())};
}

/* PDF: 문서를 A4 너비로 그린 뒤, 줄 · 표의 칸이 쪽 경계에 걸리지 않게 밀어서 쪽마다 그림으로 떠요 */
const loadJs=src=>new Promise((ok,no)=>{const f=document.querySelector('script[data-rd="'+src+'"]');if(f){if(f.dataset.done)return ok();f.addEventListener("load",ok);f.addEventListener("error",()=>no(new Error("load")));return}
  const s=E("script",{src});s.dataset.rd=src;s.onload=()=>{s.dataset.done="1";ok()};s.onerror=()=>{s.remove();no(new Error("load "+src))};document.head.append(s)});
async function pdf(d,o){o=o||{};await css();
  await loadJs("https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js");await loadJs("https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js");
  const W=794,PH=1123,MT=44,MB=48;
  /* 한 번 배치해 보기: cs는 계약서 글자 크기 비율(1 = 기본). 쪽 수와 마지막 쪽에 담긴 높이를 돌려줘요 */
  const layout=async cs=>{
    const doc=render(d,{lang:o.lang,mode:"view",mark:o.mark,auto:false,part:o.part}),host=E("div",{className:"rd-pdfhost"},[doc.el]);host.style.paddingTop=MT+"px";document.body.append(host);
    await Promise.all([...host.querySelectorAll("img")].map(i=>i.complete&&i.naturalWidth?0:new Promise(r=>{i.onload=i.onerror=r})));
    try{await document.fonts.ready}catch(_){}
    await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));try{await document.fonts.ready}catch(_){}
    const y0=()=>host.getBoundingClientRect().top,sheets=host.querySelectorAll(".rd-sheet");
    if(cs<1&&sheets[1])sheets[1].style.fontSize=(12.6*cs).toFixed(2)+"px";
    /* 표의 한 줄부터 다음 쪽으로 넘길 때: 그 줄부터 새 표로 나눠요 */
    const split=(tr,sp)=>{const sec=tr.parentElement,tbl=tr.closest("table");if(sec.firstElementChild===tr){tbl.before(sp);return}
      const nt=tbl.cloneNode(false),cg=tbl.querySelector("colgroup"),ns=sec.cloneNode(false);if(cg)nt.append(cg.cloneNode(true));nt.append(ns);nt.style.marginTop="0";let x=tr;while(x){const nx=x.nextElementSibling;ns.append(x);x=nx}tbl.after(sp,nt)};
    const push=(n,y)=>{let a=n;
      while(a.tagName!=="TR"&&a.parentElement&&!a.previousElementSibling&&!a.parentElement.classList.contains("rd-sheet"))a=a.parentElement;
      const pv=a.previousElementSibling;if(pv&&pv.tagName==="H2")a=pv;
      const sp=E("div",{className:"rd-sp"});sp.style.height=Math.max(0,y-(a.getBoundingClientRect().top-y0()))+"px";if(a.tagName==="TR")split(a,sp);else a.before(sp)};
    /* 견적서는 되도록 한 쪽에: 조금 넘치면 글자를 줄여서 맞춰요 (그래도 넘치면 원래 크기로 두고 쪽을 나눠요) */
    if(sheets[0]){const q0=sheets[0],room=PH-MT-MB;if(q0.getBoundingClientRect().height>room){let fit=false;for(const fs of [12,11.5,11,10.5,10.1]){q0.style.fontSize=fs+"px";if(q0.getBoundingClientRect().height<=room){fit=true;break}}if(!fit)q0.style.fontSize=""}}
    let skip=null;
    for(const n of host.querySelectorAll(".rd-sheet,.rd-top,.rd-tag,h1,.rd-lead,h2,.rd-atom,tr,li,.rd-box,.rd-agree,.rd-dt,.rd-signgrid,.rd-note,.rd-rec,.rd-qok")){
      /* 계약서는 새 쪽에서 시작 (앞의 견적서 쪽 나눔이 끝난 뒤의 위치로 계산) */
      if(n.classList.contains("rd-sheet")){if(n!==sheets[0]){const t=n.getBoundingClientRect().top-y0(),k=Math.ceil((t-MT-1)/PH);n.style.marginTop=Math.max(0,k*PH+MT-t)+"px"}continue}
      if(skip&&skip.contains(n))continue;const r=n.getBoundingClientRect();if(!r.height)continue;
      const t=r.top-y0(),b=r.bottom-y0(),k=Math.floor((t+0.5)/PH);
      if(t<k*PH+MT-1){push(n,k*PH+MT);skip=n;continue}
      if(b>(k+1)*PH-MB){if(r.height<PH*0.62){push(n,(k+1)*PH+MT);skip=n}continue}
      skip=n}
    const h=host.getBoundingClientRect().height,pages=Math.max(1,Math.ceil((h-MT)/PH-0.002));
    /* 계약서가 차지하는 쪽수 (견적서가 길어 2쪽이 되어도 계약서 글자를 필요 이상 줄이지 않게 따로 세요) */
    const cst=sheets[1]?Math.max(0,Math.round((sheets[1].getBoundingClientRect().top-y0()-MT)/PH)):0;
    return {doc,host,pages,cp:sheets[1]?pages-cst:0,last:h-(pages-1)*PH}};
  /* A4에 보기 좋게: 계약서가 3쪽(견적서 1쪽과 합쳐 모두 4쪽)에 들어가게 계약서 글자를 조금씩 줄여 봐요 (가장 작아도 종이 양식과 비슷한 8pt쯤).
     그 안에 들어가면 마지막 쪽에 몇 줄만 넘어간 경우에만 한 단계 더 줄여 앞 쪽에 넣어요 */
  let best=null;
  for(const cs of [1,0.97,0.94,0.91,0.88,0.85,0.82]){const L=await layout(cs);L.cs=cs;
    if(!best||L.pages<best.pages){if(best)best.host.remove();best=L}else L.host.remove();
    if(best.pages===1||(best.cp<=3&&best.last>=MT+150))break}
  const {doc,host,pages}=best;
  try{
    host.style.height=pages*PH+"px";
    if(d.test)for(let i=0;i<pages;i++){const w=E("div",{className:"rd-wm"},[E("span",{textContent:doc.wm})]);w.style.top=i*PH+"px";w.style.height=PH+"px";host.append(w)}
    const {jsPDF}=window.jspdf,out=new jsPDF({unit:"pt",format:"a4",compress:true}),pw=out.internal.pageSize.getWidth(),ph=out.internal.pageSize.getHeight();
    const scale=o.scale||(pages>6?1.6:2),ign=e=>e.parentElement===document.body&&e!==host&&!/^(STYLE|LINK|SCRIPT)$/.test(e.tagName);
    const imgs=[];   /* 쪽마다의 그림. 보내기 전 미리 보기에서 PDF와 똑같은 모습을 보여 줄 때 써요 */
    for(let i=0;i<pages;i++){if(o.onPage)try{o.onPage(i+1,pages)}catch(_){}
      const c=await window.html2canvas(host,{scale,backgroundColor:"#ffffff",useCORS:true,logging:false,x:0,y:i*PH,width:W,height:PH,windowWidth:Math.max(W,document.documentElement.clientWidth),ignoreElements:ign});
      const ju=c.toDataURL("image/jpeg",0.9);if(o.images)imgs.push(ju);if(i)out.addPage();out.addImage(ju,"JPEG",0,0,pw,ph,undefined,"FAST");out.setFontSize(7);out.setTextColor(140);out.text((d.no||"")+"   "+(i+1)+" / "+pages,pw/2,ph-16,{align:"center"})}
    out.setProperties({title:(d.no||"")+" RIF STUDIO",subject:"Quotation and Production Commission Agreement",creator:"RIF STUDIO"});
    return {blob:out.output("blob"),pages,imgs,scale:best.cs,name:(d.no||"RIF-STUDIO")+(d.status==="quoted"&&o.part!=="all"||o.part==="q"?"_quote":"")+"_"+(doc.lang||"ko")+".pdf"};
  }finally{host.remove()}
}
/* 만든 PDF를 내려받게 해요. 휴대폰에서는 공유 창(파일에 저장 · 메일 등)을 먼저 쓰고, 안 되면 내려받기로 넘어가요 */
async function deliver(r){const touch=window.matchMedia&&matchMedia("(pointer:coarse)").matches;
  if(touch&&navigator.canShare&&window.File){try{const f=new File([r.blob],r.name,{type:"application/pdf"});if(navigator.canShare({files:[f]})){await navigator.share({files:[f],title:r.name});return "share"}}catch(e){if(e&&e.name==="AbortError")return "cancel"}}
  const a=E("a",{href:URL.createObjectURL(r.blob),download:r.name});document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},60000);return "download"}
async function save(d,o){const r=await pdf(d,o);r.how=await deliver(r);return r}
return {render,signPad,pdf,save,deliver,css,cssHref:CSS,money,date,month,kst,UI};
})();
