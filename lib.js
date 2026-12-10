/* 직원(인트라넷 · 어드민 · 메일) 로그인용. 공개 페이지에서는 주소에 붙어 온 로그인 토큰을 읽지 않아요 (팬 회원 로그인은 스토어가 따로 처리) */
const RIF_STAFF_AREA=/^\/(intranet|admin|mail|joinadmin)(\/|$)/.test(location.pathname);
const db=supabase.createClient(RIF.URL,RIF.KEY,{auth:{detectSessionInUrl:RIF_STAFF_AREA}}),B="portfolio";
/* 인트라넷은 화면 여러 곳(탭마다)이 같은 권한 확인 · 직원 명부를 동시에 물어요. 겹치는 요청은 하나로 합치고, 권한 답은 15초 동안 기억해요.
   로그인 · 로그아웃 · 계정 변경 때는 바로 잊어요. 실패한 답은 기억하지 않아요. 받은 값은 부르는 곳마다 따로 복사해 줘요. */
if(RIF_STAFF_AREA){const raw=db.rpc.bind(db),ROLE_FN=new Set(["my_roles","is_boss","is_mgmt","is_exec","is_staff"]),SHARE=new Set([...ROLE_FN,"staff_directory"]),mem={};
  const cp=v=>{try{return v&&typeof v==="object"?structuredClone(v):v}catch(_){return v}},give=p=>p.then(r=>({...r,data:cp(r.data)}));
  db.rpc=function(fn,args,opt){if(!SHARE.has(fn)||(args&&Object.keys(args).length)||opt)return raw(fn,args,opt);
    const m=mem[fn];if(m&&(m.live||(m.ok&&ROLE_FN.has(fn)&&Date.now()-m.at<15000)))return give(m.p);
    const e={live:true,at:0,ok:false};e.p=Promise.resolve(raw(fn)).then(r=>{e.live=false;e.at=Date.now();e.ok=!r.error;return r},x=>{e.live=false;if(mem[fn]===e)delete mem[fn];throw x});mem[fn]=e;return give(e.p)};
  db.auth.onAuthStateChange(ev=>{if(ev==="SIGNED_IN"||ev==="SIGNED_OUT"||ev==="USER_UPDATED")for(const k in mem)delete mem[k]})}
const el=(t,p={},k=[])=>{const e=Object.assign(document.createElement(t),p);k.forEach(c=>e.append(c));return e};
const ytid=u=>(u.match(/(?:v=|youtu\.be\/|shorts\/|embed\/)([\w-]{11})/)||[])[1];
/* 사진을 1600px JPG 로 줄여요. 브라우저가 못 여는 형식(아이폰 HEIC · PSD 등)이면 멈추지 않고 바로 알려 줘요 */
const shrink=f=>new Promise((ok,no)=>{const u=URL.createObjectURL(f),i=new Image(),bad=()=>{URL.revokeObjectURL(u);no(new Error("이 사진은 브라우저에서 열 수 없는 형식입니다"+(/hei[cf]/i.test(f.type+f.name)?" (아이폰 HEIC)":"")+". JPG 또는 PNG로 변환해 다시 올려 주십시오."))};
  i.onerror=bad;i.onload=()=>{try{const s=Math.min(1,1600/Math.max(i.width,i.height)),c=el("canvas",{width:Math.max(1,Math.round(i.width*s)),height:Math.max(1,Math.round(i.height*s))}),x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);x.drawImage(i,0,0,c.width,c.height);
    c.toBlob(bl=>{URL.revokeObjectURL(u);bl?ok(bl):bad()},"image/jpeg",.85)}catch(_){bad()}};i.src=u});
