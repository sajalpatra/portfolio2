"use client";
import { Environment, Lightformer, RoundedBox } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useReducedMotion } from "motion/react";
import {
  Component,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { ReactNode, RefObject } from "react";
import * as THREE from "three";
import {
  buildRibbons,
  routeBundle,
  traceFragment,
  traceVertex,
  type Bundle,
} from "./traces";

// The board is the same green in the light and the dark theme.
const GREEN = "#4fe0a3";
const GOLD = "#f0b95b";

type Module = { label: string; x: number; z: number; bundle: Bundle };

const modules: Module[] = [
  { label: "Next.js", x: 4.9, z: -2.4, bundle: { side: "right", from: -0.62, to: -2.4, reach: 4.12, lanes: 4 } },
  { label: "Node.js", x: 4.9, z: 2.4, bundle: { side: "right", from: 0.62, to: 2.4, reach: 4.12, lanes: 4 } },
  { label: "Python", x: -4.9, z: -2.4, bundle: { side: "left", from: -0.62, to: -2.4, reach: 4.12, lanes: 4 } },
  { label: "React Native", x: -4.9, z: 2.4, bundle: { side: "left", from: 0.62, to: 2.4, reach: 4.12, lanes: 4 } },
  { label: "AI / RAG", x: 0, z: -4.9, bundle: { side: "top", from: 0, to: 0, reach: 4.35, lanes: 5 } },
  { label: "PostgreSQL", x: 0, z: 4.9, bundle: { side: "bottom", from: 0, to: 0, reach: 4.35, lanes: 5 } },
];

const spareBundles: Bundle[] = [
  { side: "top", from: 0.95, to: 2.2, reach: 3.7, lanes: 3 },
  { side: "top", from: -0.95, to: -2.2, reach: 3.7, lanes: 3 },
  { side: "bottom", from: 0.95, to: 2.2, reach: 3.7, lanes: 3 },
  { side: "bottom", from: -0.95, to: -2.2, reach: 3.7, lanes: 3 },
];

type Shared = {
  still: boolean;
  /** Seconds since the scene appeared. */
  clock: RefObject<number>;
};

const ramp = (time: number, start: number, length: number) => {
  const t = THREE.MathUtils.clamp((time - start) / length, 0, 1);
  return 1 - Math.pow(1 - t, 3);
};

/* ----------------------------------- Labels ---------------------------------- */

type Line = { text: string; size: number; weight: number; y: number };

/** Text drawn to a texture with the site's own font. */
function Label({
  lines,
  width,
  height,
  color,
  y,
}: {
  lines: Line[];
  width: number;
  height: number;
  color: string;
  y: number;
}) {
  const invalidate = useThree((state) => state.invalidate);
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = Math.round((512 * height) / width);
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }, [width, height]);

  useEffect(() => {
    let cancelled = false;
    const draw = () => {
      if (cancelled) return;
      const canvas = texture.image as HTMLCanvasElement;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const family = getComputedStyle(document.body).fontFamily;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = color;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (const line of lines) {
        ctx.font = `${line.weight} ${line.size}px ${family}`;
        // Shrink long names to fit the chip.
        const fit = (canvas.width * 0.88) / ctx.measureText(line.text).width;
        if (fit < 1) {
          ctx.font = `${line.weight} ${line.size * fit}px ${family}`;
        }
        ctx.fillText(line.text, canvas.width / 2, canvas.height * line.y);
      }
      texture.needsUpdate = true;
      invalidate();
    };
    draw();
    document.fonts.ready.then(draw);
    return () => {
      cancelled = true;
    };
  }, [texture, lines, color, invalidate]);

  useEffect(() => () => texture.dispose(), [texture]);

  return (
    <mesh position-y={y} rotation-x={-Math.PI / 2}>
      <planeGeometry args={[width, height]} />
      <meshBasicMaterial map={texture} transparent depthWrite={false} />
    </mesh>
  );
}

/* ----------------------------------- Parts ----------------------------------- */

/** Many copies of one box in a single draw call. */
function Boxes({
  size,
  at,
  color,
  metalness = 0.2,
}: {
  size: [number, number, number];
  at: [x: number, y: number, z: number, turn?: number][];
  color: string;
  metalness?: number;
}) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    at.forEach(([x, y, z, turn = 0], i) => {
      dummy.position.set(x, y, z);
      dummy.rotation.y = turn;
      dummy.updateMatrix();
      mesh.current?.setMatrixAt(i, dummy.matrix);
    });
    if (mesh.current) mesh.current.instanceMatrix.needsUpdate = true;
  }, [at]);
  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, at.length]}>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} metalness={metalness} roughness={0.35} />
    </instancedMesh>
  );
}

