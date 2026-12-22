/* 계약서 보관: 서명이 끝난 계약을 PDF로 만들어 드라이브에 자동으로 넣어요
   - 대상: 파트너 계약(서명 완료) · 고객 계약(서명 완료, 시험용 제외) · 작업 배정서(파트너가 동의한 것).
   - 드라이브의 맨 위 폴더 "계약서 (전자 서명)" (대표만) › 종류 › 연도 폴더에 한 건에 한 파일로 넣어요.
   - 마지막 서명은 상대방(파트너 · 고객)이 하므로, 대표가 인트라넷을 열 때 아직 넣지 않은 계약을 찾아 넣어요. 드라이브의 "계약서 정리" 단추로 바로 돌릴 수도 있어요.
   - 이미 넣은 계약은 드라이브 대장의 파일 종류 칸(mime)에 적어 둔 표시(ref=종류:계약 id)로 알아봐요. 이름을 바꾸거나 옮겨도, 휴지통에 있어도 다시 만들지 않아요.
   - 파트너 계약 PDF = 서명 기록(계약 내용 · 동의 · 서명 · 지문) + 서명한 문서 원본(문서 보관함의 파일)을 순서대로 붙인 것. 원본의 지문(sha256)이 서명 때 기록과 같은지도 확인해 적어요.
   - 서버는 바꾸지 않았어요. 드라이브의 기존 함수(drive_mkdir · drive_add_file)와 권한을 그대로 써요. */
