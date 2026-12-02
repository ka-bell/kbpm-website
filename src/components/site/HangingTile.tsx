"use client";

import {
  Body,
  Composite,
  Engine,
  Runner,
  type Engine as MatterEngine,
  type Runner as MatterRunner,
} from "matter-js";
import { useEffect, useRef } from "react";
import { createPendulumBob, syncPendulumBob, type PendulumBob } from "./pendulum";

/** P brand tile — same asset as the hero and footer tiles. */
const TILE_SRC = "/hero/tile-5.png";
/** Idle swing: target ±3° at a ~4s period. */
const IDLE_AMPLITUDE = (3 * Math.PI) / 180;
const IDLE_PERIOD_S = 4;

type Geometry = {
  size: number;
  /** String length to the top edge of the tile. */
  string: number;
  /** Resting tilt of the tile itself (design: −6° desktop, −8° mobile). */
  tilt: number;
};

function geometryFor(width: number, height: number): Geometry {
  if (width >= 1024) {
    // Shorter string on short laptop screens so the tile clears the copy.
    return { size: 130, string: Math.round(Math.min(150, Math.max(48, height * 0.15))), tilt: -6 };
  }
  if (width >= 768) return { size: 96, string: 64, tilt: -7 };
  return { size: 72, string: 46, tilt: -8 };
}

/**
 * Brand tile hanging from the top edge of its (relative) parent, on the
 * footer cradle's pendulum code. Anchor x comes from the `.dt-tile-anchor`
 * element the parent positions with CSS.
 *
 * - `active` false → hidden above the edge; true → drops in, overshoots once, settles.
 * - Idle: gentle ±3° swing. Hover / tap: small push.
 * - Reduced motion: static at rest.
 */
