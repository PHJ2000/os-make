export const paper = `
*{box-sizing:border-box}html{font:16px/1.6 system-ui,"Apple SD Gothic Neo","Noto Sans CJK KR",sans-serif;-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--ink);word-break:keep-all;overflow-wrap:anywhere}
a{color:inherit;text-decoration:none}a:hover{color:var(--hot);text-decoration:underline;text-underline-offset:4px}
a:focus-visible,button:focus-visible,input:focus-visible,select:focus-visible,summary:focus-visible{outline:3px solid var(--hot);outline-offset:3px}
input,button,select{color:inherit;font:inherit;padding:.66rem .9rem;border-radius:6px;border:1px solid currentColor;background:var(--bg);min-width:0}
button{cursor:pointer}button:hover{background:var(--line)}
[hidden],.only-js{display:none!important}.enhanced .only-js:not([hidden]){display:flex!important}
.shell{margin:auto;width:min(1120px,88%)}header{display:flex;align-items:center;justify-content:space-between;gap:18px;flex-wrap:wrap;padding:30px 0 24px;border-bottom:1px solid var(--ink)}
.brand{font:800 1.6rem/1.4 var(--heading);letter-spacing:-.06em;display:flex;align-items:center;gap:13px}
.sigil{flex:none;width:1em;height:1em;background:var(--hot);border-radius:50%;clip-path:polygon(0 0,100% 0,100% 65%,0 65%,0 73%,100% 73%,100% 78%,0 78%,0 87%,100% 87%,100% 100%,0 100%)}
nav{display:flex;gap:1.35rem;flex-wrap:wrap;align-items:center;font-size:.94rem;font-weight:600}
nav a{padding:4px 0}nav [aria-current]{color:var(--hot);text-decoration:underline;text-underline-offset:6px}
h1,h2,h3,p,figure{margin:0}h1,h2,h3{font-family:var(--heading);letter-spacing:-.05em;text-wrap:pretty;line-height:1.42}
h1{font-size:clamp(1.9rem,5vw,3.25rem)}h2{font-size:clamp(1.4rem,3.5vw,1.8rem)}
.intro{padding:3rem 0}.intro h1{font-size:clamp(1.7rem,4vw,2.8rem)}.intro p,.byline,.meta,.eyebrow{font-size:.9rem}
.eyebrow{color:var(--hot);font-weight:750;margin:0 0 .7rem;letter-spacing:.03em}
.cards{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:48px 30px}
.card{display:block}.card:hover{text-decoration:none}.card:hover h2{text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:5px}
.card h2{margin:.43rem 0 .62rem}.card p,.lede{line-height:1.85;color:var(--ink)}
.meta{display:flex;gap:6px 15px;align-items:center;flex-wrap:wrap;font-weight:550;color:var(--ink)}
.meta b,.back,.article-nav small,footer a{color:var(--hot)}
figure{overflow:hidden;border-radius:4px;margin-bottom:1.35rem}figure svg,figure img{display:block;width:100%;height:auto}figure img{max-height:75vh;object-fit:contain;background:var(--line)}
.card figure img{aspect-ratio:9/4;max-height:none;object-fit:cover}
.feature .card:first-child{grid-column:1/-1;border-bottom:1px solid var(--line);padding-bottom:40px}
.feature .card:first-child h2{font-size:clamp(1.6rem,4vw,2.6rem)}
.list{display:block}.list .card{border-top:1px solid var(--line);padding:1.7rem 0}.list h2{font-size:1.55rem}
.list .card.has-art{display:grid;grid-template-columns:minmax(140px,27%) minmax(0,1fr);gap:24px;align-items:center}
.list .card.has-art figure{margin-bottom:0}
.reading{max-width:745px;margin:auto}
.article{padding-top:56px}.article .meta{margin-bottom:1rem}.byline{margin:1.3rem 0 2rem}
.lede{font-size:1.12rem;margin-top:.95rem}.article figure{margin:2rem auto;max-width:980px}
.copy{font-size:1.125rem;line-height:1.95;letter-spacing:-.018em}.copy p{margin:1.15rem 0}.copy h2,.copy h3,.copy h4,.copy h5,.copy h6{margin:2.65rem 0 1rem}
.copy a{color:var(--hot);text-decoration:underline;text-underline-offset:4px}
.copy blockquote{font-family:var(--heading);font-size:1.17em;margin:2rem 0;padding:.25rem 1.45rem;border-left:3px solid var(--hot);color:var(--hot)}
.copy blockquote p{margin:.25rem 0}.copy pre,.copy :not(pre)>code{background:var(--line);border-radius:4px}.copy :not(pre)>code{padding:.2rem .35rem}
.copy pre{white-space:pre-wrap;padding:1rem;font: .93rem/1.75 ui-monospace,monospace}.copy hr{border:0;border-top:1px solid var(--line);margin:2rem 0}
.copy :is(ul,ol){padding-left:1.5rem}.copy table{width:100%;border-collapse:collapse;font-size:.95rem}.scroll{overflow:auto}.copy td,.copy th{border:1px solid var(--ink);padding:.45rem .6rem;min-width:4em}
.chips,.controls{display:flex;flex-wrap:wrap;gap:.55rem}.chips{margin-top:1.75rem}
.chips a,.chips span{background:var(--line);padding:.3rem .65rem;border-radius:6px;font-size:.9rem}
.article-nav{border-top:1px solid var(--line);margin-top:3rem;padding-top:1.65rem;display:grid;grid-template-columns:1fr 1fr;gap:1.3rem;align-items:start}
.article-nav small{display:block;margin-bottom:.25rem}.article-nav>*:last-child{text-align:right}
.controls{gap:.8rem;margin-bottom:1rem}.controls input{flex:1 1 15rem}.controls select{max-width:100%}
.result{font-size:.9rem;margin:1rem 0}
.records{list-style:none;padding:0;margin:0}
.records a{display:grid;grid-template-columns:125px minmax(0,1fr) minmax(100px,22%);align-items:baseline;gap:1rem;border-top:1px solid var(--line);padding:1.3rem 0}
.records strong{font-family:var(--heading);font-size:1.3rem;letter-spacing:-.03em}
.records span,.records time{font-size:.89rem}
.records span{text-align:right;color:var(--hot)}
footer{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin:4rem 0 0;border-top:1px solid var(--ink);padding:1.5rem 0 3rem;font-size:.87rem}
footer a{font-weight:600}.skip{position:fixed;left:0;top:0;background:var(--bg);padding:12px;z-index:1;transform:translateY(-130%)}
.skip:focus{transform:none}main:focus,section:focus{outline:none}
@media(min-width:890px){
.feature .card.has-art:first-child{display:grid;grid-template-columns:55% auto;align-items:center;gap:4.5%}
.feature .card.has-art:first-child figure{margin:0}
.feature .card.has-art:first-child :is(svg,img){aspect-ratio:1.62;object-fit:cover;background:var(--line)}
}
@media(max-width:730px){
header{padding:21px 0 16px;gap:12px}.brand{font-size:1.35rem}.shell{width:90%}
.intro,.article{padding-top:2.1rem}.intro{padding-bottom:2rem}.cards{grid-template-columns:minmax(0,1fr);gap:30px}
.feature .card:first-child{padding-bottom:0;border:0}.copy{font-size:1.05rem}.article figure{margin:1.35rem 0}
.byline{margin:1.1rem 0 1.7rem}.lede{font-size:1rem}.records a{grid-template-columns:auto minmax(0,1fr);gap:.5rem 1rem}
.records strong{order:3;grid-column:1/-1}.list .card.has-art{grid-template-columns:1fr;gap:18px}
}
@media(max-width:430px){header{flex-direction:column;align-items:start}nav{gap:1.1rem;font-size:.9rem}.controls select{flex:1 1 100%}}
@page{size:A4;margin:17mm}
@media print{body{--bg:white;--ink:#111;--hot:#763722;--line:#ddd;background:white;color:#111;font-size:10pt}
header{padding:.3rem 0}.brand{font-size:12pt}nav,.skip,footer,.article-nav,.controls,.enhanced .only-js:not([hidden]){display:none!important}.shell{width:100%}
h1{font-size:22pt}.article,.intro{padding-top:1.6rem}.copy,.copy p{font-size:11pt;line-height:1.75}
.article figure{margin:.9rem 0}.article figure svg,.article figure img{max-height:57mm} .chips{margin-top:.6rem;break-before:avoid;break-inside:avoid}.chips a{padding:.1rem .35rem;font-size:9pt}.copy blockquote{margin:1.15rem 0}.copy p{margin:.75rem 0}figure,blockquote,.records a,tr{break-inside:avoid}
h1,h2,h3,h4,.meta,.byline{break-after:avoid}.copy h2,.copy h3{margin-top:1.55rem}p{orphans:3;widows:3}}
`
