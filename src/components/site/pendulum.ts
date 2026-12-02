import {
  Bodies,
  Composite,
  Constraint,
  type Body as MatterBody,
  type Composite as MatterComposite,
  type Constraint as MatterConstraint,
  type Mouse as MatterMouse,
} from "matter-js";

/**
 * Shared pendulum pieces — used by the footer Newton's cradle and the
 * hanging brand tile on the homepage (DigitalTrusties).
 *
 * A "bob" is a non-rotating circle body hung from a fixed point by a
 * constraint; the DOM element (`.footer-cradle__bob`) and an SVG string
 * line are synced to it every animation frame.
 */
export type PendulumBob = {
  body: MatterBody;
  constraint: MatterConstraint;
};

export function createPendulumBob(
  composite: MatterComposite,
  opts: {
    anchor: { x: number; y: number };
    /** Where the bob starts (defaults to hanging straight down at rest). */
    start?: { x: number; y: number };
    length: number;
    /** Radius of the collision circle. */
    radius: number;
    label?: string;
    restitution?: number;
    frictionAir?: number;
    /** 1 = rigid string; lower = elastic (used for the drop-in). */
    stiffness?: number;
    damping?: number;
  },
): PendulumBob {
  const {
    anchor,
    length,
    radius,
    start = { x: anchor.x, y: anchor.y + length },
  } = opts;
  const body = Bodies.circle(start.x, start.y, radius, {
    inertia: Infinity,
    restitution: opts.restitution ?? 1,
    friction: 0,
    frictionAir: opts.frictionAir ?? 0.0001,
    slop: radius * 0.02,
    label: opts.label,
  });
  const constraint = Constraint.create({
    pointA: { ...anchor },
    bodyB: body,
    stiffness: opts.stiffness ?? 1,
    damping: opts.damping ?? 0,
    length,
  });
  Composite.add(composite, [body, constraint]);
  return { body, constraint };
}

/** Matter's Mouse hijacks the wheel; drop that so page scroll (Lenis) keeps working. */
export function stripMouseWheel(mouse: MatterMouse) {
  // Matter Mouse types omit mousewheel; cast to reach it.
  const mouseWheel = (mouse as unknown as { mousewheel?: EventListener })
    .mousewheel;
  if (mouseWheel) {
    mouse.element.removeEventListener("mousewheel", mouseWheel);
    mouse.element.removeEventListener("DOMMouseScroll", mouseWheel);
  }
}

/**
 * Write a bob's position to its DOM element and string line.
 * `rotateDeg` adds a rotation to the element (the footer passes none).
 */
export function syncPendulumBob(
  { body, constraint }: PendulumBob,
  bob: HTMLElement | null,
  line: SVGLineElement | null,
  size: number,
  rotateDeg = 0,
) {
  if (bob) {
    bob.style.width = `${size}px`;
    bob.style.height = `${size}px`;
    bob.style.transform =
      `translate3d(${body.position.x - size / 2}px, ${body.position.y - size / 2}px, 0)` +
      (rotateDeg ? ` rotate(${rotateDeg}deg)` : "");
  }
  if (line) {
    line.setAttribute("x1", String(constraint.pointA.x));
    line.setAttribute("y1", String(constraint.pointA.y));
    line.setAttribute("x2", String(body.position.x));
    line.setAttribute("y2", String(body.position.y));
  }
}
