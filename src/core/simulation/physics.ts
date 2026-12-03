import p5 from "p5";
import type { ArenaShape } from "../../types/sketch";
import { Mover } from "./mover";
import { TangentEffect } from "./tangentEffect";

export const MAX_MOVERS = 10;

export function createSafeMover(
  p: p5,
  existingMovers: Mover[],
  arenaCenter: p5.Vector,
  arenaRadius: number,
  baseRadius: number,
  index = 0,
  arenaShape: ArenaShape = "circle",
): Mover {
  const maxSpawnDist = Math.max(0, arenaRadius - baseRadius * 1.7);
  let pos = arenaCenter.copy();

  for (let attempt = 0; attempt < 250; attempt++) {
    const candidate =
      arenaShape === "square"
        ? new p5.Vector(
            arenaCenter.x + p.random(-maxSpawnDist, maxSpawnDist),
            arenaCenter.y + p.random(-maxSpawnDist, maxSpawnDist),
          )
        : (() => {
            const angle = p.random(Math.PI * 2);
            const distFromCenter = p.random(0, maxSpawnDist);
            return new p5.Vector(
              arenaCenter.x + Math.cos(angle) * distFromCenter,
              arenaCenter.y + Math.sin(angle) * distFromCenter,
            );
          })();

    let overlapped = false;
    for (const other of existingMovers) {
      if (p5.Vector.dist(candidate, other.pos) < baseRadius * 2.5) {
        overlapped = true;
        break;
      }
    }

    if (!overlapped) {
      pos = candidate;
      break;
    }
  }

  const speedScale = arenaRadius / 290;
  const vel = p5.Vector.random2D().mult(p.random(2.3, 3.7) * speedScale);
  return new Mover(pos, vel, baseRadius, p.random(-1, 1), index);
}

export function resolveCircleCollision(
  a: Mover,
  b: Mover,
  arenaRadius: number,
  tangents: TangentEffect[],
): void {
  const diff = p5.Vector.sub(b.pos, a.pos);
  const d = diff.mag();
  const minDist = a.r + b.r;

  if (d <= 0.0001 || d >= minDist) {
    return;
  }

  const normal = diff.copy().div(d);
  const overlap = minDist - d;

  const overlapOffset = normal.copy().mult(overlap * 0.5);
  a.pos.sub(overlapOffset);
  b.pos.add(overlapOffset);

  const relVel = p5.Vector.sub(b.vel, a.vel);
  const velAlongNormal = relVel.dot(normal);

  if (velAlongNormal < 0) {
    const impulse = normal.copy().mult(velAlongNormal);
    a.vel.add(impulse);
    b.vel.sub(impulse);

    a.triggerImpact();
    b.triggerImpact();

    const contactPoint = p5.Vector.add(a.pos, normal.copy().mult(a.r));
    const tangentDir = new p5.Vector(-normal.y, normal.x);
    const impactSpeed = Math.abs(velAlongNormal);
    tangents.push(
      new TangentEffect(
        contactPoint,
        tangentDir,
        arenaRadius * 0.36,
        arenaRadius,
        "circle",
        impactSpeed,
      ),
    );
  }
}

export function resolveArenaCollision(
  mover: Mover,
  arenaCenter: p5.Vector,
  arenaRadius: number,
  tangents: TangentEffect[],
  arenaShape: ArenaShape = "circle",
): void {
  if (arenaShape === "square") {
    const minX = arenaCenter.x - arenaRadius;
    const maxX = arenaCenter.x + arenaRadius;
    const minY = arenaCenter.y - arenaRadius;
    const maxY = arenaCenter.y + arenaRadius;

    if (mover.pos.x - mover.r < minX) {
      mover.pos.x = minX + mover.r;
      if (mover.vel.x < 0) {
        const impactSpeed = Math.abs(mover.vel.x);
        mover.vel.x = -mover.vel.x;
        mover.triggerImpact();
        tangents.push(
          new TangentEffect(
            new p5.Vector(minX, mover.pos.y),
            new p5.Vector(0, 1),
            arenaRadius * 0.5,
            arenaRadius,
            "arena",
            impactSpeed,
          ),
        );
      }
    } else if (mover.pos.x + mover.r > maxX) {
      mover.pos.x = maxX - mover.r;
      if (mover.vel.x > 0) {
        const impactSpeed = Math.abs(mover.vel.x);
        mover.vel.x = -mover.vel.x;
        mover.triggerImpact();
        tangents.push(
          new TangentEffect(
            new p5.Vector(maxX, mover.pos.y),
            new p5.Vector(0, 1),
            arenaRadius * 0.5,
            arenaRadius,
            "arena",
            impactSpeed,
          ),
        );
      }
    }

    if (mover.pos.y - mover.r < minY) {
      mover.pos.y = minY + mover.r;
      if (mover.vel.y < 0) {
        const impactSpeed = Math.abs(mover.vel.y);
        mover.vel.y = -mover.vel.y;
        mover.triggerImpact();
        tangents.push(
          new TangentEffect(
            new p5.Vector(mover.pos.x, minY),
            new p5.Vector(1, 0),
            arenaRadius * 0.5,
            arenaRadius,
            "arena",
            impactSpeed,
          ),
        );
      }
    } else if (mover.pos.y + mover.r > maxY) {
      mover.pos.y = maxY - mover.r;
      if (mover.vel.y > 0) {
        const impactSpeed = Math.abs(mover.vel.y);
        mover.vel.y = -mover.vel.y;
        mover.triggerImpact();
        tangents.push(
          new TangentEffect(
            new p5.Vector(mover.pos.x, maxY),
            new p5.Vector(1, 0),
            arenaRadius * 0.5,
            arenaRadius,
            "arena",
            impactSpeed,
          ),
        );
      }
    }
    return;
  }

  const fromCenter = p5.Vector.sub(mover.pos, arenaCenter);
  const distFromCenter = fromCenter.mag();

  if (distFromCenter + mover.r < arenaRadius || distFromCenter <= 0.0001) {
    return;
  }

  const normal = fromCenter.copy().div(distFromCenter);

  mover.pos = p5.Vector.add(
    arenaCenter,
    normal.copy().mult(arenaRadius - mover.r),
  );

  const velAlongNormal = mover.vel.dot(normal);
  if (velAlongNormal > 0) {
    mover.vel.sub(normal.copy().mult(2 * velAlongNormal));
    mover.triggerImpact();

    const contactPoint = p5.Vector.add(
      arenaCenter,
      normal.copy().mult(arenaRadius),
    );
    const tangentDir = new p5.Vector(-normal.y, normal.x);
    tangents.push(
      new TangentEffect(
        contactPoint,
        tangentDir,
        arenaRadius * 0.5,
        arenaRadius,
        "arena",
        velAlongNormal,
      ),
    );
  }
}