function Traces({
  bundle,
  index,
  active,
  shared,
}: {
  bundle: Bundle;
  index: number;
  active: boolean;
  shared: Shared;
}) {
  const material = useRef<THREE.ShaderMaterial>(null);
  const geometry = useMemo(() => buildRibbons(routeBundle(bundle)), [bundle]);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 1.4 + index * 0.7 },
      uReveal: { value: 0 },
      uActive: { value: 0 },
      uInward: { value: index % 2 },
      uTrace: { value: new THREE.Color("#2f9e70") },
      uPulse: { value: new THREE.Color(index % 2 ? GOLD : GREEN) },
    }),
    [index],
  );

  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame((_, delta) => {
    const u = material.current?.uniforms;
    if (!u) return;
    if (shared.still) {
      u.uReveal.value = 1;
      return;
    }
    const dt = Math.min(delta, 1 / 30);
    u.uActive.value += ((active ? 1 : 0) - u.uActive.value) * (1 - Math.exp(-8 * dt));
    u.uTime.value += dt * (1 + u.uActive.value * 1.4);
    u.uReveal.value = ramp(shared.clock.current, 0.55, 1.3);
  });

  return (
    <mesh geometry={geometry} position-y={0.165} frustumCulled={false}>
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        vertexShader={traceVertex}
        fragmentShader={traceFragment}
        transparent
        depthWrite={false}
        side={THREE.DoubleSide}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
}

const moduleLegs: [number, number, number][] = [-0.55, -0.33, -0.11, 0.11, 0.33, 0.55].flatMap(
  (x): [number, number, number][] => [
    [x, 0.06, -0.68],
    [x, 0.06, 0.68],
  ],
);

function ModuleChip({
  module,
  index,
  active,
  onHover,
  shared,
}: {
  module: Module;
  index: number;
  active: boolean;
  onHover: (index: number | null) => void;
  shared: Shared;
}) {
  const group = useRef<THREE.Group>(null);
  const glow = useRef<THREE.MeshBasicMaterial>(null);
  const lift = useRef(0);
  const lines = useMemo<Line[]>(
    () => [{ text: module.label, size: 112, weight: 600, y: 0.5 }],
    [module.label],
  );

  useFrame((_, delta) => {
    if (!group.current || !glow.current) return;
    const time = shared.clock.current;
    const dt = Math.min(delta, 1 / 30);
    lift.current += ((active ? 1 : 0) - lift.current) * (1 - Math.exp(-10 * dt));
    const shown = shared.still ? 1 : ramp(time, 1.1 + index * 0.09, 0.6);
    group.current.position.y = 0.15 + lift.current * 0.45 + (1 - shown) * 1.6;
    group.current.scale.setScalar(Math.max(shown, 0.001));
    const beat = Math.pow(Math.max(0, Math.sin(time * 1.5 + index * 1.9)), 8);
    glow.current.opacity = shared.still
      ? 0.6
      : Math.max(0.35 + beat * 0.5, lift.current);
  });

  return (
    <group
      ref={group}
      position={[module.x, 0.15, module.z]}
      scale={shared.still ? 1 : 0.001}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHover(index);
      }}
      onPointerOut={() => onHover(null)}
    >
      <mesh position-y={0.025} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[1.94, 1.38]} />
        <meshBasicMaterial
          ref={glow}
          color={index % 2 ? GOLD : GREEN}
          transparent
          opacity={0.4}
        />
      </mesh>
      <Boxes size={[0.11, 0.1, 0.2]} at={moduleLegs} color="#d8c3a5" metalness={0.8} />
      <RoundedBox args={[1.84, 0.34, 1.26]} radius={0.06} position-y={0.2}>
        <meshLambertMaterial color="#13241d" />
      </RoundedBox>
      <Label lines={lines} width={1.74} height={0.7} color="#edf5f0" y={0.376} />
    </group>
  );
}

const processorPins: [number, number, number][] = Array.from({ length: 15 }, (_, i) => {
  const along = (i - 7) * 0.165;
  const pins: [number, number, number][] = [
    [along, 0.03, -1.36],
    [along, 0.03, 1.36],
    [-1.36, 0.03, along],
    [1.36, 0.03, along],
  ];
  return pins;
}).flat();

