/* 潮だまり工房のBGM
   ・ふだんは右下にボタンを出すだけ。BGMを流しながら別のページへ行くときだけ、
     今のページを「家」にして、行き先を中の部屋（iframe）で開く。だから音が途切れない。
   ・曲を増やすとき：このフォルダに mp3 を置いて、下の TRACKS に1行足す。
   ・曲と曲のあいだの短い「間」は、mp3 の終わりに入れてある（余韻のあと、無音を3秒くらい）。
     プログラムで待つと、スマホの画面を消しているときに次の曲へ進めないことがあるため。 */
(()=>{
"use strict";
const TRACKS=[
{id:"hoshiumi",t:"星海創世記",f:"hoshiumi.mp3",s:305},
{id:"hoshikaeri",t:"星還りの海",f:"hoshikaeri.mp3",s:244},
{id:"kurenai",t:"紅の魂翼",f:"kurenai.mp3",s:216},
{id:"nemuri",t:"眠れる祈り",f:"nemuri.mp3",s:190},
{id:"sovos",t:"最後の番人",f:"sovos.mp3",s:227},
{id:"ryusei",t:"透明な流星",f:"ryusei.mp3",s:226},
{id:"kordei",t:"銀の境界線",f:"kordei.mp3",s:198},
{id:"yoru",t:"夜を歩く者",f:"yoru.mp3",s:196},
{id:"yoru-orgel",t:"夜を歩く者（オルゴール版）",f:"yoru-orgel.mp3",s:198}
];
const ME=document.currentScript,BASE=new URL(".",ME.src).href,ROOT=new URL("..",ME.src).href;
let up=null;try{up=window.parent!==window&&window.parent.__shioBgm||null}catch(e){}
if(up){up.enter(window,{...ME.dataset});return}

const norm=u=>{const x=new URL(u,location.href);return (x.origin+x.pathname).replace(/index\.html$/,"")};
const HOST=norm(location.href),HOSTPOS={...ME.dataset};
const hostTitle=document.title;

/* ---- 設定（この端末のブラウザにだけ保存） ---- */
const KEY="shiodamari-bgm";let P={v:50,off:[],last:""};
try{const o=JSON.parse(localStorage.getItem(KEY)||"{}");if(o&&typeof o=="object"){if(Number.isFinite(o.v))P.v=Math.min(100,Math.max(0,o.v));if(Array.isArray(o.off))P.off=o.off.filter(x=>typeof x=="string");if(typeof o.last=="string")P.last=o.last}}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(P))}catch(e){}};
const on=t=>!P.off.includes(t.id);

/* ---- 再生 ---- */
const au=new Audio();au.preload="none";au.volume=P.v/100;
let cur=TRACKS.find(t=>t.id==P.last&&on(t))||TRACKS.find(on)||null,want=false,hush="",msg="",fails=0;
/* 続きのしおりは localStorage に置く。sessionStorage だと、Firefoxでは「戻る」のためにしまったページごとに別々の中身になってしまう。
   ほかのタブと混ざらないように、タブごとの名札を付ける */
let TK="shiodamari-bgm-tsuzuki:",wait=0,nete=false;
try{let n=sessionStorage.getItem("shiodamari-bgm-tab");if(!n)sessionStorage.setItem("shiodamari-bgm-tab",n=Math.random().toString(36).slice(2,10));TK+=n;
 for(const k of Object.keys(localStorage))if(k.startsWith("shiodamari-bgm-tsuzuki:")&&k!=TK&&!(Date.now()-JSON.parse(localStorage.getItem(k)).at<60000))localStorage.removeItem(k)}catch(e){}
