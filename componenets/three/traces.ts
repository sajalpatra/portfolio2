import * as THREE from "three";

export type Side = "right" | "left" | "top" | "bottom";
type Point = [x: number, z: number];

/** Turns "distance from the processor" and "position along its side" into x, z. */
const place = (side: Side, away: number, along: number): Point => {
  switch (side) {
    case "right":
      return [away, along];
    case "left":
      return [-away, along];
    case "top":
      return [along, -away];
    case "bottom":
      return [along, away];
  }
};

export type Bundle = {
  side: Side;
  /** Centre of the bundle where it leaves the processor. */
  from: number;
  /** Centre of the bundle where it ends. */
  to: number;
  /** How far from the board's centre it ends. */
  reach: number;
  lanes: number;
};

const START = 1.36;
const BEND = 1.78;
const GAP = 0.17;

/** Parallel traces with one 45 degree run, the way real boards are routed. */
export function routeBundle(bundle: Bundle): Point[][] {
  const { side, from, to, reach, lanes } = bundle;
  const shift = to - from;
  return Array.from({ length: lanes }, (_, i) => {
    const offset = (i - (lanes - 1) / 2) * GAP;
    const start = place(side, START, from + offset);
    const end = place(side, reach, to + offset);
    if (Math.abs(shift) < 0.01) return [start, end];
    // Outer lanes turn later, which keeps the spacing even around the bend.
    const bend = BEND - offset * Math.sign(shift) * Math.tan(Math.PI / 8);
    return [
      start,
      place(side, bend, from + offset),
      place(side, bend + Math.abs(shift), to + offset),
      end,
    ];
  });
}

const HALF_WIDTH = 0.12;

/** Flat ribbons along each path, with the distance travelled stored per vertex. */
export function buildRibbons(paths: Point[][]): THREE.BufferGeometry {
  const position: number[] = [];
  const along: number[] = [];
  const across: number[] = [];
  const total: number[] = [];
  const phase: number[] = [];
  const index: number[] = [];

  paths.forEach((path, p) => {
    const steps = path.slice(1).map(([x, z], i) => {
      const dx = x - path[i][0];
      const dz = z - path[i][1];
      const length = Math.hypot(dx, dz);
      return { dx: dx / length, dz: dz / length, length };
    });
    const pathLength = steps.reduce((sum, s) => sum + s.length, 0);
    const base = position.length / 3;
    let distance = 0;

    path.forEach(([x, z], i) => {
      const a = steps[Math.max(i - 1, 0)];
      const b = steps[Math.min(i, steps.length - 1)];
      // Mitre: the average normal, stretched so the width stays constant.
      let nx = -(a.dz + b.dz);
      let nz = a.dx + b.dx;
      const size = Math.hypot(nx, nz);
      nx /= size;
      nz /= size;
      const stretch = HALF_WIDTH / (nx * -a.dz + nz * a.dx);
      for (const side of [-1, 1]) {
        position.push(x + nx * stretch * side, 0, z + nz * stretch * side);
        along.push(distance);
        across.push(side);
        total.push(pathLength);
        phase.push((p * 0.618) % 1);
      }
      if (i < steps.length) {
        distance += steps[i].length;
        const v = base + i * 2;
        index.push(v, v + 1, v + 2, v + 1, v + 3, v + 2);
      }
    });
  });

  const geometry = new THREE.BufferGeometry();
  const add = (name: string, data: number[], size: number) =>
    geometry.setAttribute(name, new THREE.Float32BufferAttribute(data, size));
  add("position", position, 3);
  add("aAlong", along, 1);
  add("aAcross", across, 1);
  add("aTotal", total, 1);
  add("aPhase", phase, 1);
  geometry.setIndex(index);
  return geometry;
}

export const traceVertex = /* glsl */ `
  attribute float aAlong;
  attribute float aAcross;
  attribute float aTotal;
  attribute float aPhase;
  varying float vAlong;
  varying float vAcross;
  varying float vTotal;
  varying float vPhase;
  void main() {
    vAlong = aAlong;
    vAcross = aAcross;
    vTotal = aTotal;
    vPhase = aPhase;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const traceFragment = /* glsl */ `
  uniform float uTime;
  uniform float uReveal;
  uniform float uActive;
  uniform float uInward;
  uniform vec3 uTrace;
  uniform vec3 uPulse;
  varying float vAlong;
  varying float vAcross;
  varying float vTotal;
  varying float vPhase;

  void main() {
    if (vAlong / vTotal > uReveal) discard;
    float d = abs(vAcross);
    float core = 1.0 - smoothstep(0.2, 0.32, d);
    float halo = pow(1.0 - d, 2.5);

    // One pulse per lane, followed by a pause.
    float cycle = vTotal + 3.4;
    float head = mod(uTime * 2.6 + vPhase * cycle, cycle);
    float place = mix(vAlong, vTotal - vAlong, uInward);
    float behind = head - place;
    float pulse = behind > 0.0 ? exp(-behind * 2.0) : exp(behind * 14.0);

    float line = core * (0.42 + uActive * 0.4);
    float light = pulse * (core + halo * 0.75);
    vec3 color = uTrace * line + mix(uPulse, vec3(1.0), core * pulse * 0.45) * light;
    gl_FragColor = vec4(color, clamp(line + light, 0.0, 1.0));
    #include <colorspace_fragment>
  }
`;