const processorText: Line[] = [
  { text: "SAJAL", size: 122, weight: 700, y: 0.45 },
  { text: "Full-stack developer", size: 37, weight: 500, y: 0.64 },
];

function Processor({ shared }: { shared: Shared }) {
  const group = useRef<THREE.Group>(null);
  useFrame(() => {
    if (!group.current) return;
    const shown = shared.still ? 1 : ramp(shared.clock.current, 0.1, 0.8);
    group.current.position.y = 0.15 + (1 - shown) * 3;
    group.current.rotation.y = (1 - shown) * 0.7;
  });
  return (
    <group ref={group} position-y={shared.still ? 0.15 : 3.15}>
      <Boxes size={[0.09, 0.08, 0.09]} at={processorPins} color="#e9c08d" metalness={0.85} />
      <RoundedBox args={[2.6, 0.24, 2.6]} radius={0.05} position-y={0.14}>
        <meshStandardMaterial color="#14503b" roughness={0.55} metalness={0.2} envMapIntensity={0.4} />
      </RoundedBox>
      <RoundedBox args={[2.06, 0.24, 2.06]} radius={0.09} smoothness={6} position-y={0.36}>
        <meshStandardMaterial color="#bccbc3" roughness={0.35} metalness={0.7} envMapIntensity={0.7} />
      </RoundedBox>
      <Label lines={processorText} width={1.96} height={1.96} color="#0a2118" y={0.486} />
    </group>
  );
}

/** Memory sticks, capacitors and small parts in the free corners. */
const memory: [number, number, number][] = [0, 0.42, 0.84].map((z) => [3.95, 0.42, -5.35 + z]);
const memoryChips: [number, number, number][] = memory.flatMap(([x, y, z]) =>
  [-0.96, -0.48, 0, 0.48, 0.96].map((dx): [number, number, number] => [x + dx, y + 0.04, z + 0.06]),
);
const smallParts: [number, number, number, number?][] = [
  ...[0, 1, 2, 3, 4, 5].flatMap((i): [number, number, number][] => [
    [-5.3 + i * 0.42, 0.2, 4.5],
    [-5.3 + i * 0.42, 0.2, 4.95],
    [2.95 + i * 0.42, 0.2, 5.35],
  ]),
  ...[0, 1, 2, 3].flatMap((i): [number, number, number, number][] => [
    [-5.4, 0.2, -0.65 + i * 0.42, Math.PI / 2],
    [5.4, 0.2, -0.65 + i * 0.42, Math.PI / 2],
  ]),
];
const capacitors: [number, number][] = [
  [-5.2, -5.2], [-4.5, -5.2], [-3.8, -5.2], [-5.2, -4.5], [-4.5, -4.5],
  [3.1, 4.45], [3.75, 4.45], [4.4, 4.45], [5.05, 4.45],
];

function BoardDetails() {
  return (
    <>
      <RoundedBox args={[12.4, 0.3, 12.4]} radius={0.14}>
        <meshLambertMaterial color="#0d3a2a" />
      </RoundedBox>
      <Boxes size={[2.7, 0.5, 0.09]} at={memory} color="#1a6044" />
      <Boxes size={[0.36, 0.28, 0.06]} at={memoryChips} color="#091510" />
      <Boxes size={[0.26, 0.1, 0.16]} at={smallParts} color="#7b9186" metalness={0.5} />
      {capacitors.map(([x, z]) => (
        <group key={`${x},${z}`} position={[x, 0.38, z]}>
          <mesh>
            <cylinderGeometry args={[0.2, 0.2, 0.46, 24]} />
            <meshStandardMaterial color="#223b30" roughness={0.4} metalness={0.4} />
          </mesh>
          <mesh position-y={0.235}>
            <cylinderGeometry args={[0.175, 0.175, 0.02, 24]} />
            <meshStandardMaterial color="#9db3a8" roughness={0.4} metalness={0.7} envMapIntensity={0.6} />
          </mesh>
        </group>
      ))}
      {spareBundles.flatMap((bundle) =>
        routeBundle(bundle).map((path) => {
          const [x, z] = path[path.length - 1];
          return (
            <mesh key={`${x},${z}`} position={[x, 0.17, z]} rotation-x={-Math.PI / 2}>
              <ringGeometry args={[0.03, 0.07, 20]} />
              <meshBasicMaterial color={GOLD} />
            </mesh>
          );
        }),
      )}
    </>
  );
}