function load(t){if(!t)return;cur=t;P.last=t.id;save();const u=BASE+t.f;if(au.src!=u)au.src=u}
function apply(){
 if(want&&!hush&&cur){load(cur);const p=au.play();if(p)p.catch(e=>{if(e.name=="NotAllowedError"){want=false;msg="もう一度ボタンを押すと流れます。";draw()}})}
 else au.pause();
 draw();
}
function nextOf(){const i=TRACKS.indexOf(cur);for(let k=1;k<=TRACKS.length;k++){const t=TRACKS[(i+k)%TRACKS.length];if(on(t))return t}return null}
function next(){msg="";const t=nextOf();if(!t){want=false;msg="流す曲がありません。リストから選んでください。"}else{if(t===cur)try{au.currentTime=0}catch(e){}cur=t}apply()}
/* 3秒より後なら曲の最初へ。はじめのほうで押すと、ひとつ前の曲へ（流れているかどうかは変えない） */
function prev(){
 msg="";let t=cur;if(ima()<=3){const i=TRACKS.indexOf(cur);for(let k=1;k<TRACKS.length;k++){const x=TRACKS[(i-k+TRACKS.length)%TRACKS.length];if(on(x)){t=x;break}}}
 if(!t)return;load(t);seek(0);apply();
}
function toggle(){msg="";if(want&&!hush){want=false;nokosu()}else{if(!cur||!on(cur))cur=nextOf();if(!cur){want=false;msg="流す曲がありません。リストから選んでください。";open(true)}else{want=true;hush=""}}apply()}
function pick(t){msg="";P.off=P.off.filter(x=>x!=t.id);save();if(t!==cur)cur=t;want=true;hush="";apply()}
function use(t,yes){msg="";P.off=P.off.filter(x=>x!=t.id);if(!yes)P.off.push(t.id);save();if(!yes&&t===cur){const n=nextOf();cur=n;if(!n){want=false;au.pause()}else if(want)return apply()}else if(yes&&!cur)cur=t;apply()}
au.addEventListener("ended",next);
au.addEventListener("playing",()=>{fails=0});
au.addEventListener("error",()=>{if(!want)return;if(++fails>=TRACKS.length){want=false;fails=0;msg="曲を読み込めませんでした。通信を確かめて、もう一度押してください。";draw()}else next();});
const mst=navigator.mediaSession;
if(mst)try{mst.setActionHandler("play",()=>{want=true;hush="";apply()});mst.setActionHandler("pause",()=>{want=false;nokosu();apply()});mst.setActionHandler("nexttrack",()=>{want=true;next()});mst.setActionHandler("previoustrack",()=>prev());mst.setActionHandler("seekto",d=>seek(d.seekTime))}catch(e){}

