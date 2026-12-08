// Stand-in cut-outs. Each one is also the drawing reference: same view angle, same proportions.
// Ink #1c1a17, 4px-ish line, flat marker colour + one hatch shade. Replace with scans later.
const INK = '#1c1a17';
const hatch = (id, c='#1c1a17', o=.35) => `<pattern id="${id}" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(40)"><line x1="0" y1="0" x2="0" y2="7" stroke="${c}" stroke-width="1.6" opacity="${o}"/></pattern>`;
const S = (w, h, body, defs='') => ({w, h, svg:`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs>${defs}</defs><g fill="none" stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`});


const hand = (g, txt, x, y, size, rot=0) => { g.save(); g.translate(x, y); g.rotate(rot); g.font = `700 ${size}px Caveat`; g.textAlign = 'center'; g.fillStyle = '#1c1a17'; g.fillText(txt, 0, 0); g.restore(); };
export const SPRITES = {
  ball: S(300,300,`
    <circle cx="150" cy="150" r="128" fill="#e8742a"/>
    <path d="M60 240 A128 128 0 0 0 270 170 A140 140 0 0 1 60 240Z" fill="url(#h1)" stroke="none"/>
    <path d="M24 158 Q150 120 276 150"/><path d="M150 22 Q120 150 156 278"/>
    <path d="M62 58 Q118 150 52 236"/><path d="M236 52 Q188 150 252 232"/>
    <path d="M92 70 q10 -8 22 -6" stroke-width="4" stroke="#fff6e8"/>`, hatch('h1')),

  f1: S(560,200,`
    <path d="M40 120 L120 104 L210 98 L250 70 L300 66 L318 96 L420 104 L470 118 L500 132 L40 140Z" fill="#d7261e"/>
    <path d="M250 70 Q275 52 300 66" fill="#1c1a17"/>
    <path d="M120 104 L210 98 L230 120 L120 126Z" fill="#fbf7ee"/>
    <path d="M318 96 L420 104 L430 124 L330 124Z" fill="url(#h2)" stroke="none"/>
    <path d="M470 60 L470 112 M440 58 L520 58 L520 74 L440 74Z" fill="#1c1a17"/>
    <path d="M16 126 L70 126 L70 140 L16 140Z" fill="#1c1a17"/>
    <circle cx="120" cy="142" r="38" fill="#1c1a17"/><circle cx="120" cy="142" r="14" fill="#fbf7ee"/>
    <circle cx="436" cy="142" r="40" fill="#1c1a17"/><circle cx="436" cy="142" r="15" fill="#fbf7ee"/>`, hatch('h2')),

  jersey: Object.assign(S(360,470,`
    <path d="M180 6 L180 26" stroke-width="4"/><path d="M180 6 q12 -2 10 10" stroke-width="4"/>
    <path d="M70 46 Q180 20 290 46" stroke="#8a5a33" stroke-width="10"/>
    <path d="M96 40 L142 36 Q181 128 218 36 L264 40 Q266 150 332 178 L324 440 Q250 452 180 446 Q110 452 36 440 L28 178 Q94 150 96 40Z" fill="#1d428a"/>
    <path d="M142 36 Q181 128 218 36" stroke="#ffc72c" stroke-width="9"/>
    <path d="M264 40 Q266 150 332 178 M96 40 Q94 150 28 178" stroke="#ffc72c" stroke-width="9"/>
    <path d="M142 36 Q181 128 218 36" stroke-width="3"/>
    <path d="M40 200 L36 430 M320 200 L324 430" stroke="#ffc72c" stroke-width="6" opacity=".9"/>
    <path d="M60 300 Q90 318 70 360 M300 290 Q280 320 296 350 M150 410 Q180 400 210 412" stroke-width="2.5" opacity=".5"/>
    <path d="M36 440 Q110 452 180 446 Q250 452 324 440 L326 420 Q250 432 180 426 Q110 432 34 420Z" fill="url(#h3)" stroke="none"/>`, hatch('h3','#000',.45)), {
    // hand-lettered, wobbly arched WARRIORS + 30 (drawn with the page's handwriting font)
    post(g){
      const rnd = (i, a) => Math.sin(i*12.9898 + a*78.233)*.5;
      const word = 'WARRIORS', cx = 180, cy = 420, r = 270, span = .62;
      g.lineJoin = 'round';
      [...word].forEach((ch, i) => {
        const a = -span/2 + span*i/(word.length-1) + rnd(i,1)*.03;
        g.save(); g.translate(cx + r*Math.sin(a), cy - r*Math.cos(a) + rnd(i,2)*6); g.rotate(a + rnd(i,3)*.14);
        const size = 50 + rnd(i,4)*8; g.font = `700 ${size}px Caveat`; g.textAlign = 'center';
        g.lineWidth = 7; g.strokeStyle = '#1c1a17'; g.strokeText(ch, 0, 0); g.fillStyle = '#ffc72c'; g.fillText(ch, 0, 0);
        g.restore();
      });
      ['3','0'].forEach((d, i) => {
        g.save(); g.translate(142 + i*80, 350 + rnd(i,5)*8); g.rotate((i ? .06 : -.05));
        g.font = '700 170px Caveat'; g.textAlign = 'center'; g.lineWidth = 10; g.strokeStyle = '#1c1a17'; g.strokeText(d, 0, 0);
        g.fillStyle = '#ffc72c'; g.fillText(d, 0, 0); g.lineWidth = 2.5; g.strokeStyle = '#fff6d0'; g.strokeText(d, -3, -3); g.restore();
      });
    }}),

  sneakers: S(520,260,`
    <g transform="translate(250 40) rotate(4)">
      <path d="M10 180 Q8 90 70 70 L110 20 L150 30 Q170 110 240 130 Q262 140 262 170 L262 190 L10 194Z" fill="#fbf7ee"/>
      <path d="M70 70 L110 20 L150 30 Q160 80 190 112 L100 124Z" fill="#d7261e"/>
      <path d="M10 194 L262 190 L262 176 L10 180Z" fill="#1c1a17"/></g>
    <g transform="translate(10 50)">
      <path d="M10 180 Q8 90 70 70 L110 20 L150 30 Q170 110 240 130 Q262 140 262 170 L262 190 L10 194Z" fill="#fbf7ee"/>
      <path d="M70 70 L110 20 L150 30 Q160 80 190 112 L100 124Z" fill="#d7261e"/>
      <path d="M40 120 Q90 140 150 120" />
      <path d="M118 46 l14 6 M112 62 l16 6 M106 78 l18 6"/>
      <path d="M10 194 L262 190 L262 176 L10 180Z" fill="#1c1a17"/>
      <path d="M150 150 Q200 154 240 142" stroke-width="4"/></g>`),

  headphones: S(320,300,`
    <path d="M60 190 Q50 40 160 36 Q270 40 260 190" stroke-width="16"/>
    <path d="M60 190 Q50 40 160 36 Q270 40 260 190" stroke="#e8742a" stroke-width="6"/>
    <rect x="22" y="160" width="72" height="118" rx="30" fill="#2b2925"/>
    <rect x="226" y="160" width="72" height="118" rx="30" fill="#2b2925"/>
    <rect x="40" y="180" width="30" height="78" rx="14" fill="#e8742a" stroke-width="3"/>
    <rect x="250" y="180" width="30" height="78" rx="14" fill="#e8742a" stroke-width="3"/>`),

  lamp: S(300,420,`
    <path d="M60 400 L240 400 L230 376 L70 376Z" fill="#2f6f5e"/>
    <path d="M150 376 L110 220 L190 110" stroke-width="12"/>
    <circle cx="110" cy="220" r="14" fill="#2f6f5e"/>
    <path d="M150 60 L270 120 L230 190 L120 120Z" fill="#2f6f5e"/>
    <path d="M150 60 L270 120 L250 150 L140 90Z" fill="url(#h4)" stroke="none"/>
    <ellipse cx="180" cy="172" rx="26" ry="14" fill="#ffe08a" transform="rotate(30 180 172)"/>`, hatch('h4','#000',.4)),

  board: S(420,320,`
    <rect x="12" y="12" width="396" height="296" rx="10" fill="#c9905a"/>
    <rect x="30" y="30" width="360" height="260" fill="#d9a66e" stroke-width="3"/>
    <g transform="rotate(-4 120 110)"><rect x="54" y="56" width="140" height="110" fill="#ffc72c"/></g>
    <g transform="rotate(5 290 110)"><rect x="220" y="52" width="140" height="110" fill="#f0b8c8"/></g>
    <g transform="rotate(-2 210 230)"><rect x="130" y="186" width="170" height="80" fill="#fbf7ee"/></g>
    <circle cx="124" cy="60" r="8" fill="#d7261e"/><circle cx="290" cy="56" r="8" fill="#1d428a"/><circle cx="214" cy="190" r="8" fill="#2f6f5e"/>`),

  door: S(300,560,`
    <rect x="20" y="20" width="260" height="530" fill="#b8865a"/>
    <rect x="60" y="60" width="180" height="200" fill="url(#h5)"/><rect x="60" y="300" width="180" height="210" fill="url(#h5)"/>
    <circle cx="236" cy="290" r="14" fill="#ffc72c"/>
    <path d="M150 100 L90 160 M150 100 L210 160" stroke-width="3"/>
    <g transform="rotate(-6 150 190)"><rect x="70" y="150" width="160" height="90" fill="#fbf7ee"/>
    </g>`, hatch('h5','#000',.25)),

  window: S(420,360,`
    <rect x="16" y="16" width="388" height="328" fill="none" stroke-width="16"/>
    <path d="M210 16 L210 344 M16 180 L404 180" stroke-width="10"/>
    <path d="M10 350 L410 350" stroke-width="14"/>`),

  plant: S(220,320,`
    <path d="M60 220 L160 220 L148 306 L72 306Z" fill="#e8742a"/>
    <path d="M110 220 Q100 140 60 100 Q40 80 30 50 Q70 60 90 100 Q105 130 110 160" fill="#5c9a5a"/>
    <path d="M112 220 Q120 120 170 80 Q190 64 200 40 Q160 46 140 80 Q120 120 114 170" fill="#6fb36b"/>
    <path d="M110 220 Q108 160 110 120 Q112 80 104 30 Q90 70 96 120" fill="#4f8a4d"/>`),
};

SPRITES.board.post = g => { hand(g,'about',124,124,46,-.07); hand(g,'say hi',290,120,46,.09); hand(g,'cv site ↗',215,240,40,-.035); };
SPRITES.f1.post = g => { g.save(); g.font='700 34px Caveat'; g.fillStyle='#fbf7ee'; g.textAlign='center'; g.fillText('27',272,122); g.restore(); };
SPRITES.door.post = g => { hand(g,'view all →',150,208,42,-.1); };

export const COLORS = {paper:'#f3ecdd', ink:INK, orange:'#e8742a', blue:'#1d428a', gold:'#ffc72c', red:'#d7261e'};
