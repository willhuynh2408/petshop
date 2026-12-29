import { createContext, useCallback, useContext, useRef, type ReactNode } from "react";
import { Link, useLocation, useNavigate, type LinkProps } from "react-router";
import { worlds, type Species } from "../data/taxonomy";
import { prefersReducedMotion } from "../lib/util";
import { doorPath } from "./Pets";

type Enter = (species: Species, from: Element) => void;
const DoorContext = createContext<Enter>(() => {});

/** Resolves once the shop is on screen. navigate() can settle before React has rendered it. */
const shopRendered = (species: Species) =>
  new Promise<Element | null>((resolve) => {
    const giveUp = performance.now() + 5000;
    const look = () => {
      const hero = document.querySelector(`[data-world="${species}"] > [data-world-hero]`);
      if (hero || performance.now() > giveUp) requestAnimationFrame(() => resolve(hero));
      else requestAnimationFrame(look);
    };
    look();
  });

/**
 * The signature transition. The chosen door grows until it covers the screen,
 * the route changes behind it, then the colour settles into the shop header.
 */
export function DoorProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const layer = useRef<HTMLDivElement>(null);
  const shape = useRef<SVGSVGElement>(null);
  const busy = useRef(false);

  const enter = useCallback<Enter>(async (species, from) => {
    const path = `/${worlds[species].slug}`;
    if (busy.current) return;
    if (prefersReducedMotion() || !layer.current || !shape.current) {
      navigate(path);
      return;
    }
    busy.current = true;
    const root = document.documentElement;
    const box = layer.current;
    const svg = shape.current;
    const r = from.getBoundingClientRect();
    const vw = innerWidth;
    const vh = innerHeight;

    try {
      box.dataset.world = species;
      box.dataset.phase = "grow";
      svg.firstElementChild!.setAttribute("d", doorPath[species]);
      // The door is 100 × 120 around (50, 80), where 44 × 32 is solid on every shape.
      const cover = Math.max(vw / 2 / 44, vh / 2 / 32) * 1.05;
      const start = Math.min(r.width / 100, r.height / 120);
      await svg.animate(
        [
          { transform: `translate(${r.left + r.width / 2}px, ${r.bottom - 40 * start}px) scale(${start})` },
          { transform: `translate(${vw / 2}px, ${vh / 2}px) scale(${cover})` },
        ],
        { duration: 520, easing: "cubic-bezier(.6,0,.3,1)", fill: "forwards" },
      ).finished;

      root.dataset.arriving = species;
      box.dataset.phase = "full";
      await navigate(path);
      const arrived = await shopRendered(species);
      svg.getAnimations().forEach((a) => a.cancel());

      const hero = arrived?.getBoundingClientRect();
      const top = hero ? Math.max(0, hero.top) : 0;
      const bottom = hero ? Math.max(0, vh - hero.bottom) : vh;
      await box.animate(
        [{ clipPath: "inset(0 0 0 0)" }, { clipPath: `inset(${top}px 0 ${bottom}px 0)` }],
        { duration: 480, easing: "cubic-bezier(.5,0,.1,1)", fill: "forwards" },
      ).finished;
    } finally {
      box.dataset.phase = "idle";
      box.getAnimations().forEach((a) => a.cancel());
      busy.current = false;
      setTimeout(() => delete root.dataset.arriving, 900);
    }
  }, [navigate]);

  return (
    <DoorContext.Provider value={enter}>
      {children}
      <div ref={layer} className="door-layer" data-phase="idle" aria-hidden="true">
        <svg ref={shape} viewBox="0 0 100 120" width="100" height="120"><path fill="currentColor" /></svg>
      </div>
    </DoorContext.Provider>
  );
}

/** A link into a species shop. `doorRef` picks the element the door grows from. */
export function WorldLink({ species, from, onClick, ...rest }: Omit<LinkProps, "to"> & { species: Species; from?: string }) {
  const enter = useContext(DoorContext);
  const { pathname } = useLocation();
  const to = `/${worlds[species].slug}`;
  return (
    <Link
      {...rest}
      to={to}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        if (pathname.replace(/\/$/, "") === to) return;
        e.preventDefault();
        enter(species, (from && e.currentTarget.querySelector(from)) || e.currentTarget);
      }}
    />
  );
}