/* ---- 部屋（iframe）の出し入れ ---- */
let fr=null,pend=null,closing=false,here=HOST;
function show(u){
 if(norm(u)==HOST){if(fr){closing=true;fr.contentWindow.location.replace("about:blank")}return}
 closing=false;
 if(fr){if(fr.contentWindow.location.href!=u)fr.contentWindow.location.replace(u);return}
 fr=document.createElement("iframe");fr.title="工房のページ";fr.allow="fullscreen; clipboard-read; clipboard-write; autoplay";
 fr.style.cssText="position:fixed;inset:0;width:100%;height:100%;height:100dvh;border:0;margin:0;padding:0;max-width:none;z-index:2147482000;opacity:0;background:transparent;color-scheme:normal";
 fr.addEventListener("load",loaded);fr.src=u;document.documentElement.append(fr);
}
function reveal(){if(!fr||fr.style.opacity=="1")return;fr.style.opacity="1";document.documentElement.style.overflow="hidden";document.body.style.visibility="hidden";document.body.inert=true;try{fr.contentWindow.focus()}catch(e){}}
function shut(){if(!fr)return;fr.remove();fr=null;closing=false;document.documentElement.style.overflow="";document.body.style.visibility="";document.body.inert=false;document.title=hostTitle;arrive(HOST,HOSTPOS)}
/* BGMを流しはじめたページは裏に残っているので、リンクで開き直したときは頭から（#つきならその場所から）見せる。ブラウザの「戻る」では前の位置のまま */
function top0(){let e=null;try{e=document.getElementById(decodeURIComponent(location.hash.slice(1)))}catch(_){}if(e)e.scrollIntoView({behavior:"instant"});else scrollTo({top:0,behavior:"instant"})}
function loaded(){
 if(!fr)return;let h="";try{h=fr.contentWindow.location.href}catch(e){}
 if(h=="about:blank"){if(closing){const link=!!pend;if(pend){history.pushState(null,"",pend);pend=null}shut();if(link)top0()}return}
 sync(h);reveal();
}
function sync(h){if(!h)return;if(pend){history.pushState(null,"",pend);pend=null}else if(norm(h)!=norm(location.href))history.replaceState(history.state,"",h)}
function go(u){pend=u;show(u)}
addEventListener("popstate",()=>{pend=null;if(fr||norm(location.href)!=HOST)show(location.href)});
function bind(w){
 w.document.addEventListener("click",e=>{
  if(e.defaultPrevented||e.button||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  const a=e.target.closest&&e.target.closest("a[href]");if(!a||(a.target&&a.target!="_self")||a.hasAttribute("download"))return;
  let u;try{u=new URL(a.href)}catch(_){return}
  if(!u.href.startsWith(ROOT)||norm(u)==norm(w.location.href)){
   /* 部屋の中のページ内リンクは、「戻る」の回数が増えないように移動する */
   if(w!==window&&u.hash.length>1&&u.href.startsWith(ROOT)){e.preventDefault();w.location.replace(u.href)}
   return;
  }
  if(w===window&&!want)return;
  e.preventDefault();go(u.href);
 });
}
/* 歌のページでSunoのプレイヤーをさわったら、BGMはゆずる */
let suno=false;
setInterval(()=>{
 if(!want)return;let a=null;
 try{a=fr?(document.activeElement===fr?fr.contentDocument.activeElement:null):document.activeElement}catch(e){}
 const now=!!a&&a.tagName=="IFRAME"&&/^https:\/\/suno\.com\//.test(a.src);
 if(now&&!suno&&!hush){hush="Sunoのプレイヤーにゆずって、お休み中です。";apply()}
 suno=now;
},300);
/* ボタンの置き場所。ページごとに <script> の属性で決める
   data-side="left"：左下に置く／data-stack：縦に並べる／data-top：広い画面では左上に縦で置く／data-lift="28"：その分だけ上げる
   data-above=".nav"：下に固定された部品があれば、その上によける */
let pos={},lifted=-1;
function place(){
 let y=+pos.lift||0;
 if(pos.above)try{const d=fr?fr.contentDocument:document,H=innerHeight;
  d.querySelectorAll(pos.above).forEach(e=>{const b=e.getBoundingClientRect();if(b.width>innerWidth*.7&&b.height&&b.bottom>=H-2&&b.top<H&&/fixed|sticky/.test(d.defaultView.getComputedStyle(e).position))y=Math.max(y,Math.min(H-b.top,H*.7))})}catch(e){}
 if(y!=lifted){lifted=y;box.style.setProperty("--lift",y+"px")}
}
setInterval(()=>{if(pos.above&&!document.hidden)place()},400);
function arrive(p,ps){
 pos=ps||{};W.classList.toggle("lf",pos.side=="left");W.classList.toggle("vt","stack" in pos);W.classList.toggle("tp","top" in pos);place();
 if(p!=here){here=p;const h=/\/karakuri\/$/.test(p)?"からくり音楽堂にいるあいだは、お休み中です。":"";if(h!=hush){hush=h;if(want)return apply()}}
 draw();
}

/* ---- 見た目 ---- */
const box=document.createElement("div");box.id="shio-bgm";
box.style.cssText="position:fixed;z-index:2147483000;right:0;bottom:0;width:0;height:0;margin:0;padding:0";
const R=box.attachShadow({mode:"open"});
const mm=s=>Math.floor(s/60)+":"+String(s%60).padStart(2,"0");
R.innerHTML=`<style>
:host{all:initial}*{box-sizing:border-box}[hidden]{display:none!important}
.w{position:fixed;right:calc(14px + env(safe-area-inset-right,0px));bottom:calc(14px + var(--lift,0px) + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;align-items:flex-end;gap:10px;font:14px/1.6 "Zen Maru Gothic","Hiragino Maru Gothic ProN","Hiragino Sans","Yu Gothic",Meiryo,sans-serif;color:#e4f6f9}
.w.lf{right:auto;left:calc(14px + env(safe-area-inset-left,0px));align-items:flex-start}.w.vt{left:calc(6px + env(safe-area-inset-left,0px))}
button{font:inherit;color:inherit;background:none;border:0;padding:0;margin:0;cursor:pointer}
:focus-visible{outline:2px solid #7fe3ea;outline-offset:2px}
.bar{display:flex;border-radius:999px;background:rgba(6,35,52,.82);border:1px solid rgba(255,255,255,.35);box-shadow:0 4px 14px rgba(0,20,35,.3);opacity:.78;transition:opacity .2s}
.bar:hover,.bar:focus-within,.on .bar,.op .bar{opacity:1}
.bar button{width:42px;height:42px;display:grid;place-items:center;border-radius:999px}
.bar button+button{width:34px;border-radius:0 999px 999px 0;margin-left:-6px}
@media (min-width:700px){.w.tp{top:calc(14px + env(safe-area-inset-top,0px));bottom:auto;right:auto;left:calc(6px + env(safe-area-inset-left,0px));align-items:flex-start;flex-direction:column-reverse}.tp .bar{flex-direction:column}.tp .bar button+button{width:42px;height:34px;margin:-6px 0 0;border-radius:0 0 999px 999px}}
.vt .bar{flex-direction:column}.vt .bar button+button{width:42px;height:34px;margin:-6px 0 0;border-radius:0 0 999px 999px}
svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;display:block}
.sp path:first-child{fill:currentColor}.on .sp{color:#7fe3ea}
.on .wv{animation:p 2.4s ease-in-out infinite}@keyframes p{50%{opacity:.35}}
.pn{width:min(320px,calc(100vw - 28px));max-height:max(200px,min(580px,calc(100vh - 86px - var(--lift,0px))));overflow:auto;display:flex;flex-direction:column;padding:16px;border-radius:20px;background:rgba(6,35,52,.96);border:1px solid rgba(255,255,255,.22);box-shadow:0 16px 40px rgba(0,15,30,.45)}
.hd{display:flex;justify-content:space-between;align-items:center;font-weight:700;font-size:15px}
.hd button{width:32px;height:32px;margin:-6px -6px -6px 0;font-size:18px}
.np{display:flex;align-items:center;gap:14px;margin:10px 0 12px}.np img{width:76px;height:76px;flex:none;border-radius:12px;object-fit:cover;background:#0b3a52;box-shadow:0 6px 16px rgba(0,10,22,.45)}
.np b{display:block;font-size:16px;line-height:1.45}.st{margin:2px 0 0;font-size:12.5px;line-height:1.5;color:#a9d3dc;min-height:1.5em}
.tm{display:flex;justify-content:space-between;margin-top:1px;font-size:12px;color:#a9d3dc;font-variant-numeric:tabular-nums}
input[type=range]{-webkit-appearance:none;appearance:none;display:block;width:100%;height:22px;margin:0;background:none;cursor:pointer}
input[type=range]::-webkit-slider-runnable-track{height:4px;border-radius:9px;background:linear-gradient(90deg,#7fe3ea var(--p,0%),rgba(255,255,255,.28) var(--p,0%))}
input[type=range]::-moz-range-track{height:4px;border-radius:9px;background:rgba(255,255,255,.28)}input[type=range]::-moz-range-progress{height:4px;border-radius:9px;background:#7fe3ea}
input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:14px;height:14px;margin-top:-5px;border-radius:50%;background:#e9fbfd;box-shadow:0 1px 4px rgba(0,10,20,.5)}input[type=range]::-moz-range-thumb{width:14px;height:14px;border:0;border-radius:50%;background:#e9fbfd;box-shadow:0 1px 4px rgba(0,10,20,.5)}
.ct{display:flex;align-items:center;justify-content:center;gap:22px;margin:4px 0 6px}.ct button{width:44px;height:44px;display:grid;place-items:center;border-radius:50%}.ct svg{fill:currentColor;stroke-width:1.6}
.ct .pr{width:56px;height:56px;background:#7fe3ea;color:#06283a}.ct .pr svg{width:26px;height:26px}@media (hover:hover){.ct button:not(.pr):hover{background:rgba(255,255,255,.12)}.ct .pr:hover{background:#a5eef3}}
.vl{display:flex;align-items:center;gap:10px;margin:2px 0 10px;font-size:13px;white-space:nowrap}.vl input{flex:1;min-width:0}.vl svg{width:20px;height:20px;flex:none}
ul{flex:1 1 auto;min-height:104px;overflow:auto;scrollbar-width:thin;scrollbar-color:rgba(127,227,234,.4) transparent;list-style:none;margin:0;padding:0;border-top:1px dotted rgba(255,255,255,.25)}
li{display:flex;align-items:center;gap:8px;border-bottom:1px dotted rgba(255,255,255,.25)}
li>button{flex:1;min-width:0;text-align:left;padding:9px 0;line-height:1.45}li small{display:block;color:#a9d3dc;font-size:12px}
li.now>button{color:#7fe3ea;font-weight:700}li.no>button{opacity:.6}
li label{display:flex;align-items:center;gap:6px;font-size:12px;cursor:pointer;padding:10px 0}li input{width:18px;height:18px;margin:0;accent-color:#7fe3ea}
@media (prefers-reduced-motion:reduce){.on .wv{animation:none}}@media print{.w{display:none}}
</style>
<div class="w"><section class="pn" id="pn" aria-label="工房BGM" hidden>
<div class="hd"><span>工房BGM</span><button type="button" id="cl" aria-label="閉じる">×</button></div>
<div class="np"><img id="jk" alt="" width="76" height="76"><div><b id="ti"></b><p class="st" id="st" role="status"></p></div></div>
<input type="range" id="sk" min="0" max="100" step="1" value="0" aria-label="再生位置"><div class="tm"><span id="t0">0:00</span><span id="t1">0:00</span></div>
<div class="ct"><button type="button" id="pv" title="曲の最初から（はじめのほうで押すと前の曲）" aria-label="曲の最初から。はじめのほうで押すと前の曲"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 6v12l-9-6zM6 6v12"/></svg></button><button type="button" class="pr" id="pp"></button><button type="button" id="nx" title="次の曲へ" aria-label="次の曲へ"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 6v12l9-6zM18 6v12"/></svg></button></div>
<label class="vl" id="vl">音量<input type="range" id="vo" min="0" max="100"></label>
<ul>${TRACKS.map((t,i)=>`<li data-i="${i}"><button type="button">${t.t}<small>${mm(t.s)}</small></button><label><input type="checkbox" aria-label="${t.t}を流す">流す</label></li>`).join("")}</ul>
</section>
<div class="bar"><button type="button" class="sp" id="sp"></button><button type="button" id="ls" aria-label="BGMの曲と音量" title="BGMの曲と音量" aria-controls="pn"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h10M4 12h10M4 17h6M18 17V7l3 1.5"/><circle cx="16" cy="17" r="2"/></svg></button></div></div>`;
const q=s=>R.querySelector(s),W=q(".w"),pn=q("#pn");
const SPK='<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/>';
function open(v){pn.hidden=!v;W.classList.toggle("op",v);q("#ls").setAttribute("aria-expanded",v);if(v)draw()}
/* 再生位置。つまみを動かしているあいだは、手を離すまで曲の位置を変えない */
let drag=false;
const len=()=>cur?(isFinite(au.duration)&&au.duration&&au.src==BASE+cur.f?au.duration:cur.s):0,ima=()=>cur&&au.src==BASE+cur.f?au.currentTime:0;
const nuri=e=>e.style.setProperty("--p",(e.value-e.min)/Math.max(1,e.max-e.min)*100+"%");
function toki(){if(pn.hidden)return;const k=q("#sk"),L=Math.floor(len());if(+k.max!=L)k.max=L;if(!drag)k.value=Math.floor(ima());q("#t0").textContent=mm(+k.value);q("#t1").textContent=mm(L);k.setAttribute("aria-valuetext",mm(+k.value));nuri(k)}
function jacket(){if(pn.hidden||!cur)return;const u=ROOT+"songs/img/"+cur.id+".jpg";if(q("#jk").src!=u)q("#jk").src=u}
function seek(t){if(!cur)return;load(cur);try{au.currentTime=Math.max(0,Math.min(t,len()-.5))}catch(e){}nokosu();toki();ichi()}
function ichi(){if(mst&&mst.setPositionState)try{mst.setPositionState({duration:len(),position:Math.min(ima(),len()),playbackRate:1})}catch(e){}}
function draw(){
 const pl=want&&!hush;W.classList.toggle("on",pl);
 const L=pl?"BGMを止める":"BGMを流す";
 if(q("#sp").title!=L){q("#sp").title=L;q("#sp").setAttribute("aria-label",L);q("#sp").innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true">${SPK}${pl?'<path class="wv" d="M15.5 9a4.2 4.2 0 0 1 0 6M18.3 6.5a8 8 0 0 1 0 11"/>':'<path d="M16 9.5l5 5M21 9.5l-5 5"/>'}</svg>`;q("#pp").title=q("#pp").ariaLabel=pl?"止める":"流す";q("#pp").innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${pl?"M8 6v12M16 6v12":"M8 5.5v13l10.5-6.5z"}"${pl?' stroke-width="4"':""}/></svg>`}
 q("#st").textContent=msg||(want&&hush?hush:pl?"再生中":"止まっています");
 if(q("#ti").textContent!=(cur?cur.t:""))q("#ti").textContent=cur?cur.t:"";jacket();toki();
 R.querySelectorAll("li").forEach(li=>{const t=TRACKS[li.dataset.i];li.classList.toggle("now",pl&&t===cur);li.classList.toggle("no",!on(t));li.querySelector("input").checked=on(t)});
 if(mst&&cur)try{mst.metadata=new MediaMetadata({title:cur.t,artist:"潮だまり工房",artwork:[{src:ROOT+"songs/img/"+cur.id+".jpg"}]});mst.playbackState=pl?"playing":"paused"}catch(e){}
}
q("#sp").onclick=toggle;q("#pp").onclick=toggle;q("#nx").onclick=()=>{want=true;hush="";next()};q("#pv").onclick=prev;
q("#sk").oninput=()=>{drag=true;toki()};q("#sk").onchange=e=>{drag=false;seek(+e.target.value)};
au.addEventListener("timeupdate",toki);au.addEventListener("loadedmetadata",()=>{toki();ichi()});au.addEventListener("playing",ichi);
q("#ls").onclick=()=>open(pn.hidden);q("#cl").onclick=()=>{open(false);q("#ls").focus()};
q("#vo").value=P.v;nuri(q("#vo"));q("#vo").oninput=e=>{nuri(e.target);P.v=+e.target.value;au.volume=P.v/100;save()};
R.querySelectorAll("li").forEach(li=>{const t=TRACKS[li.dataset.i];li.querySelector("button").onclick=()=>pick(t);li.querySelector("input").onchange=e=>use(t,e.target.checked)});
R.addEventListener("keydown",e=>{e.stopPropagation();if(e.key=="Escape"&&!pn.hidden){open(false);q("#ls").focus()}});
addEventListener("pointerdown",e=>{if(e.target!==box)open(false)});
addEventListener("blur",()=>open(false));
/* iPhoneなど、ページから音量を変えられない端末ではつまみを隠す */
au.volume=.5;if(Math.abs(au.volume-.5)>.01)q("#vl").hidden=true;else au.volume=P.v/100;
document.documentElement.append(box);

window.__shioBgm={enter(w,pos){bind(w);if(!fr||w!==fr.contentWindow)return;sync(w.location.href);document.title=w.document.title;arrive(norm(w.location.href),pos);reveal()}};
bind(window);arrive(HOST,HOSTPOS);
if(/\/karakuri\/$/.test(HOST))hush="";draw();

/* ---- ブラウザの「戻る」「進む」や再読み込みで、このページごと閉じるとき ----
   曲と続きの位置を書き残して、次に開いた工房のページで続きから流す。
   ブラウザが自動で流すのを止めたときは、画面のどこかを押したら続きを流す */
/* 前のページがすぐ開くブラウザでは、閉じるときに書くと間に合わないので、流しているあいだ1秒ごとに書いておく */
function nokosu(){if(nete||!cur||!(want||wait||au.currentTime>0))return;try{localStorage.setItem(TK,JSON.stringify({id:cur.id,p:au.currentTime||0,at:Date.now(),s:want||wait?0:1}))}catch(e){}}
function tsuzuki(back,n){
 let o=null;try{o=JSON.parse(localStorage.getItem(TK))}catch(e){}
 const t=o&&TRACKS.find(x=>x.id==o.id);
 if(!t){if(back)n?setTimeout(()=>{if(!want&&!wait)tsuzuki(true,n-1)},150):draw();return}
 load(t);try{au.currentTime=o.p}catch(e){}
 if(o.s||Date.now()-o.at>15000)return draw();   /* 止めてあったときは、位置だけそろえておく */
 want=true;if(/\/karakuri\/$/.test(here))hush="からくり音楽堂にいるあいだは、お休み中です。";
 if(hush)return apply();
 const p=au.play();draw();
 if(p)p.catch(e=>{if(e.name!="NotAllowedError")return;want=false;wait=1;msg="画面のどこかを押すと、続きから流れます。";draw()});
}
const mata=e=>{if(!wait)return;wait=0;if(want||e.target===box)return;msg="";want=true;apply()};
addEventListener("click",mata,true);addEventListener("keydown",mata,true);
setInterval(()=>{if(want)nokosu()},1000);
/* しまわれるページは「寝る」。寝ているあいだと起きた瞬間は、しおりに触らない（自分の古い位置で上書きしないように） */
addEventListener("pagehide",()=>{nokosu();nete=true;want=false;wait=0;au.pause()});
addEventListener("pageshow",e=>{if(!e.persisted)return;nete=false;msg="";tsuzuki(true,4)});tsuzuki(false);
})();
