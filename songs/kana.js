/* 歌詞の読みがな。エルナシュ語のつづりからカナを作り、言葉の上に小さくのせる。
   「ことばの意味を表示」(#ja) のとなりに切りかえを足す。はじめは消えていて、選んだほうを次の曲でも覚えている。
   data-yomi="…" を付けた言葉は、そこに書いた読みを使う */
(()=>{
"use strict";
const ja=document.querySelector("#ja"),cl=document.querySelectorAll(".cl");if(!ja||!cl.length)return;
const V="aiueo",T={"":"アイウエオ",l:"ラリルレロ",r:"ラリルレロ",n:"ナニヌネノ",m:"マミムメモ",s:"サシスセソ",h:"ハヒフヘホ",
 t:["タ","ティ","トゥ","テ","ト"],d:["ダ","ディ","ドゥ","デ","ド"],f:["ファ","フィ","フ","フェ","フォ"],v:["ヴァ","ヴィ","ヴ","ヴェ","ヴォ"],sh:["シャ","シ","シュ","シェ","ショ"]},
 END={l:"ル",r:"ル",n:"ン",m:"ム",s:"ス",sh:"シュ",t:"ト",d:"ド",f:"フ",v:"ヴ",h:""};
const kana=w=>w.toLowerCase().replace(/(sh|[lrnmshtdfv])?([aiueo])|(sh|[lrnmshtdfv])/g,(_,c,v,e)=>v?T[c||""][V.indexOf(v)]:END[e]);
window.elKana=kana;
cl.forEach(c=>{const w=document.createTreeWalker(c,4),a=[];while(w.nextNode())a.push(w.currentNode);
 a.forEach(n=>{const f=document.createDocumentFragment();n.data.split(/([A-Za-z]+)/).forEach((s,i)=>{if(!s)return;if(i%2==0){f.append(s);return}
  const r=document.createElement("ruby"),t=document.createElement("rt");t.className="yo";t.lang="ja";t.textContent=n.parentElement.dataset.yomi||kana(s);r.append(s,t);f.append(r)});n.replaceWith(f)})});
const st=document.createElement("style");st.textContent=`
.cl ruby{ruby-align:center}.cl rt.yo{font:500 .72rem/1.3 "Shippori Mincho","Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",serif;letter-spacing:.02em;opacity:.82;user-select:none}
html:not(.kana) .cl rt.yo{display:none}html.kana .cl{display:inline-block;line-height:1.7;padding-top:.1em}html.kana .cl+.ja{margin-top:-.5em}html.kana .cl+.ja:has(rt){margin-top:-.2em}
.sws{position:sticky;top:14px;z-index:2;display:flex;flex-wrap:wrap;justify-content:flex-end;gap:8px;margin:0 0 34px auto;pointer-events:none}.sws .sw{position:static;margin:0;pointer-events:auto}
@media (max-width:820px){.sws{justify-content:flex-start;margin-left:0}}
@media (max-width:460px){.sws{gap:6px}.sws .sw{font-size:.84rem;padding:7px 11px;gap:6px}}`;document.head.append(st);
const lab=ja.closest("label"),L=document.createElement("label"),x=document.createElement("input");L.className="sw";x.type="checkbox";x.id="yo";L.append(x,"読み方を表示");
let box=lab.parentElement;if(!box.classList.contains("sws")){box=document.createElement("div");box.className="sws";lab.before(box);box.append(lab)}lab.after(L);
const K="shiodamari-uta-yomi",root=document.documentElement;
const set=v=>{x.checked=v;root.classList.toggle("kana",v)};
try{set(localStorage.getItem(K)=="1")}catch(e){set(false)}
/* 切りかえても、読んでいた行の場所がずれないようにする */
x.onchange=()=>{const e=[...cl].find(c=>c.getBoundingClientRect().top>80),y=e&&e.getBoundingClientRect().top;set(x.checked);if(e&&y<innerHeight)scrollBy({top:e.getBoundingClientRect().top-y,behavior:"instant"});try{localStorage.setItem(K,x.checked?"1":"0")}catch(_){}dispatchEvent(new Event("resize"))};
dispatchEvent(new Event("resize"));
})();
