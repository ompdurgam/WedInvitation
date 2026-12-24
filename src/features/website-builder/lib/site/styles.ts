import type { SiteTheme } from "../types";

const GOLD =
  "linear-gradient(115deg,transparent 36%,rgba(255,255,255,.6) 50%,transparent 64%),linear-gradient(180deg,#f6e39b,#e3c455 46%,#d3af37 50%,#be9a29)";

/** Stylesheet for a generated wedding site. Colours come from the chosen theme. */
export function siteCss(t: SiteTheme) {
  const a = t.accent;
  return `
*{box-sizing:border-box}html{scroll-behavior:smooth;scroll-padding-top:64px}
body{margin:0;font-family:Montserrat,system-ui,sans-serif;background:${t.bg};color:${t.fg};text-align:center;-webkit-font-smoothing:antialiased;line-height:1.6;overflow-wrap:anywhere}
body.locked{overflow:hidden}
img{max-width:100%;display:block}
a{color:inherit}
.script{font-family:'Great Vibes',cursive;font-weight:400}
.serif{font-family:'Cormorant Garamond',Georgia,serif}

/* buttons */
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:46px;padding:0 26px;border-radius:999px;border:0;font:600 12px/1 Montserrat,sans-serif;letter-spacing:.16em;text-transform:uppercase;text-decoration:none;cursor:pointer;transition:transform .2s,filter .2s}
.btn:hover{transform:translateY(-1px);filter:brightness(1.04)}
.btn-gold{background:#d3af37;background-image:${GOLD};color:#1b1918;box-shadow:0 14px 28px -14px rgba(135,107,12,.8)}
.btn-line{background:transparent;color:inherit;box-shadow:inset 0 0 0 1.5px currentColor}
.link{display:inline-flex;align-items:center;min-height:44px;font-size:14px;font-weight:600;color:color-mix(in srgb,${a} 62%,${t.fg});text-decoration:underline;text-decoration-color:${a}55;text-underline-offset:4px}

/* opening overlay: the digital invitation */
.invite{position:fixed;inset:0;z-index:50;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:max(30px,env(safe-area-inset-top)) 30px max(30px,env(safe-area-inset-bottom));background:${t.hero};color:${t.heroFg};transition:opacity .9s ease,transform .9s cubic-bezier(.7,0,.3,1)}
.invite.gone{opacity:0;transform:translateY(-100%);pointer-events:none}
.invite .frame{position:absolute;inset:16px;border:1px solid ${a}77;border-radius:20px;pointer-events:none}
.invite .kicker{font-size:11px;letter-spacing:.36em;text-transform:uppercase;font-weight:600}
.invite .names{font-size:clamp(48px,14vw,84px);line-height:1.05;margin:6px 0}
.seal{position:relative;width:96px;height:96px;border-radius:50%;display:grid;place-items:center;margin:10px 0;background:radial-gradient(circle at 35% 30%,#f2d98b,${a} 60%,#8a6a10);color:#fff8e6;font:600 28px 'Cormorant Garamond',serif;letter-spacing:.06em;box-shadow:0 12px 30px -10px rgba(0,0,0,.5),inset 0 0 0 4px rgba(255,255,255,.25);animation:pulse 2.6s ease-in-out infinite}
@keyframes pulse{50%{transform:scale(1.06);box-shadow:0 18px 40px -10px rgba(0,0,0,.55),inset 0 0 0 4px rgba(255,255,255,.35)}}

/* hero */
.hero{position:relative;min-height:100svh;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:80px 22px 70px;background:${t.hero};color:${t.heroFg};overflow:hidden}
.hero.photo{color:#fff}
.hero .bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;animation:zoom 20s ease-out both}
.hero.photo:after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.25),rgba(0,0,0,.15) 40%,rgba(0,0,0,.6))}
@keyframes zoom{from{transform:scale(1.15)}}
.hero>*:not(.bg):not(.cue){position:relative;z-index:1}
.hero:before{content:"";position:absolute;inset:14px;z-index:2;border:1px solid ${a}66;border-radius:18px;pointer-events:none}
.kicker{font-size:11px;letter-spacing:.32em;text-transform:uppercase;font-weight:600}
.hero .names{font-size:clamp(56px,16vw,104px);line-height:1.05;margin:18px 0 6px;text-shadow:0 2px 18px rgba(0,0,0,.25)}
.amp{display:block;font-size:.45em;margin:-.1em 0}
.diamond{width:8px;height:8px;background:${a};transform:rotate(45deg);margin:18px auto}
.date{font-size:15px;letter-spacing:.28em;text-transform:uppercase;font-weight:500}
.city{font-family:'Cormorant Garamond',serif;font-style:italic;font-size:20px;margin-top:8px;opacity:.9}

.cue{position:absolute;z-index:1;bottom:34px;left:50%;width:22px;height:36px;margin-left:-11px;border:1.5px solid currentColor;border-radius:12px;opacity:.7}
.cue:after{content:"";position:absolute;top:7px;left:50%;width:3px;height:7px;margin-left:-1.5px;border-radius:2px;background:currentColor;animation:cue 1.8s infinite}
@keyframes cue{to{transform:translateY(12px);opacity:0}}

/* sticky section menu */
.nav{position:sticky;top:0;z-index:20;display:flex;gap:4px;overflow-x:auto;padding:10px 12px;background:${t.bg}ee;backdrop-filter:blur(10px);border-bottom:1px solid ${a}26;scrollbar-width:none;justify-content:safe center}
.nav::-webkit-scrollbar{display:none}
.nav a{flex:none;display:inline-flex;align-items:center;min-height:44px;padding:0 16px;border-radius:999px;font-size:13px;font-weight:600;letter-spacing:.06em;text-decoration:none;color:${t.muted};transition:background .2s,color .2s}
.nav a.on{background:${a};color:#fff}

/* sections */
.sec{padding:76px 22px;max-width:820px;margin:auto}
.band{background:${a}0f}
.band>.sec{padding-top:76px}
.eyebrow{font-size:11px;letter-spacing:.3em;text-transform:uppercase;color:${a};font-weight:600}
h2{font-family:'Cormorant Garamond',serif;font-weight:500;font-size:clamp(34px,7vw,46px);margin:8px 0 14px;line-height:1.1}
h2 em{color:${a}}
.lead{font-family:'Cormorant Garamond',serif;font-size:21px;line-height:1.6;color:${t.muted};max-width:620px;margin:0 auto}
.orn{display:flex;align-items:center;justify-content:center;gap:12px;margin:22px auto;color:${a}}
.orn:before,.orn:after{content:"";width:60px;height:1px;background:currentColor;opacity:.5}
.card{background:${t.card};border:1px solid ${a}2e;border-radius:20px;box-shadow:0 16px 34px -26px rgba(60,45,10,.45)}

/* meet the couple */
.couple{display:grid;gap:22px;margin-top:30px;align-items:center}
@media(min-width:700px){.couple{grid-template-columns:1fr auto 1fr}}
.person{padding:30px 22px}
.avatar{width:150px;height:150px;margin:0 auto 16px;border-radius:50%;object-fit:cover;border:4px solid ${t.card};box-shadow:0 0 0 1px ${a}66,0 14px 30px -16px rgba(0,0,0,.5)}
.mono{display:grid;place-items:center;background:radial-gradient(circle at 35% 30%,${a}33,${a}11);font:500 54px 'Great Vibes',cursive;color:${a}}
.person h3{font-family:'Great Vibes',cursive;font-weight:400;font-size:42px;margin:0;color:${a}}
.person .parents{font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:${t.muted};margin:4px 0 12px}
.person p{margin:0;color:${t.muted}}
.and{font:400 56px 'Great Vibes',cursive;color:${a}}

/* love story timeline */
.timeline{position:relative;margin-top:36px;text-align:left}
.timeline:before{content:"";position:absolute;top:0;bottom:0;left:15px;width:1px;background:${a}55}
.ms{position:relative;padding:0 0 34px 48px}
.ms:before{content:"♥";position:absolute;left:4px;top:2px;width:23px;height:23px;display:grid;place-items:center;border-radius:50%;background:${t.bg};border:1px solid ${a};font-size:11px;color:${a}}
.ms .when{font-size:11px;letter-spacing:.2em;text-transform:uppercase;font-weight:600;color:${a}}
.ms h3{font-family:'Cormorant Garamond',serif;font-size:28px;font-weight:600;margin:2px 0 6px}
.ms p{margin:0;color:${t.muted}}
.ms>img{margin-top:14px;width:100%;max-height:300px;object-fit:cover;border-radius:16px}
.ms .stack{margin-top:24px;width:min(100%,340px)}
@media(min-width:760px){
  .timeline:before{left:50%}
  .ms{width:50%;padding:0 44px 44px 0;text-align:right}
  .ms:before{left:auto;right:-12px}
  .ms:nth-child(even){margin-left:50%;padding:0 0 44px 44px;text-align:left}
  .ms:nth-child(even):before{right:auto;left:-12px}
  .ms .stack{margin-right:0}
  .ms:nth-child(even) .stack{margin-left:0;margin-right:auto}
}

/* photos */
/* gallery as a plain grid (galleryStyle "grid") */
.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin-top:28px}
@media(min-width:700px){.grid{grid-template-columns:repeat(3,1fr)}}
.grid img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:14px;cursor:zoom-in;transition:transform .4s}
.grid img:hover{transform:scale(1.02)}
/* photo stack (sections.ts → stack): a plain grid until the script turns it into a deck */
.stack{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin-top:28px}
.stack-card{position:relative;margin:0;overflow:hidden;border-radius:14px}
.stack-card img{display:block;width:100%;aspect-ratio:4/5;object-fit:cover;cursor:zoom-in}
.stack-card figcaption{display:none}
.js .stack{display:block;position:relative;width:min(100%,400px);margin:34px auto 0;aspect-ratio:4/5;touch-action:pan-y;user-select:none}
.js .stack-card{position:absolute;inset:0;padding:8px;border-radius:26px;background:${t.card};box-shadow:0 22px 44px -24px rgba(30,20,10,.55),0 0 0 1px ${a}1f;transition:transform .55s cubic-bezier(.2,.8,.2,1),opacity .45s}
.js .stack-card img{height:100%;aspect-ratio:auto;border-radius:19px;pointer-events:none}
.js .stack-card[data-pos="0"]{z-index:5}
.js .stack-card[data-pos="0"] img{pointer-events:auto}
.js .stack-card[data-pos="1"]{z-index:4;transform:translate(-14px,10px) rotate(-6deg) scale(.97)}
.js .stack-card[data-pos="2"]{z-index:3;transform:translate(16px,14px) rotate(5deg) scale(.95)}
.js .stack-card[data-pos="3"]{z-index:2;transform:translate(-26px,18px) rotate(-10deg) scale(.93)}
.js .stack-card[data-pos="4"]{z-index:1;opacity:0;transform:translate(0,22px) scale(.9)}
.js .stack-card.leaving{z-index:6;transform:translate(115%,-4%) rotate(14deg);opacity:0}
.js .stack-card.drag{transition:none}
.js .stack-card figcaption{position:absolute;inset:8px;display:flex;flex-direction:column;justify-content:space-between;align-items:flex-start;padding:16px;border-radius:19px;text-align:left;color:#fff;pointer-events:none;background:linear-gradient(180deg,rgba(0,0,0,.18),transparent 22%,transparent 55%,rgba(0,0,0,.72));opacity:0;transition:opacity .35s}
.js .stack-card[data-pos="0"] figcaption{opacity:1}
.stack-badge{padding:6px 14px;border-radius:999px;background:#fff;color:${a};font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;box-shadow:0 6px 14px -8px rgba(0,0,0,.5)}
.stack-names{margin-top:auto;font:600 26px/1.15 'Cormorant Garamond',serif;text-shadow:0 2px 12px rgba(0,0,0,.4)}
.stack-meta{display:flex;align-items:center;gap:6px;width:100%;margin-top:6px;font-size:13px;opacity:.95}
.stack-next{margin-left:auto;min-height:44px;padding:0 4px 0 12px;border:0;background:none;color:#ffd979;font:700 14px Montserrat,sans-serif;cursor:pointer;pointer-events:auto}
@media(prefers-reduced-motion:reduce){.js .stack-card{transition:opacity .2s}}
.video{position:relative;margin-top:22px;aspect-ratio:16/9;border-radius:18px;overflow:hidden;background:#000}
.video iframe{position:absolute;inset:0;width:100%;height:100%;border:0}
.lightbox{position:fixed;inset:0;z-index:60;display:none;align-items:center;justify-content:center;padding:20px;background:rgba(10,8,6,.92)}
.lightbox.open{display:flex}
.lightbox img{max-height:86vh;border-radius:12px}
.lightbox button{position:absolute;border:0;background:rgba(255,255,255,.12);color:#fff;width:46px;height:46px;border-radius:50%;font-size:22px;cursor:pointer}
.lb-close{top:18px;right:18px}.lb-prev{left:14px}.lb-next{right:14px}

/* countdown */
.potd{max-width:460px;margin:26px auto 0}
.potd-when{margin:0 0 14px;font-size:13px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:${a}}
.potd-pic{margin:0}
.potd-pic img{display:block;width:100%;aspect-ratio:4/5;object-fit:cover;border-radius:20px;box-shadow:0 24px 50px -30px rgba(0,0,0,.5)}
.potd-pic figcaption{margin-top:14px;font:italic 500 20px/1.4 'Cormorant Garamond',serif}
.potd-share{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:10px 14px;margin-top:20px}
.potd-share-label{flex-basis:100%;font-size:12px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:${t.muted}}
.share-icon{flex:none;display:grid;place-items:center;width:48px;height:48px;padding:0;border:0;border-radius:50%;color:#fff;cursor:pointer;box-shadow:0 10px 20px -12px rgba(0,0,0,.6);transition:transform .2s}
.share-icon:hover{transform:translateY(-2px) scale(1.05)}
.share-icon:disabled{opacity:.6}
.share-ig{background:radial-gradient(circle at 30% 110%,#fdc468 0,#f77737 25%,#e1306c 55%,#c13584 75%,#833ab4 100%)}
.share-wa{background:#25d366}
/* photos can't be dragged, long-pressed or selected to save them (see the site script) */
img{-webkit-user-drag:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
.potd-dots{display:flex;justify-content:center;gap:8px;margin-top:16px}
.potd-dots i{width:8px;height:8px;border-radius:50%;background:${a}33}
.potd-dots i.on{background:${a}}
.cd{display:flex;justify-content:center;gap:10px;margin-top:26px;flex-wrap:wrap}
.cd div{min-width:76px;padding:16px 8px;border-radius:16px;background:${t.card};border:1px solid ${a}44}
.cd b{display:block;font:600 40px/1 'Cormorant Garamond',serif;color:${a}}
.cd small{font-size:12px;letter-spacing:.2em;text-transform:uppercase;color:${t.muted}}

/* events & schedule */
.tabs{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin:26px 0 20px}
.tabs button{min-height:44px;padding:0 18px;border-radius:999px;border:1px solid ${a}55;background:transparent;color:${t.fg};font:600 12px Montserrat,sans-serif;letter-spacing:.08em;cursor:pointer}
.tabs button.on{background:${a};border-color:${a};color:#fff}
.day{display:none;gap:14px;text-align:left}
.day.on{display:grid;animation:fade .5s ease}
@keyframes fade{from{opacity:0;transform:translateY(8px)}}
.ev{display:grid;grid-template-columns:auto 1fr;gap:4px 18px;padding:20px 22px}
.ev .time{grid-row:span 3;font:600 22px 'Cormorant Garamond',serif;color:${a};min-width:74px;padding-right:16px;border-right:1px solid ${a}33}
.ev h3{font-family:'Cormorant Garamond',serif;font-size:28px;font-weight:600;margin:0}
.ev p{margin:0;color:${t.muted};font-size:14px}
.chip{display:inline-block;margin-top:6px;padding:3px 12px;border-radius:999px;background:${a}18;color:${t.fg};font-size:12px}
.ev .links{grid-column:2;display:flex;flex-wrap:wrap;gap:4px 20px;margin-top:4px}

/* family */
.families{display:grid;gap:18px;margin-top:30px}
@media(min-width:700px){.families{grid-template-columns:1fr 1fr}}
.families .card{padding:26px 22px}
.families h3{font:400 34px 'Great Vibes',cursive;color:${a};margin:0 0 10px}
.families ul{list-style:none;margin:0;padding:0}
.families li{padding:10px 0;border-top:1px solid ${a}22}
.families li:first-child{border-top:0}
.families b{display:block;font-family:'Cormorant Garamond',serif;font-size:20px;font-weight:600}
.families span{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:${t.muted}}

/* venue */
.venue{overflow:hidden;margin-top:28px;text-align:left}
.venue iframe{display:block;width:100%;height:300px;border:0}
.venue .info{padding:22px}
.venue h3{font-family:'Cormorant Garamond',serif;font-size:28px;margin:0}
.venue p{margin:6px 0 0;color:${t.muted}}
.venue .btns{display:flex;flex-wrap:wrap;gap:10px;margin-top:16px}
.travel{margin-top:16px;padding:16px 18px;border-radius:14px;background:${a}10;font-size:14px;color:${t.fg}}

/* dress code */
.palette{display:flex;justify-content:center;gap:12px;margin-top:22px;flex-wrap:wrap}
.palette i{width:46px;height:46px;border-radius:50%;box-shadow:0 0 0 4px ${t.card},0 0 0 5px ${a}44}
.dress-list{display:grid;gap:10px;margin-top:26px;text-align:left}
.dress-list div{display:flex;justify-content:space-between;gap:14px;padding:14px 18px}
.dress-list b{font-family:'Cormorant Garamond',serif;font-size:20px}
.dress-list span{color:${t.muted};font-size:14px;text-align:right}

/* forms */
form{display:grid;gap:14px;max-width:520px;margin:28px auto 0;text-align:left}
label{display:grid;gap:6px;font-size:12px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:${t.muted}}
input,select,textarea{width:100%;padding:13px 15px;border-radius:12px;border:1px solid ${a}44;background:${t.card};color:${t.fg};font:16px Montserrat,sans-serif;text-transform:none;letter-spacing:0}
input:focus,select:focus,textarea:focus{outline:2px solid ${a};outline-offset:1px}
.checks{display:flex;flex-wrap:wrap;gap:8px}
.checks label{display:flex;align-items:center;gap:8px;min-height:44px;padding:0 16px;border:1px solid ${a}44;border-radius:999px;background:${t.card};color:${t.fg};text-transform:none;letter-spacing:0;font-weight:500;font-size:14px;cursor:pointer}
.checks input{width:20px;height:20px;accent-color:${a}}
.row2{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.note{font-size:13px;color:${t.muted};text-align:center}
.sent{display:none;padding:16px;border-radius:14px;background:${a}14;text-align:center}

/* wishes */
.wall{columns:2 260px;column-gap:14px;margin-top:28px;text-align:left}
.wish{break-inside:avoid;margin-bottom:14px;padding:20px 20px 16px}
.wish p{margin:0;font-family:'Cormorant Garamond',serif;font-size:19px;line-height:1.5}
.wish p:before{content:"“";display:block;height:22px;font-size:44px;line-height:1;color:${a}}
.wish b{display:block;margin-top:10px;font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:${a}}

/* gifts */
.qr{width:190px;height:190px;margin:26px auto 0;border-radius:16px;background:#fff;padding:8px;box-shadow:0 14px 30px -18px rgba(0,0,0,.4)}
.upi{display:inline-flex;gap:10px;align-items:center;margin-top:16px;padding:8px 8px 8px 16px;border:1px solid ${a}55;border-radius:999px;font-size:14px}
.upi button{min-height:40px;border:0;border-radius:999px;padding:0 18px;background:${a};color:#fff;font:600 12px Montserrat,sans-serif;cursor:pointer}

/* thank you */
.thanks{padding:90px 22px 110px;background:${t.hero};color:${t.heroFg}}
.thanks .names{font-size:clamp(48px,12vw,76px);line-height:1.1;margin:10px 0}
.thanks p{max-width:540px;margin:0 auto;font-family:'Cormorant Garamond',serif;font-size:21px}
.made{margin-top:40px;font-size:10px;letter-spacing:.24em;text-transform:uppercase;opacity:.7}

/* floating RSVP */
.fab{position:fixed;right:16px;bottom:calc(16px + env(safe-area-inset-bottom));z-index:30;opacity:0;transform:translateY(20px);pointer-events:none;transition:.4s}
.fab.show{opacity:1;transform:none;pointer-events:auto}

/* share */
.share{display:inline-flex;align-items:center;gap:8px;margin-top:26px}
.thanks .share{color:inherit}
/* phones first: tighter sections and a stacked event card on very small screens */
@media(max-width:380px){
  .sec{padding:60px 18px}
  .ev{grid-template-columns:1fr}
  .ev .time{grid-row:auto;border-right:0;padding:0;min-width:0}
  .ev .links{grid-column:1}
}

/* scroll reveal */
.js .rv{opacity:0;transform:translateY(26px);transition:opacity .9s cubic-bezier(.2,.7,.2,1),transform .9s cubic-bezier(.2,.7,.2,1)}
.js .rv.in{opacity:1;transform:none}
@media(prefers-reduced-motion:reduce){*,*:before,*:after{animation:none!important;transition:none!important}.js .rv{opacity:1;transform:none}}
`;
}
