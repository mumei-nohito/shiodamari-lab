/* 歌詞の読みがな。エルナシュ語のつづりからカナを作り、言葉の上に小さくのせる。
   「日本語訳」(#ja) のとなりに切りかえを足す。はじめは消えていて、選んだほうを次の曲でも覚えている。
   data-yomi="…" を付けた言葉は、そこに書いた読みを使う */
(()=>{
"use strict";
const ja=document.querySelector("#ja"),cl=document.querySelectorAll(".cl");if(!ja||!cl.length)return;
const V="aiueo",T={"":"アイウエオ",l:"ラリルレロ",r:"ラリルレロ",n:"ナニヌネノ",m:"マミムメモ",s:"サシスセソ",h:"ハヒフヘホ",
 k:"カキクケコ",z:"ザジズゼゾ",p:"パピプペポ",y:["ヤ","イ","ユ","イェ","ヨ"],
 t:["タ","ティ","トゥ","テ","ト"],d:["ダ","ディ","ドゥ","デ","ド"],f:["ファ","フィ","フ","フェ","フォ"],v:["ヴァ","ヴィ","ヴ","ヴェ","ヴォ"],sh:["シャ","シ","シュ","シェ","ショ"]},
 END={k:"ク",z:"ズ",p:"プ",y:"イ",l:"ル",r:"ル",n:"ン",m:"ム",s:"ス",sh:"シュ",t:"ト",d:"ド",f:"フ",v:"ヴ",h:""};
const Y=JSON.parse(document.querySelector("#ly[data-yomi]")?.dataset.yomi||"{}");   // 決まりどおりに読まない言葉（#ly の data-yomi）
const kana=w=>Y[w.toLowerCase()]||w.toLowerCase().replace(/(sh|[lrnmshtdfvkzpy])?([aiueo])|(sh|[lrnmshtdfvkzpy])/g,(_,c,v,e)=>v?T[c||""][V.indexOf(v)]:END[e]);
window.elKana=kana;
const put=c=>{const w=document.createTreeWalker(c,4),a=[];while(w.nextNode())a.push(w.currentNode);
 a.forEach(n=>{const f=document.createDocumentFragment();n.data.split(/([A-Za-z]+)/).forEach((s,i)=>{if(!s)return;if(i%2==0){f.append(s);return}
  const r=document.createElement("ruby"),t=document.createElement("rt");t.className="yo";t.lang="ja";t.textContent=n.parentElement.dataset.yomi||kana(s);r.append(s,t);f.append(r)});n.replaceWith(f)})};
cl.forEach(c=>c.matches(".duo")?c.querySelectorAll("i").forEach(put):put(c));
const st=document.createElement("style");st.textContent=`
.cl ruby{ruby-align:center}.cl rt.yo{font:500 .72rem/1.3 "Shippori Mincho","Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",serif;letter-spacing:.02em;opacity:.82;user-select:none}
html:not(.kana) .cl rt.yo{display:none}html.kana .cl{display:inline-block;line-height:1.7;padding-top:.1em}html.kana .cl+.ja{margin-top:-.5em}html.kana .cl+.ja:has(rt){margin-top:-.2em}
/* 番外編：水面をはさんで上下に対称な行（.duo）。読めるほうの言葉にだけ、よみを出す */
.duo.cl ruby{display:inline-block;position:relative;line-height:inherit}.duo.cl rt.yo{position:absolute;left:50%;bottom:calc(100% - .35em);transform:translateX(-50%);white-space:nowrap;line-height:1;transition:opacity .6s}
html.kana .duo.cl{line-height:1.22;padding:0}html.kana .duo.cl i{padding-top:.62rem}html.kana .duo.cl+.ja{margin-top:-.45em}
.duo.cl .m rt.yo,.kae .duo.cl .u rt.yo{opacity:0}.kae .duo.cl .m rt.yo{opacity:.9}
.sws{position:sticky;top:14px;z-index:2;display:flex;flex-wrap:wrap;justify-content:flex-end;gap:8px;margin:0 0 34px auto;pointer-events:none}.sws .sw{position:static;margin:0;pointer-events:auto}
@media (max-width:820px){.sws{justify-content:flex-start;margin-left:0}}
@media (max-width:460px){.sws{gap:6px}.sws .sw{font-size:.84rem;padding:7px 11px;gap:6px}}`;document.head.append(st);
const lab=ja.closest("label"),L=document.createElement("label"),x=document.createElement("input");L.className="sw";x.type="checkbox";x.id="yo";L.append(x,"読み方");
let box=lab.parentElement;if(!box.classList.contains("sws")){box=document.createElement("div");box.className="sws";lab.before(box);box.append(lab)}lab.after(L);
const K="shiodamari-uta-yomi",root=document.documentElement;
const set=v=>{x.checked=v;root.classList.toggle("kana",v)};
try{set(localStorage.getItem(K)=="1")}catch(e){set(false)}
/* 切りかえても、読んでいた行の場所がずれないようにする */
x.onchange=()=>{const e=[...cl].find(c=>c.getBoundingClientRect().top>80),y=e&&e.getBoundingClientRect().top;set(x.checked);if(e&&y<innerHeight)scrollBy({top:e.getBoundingClientRect().top-y,behavior:"instant"});try{localStorage.setItem(K,x.checked?"1":"0")}catch(_){}dispatchEvent(new Event("resize"))};
dispatchEvent(new Event("resize"));
})();
