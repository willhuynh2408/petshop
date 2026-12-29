import type { ReactNode } from "react";

/* Every drawing uses a 200 × 200 box and stands on y = 188. */

const Y = "#FFC933";
const O = "#F08A24";
const G = "#14805E";
const GL = "#8FD3B6";
const P = "#F4738F";
const PL = "#FFD3DC";
const B = "#5566DB";
const BL = "#C3CBFA";
const K = "#0D3B3E";
const W = "#FFFFFF";
const S = "#D5E0E2";
const SD = "#A9BCC0";
const WD = "#C48446";
const WL = "#E8BC85";
const BR = "#8A5226";

const line = { fill: "none", strokeLinecap: "round", strokeLinejoin: "round" } as const;

const bag = (body: string, band: string, face: ReactNode) => (
  <>
    <path d="M46 40 L52 28 H148 L154 40 L158 180 Q158 188 150 188 H50 Q42 188 42 180Z" fill={body} />
    <path d="M52 28 H148 L154 40 H46Z" fill={K} opacity=".22" />
    <path d="M44 92 H156 L157.500 152 H42.500Z" fill={band} />
    {face}
  </>
);

const bone = (x: number, y: number, s: number, fill: string, r = 0) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} fill={fill}>
    <rect x="-16" y="-6" width="32" height="12" rx="3" />
    <circle cx="-17" cy="-6" r="8" /><circle cx="-17" cy="6" r="8" />
    <circle cx="17" cy="-6" r="8" /><circle cx="17" cy="6" r="8" />
  </g>
);

const fish = (x: number, y: number, s: number, fill: string) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-24 0 C-12 -18 12 -16 20 -2 L34 -13 Q31 0 34 13 L20 2 C12 16 -12 18 -24 0Z" fill={fill} />
    <circle cx="-12" cy="-3" r="2.600" fill={K} />
  </g>
);

const seed = (x: number, y: number, r: number, fill: string, k?: string) => (
  <g key={k} transform={`translate(${x} ${y}) rotate(${r})`}>
    <path d="M0 -11 C8 -3 7 9 0 11 C-7 9 -8 -3 0 -11Z" fill={fill} />
    <path d="M0 -6 V7" stroke={W} strokeWidth="1.800" opacity=".7" />
  </g>
);

const can = (body: string, label: string, face: ReactNode) => (
  <>
    <path d="M40 92 V172 C40 194 160 194 160 172 V92Z" fill={body} />
    <path d="M40 108 C40 128 160 128 160 108 V160 C160 180 40 180 40 160Z" fill={label} />
    <ellipse cx="100" cy="92" rx="60" ry="17" fill={S} />
    <ellipse cx="100" cy="92" rx="49" ry="12" fill={SD} />
    <path d="M88 92 a12 5 0 1 0 24 0 a12 5 0 1 0 -24 0" fill="none" stroke={W} strokeWidth="4" />
    {face}
  </>
);