window.RIFARCH=(()=>{
const toast=t=>{try{RIFAPP.toast(t)}catch(_){}};
const me=()=>((window.RIFAPP&&RIFAPP.me)||"").toLowerCase();
const ROOT="계약서 (전자 서명)",SUB={pa:"파트너 계약",cc:"고객 계약",wo:"작업 배정서"},KN={pa:"파트너 계약",cc:"고객 계약",wo:"작업 배정서"};
const MIME=(k,id)=>"application/pdf;ref="+k+":"+id;
const H=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const clean=s=>String(s||"").replace(/[\\/:*?"<>|\x00-\x1f]/g," ").replace(/\s+/g," ").trim();
const kst=s=>s?new Date(s).toLocaleString("ko-KR",{timeZone:"Asia/Seoul",year:"numeric",month:"long",day:"numeric",hour:"2-digit",minute:"2-digit"}):"";
const year=s=>{try{return new Date(s||Date.now()).toLocaleString("sv-SE",{timeZone:"Asia/Seoul"}).slice(0,4)}catch(_){return String(new Date().getFullYear())}};
const okImg=s=>typeof s==="string"&&/^data:image\/(png|jpeg|webp);base64,/.test(s);
const loadJs=src=>new Promise((ok,no)=>{const f=document.querySelector('script[data-ar="'+src+'"]');if(f){if(f.dataset.done)return ok();f.addEventListener("load",ok);f.addEventListener("error",()=>no(new Error("load")));return}
  const s=el("script",{src});s.dataset.ar=src;s.onload=()=>{s.dataset.done="1";ok()};s.onerror=()=>{s.remove();no(new Error("필요한 도구를 불러오지 못했어요"))};document.head.append(s)});
const libs=async()=>{await loadJs("https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js");await loadJs("https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js");await loadJs("https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js")};
const hex=async buf=>[...new Uint8Array(await crypto.subtle.digest("SHA-256",buf))].map(b=>b.toString(16).padStart(2,"0")).join("");
let busy=false,ROLE=null;

/* ── 파트너 계약: 서명 기록 쪽 ── */
const CSS=`.ar-doc{width:794px;box-sizing:border-box;padding:44px 48px 40px;background:#fff;color:#1b1a20;font:13px/1.65 "Pretendard Variable",Pretendard,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;word-break:keep-all;overflow-wrap:anywhere}
.ar-doc *{box-sizing:border-box}.ar-hd{display:flex;align-items:center;gap:10px;padding:0 0 12px;border-bottom:2px solid #1b1a20;margin:0 0 20px}.ar-hd img{height:26px;width:auto}.ar-hd b{font-size:15px;letter-spacing:.06em}.ar-hd span{margin-left:auto;font-size:12px;color:#666;font-variant-numeric:tabular-nums}
.ar-doc h1{font-size:23px;line-height:1.35;margin:0 0 4px;color:#5b3fa6;font-weight:800}.ar-lead{margin:0 0 18px;color:#555;font-size:12.5px}
.ar-doc h2{font-size:14px;margin:20px 0 8px;padding:0 0 5px;border-bottom:1px solid #cfcbdc;color:#5b3fa6;font-weight:800}
.ar-doc table{width:100%;border-collapse:collapse;font-size:12.5px}.ar-doc th,.ar-doc td{border:1px solid #d9d6e3;padding:6px 9px;text-align:left;vertical-align:top}.ar-doc th{background:#f4f1fb;font-weight:700;white-space:nowrap;width:118px}
.ar-docs th{width:auto}.ar-docs td small{display:block;color:#777;font-size:10.5px;line-height:1.45;font-family:ui-monospace,Menlo,Consolas,monospace;word-break:break-all}
.ar-ok{color:#1e7a46;font-weight:700;white-space:nowrap}.ar-bad{color:#b3261e;font-weight:700}
.ar-ck{list-style:none;margin:0;padding:0;font-size:12.5px}.ar-ck li{padding:3px 0 3px 22px;position:relative}.ar-ck li:before{content:"✓";position:absolute;left:2px;top:3px;color:#1e7a46;font-weight:800}
.ar-sg{display:flex;gap:12px;flex-wrap:wrap}.ar-sg>div{flex:1 1 200px;border:1px solid #d9d6e3;padding:10px 12px;min-height:128px}.ar-sg b{display:block;font-size:12px;color:#5b3fa6;margin:0 0 6px}.ar-sg img{display:block;max-width:100%;max-height:74px;margin:0 0 6px}.ar-sg p{margin:0;font-size:12px;line-height:1.5}.ar-sg small{color:#666}
.ar-rec{font-size:11px;color:#666;line-height:1.6;margin:16px 0 0;padding:10px 12px;background:#f7f6fa}.ar-rec code{font-family:ui-monospace,Menlo,Consolas,monospace;word-break:break-all;font-size:10.5px}`;
function paHTML(r,chk){const g=r.guardian||null,ck=r.partner_checks||{};
  const sig=(t,img,who,when,extra)=>`<div class="ar-blk"><b>${H(t)}</b>${okImg(img)?`<img src="${img}" alt="">`:""}<p>${H(who||"")}${extra?`<br><small>${H(extra)}</small>`:""}<br><small>${H(when?kst(when):"")}</small></p></div>`;
  return `<style>${CSS}</style><div class="ar-doc"><div class="ar-hd"><img src="../img/logo-mark-dark.png" alt=""><b>RIF STUDIO</b><span>${H(r.no)}</span></div>
<h1>${H(r.title||"파트너 계약")}</h1><p class="ar-lead">전자 서명으로 맺은 파트너 계약의 서명 기록입니다. 이 쪽 뒤에 서명한 문서 원본 ${r.docs.length}개가 아래 순서대로 붙어 있습니다.</p>
<h2>계약</h2><table class="ar-blk"><tr><th>계약 번호</th><td>${H(r.no)}</td></tr><tr><th>회사</th><td>리후 스튜디오 (RIF STUDIO) · 대표 ${H(r.boss_name||"")}</td></tr>
<tr><th>파트너</th><td>${H(r.partner_name||"")} · ${H(r.partner_email||"")}${r.minor?" (미성년 — 법정대리인 서명 포함)":""}</td></tr>
<tr><th>계약 기간</th><td>${H(r.start_on||"서명일")} ~ ${H(r.end_on||"기한 없음")}${r.auto_renew?" · 1년씩 자동 갱신":""}</td></tr>${r.memo?`<tr><th>남긴 말</th><td>${H(r.memo).replace(/\n/g,"<br>")}</td></tr>`:""}</table>
<h2>함께 서명한 문서</h2><table class="ar-docs"><tr class="ar-blk"><th style="width:34px">순서</th><th style="width:132px">문서 번호</th><th>문서</th><th style="width:74px">원본 확인</th></tr>
${r.docs.map((d,i)=>`<tr class="ar-blk"><td>${i+1}</td><td>${H(d.doc_no||"")}</td><td>${H(d.title||"")}<small>지문 ${H(d.sha256||"")}</small></td><td>${chk[i]===true?'<span class="ar-ok">일치</span>':chk[i]===false?'<span class="ar-bad">다름</span>':'<span class="ar-bad">확인 못 함</span>'}</td></tr>`).join("")}</table>
<h2>동의</h2><ul class="ar-ck ar-blk">${ck.read?"<li>위 문서를 모두 열어 끝까지 읽었습니다.</li>":""}${ck.agree?"<li>문서의 내용에 동의하며, 이 전자서명이 종이 계약서의 서명과 같은 효력을 갖는 데 동의합니다.</li>":""}${ck.self?"<li>본인이 직접 서명합니다.</li>":""}${r.minor&&g&&g.sig?"<li>법정대리인 본인이 위 문서(법정대리인 동의서 포함)를 읽었고, 이 계약에 동의하며 직접 서명합니다.</li>":""}</ul>
<h2>서명</h2><div class="ar-sg">${sig("회사 (대표)",r.boss_sig,r.boss_name,r.boss_signed_at)}${sig("파트너",r.partner_sig,r.partner_sign_name,r.partner_signed_at)}${r.minor&&g?sig("법정대리인",g.sig,(g.name||"")+(g.rel?" ("+g.rel+")":""),g.signed_at||r.partner_signed_at,g.contact||""):""}</div>
<div class="ar-rec ar-blk">계약 지문 <code>${H(r.sha||"")}</code><br>파트너가 서명한 환경: ${H(r.partner_ua||"기록 없음")}<br>보낸 뒤에는 내용을 바꿀 수 없고, 서명이 끝난 계약은 지울 수 없습니다 (서버가 막습니다). 이 PDF는 인트라넷의 서명 기록으로 ${H(kst(new Date()))}에 만들었습니다.</div></div>`}
async function hostPdf(html,no){
  const W=794,P=Math.round(W*297/210),M=44,host=el("div",{style:"position:fixed;left:-10000px;top:0;width:"+W+"px;background:#fff"});host.innerHTML=html;document.body.append(host);
  try{await Promise.all([...host.querySelectorAll("img")].map(i=>i.complete&&i.naturalWidth?0:new Promise(r=>{i.onload=i.onerror=r})));try{await document.fonts.ready}catch(_){}
    /* 창이 뒤에 있으면 화면 갱신 신호가 오지 않으므로 잠깐만 기다리고 넘어가요 */
    await Promise.race([new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))),new Promise(r=>setTimeout(r,600))]);
    /* 덩어리(.ar-blk)가 쪽 경계에 걸리면 다음 쪽으로 밀어요 */
    const top0=()=>host.getBoundingClientRect().top;
    for(const n of host.querySelectorAll(".ar-blk,h2")){const r=n.getBoundingClientRect(),t=r.top-top0(),b=r.bottom-top0(),k=Math.floor(t/P);
      if(b>(k+1)*P-M&&r.height<P*0.6){const sp=el("div",{style:"height:"+((k+1)*P+M-t)+"px"});
        if(n.tagName==="TR"){const tbl=n.closest("table"),sec=n.parentElement,nt=tbl.cloneNode(false),ns=sec.cloneNode(false);nt.className=tbl.className;nt.append(ns);let x=n;while(x){const nx=x.nextElementSibling;ns.append(x);x=nx}tbl.after(sp,nt)}
        else if(n.parentElement.classList.contains("ar-sg"))n.parentElement.before(sp);else n.before(sp)}}
    const cvs=await window.html2canvas(host,{scale:2,backgroundColor:"#ffffff",useCORS:true,logging:false});
    const {jsPDF}=window.jspdf,pdf=new jsPDF({unit:"pt",format:"a4",compress:true}),pw=pdf.internal.pageSize.getWidth(),ph=pdf.internal.pageSize.getHeight();
    const sl=Math.round(cvs.width*297/210),pages=Math.max(1,Math.ceil(cvs.height/sl-0.02));
    for(let i=0;i<pages;i++){const c=document.createElement("canvas");c.width=cvs.width;c.height=sl;const x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);const hh=Math.min(sl,cvs.height-i*sl);x.drawImage(cvs,0,i*sl,cvs.width,hh,0,0,cvs.width,hh);
      if(i)pdf.addPage();pdf.addImage(c.toDataURL("image/jpeg",0.92),"JPEG",0,0,pw,ph)}
    pdf.setProperties({title:(no||"")+" RIF STUDIO",creator:"RIF STUDIO Intranet"});return pdf.output("arraybuffer")}
  finally{host.remove()}}
