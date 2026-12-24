// Times in seconds, shared by both renderers and the interactive decorations.
export const opening = {
  length: 7.4,
  ribbonStart: 2.36,
  crown: 6.18,
  turns: 4.33 * 2 * Math.PI,
  phase: 1.17
};

export function ease(start, end, now) {
  const t = Math.max(0, Math.min(1, (now - start) / (end - start)));
  return t * t * (3 - 2 * t);
}

// The comet and every strand of the gold garland follow the same 3D curve.
export function garland(t) {
  const angle = opening.turns * t + opening.phase;
  return {
    angle,
    radius: .013 + .373 * t + .016 * Math.cos(angle * 2.1) * t,
    y: .46 - t * .865 + .024 * Math.sin(1.9 * angle) * t
  };
}
