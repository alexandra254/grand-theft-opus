// Grand Theft Opus — original character art, drawn in SVG (no images, no outside assets).
(function () {
"use strict";
const O='#1a0f2c';
const skin={a:'#f2c29b',b:'#c98a62',c:'#8d5a3b'};
function head(cx,cy,r,s,hair,extra=''){return `
  <g class="breathe">
  <ellipse cx="${cx}" cy="${cy}" rx="${r}" ry="${r*1.08}" fill="${s}" stroke="${O}" stroke-width="4"/>
  <path d="M${cx-r*.2} ${cy+r*.7} q${r*.2} ${r*.18} ${r*.42} 0" stroke="${O}" stroke-width="3" fill="none" stroke-linecap="round"/>
  <g class="blinkeyes"><ellipse cx="${cx-r*.36}" cy="${cy+r*.12}" rx="${r*.1}" ry="${r*.14}" fill="${O}"/><ellipse cx="${cx+r*.36}" cy="${cy+r*.12}" rx="${r*.1}" ry="${r*.14}" fill="${O}"/></g>
  <ellipse cx="${cx-r*.55}" cy="${cy+r*.45}" rx="${r*.14}" ry="${r*.08}" fill="#ff7a8a" opacity=".55"/><ellipse cx="${cx+r*.55}" cy="${cy+r*.45}" rx="${r*.14}" ry="${r*.08}" fill="#ff7a8a" opacity=".55"/>
  ${hair}${extra}</g>`}
const ART={
karen:()=>`<svg width="150" height="300" viewBox="0 0 150 300">
  <path d="M40 150 q35-18 70 0 l14 112 h-98z" fill="#24e3c8" stroke="${O}" stroke-width="4"/>
  <path d="M75 140 v122" stroke="#14b9a2" stroke-width="6"/>
  <path d="M30 262 h90 l4 14 h-98z" fill="#2a1846" stroke="${O}" stroke-width="4"/>
  <rect x="44" y="276" width="18" height="18" rx="4" fill="${O}"/><rect x="88" y="276" width="18" height="18" rx="4" fill="${O}"/>
  <g class="wave" style="transform-origin:118px 158px"><path d="M112 156 q26 -14 30 -46" stroke="${skin.a}" stroke-width="13" fill="none" stroke-linecap="round"/><path d="M112 156 q26 -14 30 -46" stroke="${O}" stroke-width="17" fill="none" stroke-linecap="round" opacity=".0"/><circle cx="142" cy="106" r="9" fill="${skin.a}" stroke="${O}" stroke-width="3"/></g>
  <rect x="14" y="170" width="38" height="50" rx="5" fill="#fff5e8" stroke="${O}" stroke-width="4" transform="rotate(-8 33 195)"/>
  <path d="M22 182 h20 M22 192 h22 M22 202 h14" stroke="#8b5cf6" stroke-width="3" transform="rotate(-8 33 195)"/>
  <path d="M40 170 q-6 22 4 40" stroke="${skin.a}" stroke-width="12" fill="none" stroke-linecap="round"/>
  ${head(75,95,40,skin.a,`<path d="M33 92 q-6-60 42-62 q50 2 44 62 q-8-30-44-30 q-34 0-42 30z" fill="#7a3b1e" stroke="${O}" stroke-width="4"/><path d="M33 92 q-12 34 4 58" stroke="#7a3b1e" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M117 92 q12 34 -4 58" stroke="#7a3b1e" stroke-width="12" fill="none" stroke-linecap="round"/>`,
  `<circle cx="61" cy="104" r="12" fill="none" stroke="${O}" stroke-width="3"/><circle cx="89" cy="104" r="12" fill="none" stroke="${O}" stroke-width="3"/><path d="M73 104h4" stroke="${O}" stroke-width="3"/>`)}
</svg>`,
jeff:()=>`<svg width="160" height="310" viewBox="0 0 160 310">
  <path d="M38 155 q42-20 84 0 l12 116 h-108z" fill="#8b5cf6" stroke="${O}" stroke-width="4"/>
  <path d="M80 148 l-14 30 14 10 14-10z" fill="#fff5e8" stroke="${O}" stroke-width="3"/>
  <circle cx="70" cy="200" r="3" fill="${O}"/><circle cx="70" cy="222" r="3" fill="${O}"/><circle cx="70" cy="244" r="3" fill="${O}"/>
  <path d="M28 271 h104 l4 16 h-112z" fill="#3b2a5c" stroke="${O}" stroke-width="4"/>
  <rect x="42" y="287" width="22" height="18" rx="4" fill="${O}"/><rect x="96" y="287" width="22" height="18" rx="4" fill="${O}"/>
  <path d="M122 165 q20 20 6 48" stroke="#8b5cf6" stroke-width="18" fill="none" stroke-linecap="round"/><path d="M122 165 q20 20 6 48" stroke="${O}" stroke-width="22" fill="none" stroke-linecap="round" opacity="0"/>
  <rect x="112" y="200" width="30" height="34" rx="5" fill="#fff5e8" stroke="${O}" stroke-width="4"/><path d="M142 208 q12 0 12 9 q0 9-12 9" fill="none" stroke="${O}" stroke-width="4"/>
  <text x="127" y="223" font-family="Anton" font-size="11" text-anchor="middle" fill="#e0256f">#1</text>
  <g class="steam"><path d="M120 194 q-6 -8 0 -16" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M128 194 q-6 -8 0 -16" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M136 194 q-6 -8 0 -16" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/></g>
  <path d="M38 165 q-16 30 -4 56" stroke="#8b5cf6" stroke-width="18" fill="none" stroke-linecap="round"/>
  ${head(80,98,42,skin.b,`<path d="M38 96 q0-58 42-58 q46 0 42 58 q-10-20-42-22 q-32 2-42 22z" fill="#2b1a10" stroke="${O}" stroke-width="4"/>`,
  `<path d="M60 126 q20 18 40 0 q-4 26-20 26 q-16 0-20-26z" fill="#2b1a10" stroke="${O}" stroke-width="3"/>`)}
</svg>`,
rizz:()=>`<svg width="140" height="250" viewBox="0 0 140 250">
  <path class="cape" d="M34 120 q36-8 72 0 l20 104 q-56 14-112 0z" fill="#e0256f" stroke="${O}" stroke-width="4"/>
  <path d="M42 122 q28-12 56 0 l8 90 h-72z" fill="#1f1433" stroke="${O}" stroke-width="4"/>
  <path d="M70 122 l-8 14 8 6 8-6z" fill="#fff5e8" stroke="${O}" stroke-width="3"/><path d="M62 130 l8 6 8-6" fill="#e0256f" stroke="${O}" stroke-width="2"/>
  <rect x="44" y="212" width="20" height="26" rx="4" fill="${O}"/><rect x="76" y="212" width="20" height="26" rx="4" fill="${O}"/>
  <g class="baton" style="transform-origin:104px 132px"><path d="M100 134 q18 -2 26 -24" stroke="${skin.a}" stroke-width="11" fill="none" stroke-linecap="round"/><path d="M124 112 l22 -34" stroke="#fff5e8" stroke-width="4" stroke-linecap="round"/><circle cx="124" cy="112" r="6" fill="${skin.a}" stroke="${O}" stroke-width="3"/></g>
  ${head(70,80,36,skin.a,`<path d="M30 78 q-8-48 40-50 q52 2 42 50 l-8-12 -8 10 -8-16 -8 14 -8-18 -8 16 -8-14 -8 18z" fill="#f2b33a" stroke="${O}" stroke-width="4"/>`,
  `<path d="M46 66 l14 4 M94 66 l-14 4" stroke="${O}" stroke-width="4" stroke-linecap="round"/><path d="M58 100 q12 6 24 0" stroke="${O}" stroke-width="3" fill="none"/>`)}
  <text x="70" y="180" font-family="Anton" font-size="13" text-anchor="middle" fill="#ffc83a">PRODIGY*</text>
</svg>`,
yap:()=>`<svg width="110" height="170" viewBox="0 0 110 170">
  <path d="M28 100 q27-12 54 0 l6 50 h-66z" fill="#ffc83a" stroke="${O}" stroke-width="4"/>
  <text x="55" y="140" font-family="Anton" font-size="30" text-anchor="middle" fill="#e0256f" stroke="${O}" stroke-width="1.5">67</text>
  <rect x="32" y="150" width="16" height="14" rx="4" fill="${O}"/><rect x="62" y="150" width="16" height="14" rx="4" fill="${O}"/>
  <path d="M26 106 q-16 -8 -18 -26" stroke="${skin.c}" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M84 106 q16 -8 18 -26" stroke="${skin.c}" stroke-width="10" fill="none" stroke-linecap="round"/>
  ${head(55,62,34,skin.c,`<circle cx="55" cy="26" r="10" fill="${O}"/><path d="M22 58 q0-36 33-36 q33 0 33 36 q-14-14-33-14 q-19 0-33 14z" fill="${O}"/>`,
  `<ellipse cx="55" cy="84" rx="9" ry="8" fill="${O}"/><ellipse cx="55" cy="88" rx="5" ry="3" fill="#ff5a7a"/>`)}
</svg>`,
slayla:(scale=1)=>`<svg width="${170*scale}" height="${320*scale}" viewBox="0 0 170 320">
  <path d="M38 160 q47-22 94 0 l12 110 h-118z" fill="#2a1846" stroke="${O}" stroke-width="4"/>
  <path d="M60 156 q25 18 50 0 l-4 30 q-21 10-42 0z" fill="#3a2d57" stroke="${O}" stroke-width="3"/>
  <text x="85" y="232" font-family="Anton" font-size="17" text-anchor="middle" fill="#ff3d8b" stroke="${O}" stroke-width="1">NO NOTES</text>
  <path d="M30 270 h110 l4 16 h-118z" fill="#140d22" stroke="${O}" stroke-width="4"/>
  <rect x="44" y="286" width="26" height="22" rx="6" fill="#fff5e8" stroke="${O}" stroke-width="4"/><rect x="100" y="286" width="26" height="22" rx="6" fill="#fff5e8" stroke="${O}" stroke-width="4"/>
  <path d="M132 172 q22 22 2 52" stroke="#2a1846" stroke-width="18" fill="none" stroke-linecap="round"/>
  <path d="M38 172 q-20 30 4 58" stroke="#2a1846" stroke-width="18" fill="none" stroke-linecap="round"/>
  <rect x="114" y="196" width="26" height="44" rx="6" fill="${O}" stroke="${O}" stroke-width="3" transform="rotate(-14 127 218)"/>
  <rect x="117" y="200" width="20" height="34" rx="3" fill="#24e3c8" class="phoneglow" transform="rotate(-14 127 218)"/>
  <circle cx="124" cy="226" r="8" fill="${skin.b}" stroke="${O}" stroke-width="3"/>
  ${head(85,100,44,skin.b,`<path d="M38 110 q-10-74 47-74 q58 0 47 74 q-4-40-47-42 q-42 2-47 42z" fill="#5b2a86" stroke="${O}" stroke-width="4"/><path d="M40 104 q-14 50 6 86" stroke="#5b2a86" stroke-width="14" fill="none" stroke-linecap="round"/><path d="M130 104 q14 50 -6 86" stroke="#5b2a86" stroke-width="14" fill="none" stroke-linecap="round"/><path d="M60 52 q30 -8 56 10" stroke="#ff3d8b" stroke-width="7" fill="none" stroke-linecap="round"/>`,
  `<path d="M48 98 h76 q2 20-16 20 q-14 0-18-12 h-8 q-4 12-18 12 q-18 0-16-20z" fill="${O}"/><path d="M56 102 l10 0" stroke="#24e3c8" stroke-width="3"/><path d="M95 102 l10 0" stroke="#24e3c8" stroke-width="3"/><path d="M74 128 q11 4 22 -2" stroke="${O}" stroke-width="3" fill="none" stroke-linecap="round"/>`)}
</svg>`};
const VB={karen:'22 26 106 106',jeff:'26 30 108 108',rizz:'24 22 94 94',yap:'14 10 82 82',slayla:'28 30 114 114'};
const FACE=n=>ART[n]?ART[n]().replace(/<svg[^>]*>/,`<svg viewBox="${VB[n]}" width="100%" height="100%" aria-hidden="true">`):'';
Object.assign(ART,{
celeste:()=>`<svg width="150" height="300" viewBox="0 0 150 300">
  <path d="M36 152 q39-20 78 0 l12 110 h-102z" fill="#0f8f80" stroke="${O}" stroke-width="4"/>
  <path d="M60 148 l15 26 15-26" fill="#fff5e8" stroke="${O}" stroke-width="3"/>
  <path d="M75 174 v88" stroke="#0b6e61" stroke-width="4"/>
  <path d="M30 262 h90 l4 14 h-98z" fill="#1a0f2c" stroke="${O}" stroke-width="4"/>
  <rect x="46" y="276" width="16" height="18" rx="4" fill="#e0256f"/><rect x="88" y="276" width="16" height="18" rx="4" fill="#e0256f"/>
  <rect x="94" y="168" width="46" height="60" rx="5" fill="#ffc83a" stroke="${O}" stroke-width="4" transform="rotate(6 117 198)"/>
  <rect x="100" y="178" width="34" height="12" rx="2" fill="#fff5e8" stroke="${O}" stroke-width="2" transform="rotate(6 117 198)"/>
  <text x="117" y="188" font-family="Anton" font-size="9" text-anchor="middle" fill="${O}" transform="rotate(6 117 198)">TOKENS</text>
  <path d="M100 200 h30 M100 208 h24 M100 216 h28" stroke="#ff9e3d" stroke-width="3" transform="rotate(6 117 198)"/>
  <path d="M112 162 q14 18 2 46" stroke="#0f8f80" stroke-width="16" fill="none" stroke-linecap="round"/>
  <path d="M38 162 q-14 30 0 56" stroke="#0f8f80" stroke-width="16" fill="none" stroke-linecap="round"/>
  ${head(75,95,40,skin.a,`<path d="M33 112 q-10-76 42-76 q52 0 42 76 l-6 0 q0-24-12-36 q-24 8-52 0 q-10 12-8 36z" fill="#14101f" stroke="${O}" stroke-width="4"/><path d="M40 62 q35 -14 70 0" stroke="#e0256f" stroke-width="6" fill="none"/>`,
  `<path d="M55 84 l12 -3 M95 84 l-12 -5" stroke="${O}" stroke-width="3" stroke-linecap="round"/><path d="M112 60 l12 -14" stroke="#ffc83a" stroke-width="5" stroke-linecap="round"/>`)}
</svg>`,
dash:()=>`<svg width="160" height="300" viewBox="0 0 160 300">
  <path d="M36 152 q44-22 88 0 l14 110 h-116z" fill="#ff9e3d" stroke="${O}" stroke-width="4"/>
  <path d="M60 150 q20 14 40 0" fill="none" stroke="${O}" stroke-width="3"/><path d="M66 158 v26 M94 158 v26" stroke="${O}" stroke-width="2"/>
  <rect x="52" y="200" width="56" height="22" rx="8" fill="#e07a20" stroke="${O}" stroke-width="3"/>
  <path d="M30 262 h100 l4 14 h-108z" fill="#3b5bdb" stroke="${O}" stroke-width="4"/>
  <rect x="44" y="276" width="20" height="18" rx="4" fill="#3ee08f" stroke="${O}" stroke-width="2"/><rect x="96" y="276" width="20" height="18" rx="4" fill="#ff3d8b" stroke="${O}" stroke-width="2"/>
  <path d="M124 162 q24 -6 26 -40" stroke="#ff9e3d" stroke-width="16" fill="none" stroke-linecap="round"/>
  <rect x="132" y="96" width="22" height="34" rx="5" fill="${O}"/><rect x="135" y="100" width="16" height="25" rx="2" fill="#fff5e8"/>
  <path d="M137 106 h12 M137 112 h8 M137 118 h10" stroke="#ff3d8b" stroke-width="2"/>
  <path d="M36 162 q-22 26 -8 52" stroke="#ff9e3d" stroke-width="16" fill="none" stroke-linecap="round"/>
  <g transform="rotate(-24 22 220)"><rect x="8" y="204" width="28" height="32" rx="4" fill="#fff5e8" stroke="${O}" stroke-width="4"/><path d="M12 206 q8 -10 20 0" fill="#7a3b1e"/></g>
  <path d="M10 236 q-4 10 2 18 M18 240 q-2 8 2 14" stroke="#7a3b1e" stroke-width="4" stroke-linecap="round"/>
  ${head(80,96,42,skin.a,`<path d="M36 92 l-6 -28 14 10 -2 -26 16 18 6 -30 12 26 12 -26 6 30 16 -18 -2 26 14 -10 -6 28 q-10-22-44-22 q-34 0-46 22z" fill="#7a3b1e" stroke="${O}" stroke-width="4"/>`,
  `<ellipse cx="80" cy="124" rx="8" ry="6" fill="${O}"/><path d="M50 74 l14 6 M110 74 l-14 6" stroke="${O}" stroke-width="3" stroke-linecap="round"/>`)}
</svg>`,
lenny:()=>`<svg width="160" height="300" viewBox="0 0 160 300">
  <path d="M34 150 q46-22 92 0 l14 112 h-120z" fill="#ff3d8b" stroke="${O}" stroke-width="4"/>
  <g fill="#ffc83a" stroke="${O}" stroke-width="2"><circle cx="56" cy="186" r="9"/><circle cx="98" cy="176" r="8"/><circle cx="78" cy="226" r="10"/><circle cx="114" cy="232" r="7"/><circle cx="48" cy="242" r="7"/></g>
  <g fill="#3ee08f"><ellipse cx="66" cy="200" rx="7" ry="3" transform="rotate(30 66 200)"/><ellipse cx="108" cy="192" rx="7" ry="3"/><ellipse cx="90" cy="244" rx="7" ry="3"/></g>
  <path d="M28 262 h104 l4 14 h-112z" fill="#fff5e8" stroke="${O}" stroke-width="4"/>
  <rect x="44" y="276" width="20" height="18" rx="4" fill="${O}"/><rect x="96" y="276" width="20" height="18" rx="4" fill="${O}"/>
  <ellipse cx="80" cy="212" rx="30" ry="22" fill="#ffb3cf" stroke="${O}" stroke-width="4"/><circle cx="70" cy="206" r="3" fill="${O}"/><ellipse cx="102" cy="214" rx="8" ry="7" fill="#ff8cbc" stroke="${O}" stroke-width="3"/><rect x="70" y="188" width="18" height="4" rx="2" fill="${O}"/>
  <text x="80" y="222" font-family="Anton" font-size="14" text-anchor="middle" fill="${O}">$?</text>
  <path d="M40 164 q-10 30 14 48" stroke="#ff3d8b" stroke-width="16" fill="none" stroke-linecap="round"/><path d="M120 164 q10 30 -14 48" stroke="#ff3d8b" stroke-width="16" fill="none" stroke-linecap="round"/>
  ${head(80,96,42,skin.b,`<path d="M38 100 q-6-30 10-40 M122 100 q6-30 -10-40" stroke="#c9c1d9" stroke-width="10" fill="none" stroke-linecap="round"/><g transform="translate(0 -6)"><rect x="50" y="56" width="26" height="14" rx="6" fill="${O}"/><rect x="84" y="56" width="26" height="14" rx="6" fill="${O}"/><path d="M76 62 h8" stroke="${O}" stroke-width="3"/></g>`,
  `<path d="M60 116 q20 -10 40 0 q-6 8 -20 6 q-14 2 -20 -6z" fill="#c9c1d9" stroke="${O}" stroke-width="3"/><path d="M64 128 q16 12 32 0" stroke="${O}" stroke-width="3" fill="none" stroke-linecap="round"/>`)}
</svg>`,
siobhan:()=>`<svg width="150" height="300" viewBox="0 0 150 300">
  <path d="M30 104 q-16 90 8 150 h74 q24-60 8-150z" fill="#d9481c" stroke="${O}" stroke-width="4"/>
  <path d="M38 152 q37-20 74 0 l14 110 h-102z" fill="#3ee08f" stroke="${O}" stroke-width="4"/>
  <path d="M62 150 v112 M88 150 v112" stroke="#1fa866" stroke-width="5"/>
  <rect x="92" y="186" width="40" height="18" rx="4" fill="#fff5e8" stroke="${O}" stroke-width="3"/><text x="112" y="199" font-family="Inter" font-weight="800" font-size="9" text-anchor="middle" fill="${O}">Siobhán</text>
  <path d="M30 262 h90 l4 14 h-98z" fill="#3a2d57" stroke="${O}" stroke-width="4"/>
  <rect x="44" y="276" width="18" height="18" rx="4" fill="${O}"/><rect x="88" y="276" width="18" height="18" rx="4" fill="${O}"/>
  <path d="M38 164 q-12 30 4 54" stroke="#3ee08f" stroke-width="15" fill="none" stroke-linecap="round"/><path d="M112 164 q12 30 -4 54" stroke="#3ee08f" stroke-width="15" fill="none" stroke-linecap="round"/>
  ${head(75,95,40,skin.a,`<path d="M33 100 q-8-66 42-66 q50 0 42 66 q-6-30-42-34 q-36 4-42 34z" fill="#d9481c" stroke="${O}" stroke-width="4"/>`,
  `<g fill="#c2703f"><circle cx="60" cy="112" r="1.6"/><circle cx="66" cy="116" r="1.6"/><circle cx="86" cy="116" r="1.6"/><circle cx="92" cy="112" r="1.6"/></g><path d="M64 126 q11 8 22 0" stroke="${O}" stroke-width="3" fill="none" stroke-linecap="round"/>`)}
</svg>`,
dmitri:()=>`<svg width="160" height="320" viewBox="0 0 160 320">
  <path d="M36 162 q44-22 88 0 l14 118 h-116z" fill="#3b5bdb" stroke="${O}" stroke-width="4"/>
  <path d="M40 200 h80 M38 222 h84" stroke="#2a44b0" stroke-width="5"/>
  <path d="M30 280 h100 l4 16 h-108z" fill="#1f1433" stroke="${O}" stroke-width="4"/>
  <rect x="44" y="296" width="22" height="18" rx="4" fill="${O}"/><rect x="94" y="296" width="22" height="18" rx="4" fill="${O}"/>
  <path d="M38 172 q-14 30 0 58" stroke="#3b5bdb" stroke-width="17" fill="none" stroke-linecap="round"/><path d="M122 172 q14 30 0 58" stroke="#3b5bdb" stroke-width="17" fill="none" stroke-linecap="round"/>
  ${head(80,104,42,skin.c,`<path d="M38 96 q0-62 42-62 q42 0 42 62 q-4-8-42-8 q-38 0-42 8z" fill="#ffc83a" stroke="${O}" stroke-width="4"/><circle cx="80" cy="32" r="9" fill="#ffc83a" stroke="${O}" stroke-width="3"/><path d="M40 88 h80" stroke="#e0a400" stroke-width="5"/>`,
  `<circle cx="65" cy="110" r="12" fill="none" stroke="${O}" stroke-width="3"/><circle cx="95" cy="110" r="12" fill="none" stroke="${O}" stroke-width="3"/><path d="M77 110h6" stroke="${O}" stroke-width="3"/><path d="M52 128 q28 30 56 0 q-4 24 -28 24 q-24 0 -28-24z" fill="#14101f"/>`)}
</svg>`,
bea:()=>`<svg width="150" height="300" viewBox="0 0 150 300">
  <path d="M38 152 q37-18 74 0 l22 112 h-118z" fill="#8b5cf6" stroke="${O}" stroke-width="4"/>
  <g fill="#fff5e8"><circle cx="56" cy="200" r="3"/><circle cx="90" cy="186" r="3"/><circle cx="76" cy="230" r="3"/><circle cx="104" cy="226" r="3"/><circle cx="50" cy="244" r="3"/></g>
  <rect x="46" y="264" width="18" height="30" rx="4" fill="${skin.c}" stroke="${O}" stroke-width="3"/><rect x="86" y="264" width="18" height="30" rx="4" fill="${skin.c}" stroke="${O}" stroke-width="3"/>
  <path d="M40 162 q-14 28 0 52" stroke="#8b5cf6" stroke-width="15" fill="none" stroke-linecap="round"/>
  <g class="wave" style="transform-origin:112px 160px"><path d="M110 160 q22 -10 26 -40" stroke="${skin.c}" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M128 110 l6 -10 6 10 -2 6 -8 0z" fill="#ffc83a" stroke="${O}" stroke-width="2"/></g>
  ${head(75,95,40,skin.c,`<g fill="#14101f" stroke="${O}" stroke-width="3"><circle cx="40" cy="80" r="16"/><circle cx="52" cy="58" r="17"/><circle cx="75" cy="50" r="18"/><circle cx="98" cy="58" r="17"/><circle cx="110" cy="80" r="16"/><circle cx="36" cy="102" r="12"/><circle cx="114" cy="102" r="12"/></g>`,
  `<path d="M38 132 q37 34 74 0" stroke="#24e3c8" stroke-width="6" fill="none"/><rect x="30" y="126" width="14" height="20" rx="5" fill="#24e3c8" stroke="${O}" stroke-width="3"/><rect x="106" y="126" width="14" height="20" rx="5" fill="#24e3c8" stroke="${O}" stroke-width="3"/><path d="M62 122 q13 10 26 0" stroke="${O}" stroke-width="3" fill="none" stroke-linecap="round"/>`)}
</svg>`});
Object.assign(VB,{celeste:'22 26 106 106',dash:'26 28 108 108',lenny:'26 30 108 108',siobhan:'22 26 106 106',dmitri:'24 26 112 112',bea:'18 18 114 114'});
window.GTO_ART=ART;window.GTO_FACE=FACE;
})();
