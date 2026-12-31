/* 曲ページの読みもの。#yomi に本と羊皮紙のボタンを置き、押すと開く。
   本：<template id="hon" data-t="題" data-s="副題"> の中の <section> が1ページ。
       class="ura" のページは「おわり」のあとの、数に入れない見開き（ページ番号を出さず、合計にも足さない）
   羊皮紙：<template id="maki"> の中身をそのまま表示 */
(()=>{
"use strict";
const box=document.querySelector("#yomi"),H=document.querySelector("#hon"),M=document.querySelector("#maki");
if(!box||!H||!M||!window.HTMLDialogElement)return;
const el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
const MON=box.dataset.mon||'<path d="M44 6L50 38L82 44L50 50L44 82L38 50L6 44L38 38Z"/>',mon=(w)=>`<svg viewBox="0 0 88 88" aria-hidden="true" fill="var(--kin)" ${w||""}>${MON}</svg>`;
const still=()=>matchMedia("(prefers-reduced-motion:reduce)").matches;
const ICO=`<svg viewBox="0 0 92 104" aria-hidden="true"><path d="M14 12Q14 5 21 5H78V88H21Q14 88 14 95Z" fill="var(--cv)"/><path d="M14 95Q14 88 21 88H78V99H21Q14 99 14 95Z" fill="#efe3c8"/><path d="M20 91.5H78M20 95H78" stroke="#b9a37b" stroke-width=".8"/><path d="M14 95Q14 102 21 102H80V99H21Q17 99 17 95Q17 91 21 88Q14 88 14 95Z" fill="var(--cv2)"/><path d="M21 5V88" stroke="#000" stroke-opacity=".3" stroke-width="2.5"/><rect x="28" y="12" width="43" height="69" rx="2" fill="none" stroke="var(--kin)" stroke-width="1.3"/><rect x="31" y="15" width="37" height="63" rx="1" fill="none" stroke="var(--kin)" stroke-width=".5"/><svg x="36" y="33" width="27" height="27" viewBox="0 0 88 88" fill="var(--kin)">${MON}</svg></svg>`;
const ICM=`<svg viewBox="0 0 92 104" aria-hidden="true"><g transform="rotate(-24 46 52)"><rect x="4" y="43" width="84" height="19" rx="5" fill="#5a3f28"/><path d="M12 36Q46 31 80 36V68Q46 73 12 68Z" fill="#e2c892"/><path d="M12 36Q46 31 80 36V43Q46 38 12 43Z" fill="#f3e2b8"/><path d="M12 60Q46 65 80 60V68Q46 73 12 68Z" fill="#b8935a"/><path d="M12 50Q46 46 80 50" fill="none" stroke="#b08d55" stroke-width="1"/><path d="M41 32.5H51V71.5H41Z" fill="#96303a"/><circle cx="46" cy="52" r="8.5" fill="#b23a45"/><circle cx="46" cy="52" r="5.5" fill="none" stroke="#e58a86" stroke-width="1"/></g></svg>`;
const mk=(ico,t,s,f)=>{const b=el("button","yb",`${ico}<span><b>${t}</b><small>${s}</small></span>`);b.type="button";b.setAttribute("aria-haspopup","dialog");b.onclick=f;box.append(b)};
mk(ICO,"ものがたり","本をひらく",()=>hon());mk(ICM,"うらばなし","羊皮紙をひらく",()=>maki());

function dialog(label){const d=el("dialog","yd");d.setAttribute("aria-label",label);for(const v of ["--cv","--cv2","--kin"])d.style.setProperty(v,getComputedStyle(box).getPropertyValue(v));document.body.append(d);
 d.addEventListener("click",e=>{if(e.target===d)d.shut()});
 d.addEventListener("cancel",e=>{e.preventDefault();d.shut()});
 d.addEventListener("close",()=>{document.documentElement.style.overflow="";d.remove()});return d}
// 閉じる：開いたときの動きを逆にたどってから消える（もう一度押すと、すぐ閉じる）
function closer(d,x,ms,pre){let on=false;d.shut=()=>{if(on||still()){d.close();return}on=true;pre&&pre();void x.offsetWidth;x.classList.remove("op");d.classList.add("shut");setTimeout(()=>d.classList.add("bye"),ms);setTimeout(()=>{if(d.open)d.close()},ms+350)}}
function show(d,x){document.documentElement.style.overflow="hidden";d.showModal();requestAnimationFrame(()=>requestAnimationFrame(()=>x.classList.add("op")))}

function hon(){
 const P=[...H.content.querySelectorAll("section")],d=dialog("ものがたり「"+H.dataset.t+"」"),h=el("div","hon"),L=el("div","pg l"),R=el("div","pg r"),F=el("div","lf",'<div class="f"></div><div class="b"></div>'),C=el("div","lf cv",`<div class="f">${mon()}<b>${H.dataset.t}</b><i translate="no">${H.dataset.s||""}</i></div><div class="b"></div>`);
 const c=el("div","yc"),pv=el("button","","前へ"),nx=el("button","","次へ"),no=el("span"),x=el("button","","とじる");[pv,nx,x].forEach(b=>b.type="button");no.setAttribute("aria-live","polite");c.append(pv,no,nx,x);
 h.append(L,R,F,C);d.append(h,c);
 H.content.querySelectorAll(".sa").forEach(e=>{const m=e.style.backgroundImage.match(/url\(["']?(.*?)["']?\)/);if(m)new Image().src=m[1]});   // めくる前に挿絵を読みこんでおく
 let i=0,busy=true,one=false;
 const put=(e,n)=>{e.replaceChildren();e.scrollTop=0;if(P[n]){const s=P[n].cloneNode(true);egaku(s,n);e.append(s,el("div","nob",s.matches(".ura")?"":n+1))}};
 /* 挿絵を、文章の下からページの下までの空きの真ん中に置く。入りきらなければ、本の折り目を中心に少し縮める（data-h＝絵の縦÷横） */
 function egaku(s,n){const a=s.querySelector(".sa");if(!a)return;
  const W=h.clientWidth/(one?1:2),T=h.clientHeight,k=n-n%2;
  const shita=m=>{if(!P[m])return 0;const q=el("div","pg r");q.style.visibility="hidden";q.append(P[m].cloneNode(true));h.append(q);const p=[...q.querySelectorAll("p")].pop(),y=p?p.offsetTop+p.offsetHeight:0;q.remove();return y};
  const D=+a.dataset.dan||0,L=one&&n%2?0:shita(k),M=one&&n%2==0?0:shita(k+1),r=+a.dataset.h||.42;   // data-dan＝絵の左上のくぼみの深さ（絵の縦に対する割合）
  let z=1,H,u,aki;for(let t=0;t<6;t++){H=2*W*z*r;u=Math.max(L-D*H,M);aki=T-24-u;z=Math.max(.8,Math.min(1,aki*1.06/(2*W*r)))}H=2*W*z*r;
  a.style.top=u+(aki-H)/2+"px";a.style.height=H+"px";a.style.backgroundSize=2*W*z+"px "+H+"px";a.style.backgroundPosition=(a.classList.contains("migi")?-W*z:W-W*z)+"px 0"}
 const ZEN=P.filter(s=>!s.matches(".ura")).length;   // 数に入れるページ
 const step=()=>one?1:2,last=()=>one?P.length-1:(P.length-1)-(P.length-1)%2;
 function draw(){if(one)put(R,i);else{put(L,i);put(R,i+1)}pv.disabled=i<=0;nx.disabled=i>=last();no.textContent=i>=ZEN?"✦":(one?i+1:i/2+1)+" / "+(one?ZEN:Math.ceil(ZEN/2))}
 function fit(){const o=innerWidth<760;if(o!==one||!L.childNodes.length){one=o;h.classList.toggle("one",o);if(!o)i-=i%2;draw()}else if(!busy)draw()}
 function go(n){if(busy)return;const t=i+n*step();if(t<0||t>last())return;
  if(one||still()){i=t;draw();return}
  busy=true;const f=F.firstChild,b=F.lastChild;
  if(n>0){put(f,i+1);put(b,t);put(R,t+1)}else{put(f,t+1);put(b,i);put(L,t)}
  i=t;F.className="lf";void F.offsetWidth;F.className="lf go"+(n<0?" back":"");
  F.onanimationend=()=>{F.className="lf";draw();busy=false}}
 fit();put(C.lastChild,0);
 pv.onclick=()=>go(-1);nx.onclick=()=>go(1);x.onclick=()=>d.shut();L.onclick=()=>go(-1);R.onclick=()=>go(1);
 d.addEventListener("keydown",e=>{if(e.key=="ArrowRight")go(1);else if(e.key=="ArrowLeft")go(-1)});
 let sx=null;h.addEventListener("touchstart",e=>{sx=e.touches[0].clientX},{passive:true});h.addEventListener("touchend",e=>{if(sx!=null){const q=e.changedTouches[0].clientX-sx;if(Math.abs(q)>50)go(q<0?1:-1);sx=null}});
 addEventListener("resize",fit);d.addEventListener("close",()=>removeEventListener("resize",fit));
 let end=false;closer(d,h,1350,()=>{end=busy=true;F.onanimationend=null;F.className="lf";if(!one)draw();if(h.classList.contains("done")&&!one)put(C.lastChild,i);h.classList.remove("done")});
 show(d,h);nx.focus({preventScroll:true});setTimeout(()=>{if(end)return;h.classList.add("done");busy=false},still()?0:1250);
}
function maki(){
 const d=dialog("うらばなし"),m=el("div","maki"),k=el("div","kami"),n=el("div");n.tabIndex=0;n.append(M.content.cloneNode(true));k.append(n);
 const g=el("div","mk0");g.append(k);m.append(el("div","rod"),g,el("div","rod"));
 const c=el("div","yc"),x=el("button","","とじる");x.type="button";x.onclick=()=>d.shut();c.append(x);d.append(m,c);closer(d,m,1000);show(d,m);x.focus({preventScroll:true});
}
})();
