import { useEffect, type RefObject } from "react";
import type { Species } from "../data/taxonomy";

const K = "#0D3B3E";

/** Door outlines, drawn in a 100 × 120 box. */
export const doorPath: Record<Species, string> = {
  dog: "M0 47 Q0 40 5 36 L44 4 Q50 -1 56 4 L95 36 Q100 40 100 47 V120 H0Z",
  cat: "M0 120 V11 Q0 0 9 5 L29 18 Q50 12 71 18 L91 5 Q100 0 100 11 V120Z",
  hamster: "M0 120 V62 A50 50 0 0 1 100 62 V120Z",
};

export function DoorShape({ species, className }: { species: Species; className?: string }) {
  return (
    <svg viewBox="0 0 100 120" className={className} aria-hidden="true">
      <path d={doorPath[species]} fill="currentColor" />
    </svg>
  );
}

/* The .look groups shift with the pointer and .eye blinks. Both are styled in app.css. */

function Dog() {
  const fur = "#DB8A42", dark = "#9C5524", cream = "#FFF1DC";
  return (
    <>
      <path d="M222 336 C262 330 272 296 258 268" fill="none" stroke={fur} strokeWidth="20" strokeLinecap="round" className="tail" />
      <path d="M64 362 C60 276 96 214 150 214 C204 214 240 276 236 362Z" fill={fur} />
      <path d="M112 362 C104 300 124 250 150 250 C176 250 196 300 188 362Z" fill={cream} />
      <path d="M96 362 V328 a21 21 0 0 1 42 0 V362Z M162 362 V328 a21 21 0 0 1 42 0 V362Z" fill={cream} />
      <path d="M110 352 V362 M124 352 V362 M176 352 V362 M190 352 V362" stroke={dark} strokeWidth="3" strokeLinecap="round" />
      <path d="M102 218 C124 240 176 240 198 218 L202 234 C178 258 122 258 98 234Z" fill="#F4738F" />
      <circle cx="150" cy="258" r="13" fill="#FFC933" />
      <path d="M76 136 C74 88 106 64 150 64 C194 64 226 88 224 136 C224 196 196 232 150 232 C104 232 76 196 76 136Z" fill={fur} />
      <g className="look">
        <path d="M150 66 C140 96 142 126 116 156 C98 184 116 226 150 226 C184 226 202 184 184 156 C158 126 160 96 150 66Z" fill={cream} />
        <g className="eye"><circle cx="113" cy="137" r="11" fill={K} /><circle cx="117" cy="133" r="3.600" fill="#fff" /></g>
        <g className="eye"><circle cx="187" cy="137" r="11" fill={K} /><circle cx="191" cy="133" r="3.600" fill="#fff" /></g>
        <path d="M102 112 Q112 105 122 111 M178 111 Q188 105 198 112" fill="none" stroke={dark} strokeWidth="6" strokeLinecap="round" />
        <path d="M137 194 C137 220 163 220 163 194Z" fill="#F4738F" />
        <path d="M150 178 V190 M126 188 C132 200 148 200 150 189 C152 200 168 200 174 188" fill="none" stroke={K} strokeWidth="5" strokeLinecap="round" />
        <path d="M130 164 C130 152 170 152 170 164 C170 174 158 182 150 182 C142 182 130 174 130 164Z" fill={K} />
        <ellipse cx="143" cy="163" rx="6" ry="3" fill="#fff" opacity=".55" />
      </g>
      <path d="M104 74 C66 58 34 88 40 150 C42 184 66 188 78 164 C88 142 84 108 108 88Z" fill={dark} />
      <path d="M196 74 C234 58 266 88 260 150 C258 184 234 188 222 164 C212 142 216 108 192 88Z" fill={dark} />
    </>
  );
}

