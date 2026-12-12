"use client";

import { useEffect, type RefObject } from "react";
import type { Body, Constraint } from "matter-js";
import { prefersReducedMotion } from "@/lib/reducedMotion";

const STEP_MS = 1000 / 60;
const MAX_STEPS_PER_FRAME = 3;
const SETTLE_STEPS = 700; // enough for everything to land when the pile is drawn without movement
const WALL = 200;
const REST_SPEED = 0.06;
const REST_FRAMES = 30;
const STIR_RADIUS = 130;
const STIR_MAX_SPEED = 26;
const CLICK_SLOP_PX = 6;
const POP_SPEED = 13;
const RESIZE_DEBOUNCE_MS = 200;

interface Piece {
  el: HTMLElement;
  body: Body;
  width: number;
  height: number;
}


/**
 * Turns every [data-piece] inside the container into a physics body. Pieces stay
 * real DOM nodes, so links keep working. Move the pointer through them to stir,
 * drag to throw, tap a piece that is not a link to make it hop.
 */
export function usePlayground(ref: RefObject<HTMLElement | null>, onFirstTouch: () => void): void {
  useEffect(() => {
    const container = ref.current;
    if (!container) return;
    let isCancelled = false;
    let stop: (() => void) | undefined;
    let resizeTimer: ReturnType<typeof setTimeout> | undefined;
    let builtWidth = 0;

    const build = async (isRebuild: boolean) => {
      try {
        const { default: Matter } = await import("matter-js");
        if (isCancelled) return;
        stop?.();
        builtWidth = container.clientWidth;
        stop = run(Matter, container, isRebuild || prefersReducedMotion(), onFirstTouch);
        container.dataset.ready = "true";
      } catch (error) {
        console.warn("Footer playground unavailable:", error);
      }
    };

    const nearby = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        nearby.disconnect();
        void build(false);
      },
      { rootMargin: "100px" }
    );
    nearby.observe(container);

    const onResize = () => {
      if (!builtWidth || container.clientWidth === builtWidth) return;
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => void build(true), RESIZE_DEBOUNCE_MS);
    };
    window.addEventListener("resize", onResize, { passive: true });

    return () => {
      isCancelled = true;
      nearby.disconnect();
      clearTimeout(resizeTimer);
      window.removeEventListener("resize", onResize);
      stop?.();
    };
  }, [ref, onFirstTouch]);
}