export function HangingTile({ active }: { active: boolean }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const anchorRef = useRef<HTMLDivElement>(null);
  const tileRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<SVGLineElement>(null);
  const activeRef = useRef(active);
  const dropRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    activeRef.current = active;
    if (active) dropRef.current?.();
  }, [active]);

  useEffect(() => {
    const root = rootRef.current;
    const anchorEl = anchorRef.current;
    const tile = tileRef.current;
    const line = lineRef.current;
    if (!root || !anchorEl || !tile || !line) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let engine: MatterEngine | null = null;
    let runner: MatterRunner | null = null;
    let bob: PendulumBob | null = null;
    let geo: Geometry = geometryFor(root.clientWidth, window.innerHeight);
    let length = 0;
    let raf = 0;
    let visible = false;
    let dropped = false;
    let settleTimer = 0;
    let lastSide = 0;
    let swingPeak = 0;

    const anchorX = () => anchorEl.offsetLeft;

    /** Draw the string to the tile's top edge and rotate the tile with it. */
    const render = () => {
      if (!bob) return;
      const { body, constraint } = bob;
      const dx = body.position.x - constraint.pointA.x;
      const dy = body.position.y - constraint.pointA.y;
      const theta = Math.atan2(dx, dy);
      const half = geo.size / 2;
      syncPendulumBob(bob, tile, null, geo.size, geo.tilt - (theta * 180) / Math.PI);
      line.setAttribute("x1", String(constraint.pointA.x));
      line.setAttribute("y1", String(constraint.pointA.y));
      line.setAttribute("x2", String(body.position.x - half * Math.sin(theta)));
      line.setAttribute("y2", String(body.position.y - half * Math.cos(theta)));
    };

    /**
     * Idle swing: at each pass through the bottom, steer the speed toward the
     * speed of a ±3° swing (pump when it has faded, brake when a push made it big).
     */
    const idle = () => {
      if (!bob || !dropped || !engine) return;
      const { body, constraint } = bob;
      const theta = Math.atan2(
        body.position.x - constraint.pointA.x,
        body.position.y - constraint.pointA.y,
      );
      swingPeak = Math.max(swingPeak, Math.abs(theta));
      const side = Math.sign(theta);
      if (side !== 0 && side !== lastSide) {
        if (lastSide !== 0) {
          // v_bottom = A·√(gL), in px per 16.67ms engine step.
          const target =
            IDLE_AMPLITUDE * Math.sqrt(engine.gravity.scale * length) * (1000 / 60);
          const dir = Math.sign(body.velocity.x) || 1;
          const speed = Math.abs(body.velocity.x);
          const next =
            swingPeak < IDLE_AMPLITUDE ? target : Math.max(target, speed * 0.8);
          Body.setVelocity(body, { x: dir * next, y: body.velocity.y });
        }
        lastSide = side;
        swingPeak = 0;
      }
    };

    const loop = () => {
      idle();
      render();
      raf = requestAnimationFrame(loop);
    };

    const build = () => {
      if (runner) Runner.stop(runner);
      if (engine) {
        Composite.clear(engine.world, false);
        Engine.clear(engine);
      }
      geo = geometryFor(root.clientWidth, window.innerHeight);
      length = geo.string + geo.size / 2;
      // Pendulum period T = 2π√(L/g) → pick g (px/ms²) for a ~4s idle swing.
      const g = (4 * Math.PI * Math.PI * length) / (IDLE_PERIOD_S * 1000) ** 2;
      engine = Engine.create({ gravity: { x: 0, y: 1, scale: g } });
      const anchor = { x: anchorX(), y: 0 };
      const hidden = { x: anchor.x, y: -geo.size };
      const showNow = reduced || dropped;
      bob = createPendulumBob(engine.world, {
        anchor,
        length,
        radius: geo.size / 2,
        label: "hanging-tile",
        frictionAir: 0.004,
        start: showNow
          ? { x: anchor.x + (reduced ? 0 : length * 0.03), y: anchor.y + length }
          : hidden,
        restitution: 0,
      });
      runner = Runner.create();
      render();
      if (!reduced && visible) Runner.run(runner, engine);
    };

    /** Drop in on an elastic string, overshoot once, then lock the string. */
    const drop = () => {
      if (reduced || dropped || !bob || !engine || !runner) return;
      dropped = true;
      const { body, constraint } = bob;
      constraint.stiffness = 0.012;
      constraint.damping = 0.06;
      Body.setPosition(body, { x: constraint.pointA.x + length * 0.04, y: -geo.size });
      Body.setVelocity(body, { x: 0, y: 14 });
      window.clearTimeout(settleTimer);
      settleTimer = window.setTimeout(() => {
        constraint.stiffness = 1;
        constraint.damping = 0;
      }, 1400);
      if (visible) Runner.run(runner, engine);
    };
    dropRef.current = drop;

    /** Hover / tap: a small push in the pointer's direction. */
    let lastPush = 0;
    const push = (dir: number) => {
      if (reduced || !bob || !engine || !dropped) return;
      const now = performance.now();
      if (now - lastPush < 400) return;
      lastPush = now;
      const { body } = bob;
      // ~3× the idle swing speed → a ~±9° swing that settles back to ±3°.
      const kick = 3 * IDLE_AMPLITUDE * Math.sqrt(engine!.gravity.scale * length) * (1000 / 60);
      Body.setVelocity(body, { x: body.velocity.x + dir * kick, y: body.velocity.y });
    };
    let lastX = 0;
    const onEnter = (e: PointerEvent) => {
      lastX = e.clientX;
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const dx = e.clientX - lastX;
      if (Math.abs(dx) > 2) push(Math.sign(dx));
      lastX = e.clientX;
    };
    const onDown = (e: PointerEvent) => {
      const r = tile.getBoundingClientRect();
      push(e.clientX < r.left + r.width / 2 ? 1 : -1);
    };
    tile.addEventListener("pointerenter", onEnter);
    tile.addEventListener("pointermove", onMove);
    tile.addEventListener("pointerdown", onDown);

    build();
    if (activeRef.current) drop();
    if (!reduced) raf = requestAnimationFrame(loop);

    let resizeTimer = 0;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(build, 180);
    };
    window.addEventListener("resize", onResize);

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry?.isIntersecting ?? false;
        if (!runner || !engine || reduced) return;
        if (visible) Runner.run(runner, engine);
        else Runner.stop(runner);
      },
      { threshold: 0 },
    );
    io.observe(root);

    return () => {
      dropRef.current = null;
      window.removeEventListener("resize", onResize);
      window.clearTimeout(resizeTimer);
      window.clearTimeout(settleTimer);
      tile.removeEventListener("pointerenter", onEnter);
      tile.removeEventListener("pointermove", onMove);
      tile.removeEventListener("pointerdown", onDown);
      io.disconnect();
      cancelAnimationFrame(raf);
      if (runner) Runner.stop(runner);
      if (engine) {
        Composite.clear(engine.world, false);
        Engine.clear(engine);
      }
    };
  }, []);

  return (
    <div ref={rootRef} className="dt-tile-layer pointer-events-none absolute inset-0 z-10" aria-hidden>
      <div ref={anchorRef} className="dt-tile-anchor absolute top-0 h-0 w-0" />
      <svg className="absolute inset-0 size-full overflow-visible">
        <line ref={lineRef} stroke="rgba(255,255,255,0.5)" strokeWidth="2" />
      </svg>
      <div
        ref={tileRef}
        className="footer-cradle__bob dt-tile pointer-events-auto absolute left-0 top-0 will-change-transform"
        style={{ width: 72, height: 72, transform: "translate3d(0,-200px,0)" }}
      >
        <img
          src={TILE_SRC}
          alt=""
          width={139}
          height={139}
          decoding="async"
          draggable={false}
          className="pointer-events-none size-full object-cover"
        />
      </div>
    </div>
  );
}
