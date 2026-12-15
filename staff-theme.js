/* 사내 화면(인트라넷 · 어드민 · 서명 설정) 화면 테마
   - 기본은 홈페이지와 같은 밝은 화면이에요. '다크 모드'를 고르면 이 브라우저(앱)에서만 기억해요.
   - 이 파일은 <head> 에서 바로 실행돼서, 화면이 그려지기 전에 테마를 정해요 (깜빡임 없음). */
(function(){
  var H=document.documentElement,KEY="rif-staff-theme";
  var get=function(){try{return localStorage.getItem(KEY)==="dark"?"dark":"light"}catch(_){return "light"}};
  var paint=function(t){
    if(t==="dark")H.setAttribute("data-theme","dark");else H.removeAttribute("data-theme");
    var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute("content",t==="dark"?"#131316":"#ffffff")};
  var label=function(){return get()==="dark"?"밝은 화면으로":"다크 모드"};
  var set=function(t){try{localStorage.setItem(KEY,t)}catch(_){}paint(t);
    document.querySelectorAll("[data-thm]").forEach(function(b){b.textContent=label()});
    document.querySelectorAll("[data-thmi]").forEach(function(b){b.textContent=get()==="dark"?"밝게":"어둡게"})};
  var flip=function(){set(get()==="dark"?"light":"dark")};
  paint(get());
  /* 다른 탭에서 바꾸면 같이 바뀌어요 */
  addEventListener("storage",function(e){if(e.key===KEY)set(get())});
  document.addEventListener("DOMContentLoaded",function(){
    paint(get());
    /* PC: '로그아웃' 옆에 전환 링크 */
    var out=document.getElementById("out");
    if(out&&out.parentNode&&!document.getElementById("thm")){
      var a=document.createElement("a");a.href="#";a.id="thm";a.setAttribute("data-thm","");a.setAttribute("role","button");a.textContent=label();
      a.addEventListener("click",function(e){e.preventDefault();flip()});
      out.after(document.createTextNode(" · "),a)}
    /* 휴대폰 앱 화면: '더보기' 창이 열릴 때 한 줄 추가 */
    new MutationObserver(function(ms){ms.forEach(function(m){m.addedNodes.forEach(function(n){
      if(!n.classList||!n.classList.contains("ash-sheet"))return;var box=n.querySelector(".ash-sbox");if(!box||box.querySelector("[data-thm]"))return;
      var b=document.createElement("button"),i=document.createElement("span"),s=document.createElement("span");b.type="button";b.className="ash-row";
      i.className="ash-ic ash-thmi";s.setAttribute("data-thm","");s.textContent=label();b.append(i,s);
      b.addEventListener("click",flip);
      var last=box.querySelector(".ash-row.out");if(last)last.parentNode.insertBefore(b,last);else box.append(b)})})}).observe(document.body,{childList:true})});
})();

/* 화면 오류 알림 (사내 화면 전용)
   - 스크립트 오류가 나면 버튼을 눌러도 아무 반응 없이 멈춰요. 그럴 때 조용히 넘어가지 않고 화면 아래에 빨간 띠로 알려서,
     무엇이 잘못됐는지 바로 알 수 있게 해요 (2026-12-15 사번 발급 버튼이 말없이 멈췄던 일의 재발 방지).
   - 코드 잘못이 아닌 것은 띄우지 않아요: 통신 끊김, 브라우저 확장 프로그램, 바깥(CDN) 라이브러리 안에서만 난 오류.
   - 최근 오류는 window.__rifErr 에 남겨요 (점검할 때 읽는 용도). */