async function paPdf(r){await libs();
  /* 서명한 문서 원본을 문서 보관함에서 가져와 지문을 확인해요 */
  const bufs=[],chk=[];
  for(const d of r.docs){let buf=null,ok=null;
    try{const {data,error}=await db.storage.from("doc-vault").createSignedUrl(d.path,300);if(error||!data)throw 0;const rs=await fetch(data.signedUrl);if(!rs.ok)throw 0;buf=await rs.arrayBuffer();ok=d.sha256?(await hex(buf))===String(d.sha256).toLowerCase():null}catch(_){buf=null}
    bufs.push(buf);chk.push(buf?ok:null)}
  if(bufs.some(b=>!b))throw new Error("서명한 문서 원본을 열지 못했어요");
  const cover=await hostPdf(paHTML(r,chk),r.no),{PDFDocument,StandardFonts,rgb}=window.PDFLib,out=await PDFDocument.create();
  const add=async buf=>{const src=await PDFDocument.load(buf,{ignoreEncryption:true});(await out.copyPages(src,src.getPageIndices())).forEach(p=>out.addPage(p))};
  await add(cover);for(const b of bufs)await add(b);
  /* 쪽마다 오른쪽 아래에 계약 번호와 쪽 번호 */
  const font=await out.embedFont(StandardFonts.Helvetica),ps=out.getPages();
  ps.forEach((p,i)=>{const t=(r.no||"")+"   "+(i+1)+" / "+ps.length,w=font.widthOfTextAtSize(t,7);p.drawText(t,{x:p.getWidth()-w-24,y:10,size:7,font,color:rgb(.55,.55,.55)})});
  out.setTitle((r.no||"")+" "+(r.title||"")+" · "+(r.partner_name||""));out.setCreator("RIF STUDIO Intranet");
  return {blob:new Blob([await out.save()],{type:"application/pdf"}),pages:ps.length,name:clean((r.no||"PA")+"_"+(r.partner_name||"")+"_"+(r.title||"파트너 계약"))+".pdf",at:r.partner_signed_at,match:chk.every(x=>x!==false)}}