/* ----------------------------------- Scene ----------------------------------- */

function Board({ pointer, still }: { pointer: RefObject<[number, number]>; still: boolean }) {
  const group = useRef<THREE.Group>(null);
  const clock = useRef(0);
  const [hovered, setHovered] = useState<number | null>(null);
  const { camera, size } = useThree();
  const shared = useMemo<Shared>(() => ({ still, clock }), [still]);

  // Keep the whole board in view. On wide screens the canvas also covers the
  // text, so the board is fitted into, and centred on, the right-hand part.
  useLayoutEffect(() => {
    const { width, height } = size;
    const beside = width >= 1024;
    const share = beside ? 0.6 : 1;
    const view = 2 * Math.tan(THREE.MathUtils.degToRad(14));
    const distance = Math.max(
      (beside ? 17 : 15.8) / (view * ((width * share) / height)),
      15.4 / view,
    );
    camera.position.set(0, 0.74, 0.72).normalize().multiplyScalar(distance);
    camera.lookAt(0, 0, 0);
    if (camera instanceof THREE.PerspectiveCamera) {
      const shift = beside ? width * 0.215 : 0;
      camera.setViewOffset(width, height, -shift, 0, width, height);
    }
    camera.updateProjectionMatrix();
  }, [camera, size]);

  useFrame((_, delta) => {
    const g = group.current;
    if (!g || still) return;
    const dt = Math.min(delta, 1 / 30);
    clock.current += dt;
    const follow = 1 - Math.exp(-3 * dt);
    const [px, py] = pointer.current;
    g.rotation.y += (-0.42 + px * 0.16 - g.rotation.y) * follow;
    g.rotation.x += (-py * 0.08 - g.rotation.x) * follow;
    g.position.y = Math.sin(clock.current * 0.8) * 0.12;
  });

  return (
    <group ref={group} rotation={[0, -0.42, 0]}>
      <BoardDetails />
      <Processor shared={shared} />
      {modules.map((module, i) => (
        <group key={module.label}>
          <Traces bundle={module.bundle} index={i} active={hovered === i} shared={shared} />
          <ModuleChip
            module={module}
            index={i}
            active={hovered === i}
            onHover={setHovered}
            shared={shared}
          />
        </group>
      ))}
      {spareBundles.map((bundle, i) => (
        <Traces key={i} bundle={bundle} index={i + modules.length} active={false} shared={shared} />
      ))}
    </group>
  );
}

/** If WebGL is missing or fails, the hero simply shows without the 3D layer. */
class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export default function CircuitBoard() {
  const wrapper = useRef<HTMLDivElement>(null);
  const pointer = useRef<[number, number]>([0, 0]);
  const [visible, setVisible] = useState(true);
  const still = useReducedMotion() ?? false;

  useEffect(() => {
    const el = wrapper.current;
    if (!el) return;
    const onMove = (e: PointerEvent) => {
      pointer.current = [
        (e.clientX / window.innerWidth) * 2 - 1,
        1 - (e.clientY / window.innerHeight) * 2,
      ];
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    // Stop rendering once the hero is off screen.
    const observer = new IntersectionObserver(([entry]) =>
      setVisible(entry.isIntersecting),
    );
    observer.observe(el);
    return () => {
      window.removeEventListener("pointermove", onMove);
      observer.disconnect();
    };
  }, []);

  return (
    <div ref={wrapper} aria-hidden="true" className="size-full">
      <SceneBoundary>
        <Canvas
          flat
          dpr={[1, 1.75]}
          camera={{ fov: 28, near: 1, far: 120 }}
          frameloop={still ? "demand" : visible ? "always" : "never"}
        >
          <ambientLight intensity={0.9} />
          <directionalLight position={[-5, 9, 4]} intensity={2.2} />
          <Environment resolution={128}>
            <Lightformer intensity={2.2} position={[0, 6, -4]} rotation-x={Math.PI / 2} scale={[10, 4, 1]} />
            <Lightformer intensity={1.4} position={[-7, 3, 2]} rotation-y={Math.PI / 2} scale={[8, 3, 1]} color="#8ff0c6" />
            <Lightformer intensity={1.2} position={[7, 3, 2]} rotation-y={-Math.PI / 2} scale={[8, 3, 1]} color="#f0b95b" />
          </Environment>
          <Board pointer={pointer} still={still} />
        </Canvas>
      </SceneBoundary>
    </div>
  );
}