(function(){
  var LOG=window.__rifErr=[],SEEN={},Q=[],box=null,ul=null,O=location.origin+"/";
  /* 통신 문제로 보는 것: 이름이 Abort · Timeout · Network 이거나, 문장 전체가 브라우저의 '통신 실패' 문구일 때만 (코드 오류 문장 속에 같은 낱말이 섞여 있는 것은 거르지 않아요) */
  var NETN=/^(AbortError|TimeoutError|NetworkError)$/,NETX=/^(failed to fetch|load failed|networkerror when attempting to fetch resource\.?|network request failed|cancell?ed|the network connection was lost\.?|the internet connection appears to be offline\.?|the request timed out\.?|failed to send a request to the edge function)$/i;
  var NOISE=/^script error\.?$|resizeobserver loop/i;
  var cut=function(u){return String(u||"").split(/[?#]/)[0].replace(O,"")};
  function paint(it){
    if(!document.body){Q.push(it);return}
    if(!box){
      var st=document.createElement("style");
      st.textContent="#riferr{position:fixed;left:50%;transform:translateX(-50%);bottom:16px;z-index:2147483000;width:min(680px,calc(100vw - 24px));box-sizing:border-box;background:#b3261e;color:#fff;border-radius:10px;padding:11px 14px 10px;font:13px/1.55 system-ui,-apple-system,'Pretendard Variable',Pretendard,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.35);text-align:left}"+
        "#riferr b{display:block;font-size:14px;margin-right:56px}#riferr ul{margin:6px 0 4px;padding:0;list-style:none;max-height:30vh;overflow:auto}#riferr li{font:12px/1.5 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;word-break:break-all;padding:2px 0;border-top:1px solid rgba(255,255,255,.25)}"+
        "#riferr small{display:block;opacity:.9}#riferr button{position:absolute;top:8px;right:10px;border:1px solid rgba(255,255,255,.7);background:transparent;color:#fff;border-radius:99px;padding:2px 11px;font:inherit;cursor:pointer}"+
        "@media (max-width:760px){#riferr{bottom:calc(92px + env(safe-area-inset-bottom))}}";
      box=document.createElement("div");box.id="riferr";box.setAttribute("role","alert");
      var h=document.createElement("b"),tip=document.createElement("small"),x=document.createElement("button");
      h.textContent="⚠ 화면에서 오류가 났어요. 방금 한 일이 처리되지 않았을 수 있어요.";
      tip.textContent="이 빨간 상자를 캡처해서 알려 주시면 바로 고칠 수 있어요. 새로 고침(F5) 뒤에 다시 해 보세요.";
      x.type="button";x.textContent="닫기";x.onclick=function(){box.remove();box=null;ul=null;for(var k in SEEN)SEEN[k].li=null};
      ul=document.createElement("ul");box.appendChild(h);box.appendChild(ul);box.appendChild(tip);box.appendChild(x);
      (document.head||document.documentElement).appendChild(st);document.body.appendChild(box)}
    if(!it.li){it.li=document.createElement("li");ul.appendChild(it.li)}
    it.li.textContent=it.msg+(it.where?"  ·  "+it.where:"")+(it.n>1?"  (×"+it.n+")":"")}
  function show(msg,where){
    msg=String(msg||"").slice(0,300);where=String(where||"").slice(0,120);var k=msg+"|"+where,it=SEEN[k];
    if(it)it.n++;else{it=SEEN[k]={msg:msg,where:where,n:1,li:null};LOG.push(it);if(LOG.length>30)LOG.shift()}
    it.at=new Date().toISOString();
    paint(it)}
  addEventListener("DOMContentLoaded",function(){var q=Q;Q=[];q.forEach(paint)});
  addEventListener("error",function(e){try{
    var t=e.target;
    if(t&&t!==window&&t.nodeType===1){if(t.tagName==="SCRIPT"&&t.src)show("스크립트 파일을 불러오지 못했어요 (인터넷 연결 · 광고 차단 프로그램 확인)",cut(t.src));return}
    var m=String(e.message||"");if(!m||NOISE.test(m))return;
    if(e.filename&&e.filename.indexOf(O)!==0)return;                     /* 확장 프로그램 · 바깥 스크립트 */
    show(m.replace(/^Uncaught\s+/,""),e.filename?cut(e.filename)+":"+e.lineno+(e.colno?":"+e.colno:""):"")
  }catch(_){}},true);
  addEventListener("unhandledrejection",function(e){try{
    var r=e.reason,n=(r&&r.name)||"",m=r&&r.message!=null?String(r.message):(typeof r==="string"?r:""),st=r&&r.stack?String(r.stack):"";
    if(!m&&r&&typeof r==="object"){try{m=JSON.stringify(r).slice(0,200)}catch(_){m=String(r)}}
    if(!m||NOISE.test(m)||NETN.test(n)||NETX.test(m.replace(/^\s+|\s+$/g,"")))return;
    var fr=st.split("\n").filter(function(l){return l.indexOf(O)>=0});
    if(st&&/https?:\/\//.test(st)&&!fr.length)return;                    /* 바깥 라이브러리 안에서만 난 오류 */
    var w=/(https?:\/\/[^\s)]+?):(\d+:\d+)/.exec(fr[0]||"");
    show((n&&n!=="Error"&&m.indexOf(n)!==0?n+": ":"")+m,w?cut(w[1])+":"+w[2]:"")
  }catch(_){}});
})();
