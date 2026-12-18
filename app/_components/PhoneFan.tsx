"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

// Three real app screens fanned out under the hero: logging a set, Today in
// the middle, progress. As the page scrolls the two side phones slide in
// behind the middle one, so one phone is left by the time it nears the top of
// the screen. It never holds the page: the merge is tied to where the fan sits
// on screen, starting when its top passes 55% of the way up and finishing at
// 8%. With a mouse, the phone under the pointer lifts to the front and the
// other two dim. Reduced motion: the fan stays still.
//
// The captures are the 1.1 app (Aurora). Ship this page with 1.1, not before.

const SCREENS = [
  { src: "/media/app/logging.png", alt: "The CMPD app, logging a set" },
  { src: "/media/app/today.png", alt: "The CMPD app, today's session" },
  { src: "/media/app/progress.png", alt: "The CMPD app, progress" },
];

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export default function PhoneFan() {
  const fanRef = useRef<HTMLDivElement>(null);
  const phoneRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const fan = fanRef.current;
    const [L, C, R] = phoneRefs.current;
    if (!fan || !L || !C || !R) return;
    const phones = [L, C, R];
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lift = [0, 0, 0];
    const dim = [0, 0, 0];
    let hovered = -1;
    let raf = 0;
    let visible = false;

    const apply = () => {
      const small = window.innerWidth <= 760;
      const vh = window.innerHeight;
      const top = fan.getBoundingClientRect().top;
      const e = reduce ? 0 : ease(clamp((0.55 * vh - top) / (0.47 * vh)));
      const k = 1 - e;
      const spread = small ? 190 : 330;
      const drop = small ? 60 : 70;
      ([[L, -1, 0], [R, 1, 2]] as const).forEach(([el, dir, i]) => {
        const lf = lift[i];
        el.style.transform =
          `translateX(calc(-50% + ${dir * spread * k}px)) translateY(${drop * k - 28 * lf}px) ` +
          `rotate(${dir * 7 * k * (1 - 0.55 * lf)}deg) scale(${(1 - 0.08 * e) * (1 + 0.06 * lf)})`;
        el.style.opacity = String(1 - clamp((e - 0.72) / 0.28));
        el.style.zIndex = hovered === i || lf > 0.5 ? "4" : "2";
        el.style.pointerEvents = e > 0.85 ? "none" : "";
      });
      C.style.transform = `translateX(-50%) translateY(${-16 * lift[1]}px) scale(${(1 + 0.04 * e) * (1 + 0.03 * lift[1])})`;
      phones.forEach((el, i) => {
        el.style.filter = dim[i] > 0.001 ? `brightness(${1 - 0.45 * dim[i]})` : "";
      });
    };

    // one easing step toward the hover state; returns whether it is still moving
    const step = () => {
      let moving = false;
      for (let i = 0; i < 3; i++) {
        const tl = hovered === i ? 1 : 0;
        const td = hovered >= 0 && hovered !== i ? 1 : 0;
        lift[i] += (tl - lift[i]) * 0.16;
        dim[i] += (td - dim[i]) * 0.16;
        if (Math.abs(tl - lift[i]) > 0.001 || Math.abs(td - dim[i]) > 0.001) moving = true;
      }
      return moving;
    };

    // Runs while the fan is on screen; stops when it scrolls away.
    const tick = () => {
      step();
      apply();
      raf = visible ? requestAnimationFrame(tick) : 0;
    };
    const start = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    apply();
    if (reduce) return;

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
    });
    io.observe(fan);

    const enter = phones.map((_, i) => (ev: PointerEvent) => {
      if (ev.pointerType === "mouse") {
        hovered = i;
        start();
      }
    });
    const leave = phones.map((_, i) => () => {
      if (hovered === i) hovered = -1;
      start();
    });
    phones.forEach((el, i) => {
      el.addEventListener("pointerenter", enter[i]);
      el.addEventListener("pointerleave", leave[i]);
    });
    window.addEventListener("resize", apply);

    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", apply);
      phones.forEach((el, i) => {
        el.removeEventListener("pointerenter", enter[i]);
        el.removeEventListener("pointerleave", leave[i]);
      });
    };
  }, []);

  // Resting positions come from CSS (.fan-l/.fan-c/.fan-r in globals.css, with
  // a phone-size version) so the first paint is right before this script runs.
  const place = ["fan-l", "fan-c", "fan-r"];

  return (
    <div
      ref={fanRef}
      className="relative mt-14 h-[460px] overflow-x-clip [mask-image:linear-gradient(#000_62%,transparent_97%)] min-[761px]:mt-16 min-[761px]:h-[640px]"
    >
      {SCREENS.map((s, i) => (
        <div
          key={s.src}
          ref={(el) => {
            phoneRefs.current[i] = el;
          }}
          className={`phone ${place[i]} absolute left-1/2 top-5 will-change-transform min-[761px]:top-[30px] ${
            i === 1 ? "z-[3] w-[270px] min-[761px]:w-[350px]" : "z-[2] w-[250px] min-[761px]:w-[330px]"
          }`}
        >
          <div className="phone-screen h-[520px] min-[761px]:h-[700px]">
            <Image
              src={s.src}
              alt={s.alt}
              width={1000}
              height={2172}
              sizes="(max-width: 760px) 270px, 350px"
              priority={i === 1}
              loading={i === 1 ? undefined : "eager"}
              className="w-full"
            />
          </div>
        </div>
      ))}
    </div>
  );
}