/* ── 고객 계약 · 작업 배정서: 각 화면의 PDF 만들기를 그대로 써요 ── */
async function ccPdf(id){if(!(window.RIFCUST&&RIFCUST.full&&RIFCUST.docData&&window.RIFDOC))throw new Error("고객 계약 화면을 불러오지 못했어요");
  const r=await RIFCUST.full(id);if(!r||r.status!=="signed"||r.test)throw new Error("서명이 끝난 계약이 아니에요");
  const d=await RIFCUST.docData(r),p=await RIFDOC.pdf(d,{lang:r.lang,part:"all"});
  return {blob:p.blob,pages:p.pages,name:clean((r.no||"Q")+"_"+(r.cust_name||"")+"_"+(r.title||"제작 의뢰 계약서"))+".pdf",at:r.decided_at}}
async function woPdf(o){if(!(window.RIFWORK&&RIFWORK.makePdf))throw new Error("작업 배정 화면을 불러오지 못했어요");
  const blob=await RIFWORK.makePdf(o),s=o.snapshot||{};
  return {blob,name:clean((o.no||"WO")+"_"+(s.assignee_name||o.accept_name||o.assignee_email||"")+"_"+(o.title||"작업 배정서"))+".pdf",at:o.accepted_at}}

/* ── 드라이브 ── */
const rpc=async(fn,a)=>{const {data,error}=await db.rpc(fn,a);if(error)throw new Error(error.message);return data};
async function nodes(){const {data,error}=await db.from("drive_nodes").select("id,parent,root,kind,name,mime,deleted_at").limit(5000);if(error)throw new Error(error.message);return data||[]}
async function folder(N,parent,name,access){let f=N.find(n=>n.kind==="folder"&&!n.deleted_at&&(n.parent||null)===(parent||null)&&n.name===name);
  if(!f){const r=await rpc("drive_mkdir",parent?{p_parent:parent,p_name:name}:{p_parent:null,p_name:name,p_access:access||"boss"});f={id:r.id,parent:parent||null,kind:"folder",name:r.name,deleted_at:null};N.push(f)}return f.id}