const art = {
  "kibble-dog": bag(G, Y, bone(100, 122, 1.25, K, -12)),
  "kibble-cat": bag(P, W, fish(96, 122, 1.2, K)),
  "can-dog": can(SD, G, bone(100, 148, 0.95, Y)),
  "can-cat": can(SD, P, fish(97, 148, 0.95, W)),
  treats: (
    <>
      <path d="M56 78 H144 V172 Q144 188 128 188 H72 Q56 188 56 172Z" fill={GL} opacity=".55" />
      {bone(84, 164, 0.8, WD, 20)}{bone(118, 160, 0.8, WL, -30)}{bone(98, 136, 0.8, WD, -8)}
      {bone(122, 118, 0.75, WD, 38)}{bone(80, 112, 0.75, WL, -40)}
      <rect x="50" y="52" width="100" height="28" rx="6" fill={Y} />
      <path d="M50 66 H150" stroke={K} strokeWidth="3" opacity=".2" />
      <path d="M66 92 V160" stroke={W} strokeWidth="6" {...line} opacity=".8" />
    </>
  ),
  "slow-bowl": (
    <>
      <path d="M18 122 H182 L164 178 Q161 188 150 188 H50 Q39 188 36 178Z" fill={G} />
      <ellipse cx="100" cy="122" rx="82" ry="30" fill="#0F6A4E" />
      <ellipse cx="100" cy="123" rx="70" ry="23" fill={GL} />
      <path d="M48 124 C52 108 82 104 100 108 M152 122 C148 138 118 142 98 138 M72 126 C78 116 96 118 100 124 C106 132 126 130 130 120" stroke={G} strokeWidth="8" {...line} />
      <g fill={BR}><circle cx="64" cy="134" r="4" /><circle cx="118" cy="112" r="4" /><circle cx="136" cy="112" r="4" /><circle cx="82" cy="136" r="4" /><circle cx="112" cy="126" r="3.500" /></g>
    </>
  ),
  leash: (
    <>
      <path d="M62 66 C20 110 40 170 96 168 C150 166 164 120 126 110 C92 102 74 136 104 146 C128 154 150 150 160 170" stroke={B} strokeWidth="11" {...line} />
      <path d="M62 66 C40 50 46 22 72 22 C100 22 98 56 72 68" stroke={B} strokeWidth="11" {...line} />
      <path d="M50 34 C56 20 84 16 92 34" stroke={Y} strokeWidth="17" {...line} />
      <circle cx="162" cy="172" r="9" fill="none" stroke={SD} strokeWidth="6" />
      <path d="M148 156 L156 164" stroke={SD} strokeWidth="9" {...line} />
    </>
  ),
  harness: (
    <>
      <path d="M100 74 C52 74 36 104 40 134 C44 168 72 184 100 184 C128 184 156 168 160 134 C164 104 148 74 100 74Z" stroke={P} strokeWidth="17" {...line} />
      <path d="M64 86 C58 40 78 22 100 22 C122 22 142 40 136 86" stroke={P} strokeWidth="17" {...line} />
      <path d="M72 78 H128 L118 132 Q100 146 82 132Z" fill={K} />
      <path d="M84 92 H116" stroke={Y} strokeWidth="8" {...line} />
      <circle cx="100" cy="116" r="9" fill="none" stroke={S} strokeWidth="5" />
      <rect x="28" y="124" width="24" height="26" rx="5" fill={K} /><rect x="148" y="124" width="24" height="26" rx="5" fill={K} />
    </>
  ),
  bed: (
    <>
      <path d="M14 140 C14 98 50 88 100 88 C150 88 186 98 186 140 V160 C186 178 176 188 158 188 H42 C24 188 14 178 14 160Z" fill={B} />
      <ellipse cx="100" cy="130" rx="66" ry="26" fill="#3F4FBE" />
      <ellipse cx="100" cy="136" rx="58" ry="21" fill={PL} />
      <path d="M74 130 C84 138 114 140 128 130" stroke={P} strokeWidth="4" {...line} />
      <path d="M22 156 C50 176 150 176 178 156" stroke={BL} strokeWidth="4" strokeDasharray="2 10" {...line} />
    </>
  ),
  rope: (
    <>
      <path d="M52 146 L148 66" stroke={Y} strokeWidth="26" {...line} />
      <path d="M64 124 L78 138 M80 111 L94 125 M96 98 L110 112 M112 85 L126 99 M128 71 L142 85" stroke={G} strokeWidth="8" {...line} />
      <g stroke={O} strokeWidth="7" {...line}><path d="M40 160 L18 170 M42 164 L26 184 M48 168 L46 188" /><path d="M160 52 L182 44 M158 48 L174 28 M152 44 L154 22" /></g>
      <circle cx="50" cy="148" r="20" fill={P} /><circle cx="150" cy="64" r="20" fill={P} />
      <path d="M38 142 C46 150 54 156 62 158 M138 58 C146 66 154 72 162 74" stroke={W} strokeWidth="4" {...line} opacity=".7" />
    </>
  ),
  pads: (
    <>
      <path d="M24 152 H176 V178 Q176 188 166 188 H34 Q24 188 24 178Z" fill={BL} />
      <path d="M24 128 H176 V154 H24Z" fill={W} /><path d="M24 104 H176 V130 H24Z" fill={BL} />
      <path d="M36 74 H164 L176 106 H24Z" fill={W} />
      <path d="M48 82 H152 L160 100 H40Z" fill={BL} />
      <path d="M24 130 H176 M24 154 H176" stroke={B} strokeWidth="3" />
      <rect x="82" y="104" width="36" height="84" fill={B} />
      <path d="M100 124 C112 140 112 156 100 156 C88 156 88 140 100 124Z" fill={W} />
    </>
  ),
  brush: (
    <>
      <path d="M92 104 H108 L114 176 Q114 188 100 188 Q86 188 86 176Z" fill={Y} />
      <circle cx="100" cy="174" r="4" fill={K} />
      <rect x="38" y="66" width="124" height="42" rx="16" fill={G} />
      <path d="M50 66 V34 M62 66 V30 M74 66 V28 M86 66 V27 M98 66 V26 M110 66 V27 M122 66 V28 M134 66 V30 M146 66 V34" stroke={SD} strokeWidth="5" {...line} />
      <path d="M56 86 H122" stroke={W} strokeWidth="5" {...line} opacity=".5" />
    </>
  ),
  soup: (
    <>
      <g transform="rotate(-14 70 110)"><path d="M54 30 H86 L90 178 Q90 186 82 186 H58 Q50 186 50 178Z" fill={O} /><rect x="54" y="22" width="32" height="14" fill={K} opacity=".8" />{fish(68, 112, 0.5, W)}</g>
      <g transform="rotate(10 128 110)"><path d="M112 30 H144 L148 178 Q148 186 140 186 H116 Q108 186 108 178Z" fill={P} /><rect x="112" y="22" width="32" height="14" fill={K} opacity=".8" />{fish(126, 112, 0.5, W)}</g>
    </>
  ),
  litter: (
    <>
      {bag(Y, W, (
        <g fill={G}><path d="M70 120 C74 104 92 104 100 114 C108 104 126 104 130 120 C132 136 116 142 100 134 C84 142 68 136 70 120Z" /><circle cx="84" cy="121" r="6" fill={GL} /><circle cx="116" cy="121" r="6" fill={GL} /><circle cx="100" cy="124" r="6" fill={GL} /></g>
      ))}
      <path d="M74 28 C74 8 126 8 126 28" stroke={K} strokeWidth="7" {...line} />
    </>
  ),
  tray: (
    <>
      <path d="M22 62 Q22 54 30 54 H170 Q178 54 178 62 L168 178 Q167 188 157 188 H43 Q33 188 32 178Z" fill={B} />
      <path d="M58 54 H142 L136 112 Q135 120 127 120 H73 Q65 120 64 112Z" fill={PL} />
      <path d="M63 104 C82 94 94 108 110 100 C122 94 130 98 137 102 L136 112 Q135 120 127 120 H73 Q65 120 64 112Z" fill={WL} />
      <path d="M14 54 H186" stroke="#3F4FBE" strokeWidth="13" {...line} /><path d="M58 54 L64 112 Q65 122 73 122 H127 Q135 122 136 112 L142 54" stroke="#3F4FBE" strokeWidth="7" {...line} />
    </>
  ),
  scoop: (
    <>
      <path d="M100 108 V24" stroke={K} strokeWidth="18" {...line} /><circle cx="100" cy="28" r="4" fill={W} />
      <path d="M50 104 H150 L142 172 Q140 188 124 188 H76 Q60 188 58 172Z" fill={P} />
      <path d="M72 124 V170 M86 124 V174 M100 124 V174 M114 124 V174 M128 124 V170" stroke={W} strokeWidth="7" {...line} />
    </>
  ),
  post: (
    <>
      <rect x="28" y="170" width="144" height="18" rx="7" fill={G} />
      <rect x="78" y="46" width="44" height="126" fill={WL} />
      <path d="M78 60 L122 54 M78 74 L122 68 M78 88 L122 82 M78 102 L122 96 M78 116 L122 110 M78 130 L122 124 M78 144 L122 138 M78 158 L122 152" stroke={WD} strokeWidth="5" />
      <rect x="54" y="28" width="92" height="20" rx="9" fill={G} />
      <path d="M138 48 V88" stroke={K} strokeWidth="3" /><circle cx="138" cy="98" r="12" fill={P} />
    </>
  ),
  wand: (
    <>
      <path d="M34 186 L128 34" stroke={WD} strokeWidth="9" {...line} /><path d="M34 186 L56 150" stroke={B} strokeWidth="15" {...line} />
      <path d="M128 34 C172 34 176 78 150 104" stroke={K} strokeWidth="3" {...line} />
      <path d="M150 108 C122 116 116 144 124 164 C142 156 154 138 150 108Z" fill={P} />
      <path d="M150 108 C176 118 182 144 172 164 C154 154 146 134 150 108Z" fill={Y} />
      <path d="M150 108 C140 134 142 160 150 176 C160 158 160 132 150 108Z" fill={G} /><circle cx="150" cy="106" r="9" fill={K} />
    </>
  ),
  fountain: (
    <>
      <path d="M34 116 H166 V166 Q166 188 144 188 H56 Q34 188 34 166Z" fill={W} /><path d="M34 150 H166 V166 Q166 188 144 188 H56 Q34 188 34 166Z" fill={S} />
      <ellipse cx="100" cy="116" rx="66" ry="20" fill={SD} /><ellipse cx="100" cy="117" rx="56" ry="14" fill={BL} />
      <path d="M92 114 V70 C92 46 128 46 128 70 V74" stroke={SD} strokeWidth="13" {...line} />
      <path d="M128 80 V114" stroke={B} strokeWidth="8" {...line} /><ellipse cx="128" cy="117" rx="16" ry="4" fill={W} /><circle cx="100" cy="166" r="5" fill={B} />
    </>
  ),
  carrier: (
    <>
      <path d="M62 78 C62 26 138 26 138 78" stroke={K} strokeWidth="11" {...line} />
      <path d="M18 98 Q18 72 44 72 H156 Q182 72 182 98 V170 Q182 188 164 188 H36 Q18 188 18 170Z" fill={P} />
      <rect x="38" y="94" width="86" height="72" rx="14" fill={K} />
      <path d="M52 94 V166 M66 94 V166 M80 94 V166 M94 94 V166 M108 94 V166 M38 112 H124 M38 130 H124 M38 148 H124" stroke={PL} strokeWidth="2" opacity=".5" />
      <rect x="138" y="108" width="30" height="44" rx="6" fill={Y} />
    </>
  ),
  seedmix: (
    <>
      {bag(B, Y, <>{seed(76, 122, -20, K)}{seed(100, 120, 8, BR)}{seed(125, 123, 28, K)}</>)}
      {seed(170, 180, 80, K)}{seed(24, 180, 100, BR)}
    </>
  ),
  pellets: (
    <>
      <path d="M50 66 H150 V172 Q150 188 134 188 H66 Q50 188 50 172Z" fill={BL} opacity=".7" />
      <path d="M50 104 C76 92 122 112 150 100 V172 Q150 188 134 188 H66 Q50 188 50 172Z" fill={WL} />
      <g stroke={WD} strokeWidth="11" {...line}><path d="M66 124 L78 130 M96 118 L108 114 M126 130 L136 122 M70 154 L82 148 M100 142 L112 148 M124 162 L136 158 M88 174 L100 172" /></g>
      <rect x="42" y="42" width="116" height="26" rx="8" fill={B} />
    </>
  ),
  bedding: (
    <>
      <path d="M40 70 Q100 54 160 70 L166 176 Q166 188 154 188 H46 Q34 188 34 176Z" fill={BL} />
      <path d="M48 72 C54 40 76 52 84 38 C96 20 112 44 126 36 C142 32 148 56 152 72 Q100 58 48 72Z" fill={W} />
      <path d="M66 62 C72 48 84 60 90 48 M106 56 C112 42 122 56 132 48" stroke={SD} strokeWidth="4" {...line} />
      <rect x="54" y="100" width="92" height="58" rx="6" fill={B} />
      <path d="M68 138 C74 118 86 140 94 122 C102 108 112 138 120 122 C126 114 130 124 132 134" stroke={W} strokeWidth="6" {...line} />
    </>
  ),
  "bath-sand": (
    <>
      <path d="M58 72 H142 V170 Q142 188 124 188 H76 Q58 188 58 170Z" fill={W} stroke={BL} strokeWidth="5" />
      <path d="M61 112 C82 100 116 120 139 106 V170 Q139 185 124 185 H76 Q61 185 61 170Z" fill="#F1D59B" />
      <g fill={WD}><circle cx="78" cy="132" r="2.500" /><circle cx="100" cy="146" r="2.500" /><circle cx="122" cy="130" r="2.500" /><circle cx="86" cy="164" r="2.500" /><circle cx="118" cy="168" r="2.500" /></g>
      <rect x="50" y="48" width="100" height="26" rx="7" fill={WD} />
    </>
  ),
  cage: (
    <>
      <rect x="10" y="56" width="180" height="132" rx="8" fill={BL} opacity=".55" />
      <path d="M10 144 C40 130 66 152 100 140 C134 128 158 150 190 138 V180 Q190 188 182 188 H18 Q10 188 10 180Z" fill={WL} />
      <circle cx="140" cy="112" r="28" fill="none" stroke={P} strokeWidth="9" /><circle cx="140" cy="112" r="5" fill={P} /><path d="M140 112 L126 146 M140 112 L154 146" stroke={P} strokeWidth="5" />
      <path d="M32 142 V114 L56 98 L80 114 V144Z" fill={WD} /><path d="M48 144 V130 a8 8 0 0 1 16 0 V144Z" fill={BR} />
      <rect x="10" y="56" width="180" height="132" rx="8" fill="none" stroke={K} strokeWidth="6" />
      <path d="M8 50 H192" stroke={B} strokeWidth="16" {...line} /><path d="M24 50 H176" stroke={W} strokeWidth="4" strokeDasharray="1 9" {...line} />
    </>
  ),
  wheel: (
    <>
      <path d="M100 96 L56 184 M100 96 L144 184 M42 184 H158" stroke={K} strokeWidth="10" {...line} />
      <circle cx="100" cy="92" r="72" fill={Y} /><circle cx="100" cy="92" r="56" fill="#E5A800" /><circle cx="100" cy="92" r="56" fill="none" stroke={W} strokeWidth="3" opacity=".6" />
      <circle cx="100" cy="92" r="13" fill={K} />
    </>
  ),
  hideout: (
    <>
      <path d="M24 98 H176 V188 H24Z" fill={WL} /><path d="M24 126 H176 M24 156 H176" stroke={WD} strokeWidth="3" opacity=".6" />
      <path d="M12 98 L36 60 H164 L188 98Z" fill={B} />
      <path d="M42 188 V152 a21 21 0 0 1 42 0 V188Z" fill={BR} /><circle cx="134" cy="142" r="20" fill={BR} />
      <path d="M104 98 V188" stroke={WD} strokeWidth="5" />
    </>
  ),
  tunnel: (
    <>
      <path d="M44 156 H112 C142 156 146 138 146 118 V74" stroke={B} strokeWidth="54" fill="none" />
      <path d="M62 156 H112 C142 156 146 138 146 118 V90" stroke={BL} strokeWidth="5" strokeDasharray="1 15" {...line} />
      <ellipse cx="42" cy="156" rx="17" ry="32" fill={Y} /><ellipse cx="42" cy="156" rx="10" ry="22" fill={K} />
      <ellipse cx="146" cy="70" rx="32" ry="17" fill={Y} /><ellipse cx="146" cy="70" rx="22" ry="10" fill={K} />
    </>
  ),
  bottle: (
    <>
      <rect x="62" y="16" width="76" height="116" rx="16" fill={BL} /><path d="M62 58 C80 50 116 66 138 56 V116 Q138 132 122 132 H78 Q62 132 62 116Z" fill={B} opacity=".75" />
      <rect x="70" y="130" width="60" height="20" rx="5" fill={K} />
      <path d="M100 148 V160 L122 182" stroke={SD} strokeWidth="13" {...line} /><circle cx="123" cy="183" r="5" fill={K} />
      <path d="M50 84 H150" stroke={P} strokeWidth="9" {...line} /><path d="M78 32 V48" stroke={W} strokeWidth="6" {...line} />
    </>
  ),
  "ceramic-bowl": (
    <>
      <path d="M30 128 H170 C170 168 144 188 100 188 C56 188 30 168 30 128Z" fill={P} />
      <ellipse cx="100" cy="128" rx="70" ry="22" fill={PL} /><ellipse cx="100" cy="129" rx="58" ry="16" fill={BR} />
      {seed(76, 122, 40, Y)}{seed(98, 118, -10, WL)}{seed(122, 122, 70, Y)}{seed(108, 130, 100, WL)}{seed(86, 132, 80, WL)}
      <path d="M48 154 C70 170 130 170 152 154" stroke={W} strokeWidth="6" strokeDasharray="1 14" {...line} />
    </>
  ),
} satisfies Record<string, ReactNode>;

export type ArtName = keyof typeof art;
export const artNames = Object.keys(art) as ArtName[];

export function ProductArt({ name, className, title }: { name: ArtName; className?: string; title?: string }) {
  return (
    <svg viewBox="0 0 200 200" className={className} role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      {art[name]}
    </svg>
  );
}
