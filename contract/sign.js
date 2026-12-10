/* 고객이 링크로 여는 견적 · 계약 서명 화면
   - 링크 끝의 열쇠(#t=…)로 문서를 불러와요. 로그인은 필요 없고, 직원 로그인 정보도 쓰지 않아요.
   - 고객은 내용을 확인하고, 노란 칸에 체크 · 작성 · 서명한 뒤 "동의하고 제출" 또는 "동의하지 않음"을 눌러요.
   - 제출한 뒤에는 양쪽 서명이 들어간 문서를 PDF로 저장할 수 있어요. */
(()=>{
"use strict";
const $=id=>document.getElementById(id);
const E=(t,p,k)=>{const e=Object.assign(document.createElement(t),p||{});[].concat(k==null?[]:k).forEach(c=>{if(c!=null&&c!==false)e.append(c)});return e};
const S={
ko:{loading:"문서를 불러오는 중입니다",noneT:"문서를 찾을 수 없습니다",noneB:"링크가 올바른지 확인해 주십시오. 문제가 계속되면 biz@rif-studio.com으로 문의해 주십시오.",voidT:"이 문서는 취소되었습니다",voidB:"새 문서가 필요하시면 담당자에게 문의해 주십시오.",
  decT:"미동의로 제출되었습니다",decB:"{d}에 미동의로 제출하셨습니다. 다시 진행을 원하시면 담당자에게 문의해 주십시오.",closedT:"서명이 완료된 계약입니다",closedB:"{d}에 서명하신 계약입니다. 보안을 위해 이 링크의 열람 기간이 끝났습니다. 사본이 필요하시면 담당자에게 문의해 주십시오.",
  expT:"견적의 유효기간이 지났습니다",expB:"유효기간({d})이 지나 서명하실 수 없습니다. 담당자에게 새 견적을 요청해 주십시오.",errT:"문서를 불러오지 못했습니다",errB:"통신 상태를 확인하신 뒤 페이지를 새로 고쳐 주십시오.",
  qT:"견적서를 확인해 주십시오",qB:"내용을 확인하신 뒤 이 견적대로 진행을 원하시면 담당자에게 알려 주십시오. 알려 주시면 이 링크로 계약서를 보내 드립니다.",qNote:"이 화면에서는 입력하거나 서명하실 것이 없습니다.",qValid:"견적 유효기간",pdfQ:"견적서를 PDF로 저장",qExpB:"유효기간({d})이 지났습니다. 담당자에게 새 견적을 요청해 주십시오.",
  introT:"견적서와 계약서를 확인하고 서명해 주십시오",steps:["내용 확인","<y>노란 칸</y>에 표시 · 작성","서명하고 제출"],valid:"서명 기한",
  prog:"필수 항목 {a} / {b}",next:"다음 작성 칸",allDone:"모두 작성했습니다",agree:"동의하고 제출",decline:"동의하지 않음",missing:"아직 작성하지 않은 칸이 있습니다. 노란 칸을 확인해 주십시오.",
  cfT:"계약을 체결합니다",cfB:"제출하면 계약이 체결되며, 제출한 뒤에는 내용을 바꿀 수 없습니다.",esign:"이 전자서명이 자필 서명과 같은 효력을 가지는 데 동의합니다.",cfOk:"계약 체결",back:"돌아가기",
  dcT:"동의하지 않으시겠습니까?",dcB:"미동의로 제출하면 이 견적은 종료됩니다. 조정이 필요한 부분이 있으면 아래에 적어 주십시오. (선택)",dcPh:"예: 일정 조정이 필요합니다",dcOk:"미동의로 제출",sending:"제출하는 중입니다…",
  doneT:"계약이 체결되었습니다",doneB:"서명해 주셔서 감사합니다. 아래 버튼으로 계약서를 PDF로 저장해 두시기 바랍니다.",until:"이 링크는 {d}까지 열람하실 수 있습니다.",signedAt:"서명 일시",
  pdf:"PDF로 저장",pdfPre:"서명 전 문서를 PDF로 저장",pdfBusy:"PDF 만드는 중 {a} / {b}",pdfFail:"PDF를 만들지 못했습니다. 잠시 후 다시 시도하시거나 브라우저의 인쇄 기능을 이용해 주십시오.",pdfTap:"PDF가 준비되었습니다. 버튼을 한 번 더 눌러 저장해 주십시오.",print:"인쇄",
  priv:"작성하신 성명 · 연락처 · 서명은 계약의 체결과 이행을 위해서만 사용하며, 관계 법령에 따라 5년간 보관합니다.",privLink:"개인정보 처리방침",test:"시험용 문서입니다. 법적 효력이 없습니다.",orig:"한국어 원문",
  e:{done:"이미 처리가 끝난 문서입니다. 페이지를 새로 고쳐 주십시오.",expired:"유효기간이 지났습니다.",void:"취소된 문서입니다.",none:"문서를 찾을 수 없습니다.",checks:"확인 항목에 모두 표시해 주십시오.",name:"성명을 적어 주십시오.",contact:"연락처를 적어 주십시오.",idno:"주민등록번호는 적지 말아 주십시오.",sign:"서명이 필요합니다.",guardian:"법정대리인의 성명과 서명이 필요합니다.",big:"서명 그림이 너무 큽니다. 다시 서명해 주십시오.",other:"제출하지 못했습니다. 잠시 후 다시 시도해 주십시오."}},
ja:{loading:"文書を読み込んでいます",noneT:"文書が見つかりません",noneB:"リンクが正しいかご確認ください。解決しない場合は biz@rif-studio.com までお問い合わせください。",voidT:"この文書は取り消されました",voidB:"新しい文書が必要な場合は、担当者までお問い合わせください。",
  decT:"「同意しない」で送信されました",decB:"{d}に「同意しない」で送信されました。改めてお手続きをご希望の場合は、担当者までお問い合わせください。",closedT:"署名済みの契約です",closedB:"{d}にご署名いただいた契約です。セキュリティのため、このリンクの閲覧期間は終了しました。控えが必要な場合は、担当者までお問い合わせください。",
  expT:"お見積りの有効期限が過ぎています",expB:"有効期限（{d}）を過ぎたため、ご署名いただけません。担当者に新しいお見積りをご依頼ください。",errT:"文書を読み込めませんでした",errB:"通信状況をご確認のうえ、ページを再読み込みしてください。",
  qT:"お見積書をご確認ください",qB:"内容をご確認のうえ、このお見積りで進める場合は担当者までお知らせください。ご連絡をいただきましたら、このリンクに契約書をお送りいたします。",qNote:"この画面でご記入・ご署名いただくものはありません。",qValid:"お見積りの有効期限（韓国時間）",pdfQ:"お見積書をPDFで保存",qExpB:"有効期限（{d}）を過ぎています。担当者に新しいお見積りをご依頼ください。",
  introT:"お見積書と契約書をご確認のうえ、ご署名ください",steps:["内容のご確認","<y>黄色の欄</y>にチェック・ご記入","署名して送信"],valid:"署名期限（韓国時間）",
  prog:"必須項目 {a} / {b}",next:"次の記入欄へ",allDone:"すべて記入済みです",agree:"同意して送信",decline:"同意しない",missing:"未記入の欄があります。黄色の欄をご確認ください。",
  cfT:"契約を締結します",cfB:"送信すると契約が成立し、送信後は内容を変更できません。",esign:"この電子署名が手書きの署名と同じ効力を持つことに同意します。",cfOk:"契約を締結する",back:"戻る",
  dcT:"同意しないで送信しますか？",dcB:"送信すると、このお見積りは終了します。調整が必要な点がございましたら、下にご記入ください。（任意）",dcPh:"例：納期の調整をお願いしたいです",dcOk:"同意しないで送信",sending:"送信しています…",
  doneT:"契約が成立しました",doneB:"ご署名ありがとうございます。下のボタンから契約書をPDFで保存してください。",until:"このリンクは{d}までご覧いただけます。",signedAt:"署名日時",
  pdf:"PDFで保存",pdfPre:"署名前の文書をPDFで保存",pdfBusy:"PDFを作成中 {a} / {b}",pdfFail:"PDFを作成できませんでした。しばらくしてからもう一度お試しいただくか、ブラウザの印刷機能をご利用ください。",pdfTap:"PDFの準備ができました。もう一度ボタンを押して保存してください。",print:"印刷",
  priv:"ご記入いただいた氏名・連絡先・署名は、契約の締結および履行のためにのみ使用し、関連法令に基づき5年間保管します。",privLink:"個人情報処理方針",test:"テスト用の文書です。法的効力はありません。",orig:"韓国語原文",
  e:{done:"すでに手続きが完了している文書です。ページを再読み込みしてください。",expired:"有効期限が過ぎています。",void:"取り消された文書です。",none:"文書が見つかりません。",checks:"確認項目にすべてチェックしてください。",name:"氏名をご記入ください。",contact:"連絡先をご記入ください。",idno:"個人番号などの公的な識別番号は記入しないでください。",sign:"署名が必要です。",guardian:"法定代理人の氏名と署名が必要です。",big:"署名データが大きすぎます。署名し直してください。",other:"送信できませんでした。しばらくしてからもう一度お試しください。"}},
en:{loading:"Loading your document…",noneT:"Document not found",noneB:"Please check that the link is correct. If the problem continues, contact us at biz@rif-studio.com.",voidT:"This document has been withdrawn",voidB:"If you need a new document, please contact your RIF STUDIO representative.",
  decT:"You declined this agreement",decB:"You declined on {d}. If you would like to proceed after all, please contact your RIF STUDIO representative.",closedT:"This agreement has been signed",closedB:"You signed this agreement on {d}. For security, the viewing period for this link has ended. Please contact us if you need a copy.",
  expT:"This quote has expired",expB:"The quote was valid until {d} and can no longer be signed. Please ask us for a new quote.",errT:"We couldn't load the document",errB:"Please check your connection and reload the page.",
  qT:"Please review your quote",qB:"If you would like to go ahead on these terms, just let your RIF STUDIO contact know. We will then send the agreement to this same link for you to sign.",qNote:"There is nothing to fill in or sign on this page.",qValid:"Quote valid until (Korea time)",pdfQ:"Save the quote as PDF",qExpB:"This quote was valid until {d}. Please ask us for a new quote.",
  introT:"Please review and sign your quote and agreement",steps:["Review the details","Fill in the <y>yellow fields</y>","Sign and submit"],valid:"Sign by (Korea time)",
  prog:"Required {a} / {b}",next:"Next field",allDone:"Everything is filled in",agree:"Agree and submit",decline:"I do not agree",missing:"Some fields are still empty. Please check the yellow fields.",
  cfT:"Confirm and sign",cfB:"Submitting concludes the agreement. It cannot be changed after you submit.",esign:"I agree that this electronic signature has the same effect as a handwritten signature.",cfOk:"Sign the agreement",back:"Go back",
  dcT:"Decline this agreement?",dcB:"Submitting will close this quote. If something needs adjusting, let us know below. (Optional)",dcPh:"e.g. I would like to discuss the deadline",dcOk:"Submit as declined",sending:"Submitting…",
  doneT:"The agreement is concluded",doneB:"Thank you for signing. Please save a PDF copy of the agreement using the button below.",until:"This link stays available until {d}.",signedAt:"Signed",
  pdf:"Save as PDF",pdfPre:"Save the unsigned document as PDF",pdfBusy:"Preparing PDF {a} / {b}",pdfFail:"We couldn't create the PDF. Please try again shortly, or use your browser's print function.",pdfTap:"Your PDF is ready. Tap the button once more to save it.",print:"Print",
  priv:"The name, contact details and signature you provide are used only to conclude and perform this agreement, and are kept for five years as required by law.",privLink:"Privacy Policy",test:"This is a test document. It has no legal effect.",orig:"Korean original",
  e:{done:"This document has already been completed. Please reload the page.",expired:"This quote has expired.",void:"This document has been withdrawn.",none:"Document not found.",checks:"Please tick every confirmation.",name:"Please enter your name.",contact:"Please enter your contact details.",idno:"Please do not enter a national identification number.",sign:"A signature is required.",guardian:"The legal guardian's name and signature are required.",big:"The signature image is too large. Please sign again.",other:"We couldn't submit this. Please try again shortly."}}};
const LN={ko:"한국어",ja:"日本語",en:"English"};
const tok=(()=>{const m=/[#&]t=([0-9a-f]{48})(?:&|$)/.exec(location.hash)||/[?&]t=([0-9a-f]{48})(?:&|$)/.exec(location.search);return m?m[1]:""})();
const SK="rifcc:"+tok.slice(0,16);
const db=window.supabase.createClient(window.RIF.URL,window.RIF.KEY,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
const nav=(navigator.language||"").toLowerCase();
let D=null,L=nav.startsWith("ko")?"ko":nav.startsWith("ja")?"ja":"en",VL="ko",doc=null,state={},bar=null;
const s=()=>S[L]||S.en,main=()=>$("cx");
const svg=d=>{const x=document.createElementNS("http://www.w3.org/2000/svg","svg");x.setAttribute("viewBox","0 0 24 24");x.setAttribute("aria-hidden","true");const p=document.createElementNS("http://www.w3.org/2000/svg","path");p.setAttribute("d",d);x.append(p);return x};
const IC={ok:"M5 12.5l4.5 4.5L19 7.5",no:"M6 6l12 12M18 6L6 18",info:"M12 8v5M12 16.5v.5",clock:"M12 7v5l3 2"};
let toastT=0;const toast=t=>{const e=$("cxtoast");e.textContent=t;e.classList.add("on");clearTimeout(toastT);toastT=setTimeout(()=>e.classList.remove("on"),3200)};
const setLang=()=>{document.documentElement.lang=L;document.body.classList.remove("cx-ko","cx-ja","cx-en");document.body.classList.add("cx-"+L);
  if(L==="ja"&&!document.getElementById("rdjpfont"))document.head.append(E("link",{id:"rdjpfont",rel:"stylesheet",href:"https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/packages/pretendard-jp/dist/web/variable/pretendardvariable-jp-dynamic-subset.min.css"}));
  document.title="RIF STUDIO"+(D&&D.no?" · "+D.no:"")};
const stateCard=(kind,icon,title,body,extra)=>E("div",{className:"cx-card cx-state"},[E("div",{className:"ic "+kind},[svg(IC[icon])]),E("h1",{textContent:title}),E("p",{textContent:body}),...(extra||[])]);
const dayOf=ts=>RIFDOC.date(RIFDOC.kst(ts).slice(0,10),L);
const priv=()=>E("p",{className:"cx-priv"},[s().priv+" ",E("a",{href:"../privacy/",target:"_blank",rel:"noopener",textContent:s().privLink})]);
const testBar=()=>D&&D.test?E("div",{className:"cx-test",textContent:s().test}):null;
const steps=()=>E("ol",{className:"cx-steps"},s().steps.map(t=>{const li=E("li"),m=/^(.*)<y>(.*)<\/y>(.*)$/.exec(t);li.append(E("span",{},m?[m[1],E("span",{className:"y",textContent:m[2]}),m[3]]:[t]));return li}));

/* 문서 언어 바꾸기 (계약 언어 ⇄ 한국어 원문). 작성하던 내용은 그대로 남아요 */
function langBar(show){const b=$("cxlang");if(!show||!D||D.lang==="ko"||!D.terms){b.hidden=true;return}
  b.hidden=false;b.replaceChildren(...[[D.lang,LN[D.lang]],["ko",s().orig]].map(([v,t])=>{const x=E("button",{type:"button",textContent:t});x.setAttribute("aria-pressed",String(VL===v));x.onclick=()=>{if(VL===v)return;VL=v;draw();scrollTo(0,0)};return x}))}

/* 확인 창 */
function modal(build){const c=E("div",{className:"cx-modc"}),m=E("div",{className:"cx-mod"},[c]);m.setAttribute("role","dialog");m.setAttribute("aria-modal","true");
  const html=document.documentElement,pv=html.style.overflow;html.style.overflow="hidden";let lock=false;
  const close=()=>{if(lock)return;html.style.overflow=pv;document.removeEventListener("keydown",key);m.remove()},key=e=>{if(e.key==="Escape")close()};
  document.addEventListener("keydown",key);m.addEventListener("click",e=>{if(e.target===m)close()});
  build(c,close,v=>{lock=v});document.body.append(m);const f=c.querySelector("textarea,input,button");if(f)try{f.focus()}catch(_){}}
const errText=m=>{const k=/cc:([a-z]+)/.exec(String(m||""));return (k&&s().e[k[1]])||s().e.other};
async function decide(payload,err,btns,setLock){btns.forEach(b=>b.disabled=true);setLock(true);err.textContent=s().sending;
  let res;try{res=await db.rpc("cc_decide",{p_token:tok,p:Object.assign({ua:navigator.userAgent.slice(0,300),view_lang:VL},payload)})}catch(e){res={error:e}}
  setLock(false);if(res.error){err.textContent=errText(res.error.message);btns.forEach(b=>b.disabled=false);if(/cc:(done|void|expired|none)/.test(String(res.error.message||"")))setTimeout(()=>location.reload(),1800);return false}
  try{sessionStorage.removeItem(SK)}catch(_){}return true}

function submitDlg(){if(!doc||!doc.fill)return;if(doc.left().length){toast(s().missing);next();return}
  const T=D.terms[D.lang]||D.terms.ko,q=D.quote||{},cur=q.cur;
  modal((c,close,setLock)=>{const ck=E("input",{type:"checkbox"}),cb=E("span",{className:"rd-cb"},[svg(IC.ok)]),lab=E("label",{className:"rd-ckrow rd-fill"},[ck,cb,E("span",{className:"rd-tx",textContent:(T.w&&T.w.esign)||s().esign})]);
    const err=E("p",{className:"cx-err"}),no=E("button",{type:"button",className:"rd-b",textContent:s().back}),ok=E("button",{type:"button",className:"rd-b rd-pri",textContent:s().cfOk,disabled:true});
    ck.onchange=()=>{lab.classList.toggle("rd-done",ck.checked);ok.disabled=!ck.checked};no.onclick=close;
    ok.onclick=async()=>{const st=doc.state,good=await decide({ok:true,quote_ok:!!st.quote_ok,checks:(T.c.checks||[]).map((_,i)=>!!(st.checks&&st.checks[i])),esign:ck.checked,name:st.name||"",display:st.display||"",biz_no:st.biz_no||"",addr:st.addr||"",contact:st.contact||"",
        minor:!!st.minor,guardian_name:st.minor?(st.guardian_name||""):"",guardian_sign:st.minor?(st.guardian_sign||""):"",sign:st.sign||""},err,[ok,no,ck],setLock);
      if(good){close();await load();scrollTo(0,0)}};
    const rows=[[T.q.no,D.no],[T.c.work,D.title],[T.q.total,RIFDOC.money(q.total,cur)]];
    c.append(E("h2",{textContent:s().cfT}),E("p",{textContent:s().cfB}),E("dl",{className:"cx-dl"},rows.flatMap(r=>[E("dt",{textContent:r[0]}),E("dd",{textContent:r[1]||""})])),lab,err,E("div",{className:"cx-modb"},[no,ok]))})}
function declineDlg(){modal((c,close,setLock)=>{const ta=E("textarea",{maxLength:1000,placeholder:s().dcPh}),err=E("p",{className:"cx-err"}),no=E("button",{type:"button",className:"rd-b",textContent:s().back}),ok=E("button",{type:"button",className:"rd-b rd-pri",textContent:s().dcOk});
    ta.setAttribute("aria-label",s().dcB);no.onclick=close;ok.onclick=async()=>{if(await decide({ok:false,reason:ta.value},err,[ok,no,ta],setLock)){close();await load();scrollTo(0,0)}};
    c.append(E("h2",{textContent:s().dcT}),E("p",{textContent:s().dcB}),ta,err,E("div",{className:"cx-modb"},[no,ok]))})}

/* 다음 작성 칸으로 */
function next(){if(!doc)return;const left=doc.left();if(!left.length){toast(s().allDone);if(bar)bar.ok.focus();return}
  const r=left[0];r.el.scrollIntoView({block:"center",behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"});r.el.classList.remove("rd-pulse");void r.el.offsetWidth;r.el.classList.add("rd-pulse");setTimeout(()=>r.el.classList.remove("rd-pulse"),2400);setTimeout(()=>{if(r.focus)r.focus()},420)}
function progress(){if(!doc||!bar)return;const all=doc.req(),n=all.filter(r=>r.ok()).length;bar.txt.textContent=s().prog.replace("{a}",n).replace("{b}",all.length);bar.fill.style.width=(all.length?Math.round(n/all.length*100):0)+"%";
  const full=n===all.length;bar.prog.classList.toggle("full",full);bar.ok.classList.toggle("wait",!full);bar.nx.hidden=full;
  try{const st=doc.state;sessionStorage.setItem(SK,JSON.stringify({quote_ok:!!st.quote_ok,checks:st.checks||[],name:st.name||"",display:st.display,biz_no:st.biz_no||"",addr:st.addr||"",contact:st.contact,minor:!!st.minor,guardian_name:st.guardian_name||""}))}catch(_){}}
function showBar(on){const b=$("cxbar");document.body.classList.toggle("cx-filling",on);b.hidden=!on;if(!on){bar=null;b.replaceChildren();return}
  const txt=E("b"),fill=E("i"),prog=E("div",{className:"cx-prog"},[txt,E("div",{className:"tr"},[fill])]),nx=E("button",{type:"button",className:"rd-b nx",textContent:s().next}),no=E("button",{type:"button",className:"rd-b no",textContent:s().decline}),ok=E("button",{type:"button",className:"rd-b rd-pri",textContent:s().agree});
  nx.onclick=next;no.onclick=declineDlg;ok.onclick=submitDlg;bar={txt,fill,prog,nx,no,ok};b.replaceChildren(E("div",{className:"cx-barin"},[prog,nx,no,ok]))}
/* PDF 저장: 한 번 만든 파일은 기억해 두었다가, 다시 누르면 바로 저장 창을 열어요 (휴대폰은 누른 직후에만 저장 창이 열리기 때문) */
const made={};
const pdfBtn=(label,cls)=>{const b=E("button",{type:"button",className:cls,textContent:label});b.onclick=async()=>{if(b.disabled)return;const key=(D.status||"")+":"+VL;
    if(made[key]){try{await RIFDOC.deliver(made[key])}catch(e){toast(s().pdfFail)}return}
    b.disabled=true;try{const r=await RIFDOC.pdf(D,{lang:VL,onPage:(a,n)=>{b.textContent=s().pdfBusy.replace("{a}",a).replace("{b}",n)}});made[key]=r;b.textContent=label;b.disabled=false;
      try{await RIFDOC.deliver(r)}catch(e){toast(s().pdfTap)}}catch(e){toast(s().pdfFail);b.textContent=label;b.disabled=false}};return b};

function draw(){const m=main(),t=s();setLang();$("cxno").textContent=(D&&D.no)||"";doc=null;
  const st=D?D.status:"err";
  if(st==="none"||st==="err"||st==="void"||st==="declined"||(st==="signed"&&D.closed)){showBar(false);langBar(false);
    const card=st==="none"?stateCard("n","info",t.noneT,t.noneB):st==="err"?stateCard("w","info",t.errT,t.errB):st==="void"?stateCard("n","no",t.voidT,t.voidB):st==="declined"?stateCard("n","no",t.decT,t.decB.replace("{d}",dayOf(D.decided_at))):stateCard("","ok",t.closedT,t.closedB.replace("{d}",dayOf(D.decided_at)));
    m.replaceChildren(card);return}
  langBar(true);
  /* 견적만 받은 단계: 견적서만 보여 주고, 입력 · 서명은 받지 않아요 */
  if(st==="quoted"){showBar(false);doc=RIFDOC.render(D,{lang:VL,mode:"view"});
    if(D.expired){m.replaceChildren(...[testBar(),stateCard("w","clock",t.expT,t.qExpB.replace("{d}",RIFDOC.date(D.valid_until,L))),doc.el].filter(Boolean));return}
    const card=E("div",{className:"cx-card"},[E("h1",{textContent:t.qT}),E("p",{className:"sub",textContent:t.qB}),E("p",{className:"sub",textContent:t.qNote}),E("div",{className:"cx-meta"},[E("span",{},[t.qValid+": ",E("b",{textContent:RIFDOC.date(D.valid_until,L)})]),pdfBtn(t.pdfQ,"cx-link")])]);
    m.replaceChildren(...[testBar(),card,doc.el].filter(Boolean));return}
  if(st==="signed"){showBar(false);doc=RIFDOC.render(D,{lang:VL,mode:"view"});
    const pr=E("button",{type:"button",className:"rd-b",textContent:t.print});pr.onclick=()=>window.print();
    m.replaceChildren(...[testBar(),stateCard("","ok",t.doneT,t.doneB,[E("dl",{className:"cx-dl"},[E("dt",{textContent:(D.terms[D.lang]||D.terms.ko).q.no}),E("dd",{textContent:D.no}),E("dt",{textContent:t.signedAt}),E("dd",{textContent:RIFDOC.kst(D.decided_at)})]),
      E("div",{className:"cx-acts"},[pdfBtn(t.pdf,"rd-b rd-pri"),pr]),D.link_until?E("p",{className:"sub",style:"margin-top:12px",textContent:t.until.replace("{d}",dayOf(D.link_until))}):null]),doc.el,priv()].filter(Boolean));return}
  if(D.expired){showBar(false);doc=RIFDOC.render(D,{lang:VL,mode:"view"});m.replaceChildren(...[testBar(),stateCard("w","clock",t.expT,t.expB.replace("{d}",RIFDOC.date(D.valid_until,L))),doc.el].filter(Boolean));return}
  /* 작성 화면 */
  doc=RIFDOC.render(D,{lang:VL,uiLang:L,mode:"fill",state,onChange:progress});
  const intro=E("div",{className:"cx-card"},[E("h1",{textContent:t.introT}),steps(),E("div",{className:"cx-meta"},[E("span",{},[t.valid+": ",E("b",{textContent:RIFDOC.date(D.valid_until,L)})]),pdfBtn(t.pdfPre,"cx-link")])]);
  m.replaceChildren(...[testBar(),intro,doc.el,priv()].filter(Boolean));showBar(true);progress()}

async function load(){let res;
  if(!tok){D={status:"none"};return draw()}
  try{res=await db.rpc("cc_get",{p_token:tok})}catch(e){res={error:e}}
  if(res.error||!res.data){D=null;return draw()}
  D=res.data;if(["ko","ja","en"].includes(D.lang)){L=D.lang;VL=D.lang}
  if(D.status==="sent"&&!D.expired){try{const sv=JSON.parse(sessionStorage.getItem(SK)||"null");if(sv&&typeof sv==="object")state=Object.assign({},sv,{sign:state.sign,guardian_sign:state.guardian_sign})}catch(_){}}
  draw()}
setLang();$("cxload").textContent=s().loading;load();
})();