const isStaffUser=async()=>{const s=(await db.auth.getSession()).data.session;if(!s)return false;try{const {data}=await db.rpc("is_staff");return data===true}catch(_){return false}};
const isAdmin=async()=>{const s=(await db.auth.getSession()).data.session;return !!s&&(s.user.email||"").toLowerCase()==="takanashi@rif-studio.com"};
const MAXMB=50,isAud=f=>/\.(mp3|wav)$/i.test(f.name)||/^audio\//.test(f.type);
/* 올리는 음원의 길이(초)를 내 컴퓨터의 파일에서 바로 재요 (서버에 저장해 두면 방문자 화면이 음원 파일을 미리 열어 볼 필요가 없어요). 못 재면 null */
const audDur=f=>new Promise(ok=>{let u="";const done=v=>{try{u&&URL.revokeObjectURL(u)}catch(_){}ok(v)};
  try{u=URL.createObjectURL(f);const a=new Audio();a.preload="metadata";a.onloadedmetadata=()=>done(isFinite(a.duration)&&a.duration>0?Math.max(1,Math.floor(a.duration)):null);a.onerror=()=>done(null);setTimeout(()=>done(null),8000);a.src=u}catch(_){done(null)}});
async function addItem(page,file,ytUrl,cap,section){
  const v=ytid(ytUrl||"");if(!file&&!v)throw new Error("유튜브 링크, 사진, 음원 중 하나를 입력해 주십시오");
  let row;
  if(file&&isAud(file)){
    if(file.size>MAXMB*1048576)throw new Error("음원은 "+MAXMB+"MB 이하만 올릴 수 있습니다 (mp3로 변환하면 용량이 줄어듭니다)");
    const ext=/\.wav$/i.test(file.name)?"wav":"mp3",path=page+"/"+Date.now()+"."+ext;
    const {error}=await db.storage.from(B).upload(path,file,{contentType:ext==="wav"?"audio/wav":"audio/mpeg"});if(error)throw error;
    row={kind:"audio",url:db.storage.from(B).getPublicUrl(path).data.publicUrl,path};
    {const d=await audDur(file);if(d&&d<86400)row.dur=d}
    cap=cap||file.name.replace(/\.[^.]+$/,"");
  }else if(file){if(!/^image\//.test(file.type)&&!/\.(jpe?g|png|webp|gif|heic|heif|bmp|avif)$/i.test(file.name))throw new Error("사진(JPG · PNG) 또는 음원(mp3 · wav)만 올릴 수 있습니다");const path=page+"/"+Date.now()+".jpg";const {error}=await db.storage.from(B).upload(path,await shrink(file),{contentType:"image/jpeg"});if(error)throw error;
    row={kind:"image",url:db.storage.from(B).getPublicUrl(path).data.publicUrl,path}}
  else row={kind:"youtube",url:v};
  row.page=page;row.caption=cap||null;row.section=section||null;
  const {error}=await db.from("items").insert(row);if(error)throw error}
async function delItem(it){const {error}=await db.from("items").delete().eq("id",it.id);if(error)throw error;if(it.path)await db.storage.from(B).remove([it.path])}
/* 이 채널(page)을 고칠 수 있는 계정인지: 대표 또는 그 채널 주인 (서버에서도 똑같이 막아요) */
const canEdit=async page=>{const s=(await db.auth.getSession()).data.session;if(!s)return false;try{const {data}=await db.rpc("can_edit_page",{p:page});return data===true}catch(_){return false}};
const yt=it=>{const b=el("button",{className:"yt",type:"button",ariaLabel:(window.T?window.T("a.video","영상 재생"):"영상 재생")},[el("img",{loading:"lazy",alt:"",src:"https://img.youtube.com/vi/"+it.url+"/hqdefault.jpg"}),el("span",{textContent:"▶"})]);
  b.onclick=()=>b.replaceWith(el("iframe",{allow:"autoplay; encrypted-media; picture-in-picture",allowFullscreen:true,src:"https://www.youtube-nocookie.com/embed/"+it.url+"?autoplay=1"}));return b};
const zoom=i=>{i.style.cursor="zoom-in";i.onclick=()=>{const o=el("div",{className:"lb"},[el("img",{src:i.src,alt:i.alt})]);o.onclick=()=>o.remove();document.addEventListener("keydown",function k(e){if(e.key==="Escape"){o.remove();document.removeEventListener("keydown",k)}});document.body.append(o)};return i};
const media=it=>it.kind==="youtube"?yt(it):it.kind==="audio"?el("audio",{controls:true,preload:"none",src:it.url}):zoom(el("img",{loading:"lazy",alt:it.caption||"",src:it.url}));
const OLDCATS=["Bust","Waist-up","Full figure","Miscellaneous"];
const CATS={charmbung:["Premium","Cover","Stem","Vocal"],store:["Plan","Goods"]};
function addForm(getPage,done,extra=[],getSec,getSecs){
  const yt=el("input",{placeholder:"유튜브 링크 붙여넣기"}),file=el("input",{type:"file",accept:"image/*,.mp3,.wav,audio/mpeg,audio/wav"}),cap=el("input",{placeholder:"설명 또는 곡 제목 (선택)"}),sec=el("select",{ariaLabel:"분류"}),nsec=el("input",{placeholder:"새 탭 이름 (예: Sketch)",maxLength:30,hidden:true}),prev=el("div"),msg=el("p",{className:"note"}),btn=el("button",{className:"btn",textContent:"추가"});
  const fill=()=>{const base=CATS[getPage()]||[],ex=(getSecs?getSecs():[]).filter(n=>!base.includes(n)),cur=getSec?getSec():sec.value;
    sec.replaceChildren(...(base.length?[]:[el("option",{value:"",textContent:"탭 · 없음"})]),...[...base,...ex].map(n=>el("option",{value:n,textContent:"탭 · "+n})),el("option",{value:"__new",textContent:"＋ 새 탭 만들기"}));
    sec.hidden=false;sec.value=[...base,...ex].includes(cur)?cur:(base[0]||"");nsec.hidden=true};
  sec.onchange=()=>{nsec.hidden=sec.value!=="__new";if(!nsec.hidden)nsec.focus()};
  yt.oninput=()=>{const v=ytid(yt.value);prev.replaceChildren(...(v?[el("iframe",{src:"https://www.youtube-nocookie.com/embed/"+v})]:[]))};
  btn.onclick=async()=>{msg.textContent=file.files[0]&&file.files[0].size>5e6?"올리는 중… 큰 파일은 1분 넘게 걸릴 수 있어요":"올리는 중…";btn.disabled=true;
    try{const s=sec.value==="__new"?nsec.value.trim():sec.value;if(sec.value==="__new"&&!s)throw new Error("새 탭 이름을 적어 주세요");await addItem(getPage(),file.files[0],yt.value,cap.value.trim(),s);yt.value=file.value=cap.value="";prev.replaceChildren();msg.textContent="";done(s)}
    catch(e){msg.textContent="실패: "+e.message}btn.disabled=false};
  const panel=el("div",{id:"panel"},[...extra,yt,file,cap,sec,nsec,prev,btn,msg]);panel.fill=fill;fill();return panel}

/* 전화번호 자동 서식: 숫자만 입력하면 000-0000-0000 */
const fmtPhone=v=>{const s=String(v==null?"":v);const d=s.replace(/\D/g,"");if(!d)return/^\s*-?\s*$/.test(s)?s.trim():s;const x=d.slice(0,11);return x.length<=3?x:x.length<=7?x.slice(0,3)+"-"+x.slice(3):x.slice(0,3)+"-"+x.slice(3,7)+"-"+x.slice(7)};
const bindPhone=i=>{if(!i)return;i.setAttribute("inputmode","numeric");i.setAttribute("maxlength","13");i.setAttribute("placeholder","000-0000-0000");i.addEventListener("input",()=>{const f=fmtPhone(i.value);if(f!==i.value)i.value=f})};