function run(Matter: typeof import("matter-js"), container: HTMLElement, startSettled: boolean, onFirstTouch: () => void): () => void {
  const { Bodies, Body, Composite, Constraint: Link, Engine } = Matter;
  const width = container.clientWidth;
  const height = container.clientHeight;
  const engine = Engine.create({ gravity: { x: 0, y: 1.1, scale: 0.001 } });

  const wall = { isStatic: true, friction: 0.5 };
  Composite.add(engine.world, [
    Bodies.rectangle(width / 2, height + WALL / 2, width + WALL * 2, WALL, wall),
    Bodies.rectangle(-WALL / 2, 0, WALL, height * 8, wall),
    Bodies.rectangle(width + WALL / 2, 0, WALL, height * 8, wall),
  ]);

  // Pieces hidden by a breakpoint measure zero and are left out.
  const visible = [...container.querySelectorAll<HTMLElement>("[data-piece]")].filter((el) => el.offsetWidth > 0);
  const pieces: Piece[] = visible.map((el, i) => {
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    const column = ((i * 0.618 + 0.18) % 1) * (width - w) + w / 2; // golden ratio spreads them without clumping
    const radius = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, h / 2 - 0.5);
    const body = Bodies.rectangle(column, -h - i * 62, w, h, {
      chamfer: { radius },
      restitution: 0.42,
      friction: 0.3,
      frictionAir: 0.012,
      density: 0.0015,
      angle: ((i % 5) - 2) * 0.28,
    });
    return { el, body, width: w, height: h };
  });
  Composite.add(engine.world, pieces.map((p) => p.body));

  const draw = () => {
    for (const { el, body, width: w, height: h } of pieces) {
      const x = body.position.x - w / 2;
      const y = body.position.y - h / 2;
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${body.angle.toFixed(4)}rad)`;
    }
  };

  if (startSettled) for (let i = 0; i < SETTLE_STEPS; i++) Engine.update(engine, STEP_MS);
  draw();
  const dispose = () => {
    Composite.clear(engine.world, false);
    Engine.clear(engine);
  };
  if (prefersReducedMotion()) return dispose;

  let raf = 0;
  let last = 0;
  let owed = 0;
  let restFrames = 0;
  let isVisible = false;
  let grab: { link: Constraint; pointerId: number; startX: number; startY: number; isDrag: boolean } | null = null;

  const tick = (now: number) => {
    owed = Math.min(owed + now - last, STEP_MS * MAX_STEPS_PER_FRAME);
    last = now;
    for (; owed >= STEP_MS; owed -= STEP_MS) Engine.update(engine, STEP_MS);
    draw();
    const isResting = !grab && pieces.every(({ body }) => body.speed + Math.abs(body.angularSpeed) < REST_SPEED);
    restFrames = isResting ? restFrames + 1 : 0;
    raf = isVisible && restFrames < REST_FRAMES ? requestAnimationFrame(tick) : 0;
  };
  const wake = () => {
    restFrames = 0;
    if (raf || !isVisible) return;
    last = performance.now();
    raf = requestAnimationFrame(tick);
  };

  const toLocal = (e: PointerEvent) => {
    const box = container.getBoundingClientRect();
    return { x: e.clientX - box.left, y: e.clientY - box.top };
  };

  // Force follows pointer speed, so approaching a link slowly leaves it still enough to click.
  const stir = (e: PointerEvent) => {
    if (e.pointerType !== "mouse" || grab) return;
    const { x, y } = toLocal(e);
    const speed = Math.min(Math.hypot(e.movementX, e.movementY), STIR_MAX_SPEED);
    if (speed < 3) return;
    onFirstTouch();
    for (const { body } of pieces) {
      const dx = body.position.x - x;
      const dy = body.position.y - y;
      const distance = Math.hypot(dx, dy) || 1;
      if (distance > STIR_RADIUS) continue;
      const push = (1 - distance / STIR_RADIUS) * speed * 0.16;
      Body.setVelocity(body, {
        x: body.velocity.x + (dx / distance) * push + e.movementX * 0.04,
        y: body.velocity.y + (dy / distance) * push * 0.6 - push * 0.7,
      });
      Body.setAngularVelocity(body, body.angularVelocity + Math.sign(dx) * push * 0.012);
    }
    wake();
  };

  const findPiece = (target: EventTarget | null) => {
    const el = (target as Element | null)?.closest<HTMLElement>("[data-piece]");
    return pieces.find((p) => p.el === el);
  };

  const onDown = (e: PointerEvent) => {
    const piece = findPiece(e.target);
    if (!piece || e.button !== 0) return;
    onFirstTouch();
    if (e.pointerType !== "mouse") return; // touch keeps scrolling the page; taps are handled on click
    const point = toLocal(e);
    const link = Link.create({
      pointA: point,
      bodyB: piece.body,
      pointB: { x: point.x - piece.body.position.x, y: point.y - piece.body.position.y },
      length: 0,
      stiffness: 0.14,
      damping: 0.08,
    });
    Composite.add(engine.world, link);
    grab = { link, pointerId: e.pointerId, startX: e.clientX, startY: e.clientY, isDrag: false };
    wake();
  };
  const onMove = (e: PointerEvent) => {
    if (!grab || e.pointerId !== grab.pointerId) return;
    grab.link.pointA = toLocal(e);
    if (Math.hypot(e.clientX - grab.startX, e.clientY - grab.startY) > CLICK_SLOP_PX) grab.isDrag = true;
    wake();
  };
  let shouldSwallowClick = false;
  const onUp = (e: PointerEvent) => {
    if (!grab || e.pointerId !== grab.pointerId) return;
    Composite.remove(engine.world, grab.link);
    shouldSwallowClick = grab.isDrag;
    grab = null;
    // The click, if any, fires before this timeout.
    setTimeout(() => (shouldSwallowClick = false), 0);
    wake();
  };
  const onClick = (e: MouseEvent) => {
    const piece = findPiece(e.target);
    if (!piece) return;
    if (shouldSwallowClick) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    if (piece.el.matches("a")) return;
    Body.setVelocity(piece.body, { x: (Math.random() - 0.5) * 6, y: -POP_SPEED });
    Body.setAngularVelocity(piece.body, (Math.random() - 0.5) * 0.3);
    wake();
  };

  const visibility = new IntersectionObserver(([entry]) => {
    isVisible = entry.isIntersecting;
    if (isVisible) wake();
  });
  visibility.observe(container);
  container.addEventListener("pointermove", stir, { passive: true });
  container.addEventListener("pointerdown", onDown);
  container.addEventListener("click", onClick, true);
  window.addEventListener("pointermove", onMove, { passive: true });
  window.addEventListener("pointerup", onUp);
  window.addEventListener("pointercancel", onUp);

  return () => {
    cancelAnimationFrame(raf);
    visibility.disconnect();
    container.removeEventListener("pointermove", stir);
    container.removeEventListener("pointerdown", onDown);
    container.removeEventListener("click", onClick, true);
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerup", onUp);
    window.removeEventListener("pointercancel", onUp);
    dispose();
  };
}