function Cat() {
  const fur = "#8FA7AD", dark = "#577078", light = "#F4F8F8";
  return (
    <>
      <path d="M216 344 C274 344 278 292 256 262 C246 248 250 232 262 226" fill="none" stroke={fur} strokeWidth="21" strokeLinecap="round" className="tail" />
      <path d="M74 362 C70 282 100 220 150 220 C200 220 230 282 226 362Z" fill={fur} />
      <path d="M118 362 C112 304 128 258 150 258 C172 258 188 304 182 362Z" fill={light} />
      <path d="M102 362 V334 a19 19 0 0 1 38 0 V362Z M160 362 V334 a19 19 0 0 1 38 0 V362Z" fill={light} />
      <path d="M78 300 L98 304 M74 322 L94 325 M222 300 L202 304 M226 322 L206 325" stroke={dark} strokeWidth="8" strokeLinecap="round" />
      <path d="M74 128 L70 60 Q70 48 81 54 L130 86Z M226 128 L230 60 Q230 48 219 54 L170 86Z" fill={fur} />
      <path d="M84 104 L82 74 L108 92Z M216 104 L218 74 L192 92Z" fill="#F4A6B6" />
      <path d="M62 158 C62 108 100 80 150 80 C200 80 238 108 238 158 C238 208 200 236 150 236 C100 236 62 208 62 158Z" fill={fur} />
      <path d="M150 84 V114 M130 88 L134 110 M170 88 L166 110" stroke={dark} strokeWidth="9" strokeLinecap="round" />
      <path d="M66 148 L88 152 M66 170 L88 170 M234 148 L212 152 M234 170 L212 170" stroke={dark} strokeWidth="7" strokeLinecap="round" />
      <g className="look">
        <path d="M150 168 C176 160 200 178 194 202 C190 224 168 232 150 232 C132 232 110 224 106 202 C100 178 124 160 150 168Z" fill={light} />
        <g className="eye"><ellipse cx="114" cy="152" rx="18" ry="19" fill="#FFD75E" /><ellipse cx="115" cy="152" rx="8" ry="15" fill={K} /><circle cx="119" cy="146" r="3.400" fill="#fff" /></g>
        <g className="eye"><ellipse cx="186" cy="152" rx="18" ry="19" fill="#FFD75E" /><ellipse cx="185" cy="152" rx="8" ry="15" fill={K} /><circle cx="189" cy="146" r="3.400" fill="#fff" /></g>
        <path d="M140 180 H160 Q162 186 150 193 Q138 186 140 180Z" fill="#F4738F" />
        <path d="M150 192 V199 M132 202 C138 210 148 208 150 199 C152 208 162 210 168 202" fill="none" stroke={K} strokeWidth="4.500" strokeLinecap="round" />
        <path d="M100 192 L56 186 M100 202 L58 208 M200 192 L244 186 M200 202 L242 208" stroke={K} strokeWidth="2.500" strokeLinecap="round" opacity=".55" />
      </g>
    </>
  );
}

function Hamster() {
  const fur = "#EBA64A", dark = "#C67B26", light = "#FFF6E6";
  return (
    <>
      <circle cx="78" cy="122" r="32" fill={fur} /><circle cx="78" cy="124" r="18" fill="#F4A6B6" />
      <circle cx="222" cy="122" r="32" fill={fur} /><circle cx="222" cy="124" r="18" fill="#F4A6B6" />
      <path d="M32 288 C26 176 74 104 150 104 C226 104 274 176 268 288 C266 342 232 362 150 362 C68 362 34 342 32 288Z" fill={fur} />
      <path d="M150 106 C142 128 142 148 150 166 C158 148 158 128 150 106Z" fill={dark} />
      <path d="M70 300 C70 246 108 226 150 226 C192 226 230 246 230 300 C230 346 200 362 150 362 C100 362 70 346 70 300Z" fill={light} />
      <g className="look">
        <path d="M150 182 C176 168 226 182 224 222 C222 254 182 258 150 246 C118 258 78 254 76 222 C74 182 124 168 150 182Z" fill={light} />
        <g className="eye"><circle cx="104" cy="182" r="14" fill={K} /><circle cx="109" cy="177" r="4.500" fill="#fff" /></g>
        <g className="eye"><circle cx="196" cy="182" r="14" fill={K} /><circle cx="201" cy="177" r="4.500" fill="#fff" /></g>
        <ellipse cx="92" cy="216" rx="13" ry="8" fill="#F9B8B0" /><ellipse cx="208" cy="216" rx="13" ry="8" fill="#F9B8B0" />
        <path d="M140 199 H160 Q162 206 150 212 Q138 206 140 199Z" fill="#F4738F" />
        <path d="M150 211 V219 M136 222 C141 229 149 227 150 219 C151 227 159 229 164 222" fill="none" stroke={K} strokeWidth="4.500" strokeLinecap="round" />
      </g>
      <path d="M150 252 C172 272 170 304 150 312 C130 304 128 272 150 252Z" fill={K} /><path d="M150 266 V300" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
      <path d="M104 290 C112 274 132 276 136 288 C138 298 126 306 112 304Z M196 290 C188 274 168 276 164 288 C162 298 174 306 188 304Z" fill="#F9B8B0" />
      <path d="M96 354 a20 11 0 0 1 40 0 v8 H96Z M164 354 a20 11 0 0 1 40 0 v8 H164Z" fill="#F9B8B0" />
    </>
  );
}

const drawings: Record<Species, () => React.JSX.Element> = { dog: Dog, cat: Cat, hamster: Hamster };

export function Pet({ species, className }: { species: Species; className?: string }) {
  const Drawing = drawings[species];
  return (
    <svg viewBox="0 0 300 360" className={`pet pet-${species} ${className ?? ""}`} aria-hidden="true">
      <Drawing />
    </svg>
  );
}

/** Points every pet inside `ref` at the pointer. */
export function useWatchPointer(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = ref.current;
    if (!root || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        root.querySelectorAll<SVGElement>(".pet").forEach((pet) => {
          const r = pet.getBoundingClientRect();
          const dx = e.clientX - (r.left + r.width / 2);
          const dy = e.clientY - (r.top + r.height * 0.45);
          const d = Math.hypot(dx, dy) || 1;
          const reach = Math.min(1, d / 220);
          pet.style.setProperty("--lx", `${((dx / d) * 9 * reach).toFixed(1)}px`);
          pet.style.setProperty("--ly", `${((dy / d) * 7 * reach).toFixed(1)}px`);
        });
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(frame);
    };
  }, [ref]);
}
