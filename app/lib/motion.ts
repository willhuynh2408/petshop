import { prefersReducedMotion } from "./util";

const out = "cubic-bezier(.2,.8,.2,1)";

/** Sends a copy of the product drawing into the cart button. */
export function flyToCart(source: Element | null | undefined) {
  const target = document.querySelector("[data-cart-target]");
  if (!source || !target || prefersReducedMotion()) return;
  const a = source.getBoundingClientRect();
  const b = target.getBoundingClientRect();
  const x = b.left + b.width / 2 - (a.left + a.width / 2);
  const y = b.top + b.height / 2 - (a.top + a.height / 2);

  const ghost = source.cloneNode(true) as HTMLElement;
  ghost.removeAttribute("class");
  Object.assign(ghost.style, {
    position: "fixed", left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px`,
    zIndex: "90", pointerEvents: "none", viewTransitionName: "none",
  });
  document.body.append(ghost);
  ghost
    .animate(
      [
        { transform: "none", offset: 0 },
        { transform: `translate(${x * 0.35}px, ${y * 0.55 - 70}px) scale(.8) rotate(-8deg)`, offset: 0.45 },
        { transform: `translate(${x}px, ${y}px) scale(.08) rotate(14deg)`, offset: 1 },
      ],
      { duration: 620, easing: "cubic-bezier(.45,.05,.55,.95)" },
    )
    .finished.catch(() => {})
    .finally(() => {
      ghost.remove();
      target.animate([{ transform: "scale(1)" }, { transform: "scale(1.22)" }, { transform: "scale(1)" }], { duration: 320, easing: out });
    });
}

/** Marks one drawing as the thing that travels to the product page. */
export function markMorph(el: HTMLElement | null) {
  document.querySelectorAll<HTMLElement>("[data-morph]").forEach((n) => (n.style.viewTransitionName = "none"));
  if (el) el.style.viewTransitionName = "product-art";
}