async function put(N,kind,id,pdf){
  const uid=(await db.auth.getUser()).data.user.id,root=await folder(N,null,ROOT,"boss"),sub=await folder(N,root,SUB[kind]),yr=await folder(N,sub,year(pdf.at)),key="u/"+uid+"/"+crypto.randomUUID();
  if(pdf.blob.size>50*1024*1024)throw new Error("PDF가 50MB를 넘어요");
  const up=await db.storage.from("drive").upload(key,pdf.blob,{contentType:"application/pdf",upsert:false});if(up.error)throw new Error(up.error.message);
  try{const r=await rpc("drive_add_file",{p_parent:yr,p_name:pdf.name,p_size:pdf.blob.size,p_mime:MIME(kind,id),p_obj:key});N.push({id:r.id,parent:yr,kind:"file",name:r.name,mime:MIME(kind,id),deleted_at:null});return r}
  catch(e){try{await db.storage.from("drive").remove([key])}catch(_){}throw e}}

/* 아직 드라이브에 없는 서명 완료 계약 */
async function todo(N){const done=new Set(N.filter(n=>n.kind==="file"&&/;ref=/.test(n.mime||"")).map(n=>String(n.mime).split("ref=")[1])),out=[];
  const pa=await db.from("partner_agreements").select("*").eq("status","signed").order("partner_signed_at",{ascending:true}).limit(500);
  (pa.data||[]).forEach(r=>{if(!done.has("pa:"+r.id))out.push({kind:"pa",id:r.id,no:r.no,row:r})});
  const cc=await db.from("cust_contracts").select("id,no,test,status,decided_at").eq("status","signed").eq("test",false).order("decided_at",{ascending:true}).limit(500);
  (cc.data||[]).forEach(r=>{if(!done.has("cc:"+r.id))out.push({kind:"cc",id:r.id,no:r.no})});
  try{const wo=await db.rpc("wo_list");(wo.data||[]).filter(o=>["accepted","done","stopped"].includes(o.status)).forEach(o=>{if(!done.has("wo:"+o.id))out.push({kind:"wo",id:o.id,no:o.no,row:o})})}catch(_){}
  return out}
const LOCK="rif.arch.lock";
const lock=()=>{try{const t=+localStorage.getItem(LOCK)||0,d=Date.now()-t;if(d>=0&&d<4*60*1000)return false;localStorage.setItem(LOCK,String(Date.now()));return true}catch(_){return true}};
const unlock=()=>{try{localStorage.removeItem(LOCK)}catch(_){}};
/* manual: 단추로 돌린 경우(결과를 꼭 알려요). 아니면 넣은 것이 있을 때만 알려요 */
async function run(o){o=o||{};if(busy)return {skip:"busy"};
  if(!ROLE){try{ROLE=(await db.rpc("my_roles")).data||{}}catch(_){ROLE={}}}
  if(!ROLE.boss){if(o.manual)alert("계약서 정리는 대표만 할 수 있어요.");return {skip:"role"}}
  if(!lock()&&!o.manual)return {skip:"lock"};busy=true;const ok=[],bad=[];
  try{let N=await nodes();const list=await todo(N);
    if(!list.length){if(o.manual)toast("새로 넣을 계약이 없어요. 서명이 끝난 계약은 모두 드라이브에 있어요.");return {ok,bad,none:true}}
    toast("서명이 끝난 계약 "+list.length+"건을 PDF로 만들어 드라이브에 넣는 중이에요…");
    for(const it of list){try{
        const pdf=it.kind==="pa"?await paPdf(it.row):it.kind==="cc"?await ccPdf(it.id):await woPdf(it.row);
        /* 그사이 다른 창에서 넣었는지 한 번 더 확인 */
        const N2=await nodes();if(N2.some(n=>n.kind==="file"&&String(n.mime||"").endsWith("ref="+it.kind+":"+it.id))){N=N2;continue}
        N=N2;const r=await put(N,it.kind,it.id,pdf);ok.push({kind:it.kind,no:it.no,name:r.name,pages:pdf.pages||null,size:pdf.blob.size,match:pdf.match});
        try{localStorage.setItem(LOCK,String(Date.now()))}catch(_){}
      }catch(e){console.error("arch",it.no,e);bad.push({kind:it.kind,no:it.no,msg:e.message||String(e)})}}
    if(ok.length)toast("계약서 "+ok.length+"건을 드라이브 › "+ROOT+" 에 넣었어요 ✓");
    if(bad.length&&(o.manual||ok.length))alert("드라이브에 넣지 못한 계약이 있어요:\n"+bad.map(b=>"· "+KN[b.kind]+" "+b.no+" — "+b.msg).join("\n")+"\n\n드라이브의 '계약서 정리' 단추로 다시 해 볼 수 있어요.");
    const diff=ok.filter(x=>x.match===false);if(diff.length)alert("주의: 아래 계약은 문서 보관함의 원본이 서명 때의 지문과 달라요. 확인이 필요해요.\n"+diff.map(x=>"· "+x.no).join("\n"));
    if(ok.length&&window.RIFDRIVE&&document.getElementById("pdr")&&!document.getElementById("pdr").hidden){try{RIFDRIVE.load(true)}catch(_){}}
    return {ok,bad}}
  catch(e){console.error("arch",e);if(o.manual)alert("계약서를 정리하지 못했어요: "+(e.message||e));return {ok,bad,err:e.message||String(e)}}
  finally{busy=false;unlock()}}
/* 로그인한 대표의 화면에서, 다른 것들이 다 뜬 뒤에 조용히 한 번 */
function start(){let n=0;const t=setInterval(async()=>{if(++n>80)return clearInterval(t);if(!me())return;clearInterval(t);
  try{ROLE=(await db.rpc("my_roles")).data||{}}catch(_){ROLE={}}if(ROLE.boss)setTimeout(()=>run({}),9000)},1500)}
start();
return {run,reset(){ROLE=null},_pa:paPdf,_html:paHTML};
})();
