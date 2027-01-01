"use client";

import { OrbitControls, RoundedBox } from "@react-three/drei";
import {
  Canvas,
  useFrame,
  useThree,
  type RootState,
  type ThreeEvent,
} from "@react-three/fiber";
import {
  Box,
  Check,
  Crosshair,
  Info,
  Layers,
  Minus,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from "lucide-react";
import {
  Component,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentRef,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";
import * as THREE from "three";
import { cn } from "@/lib/utils";
import {
  BAY_COUNT,
  BOARD_HEIGHT,
  BOARD_WIDTH,
  FINISHES,
  FINISH_MAP,
  MODULE_DEPTH,
  MODULE_HEIGHT,
  MODULE_MAP,
  MODULE_SPECS,
  STARTER_LAYOUT,
  UNIT_PITCH,
  bayNumber,
  findFreeStart,
  fitsAt,
  getOccupiedBays,
  getUsedWays,
  getValidStarts,
  moduleX,
  slotX,
  spanWidth,
  type Finish,
  type FinishId,
  type ModuleKind,
  type ModuleSpec,
  type PlacedModule,
} from "./configurator-layout";

type ViewMode = "3d" | "schematic";

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return reduced;
}

let webglSupport: boolean | undefined;

function supportsWebGL() {
  if (webglSupport !== undefined) return webglSupport;
  if (typeof document === "undefined") return false;
  try {
    const probe = document.createElement("canvas");
    webglSupport = Boolean(probe.getContext("webgl2") ?? probe.getContext("webgl"));
  } catch {
    webglSupport = false;
  }
  return webglSupport;
}

class CanvasErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode; onError: () => void },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function TerminalStrip({ width, y }: { width: number; y: number }) {
  return (
    <group position={[0, y, 0.295]}>
      <RoundedBox args={[width * 0.72, 0.25, 0.07]} radius={0.025} smoothness={2}>
        <meshStandardMaterial color="#1d3048" roughness={0.52} metalness={0.25} />
      </RoundedBox>
      {[-width * 0.18, width * 0.18].map((x) => (
        <mesh key={x} position={[x, 0, 0.045]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.036, 0.036, 0.03, 14]} />
          <meshStandardMaterial color="#c7d3e0" roughness={0.28} metalness={0.8} />
        </mesh>
      ))}
    </group>
  );
}

function DeviceFace({ spec, width }: { spec: ModuleSpec; width: number }) {
  switch (spec.kind) {
    case "breaker":
      return (
        <group>
          <mesh position={[0, 0.45, 0.293]}>
            <boxGeometry args={[width * 0.56, 0.075, 0.02]} />
            <meshBasicMaterial color={spec.accent} />
          </mesh>
          <RoundedBox args={[width * 0.76, 0.64, 0.07]} radius={0.035} smoothness={3} position={[0, 0.04, 0.3]}>
            <meshStandardMaterial color="#dfe8f1" roughness={0.42} metalness={0.08} />
          </RoundedBox>
          <RoundedBox args={[width * 0.34, 0.3, 0.14]} radius={0.035} smoothness={3} position={[0, 0.09, 0.4]} rotation={[-0.32, 0, 0]}>
            <meshStandardMaterial color={spec.accent} roughness={0.3} metalness={0.1} />
          </RoundedBox>
          <mesh position={[0, 0.105, 0.475]} rotation={[-0.32, 0, 0]}>
            <boxGeometry args={[width * 0.16, 0.028, 0.012]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
          {[-width * 0.2, width * 0.2].map((x) => (
            <mesh key={x} position={[x, -0.47, 0.295]}>
              <boxGeometry args={[0.075, 0.04, 0.015]} />
              <meshBasicMaterial color="#8fa3b8" />
            </mesh>
          ))}
        </group>
      );
    case "rcd":
      return (
        <group>
          <mesh position={[0, 0.45, 0.293]}>
            <boxGeometry args={[width * 0.56, 0.075, 0.02]} />
            <meshBasicMaterial color={spec.accent} />
          </mesh>
          <RoundedBox args={[width * 0.86, 0.92, 0.055]} radius={0.04} smoothness={3} position={[0, -0.03, 0.3]}>
            <meshStandardMaterial color="#e8eff7" roughness={0.4} metalness={0.06} />
          </RoundedBox>
          <RoundedBox args={[width * 0.54, 0.27, 0.12]} radius={0.04} smoothness={3} position={[-width * 0.06, -0.12, 0.37]} rotation={[-0.2, 0, 0]}>
            <meshStandardMaterial color={spec.accent} roughness={0.28} metalness={0.1} />
          </RoundedBox>
          <mesh position={[-width * 0.06, -0.1, 0.44]} rotation={[-0.2, 0, 0]}>
            <boxGeometry args={[width * 0.25, 0.026, 0.012]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
          <mesh position={[width * 0.29, 0.16, 0.34]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.085, 0.085, 0.07, 20]} />
            <meshStandardMaterial color="#8798aa" roughness={0.32} metalness={0.55} />
          </mesh>
          <mesh position={[-width * 0.3, 0.16, 0.335]}>
            <circleGeometry args={[0.045, 20]} />
            <meshBasicMaterial color="#65d98b" toneMapped={false} />
          </mesh>
        </group>
      );
    case "spd":
      return (
        <group>
          <mesh position={[0, 0.45, 0.293]}>
            <boxGeometry args={[width * 0.56, 0.075, 0.02]} />
            <meshBasicMaterial color={spec.accent} />
          </mesh>
          {[-width * 0.21, width * 0.21].map((x) => (
            <group key={x} position={[x, -0.05, 0.32]}>
              <RoundedBox args={[width * 0.36, 0.94, 0.08]} radius={0.035} smoothness={3}>
                <meshStandardMaterial color="#dbe7f3" roughness={0.36} metalness={0.08} />
              </RoundedBox>
              <mesh position={[0, 0.24, 0.045]}>
                <boxGeometry args={[width * 0.23, 0.055, 0.02]} />
                <meshBasicMaterial color="#183250" />
              </mesh>
              <mesh position={[0, -0.14, 0.046]}>
                <boxGeometry args={[width * 0.14, 0.13, 0.02]} />
                <meshBasicMaterial color="#c7f36b" toneMapped={false} />
              </mesh>
              <mesh position={[0, -0.36, 0.046]}>
                <boxGeometry args={[width * 0.24, 0.025, 0.02]} />
                <meshBasicMaterial color="#8396aa" />
              </mesh>
            </group>
          ))}
        </group>
      );
    case "indicator":
      return (
        <group>
          <RoundedBox args={[width * 0.74, 0.88, 0.055]} radius={0.04} smoothness={3} position={[0, -0.03, 0.3]}>
            <meshStandardMaterial color="#e5edf6" roughness={0.4} metalness={0.06} />
          </RoundedBox>
          <mesh position={[0, 0.2, 0.335]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.155, 0.155, 0.04, 28]} />
            <meshStandardMaterial color="#243c57" roughness={0.34} metalness={0.5} />
          </mesh>
          <mesh position={[0, 0.2, 0.36]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.11, 0.11, 0.045, 28]} />
            <meshStandardMaterial color="#59e4ef" emissive="#52d9e8" emissiveIntensity={1.6} roughness={0.2} toneMapped={false} />
          </mesh>
          {[-0.17, -0.27].map((y, index) => (
            <mesh key={y} position={[0, y, 0.332]}>
              <boxGeometry args={[width * (index === 0 ? 0.42 : 0.26), 0.035, 0.012]} />
              <meshBasicMaterial color={index === 0 ? "#246bfd" : "#94a6b8"} />
            </mesh>
          ))}
        </group>
      );
    case "blank":
      return (
        <group>
          <RoundedBox args={[width * 0.8, 1.42, 0.055]} radius={0.04} smoothness={3} position={[0, -0.03, 0.3]}>
            <meshStandardMaterial color="#e4ebf2" roughness={0.5} metalness={0.05} />
          </RoundedBox>
          {[-0.55, 0.55].map((y) => (
            <mesh key={y} position={[0, y, 0.337]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.052, 0.052, 0.03, 20]} />
              <meshStandardMaterial color="#8fa2b5" roughness={0.34} metalness={0.6} />
            </mesh>
          ))}
          {[-0.12, 0, 0.12].map((y) => (
            <mesh key={y} position={[0, y, 0.332]}>
              <boxGeometry args={[width * 0.38, 0.022, 0.012]} />
              <meshBasicMaterial color="#b3c2d1" />
            </mesh>
          ))}
        </group>
      );
    default:
      return null;
  }
}

function DeviceModel({
  placed,
  selected,
  onSelect,
}: {
  placed: PlacedModule;
  selected: boolean;
  onSelect: (id: string) => void;
}) {
  const spec = MODULE_MAP[placed.kind];
  const width = spanWidth(spec.ways);

  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    if (event.delta > 4) return;
    event.stopPropagation();
    onSelect(placed.id);
  };

  return (
    <group
      position={[moduleX(placed.slot, spec.ways), 0.14, 0.58]}
      onClick={handleClick}
      onPointerOver={(event) => {
        event.stopPropagation();
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        document.body.style.cursor = "auto";
      }}
    >
      <RoundedBox
        args={[width, MODULE_HEIGHT, MODULE_DEPTH]}
        radius={0.045}
        smoothness={3}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color={spec.face} roughness={0.4} metalness={0.12} />
      </RoundedBox>
      <TerminalStrip width={width} y={0.665} />
      <TerminalStrip width={width} y={-0.735} />
      <DeviceFace spec={spec} width={width} />
      {selected ? (
        <group>
          <mesh position={[0, MODULE_HEIGHT / 2 + 0.035, 0.02]}>
            <boxGeometry args={[width + 0.03, 0.04, MODULE_DEPTH + 0.03]} />
            <meshBasicMaterial color="#52d9e8" toneMapped={false} />
          </mesh>
          <mesh position={[0, -MODULE_HEIGHT / 2 - 0.035, 0.02]}>
            <boxGeometry args={[width + 0.03, 0.04, MODULE_DEPTH + 0.03]} />
            <meshBasicMaterial color="#52d9e8" toneMapped={false} />
          </mesh>
          <mesh position={[-width / 2 - 0.015, 0, 0.02]}>
            <boxGeometry args={[0.04, MODULE_HEIGHT + 0.03, MODULE_DEPTH + 0.03]} />
            <meshBasicMaterial color="#52d9e8" toneMapped={false} />
          </mesh>
          <mesh position={[width / 2 + 0.015, 0, 0.02]}>
            <boxGeometry args={[0.04, MODULE_HEIGHT + 0.03, MODULE_DEPTH + 0.03]} />
            <meshBasicMaterial color="#52d9e8" toneMapped={false} />
          </mesh>
        </group>
      ) : null}
    </group>
  );
}

const ignoreRaycast = () => null;

function Slot({
  index,
  highlighted,
  armed,
  width,
  onSlotClick,
}: {
  index: number;
  highlighted: boolean;
  armed: number | null;
  width: number;
  onSlotClick: (slot: number) => void;
}) {
  const x = slotX(index);

  return (
    <group position={[x, 0.14, 0]}>
      {highlighted ? (
        <mesh position={[0, 0, 0.32]}>
          <planeGeometry args={[width - 0.04, 1.86]} />
          <meshBasicMaterial color="#246bfd" transparent opacity={0.2} depthWrite={false} toneMapped={false} />
        </mesh>
      ) : null}
      <mesh position={[0, 0, 0.22]}>
        <boxGeometry args={[0.3, 0.08, 0.04]} />
        <meshStandardMaterial color="#6f8297" roughness={0.42} metalness={0.55} />
      </mesh>
      <mesh position={[0, -1.86, 0.22]}>
        <boxGeometry args={[0.3, 0.08, 0.04]} />
        <meshStandardMaterial color="#6f8297" roughness={0.42} metalness={0.55} />
      </mesh>
      <mesh
        onClick={(event) => {
          if (event.delta > 4) return;
          event.stopPropagation();
          onSlotClick(index);
        }}
        onPointerOver={(event) => {
          if (armed === null) return;
          event.stopPropagation();
          document.body.style.cursor = "crosshair";
        }}
        onPointerOut={() => {
          document.body.style.cursor = "auto";
        }}
      >
        <boxGeometry args={[UNIT_PITCH, 2.08, 0.42]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  );
}

function PanelBoard({
  modules,
  finish,
  coverOpen,
  selectedId,
  armedSpec,
  reducedMotion,
  onModuleSelect,
  onSlotClick,
}: {
  modules: PlacedModule[];
  finish: Finish;
  coverOpen: boolean;
  selectedId: string | null;
  armedSpec: ModuleSpec | null;
  reducedMotion: boolean;
  onModuleSelect: (id: string) => void;
  onSlotClick: (slot: number) => void;
}) {
  const coverRef = useRef<THREE.Group>(null);
  const coverProgress = useRef(coverOpen ? 1 : 0);
  const sortedModules = useMemo(() => [...modules].sort((a, b) => a.slot - b.slot), [modules]);

  const occupied = useMemo(() => getOccupiedBays(modules), [modules]);
  const validStarts = useMemo(
    () => (armedSpec ? getValidStarts(modules, armedSpec.ways) : new Set<number>()),
    [armedSpec, modules],
  );

  useFrame((_, delta) => {
    const target = coverOpen ? 1 : 0;
    if (reducedMotion) {
      coverProgress.current = target;
    } else {
      coverProgress.current = THREE.MathUtils.damp(coverProgress.current, target, 5, delta);
    }
    if (coverRef.current) {
      const eased = 1 - Math.pow(1 - coverProgress.current, 3);
      coverRef.current.rotation.x = -eased * 1.62;
    }
  });

  return (
    <group>
      <RoundedBox
        args={[BOARD_WIDTH, BOARD_HEIGHT, 0.3]}
        radius={0.18}
        smoothness={4}
        position={[0, 0, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color={finish.body} roughness={0.46} metalness={0.22} />
      </RoundedBox>

      <RoundedBox
        args={[9.02, 4.22, 0.1]}
        radius={0.13}
        smoothness={3}
        position={[0, 0, 0.18]}
        receiveShadow
      >
        <meshStandardMaterial color="#e8eef4" roughness={0.55} metalness={0.08} />
      </RoundedBox>

      {[
        [-4.34, 2.01],
        [4.34, 2.01],
        [-4.34, -2.01],
        [4.34, -2.01],
      ].map(([x, y]) => (
        <mesh key={`${x}-${y}`} position={[x, y, 0.235]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.075, 0.075, 0.035, 6]} />
          <meshStandardMaterial color="#8b9daf" roughness={0.3} metalness={0.8} />
        </mesh>
      ))}

      <mesh position={[0, 0.14, 0.265]} castShadow receiveShadow>
        <boxGeometry args={[8.86, 0.36, 0.09]} />
        <meshStandardMaterial color="#aab8c7" roughness={0.28} metalness={0.86} />
      </mesh>
      {Array.from({ length: 26 }, (_, index) => (
        <mesh key={index} position={[-4.2 + index * 0.336, 0.14, 0.315]}>
          <boxGeometry args={[0.16, 0.085, 0.014]} />
          <meshStandardMaterial color="#728397" roughness={0.5} metalness={0.5} />
        </mesh>
      ))}

      <group position={[-3.38, 1.7, 0.235]}>
        <RoundedBox args={[2.22, 0.26, 0.035]} radius={0.04} smoothness={2}>
          <meshStandardMaterial color="#17304d" roughness={0.5} metalness={0.25} />
        </RoundedBox>
        {[-0.82, -0.62, -0.4, -0.26].map((x, index) => (
          <mesh key={x} position={[x, 0, 0.022]}>
            <boxGeometry args={[index === 0 ? 0.16 : 0.13, 0.035, 0.01]} />
            <meshBasicMaterial color={index === 0 ? "#52d9e8" : "#dce8f3"} />
          </mesh>
        ))}
      </group>

      <group position={[3.4, 1.7, 0.235]}>
        {[0, 1, 2, 3].map((column) =>
          [0, 1, 2].map((row) => (
            <mesh key={`${column}-${row}`} position={[column * 0.13, (row - 1) * 0.085, 0]}>
              <boxGeometry args={[0.085, 0.052, 0.02]} />
              <meshBasicMaterial color={column === 0 && row === 1 ? "#52d9e8" : "#8aa0b7"} />
            </mesh>
          )),
        )}
      </group>

      <group position={[0, -1.7, 0.235]}>
        {Array.from({ length: 10 }, (_, index) => (
          <mesh key={index} position={[-3.85 + index * 0.28, 0, 0]}>
            <boxGeometry args={[0.14, 0.035, 0.014]} />
            <meshBasicMaterial color="#9bb0c4" />
          </mesh>
        ))}
      </group>

      {Array.from({ length: BAY_COUNT }, (_, index) => {
        const highlighted =
          Boolean(armedSpec) &&
          validStarts.has(index) &&
          Array.from({ length: armedSpec?.ways ?? 1 }, (__, offset) => !occupied[index + offset]).every(Boolean);
        return (
          <Slot
            key={index}
            index={index}
            highlighted={highlighted}
            armed={armedSpec ? armedSpec.ways : null}
            width={spanWidth(armedSpec?.ways ?? 1)}
            onSlotClick={onSlotClick}
          />
        );
      })}

      {sortedModules.map((placed) => (
        <DeviceModel
          key={placed.id}
          placed={placed}
          selected={selectedId === placed.id}
          onSelect={onModuleSelect}
        />
      ))}

      <group ref={coverRef} position={[0, 2.36, 0.91]}>
        <RoundedBox
          args={[9.16, 4.54, 0.055]}
          radius={0.12}
          smoothness={3}
          position={[0, -2.27, 0]}
          raycast={ignoreRaycast}
        >
          <meshPhysicalMaterial
            color="#cfe6fa"
            transparent
            opacity={0.17}
            roughness={0.06}
            metalness={0.05}
            clearcoat={1}
            clearcoatRoughness={0.06}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </RoundedBox>
        <RoundedBox args={[9.16, 0.075, 0.1]} radius={0.03} smoothness={2} position={[0, -0.035, 0]} raycast={ignoreRaycast}>
          <meshStandardMaterial color={finish.edge} roughness={0.3} metalness={0.25} />
        </RoundedBox>
        <RoundedBox args={[9.16, 0.075, 0.1]} radius={0.03} smoothness={2} position={[0, -4.505, 0]} raycast={ignoreRaycast}>
          <meshStandardMaterial color={finish.edge} roughness={0.3} metalness={0.25} />
        </RoundedBox>
        <RoundedBox args={[0.075, 4.54, 0.1]} radius={0.03} smoothness={2} position={[-4.54, -2.27, 0]} raycast={ignoreRaycast}>
          <meshStandardMaterial color={finish.edge} roughness={0.3} metalness={0.25} />
        </RoundedBox>
        <RoundedBox args={[0.075, 4.54, 0.1]} radius={0.03} smoothness={2} position={[4.54, -2.27, 0]} raycast={ignoreRaycast}>
          <meshStandardMaterial color={finish.edge} roughness={0.3} metalness={0.25} />
        </RoundedBox>
        <RoundedBox args={[0.92, 0.18, 0.13]} radius={0.06} smoothness={3} position={[0, -4.16, 0.09]} raycast={ignoreRaycast}>
          <meshStandardMaterial color="#eef3f8" roughness={0.3} metalness={0.2} />
        </RoundedBox>
        {[-3.5, 3.5].map((x) => (
          <mesh key={x} position={[x, 0.01, 0.08]} rotation={[0, 0, Math.PI / 2]} raycast={ignoreRaycast}>
            <cylinderGeometry args={[0.13, 0.13, 0.6, 18]} />
            <meshStandardMaterial color="#7c8fa3" roughness={0.3} metalness={0.75} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function CameraFit({
  controlsRef,
  zoom,
  resetNonce,
}: {
  controlsRef: React.RefObject<ComponentRef<typeof OrbitControls> | null>;
  zoom: number;
  resetNonce: number;
}) {
  const { camera, size } = useThree();
  const lastReset = useRef(-1);
  const lastSize = useRef("");
  const lastZoom = useRef(zoom);

  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;

    const aspect = Math.max(size.width / Math.max(size.height, 1), 0.5);
    const halfFov = THREE.MathUtils.degToRad(36) / 2;
    const distanceForHeight = 3.3 / Math.tan(halfFov);
    const distanceForWidth = 5.45 / (Math.tan(halfFov) * aspect);
    const distance = (Math.max(distanceForHeight, distanceForWidth) * 1.07) / zoom;
    const target = controls.target;
    const sizeKey = `${size.width}x${size.height}`;
    const isReset = resetNonce !== lastReset.current;
    const sizeChanged = sizeKey !== lastSize.current;
    const zoomChanged = zoom !== lastZoom.current;

    if (isReset) {
      lastReset.current = resetNonce;
      target.set(0, 0, 0.15);
      camera.position
        .copy(target)
        .add(new THREE.Vector3(0.46, 0.3, 1).normalize().multiplyScalar(distance));
    } else if (sizeChanged || zoomChanged) {
      const offset = camera.position.clone().sub(target);
      if (offset.lengthSq() < 0.01) offset.set(0.46, 0.3, 1);
      offset.setLength(distance);
      camera.position.copy(target).add(offset);
    }

    lastSize.current = sizeKey;
    lastZoom.current = zoom;
    controls.update();
  }, [camera, controlsRef, resetNonce, size.height, size.width, zoom]);

  return null;
}

function Workbench({
  modules,
  finish,
  coverOpen,
  selectedId,
  armedSpec,
  zoom,
  resetNonce,
  reducedMotion,
  onModuleSelect,
  onSlotClick,
}: {
  modules: PlacedModule[];
  finish: Finish;
  coverOpen: boolean;
  selectedId: string | null;
  armedSpec: ModuleSpec | null;
  zoom: number;
  resetNonce: number;
  reducedMotion: boolean;
  onModuleSelect: (id: string) => void;
  onSlotClick: (slot: number) => void;
}) {
  const controlsRef = useRef<ComponentRef<typeof OrbitControls>>(null);

  return (
    <>
      <color attach="background" args={["#e8eef5"]} />
      <fog attach="fog" args={["#e8eef5", 16, 30]} />
      <ambientLight intensity={1.15} />
      <hemisphereLight args={["#ffffff", "#b6c7d8", 1.15]} />
      <directionalLight
        position={[5.5, 8, 7]}
        intensity={2.5}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-7}
        shadow-camera-right={7}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
        shadow-bias={-0.0005}
      />
      <pointLight position={[-6, 2, 5]} intensity={20} color="#52d9e8" distance={16} />
      <pointLight position={[6, -2, 4]} intensity={12} color="#246bfd" distance={14} />

      <PanelBoard
        modules={modules}
        finish={finish}
        coverOpen={coverOpen}
        selectedId={selectedId}
        armedSpec={armedSpec}
        reducedMotion={reducedMotion}
        onModuleSelect={onModuleSelect}
        onSlotClick={onSlotClick}
      />

      <mesh position={[0, -2.86, -0.35]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[40, 40]} />
        <meshStandardMaterial color="#e8eef5" roughness={0.95} metalness={0} />
      </mesh>

      <OrbitControls
        ref={controlsRef}
        makeDefault
        enablePan={false}
        enableDamping={!reducedMotion}
        dampingFactor={0.08}
        rotateSpeed={0.65}
        zoomSpeed={0.7}
        minDistance={5}
        maxDistance={24}
        minPolarAngle={0.6}
        maxPolarAngle={Math.PI / 2 - 0.04}
        minAzimuthAngle={-1.15}
        maxAzimuthAngle={1.15}
        target={[0, 0, 0.15]}
      />
      <CameraFit controlsRef={controlsRef} zoom={zoom} resetNonce={resetNonce} />
    </>
  );
}

function ModuleSwatch({ kind }: { kind: ModuleKind }) {
  const swatchClasses: Record<ModuleKind, string> = {
    breaker: "bg-volt",
    rcd: "bg-aqua",
    spd: "bg-ink",
    indicator: "bg-lime",
    blank: "bg-slate-300",
  };
  return (
    <span
      aria-hidden="true"
      className="relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-line bg-slate-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)]"
    >
      <span className={cn("absolute inset-x-2 top-2 h-1.5 rounded-full", swatchClasses[kind])} />
      <span className="mt-1 grid w-6 grid-cols-2 gap-0.5">
        <span className="h-4 rounded-[3px] bg-white shadow-[0_0_0_1px_rgba(23,43,70,0.1)]" />
        <span className="h-4 rounded-[3px] bg-white shadow-[0_0_0_1px_rgba(23,43,70,0.1)]" />
        <span className="h-1 rounded-full bg-slate-300" />
        <span className="h-1 rounded-full bg-slate-300" />
      </span>
    </span>
  );
}

function SchematicPanel({
  modules,
  finish,
  selectedId,
  armedSpec,
  onModuleSelect,
  onSlotClick,
}: {
  modules: PlacedModule[];
  finish: Finish;
  selectedId: string | null;
  armedSpec: ModuleSpec | null;
  onModuleSelect: (id: string) => void;
  onSlotClick: (slot: number) => void;
}) {
  const sortedModules = useMemo(() => [...modules].sort((a, b) => a.slot - b.slot), [modules]);
  const occupied = useMemo(() => getOccupiedBays(modules), [modules]);

  return (
    <div className="relative flex size-full items-center justify-center overflow-hidden bg-[#e8eef5] p-4 sm:p-8">
      <div className="blueprint-grid-light pointer-events-none absolute inset-0 opacity-80" aria-hidden="true" />
      <div className="relative w-full max-w-[780px]">
        <div className="mb-3 flex items-center justify-between gap-3 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="size-1.5 rounded-full bg-volt" aria-hidden="true" />
            Schematic preview
          </span>
          <span>Not to scale · no wiring</span>
        </div>

        <div
          role="region"
          aria-label="Scrollable schematic panel"
          tabIndex={0}
          className="overflow-x-auto rounded-[26px] pb-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-volt"
        >
          <div
            className="min-w-[680px] rounded-[26px] border p-3 shadow-[0_24px_60px_-32px_rgba(14,34,56,0.55)] sm:p-5"
            style={{ backgroundColor: finish.body, borderColor: finish.edge }}
          >
            <div className="rounded-2xl border border-slate-300/80 bg-[#e8eef4] p-3 shadow-[inset_0_2px_8px_rgba(14,34,56,0.1)] sm:p-5">
              <div className="mb-3 flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2 font-mono text-[9px] font-semibold uppercase tracking-[0.12em] text-slate-600">
                  <span className="h-1.5 w-5 rounded-full bg-slate-400" aria-hidden="true" />
                  DIN rail 35 mm
                </span>
                <span className="rounded-md bg-ink px-2 py-1 font-mono text-[8.5px] font-semibold uppercase tracking-[0.08em] text-white">
                  VX-12 / Demo
                </span>
              </div>

              <div className="relative rounded-xl border border-slate-300/80 bg-slate-200/70 px-1 py-1.5 sm:px-2 sm:py-2">
                <div
                  aria-hidden="true"
                  className="absolute inset-x-2 top-1/2 h-4 -translate-y-1/2 rounded-sm border-y border-slate-400/70 bg-[repeating-linear-gradient(90deg,#c3cedb_0,#c3cedb_10px,#98a9bc_10px,#98a9bc_14px)] opacity-70"
                />
                <ul
                  className="relative grid h-[178px] grid-cols-12 gap-1 sm:h-[206px]"
                  aria-label="Panel bays"
                >
                  {sortedModules.map((placed) => {
                    const spec = MODULE_MAP[placed.kind];
                    const selected = selectedId === placed.id;
                    const isDark = placed.kind === "spd";
                    return (
                      <li
                        key={placed.id}
                        className="row-start-1"
                        style={{ gridColumn: `${placed.slot + 1} / span ${spec.ways}` }}
                      >
                        <button
                          type="button"
                          aria-pressed={selected}
                          aria-label={`${spec.code} ${spec.name}, bays ${bayNumber(placed.slot)} to ${bayNumber(placed.slot + spec.ways - 1)}`}
                          onClick={() => onModuleSelect(placed.id)}
                          style={{ backgroundColor: spec.face }}
                          className={cn(
                            "group relative flex h-full w-full min-w-0 cursor-pointer flex-col justify-between overflow-hidden rounded-lg border p-1.5 text-left shadow-[0_5px_10px_-5px_rgba(14,34,56,0.5)] transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-volt",
                            isDark ? "border-navy-700 text-white" : "border-slate-300 text-ink",
                            selected && "border-aqua ring-2 ring-aqua ring-offset-2 ring-offset-[#e8eef4]",
                          )}
                        >
                          <span
                            aria-hidden="true"
                            className="absolute inset-x-0 top-0 h-1.5"
                            style={{ backgroundColor: spec.accent }}
                          />
                          <span className="mt-2.5 font-mono text-[8px] font-semibold uppercase leading-[1.2] tracking-[0.03em] opacity-70 sm:text-[9px]">
                            {spec.code}
                          </span>{" "}
                          <span
                            aria-hidden="true"
                            className={cn(
                              "my-1.5 block h-7 rounded-md border shadow-inner sm:h-9",
                              placed.kind === "rcd" ? "mx-1" : "mx-0.5",
                              placed.kind === "spd"
                                ? "border-navy-600 bg-[linear-gradient(90deg,#dbe7f3_0,#dbe7f3_42%,#1a3554_42%,#1a3554_58%,#dbe7f3_58%)]"
                                : placed.kind === "breaker"
                                  ? "border-slate-300 bg-[linear-gradient(180deg,#edf2f7_0,#edf2f7_45%,#246bfd_45%,#246bfd_78%,#edf2f7_78%)]"
                                  : placed.kind === "indicator"
                                    ? "border-slate-300 bg-[radial-gradient(circle,#52d9e8_0,#52d9e8_22%,#243c57_24%,#243c57_36%,transparent_38%)]"
                                    : "border-slate-300/80 bg-[linear-gradient(180deg,#f2f6fa,#d6e0ea)]",
                            )}
                          />
                          <span className="truncate text-[9px] font-semibold leading-tight sm:text-[10px]">
                            {spec.name}
                          </span>
                        </button>
                      </li>
                    );
                  })}

                  {Array.from({ length: BAY_COUNT }, (_, index) => {
                    if (occupied[index]) return null;
                    const canPlace = Boolean(armedSpec && fitsAt(modules, index, armedSpec.ways));
                    return (
                      <li key={`bay-${index}`} className="row-start-1" style={{ gridColumn: `${index + 1} / span 1` }}>
                        <button
                          type="button"
                          disabled={!canPlace}
                          aria-label={
                            armedSpec
                              ? canPlace
                                ? `Place ${armedSpec.name} starting at bay ${bayNumber(index)}`
                                : `Bay ${bayNumber(index)} cannot fit ${armedSpec.name}`
                              : `Empty bay ${bayNumber(index)}`
                          }
                          onClick={() => onSlotClick(index)}
                          className={cn(
                            "flex h-full w-full min-w-0 flex-col items-center justify-center rounded-lg border border-dashed text-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-volt",
                            canPlace
                              ? "cursor-crosshair border-volt bg-amber-50 text-volt-deep hover:bg-amber-100"
                              : "cursor-default border-slate-400/50 bg-white/25 text-slate-600",
                          )}
                        >
                          <span className="font-mono text-[8px] font-semibold sm:text-[9px]">
                            {bayNumber(index)}
                          </span>
                          {canPlace ? (
                            <Plus size={14} className="mt-1" aria-hidden="true" />
                          ) : (
                            <span className="mt-1 font-mono text-[10px]" aria-hidden="true">
                              ·
                            </span>
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div className="mt-3 flex items-center justify-between gap-3 font-mono text-[8.5px] font-medium uppercase tracking-[0.08em] text-slate-600">
                <span>L / N / PE busbar area</span>
                <span>12 modules · 18 mm pitch</span>
              </div>
            </div>
          </div>
        </div>
        <p className="mt-2 text-center font-mono text-[9px] uppercase tracking-[0.08em] text-slate-600 min-[1320px]:hidden">
          Swipe or scroll sideways to inspect all 12 bays.
        </p>
      </div>
    </div>
  );
}

export default function DistributionConfigurator() {
  const [modules, setModules] = useState<PlacedModule[]>(() => STARTER_LAYOUT.map((item) => ({ ...item })));
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [armedKind, setArmedKind] = useState<ModuleKind | null>(null);
  const [finishId, setFinishId] = useState<FinishId>("mist");
  const [coverOpen, setCoverOpen] = useState(false);
  const [webglReady, setWebglReady] = useState<boolean>(() => supportsWebGL());
  const [view, setView] = useState<ViewMode>(webglReady ? "3d" : "schematic");
  const [zoom, setZoom] = useState(1);
  const [resetNonce, setResetNonce] = useState(0);
  const [notice, setNotice] = useState("Starter layout loaded — select a device or add a module from the tray.");
  const idCounter = useRef(0);
  const contextCleanupRef = useRef<(() => void) | null>(null);
  const reducedMotion = useReducedMotion();

  const finish = FINISH_MAP[finishId];
  const armedSpec = armedKind ? MODULE_MAP[armedKind] : null;

  const usedWays = useMemo(() => getUsedWays(modules), [modules]);
  const freeWays = BAY_COUNT - usedWays;
  const sortedModules = useMemo(() => [...modules].sort((a, b) => a.slot - b.slot), [modules]);
  const selectedModule = modules.find((item) => item.id === selectedId) ?? null;
  const selectedSpec = selectedModule ? MODULE_MAP[selectedModule.kind] : null;

  const fallBackToSchematic = useCallback((message: string) => {
    setWebglReady(false);
    setView("schematic");
    setNotice(message);
  }, []);

  const handleCanvasCreated = useCallback(
    ({ gl }: RootState) => {
      contextCleanupRef.current?.();
      const canvas = gl.domElement;
      const handleContextLost = (event: Event) => {
        if (!canvas.isConnected) return;
        event.preventDefault();
        contextCleanupRef.current?.();
        contextCleanupRef.current = null;
        fallBackToSchematic("3D preview was interrupted — switched to the schematic.");
      };
      canvas.addEventListener("webglcontextlost", handleContextLost, false);
      contextCleanupRef.current = () => canvas.removeEventListener("webglcontextlost", handleContextLost, false);
    },
    [fallBackToSchematic],
  );

  useEffect(() => {
    if (!armedKind) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setArmedKind(null);
        setNotice("Bay placement cancelled.");
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [armedKind]);

  useEffect(() => {
    if (view === "3d" && webglReady) return;
    contextCleanupRef.current?.();
    contextCleanupRef.current = null;
  }, [view, webglReady]);

  useEffect(
    () => () => {
      document.body.style.cursor = "auto";
      contextCleanupRef.current?.();
      contextCleanupRef.current = null;
    },
    [],
  );

  const addModule = useCallback(
    (kind: ModuleKind, preferredSlot?: number) => {
      const spec = MODULE_MAP[kind];
      const slot = preferredSlot ?? findFreeStart(modules, spec.ways);
      setArmedKind(null);
      if (slot === -1 || !fitsAt(modules, slot, spec.ways)) {
        setNotice(
          preferredSlot !== undefined
            ? `Bays ${bayNumber(preferredSlot)}+ can’t fit the ${spec.name}. Pick another bay or free some space.`
            : `No contiguous ${spec.ways}-bay space left for the ${spec.name}. Remove a module or clear the panel.`,
        );
        return;
      }
      idCounter.current += 1;
      const id = `module-${Date.now()}-${idCounter.current}`;
      setModules([...modules, { id, kind, slot }]);
      setSelectedId(id);
      setNotice(
        `${spec.name} placed in ${spec.ways === 1 ? `bay ${bayNumber(slot)}` : `bays ${bayNumber(slot)}–${bayNumber(slot + spec.ways - 1)}`}.`,
      );
    },
    [modules],
  );

  const placeAt = useCallback(
    (slot: number) => {
      if (!armedKind) return;
      addModule(armedKind, slot);
    },
    [addModule, armedKind],
  );

  const armModule = (kind: ModuleKind) => {
    setArmedKind((current) => (current === kind ? null : kind));
    setSelectedId(null);
    setNotice(
      armedKind === kind
        ? "Bay placement cancelled."
        : `${MODULE_MAP[kind].name} selected — click a highlighted free bay in the panel. Esc cancels.`,
    );
  };

  const removeModule = (id: string) => {
    const target = modules.find((item) => item.id === id);
    if (!target) return;
    const spec = MODULE_MAP[target.kind];
    setModules((current) => current.filter((item) => item.id !== id));
    setSelectedId((current) => (current === id ? null : current));
    setNotice(`${spec.name} removed from the panel.`);
  };

  const resetLayout = () => {
    setModules(STARTER_LAYOUT.map((item) => ({ ...item })));
    setSelectedId(null);
    setArmedKind(null);
    setNotice("Starter layout restored.");
  };

  const clearLayout = () => {
    setModules([]);
    setSelectedId(null);
    setArmedKind(null);
    setNotice("Panel cleared — add modules from the tray.");
  };

  const selectModule = (id: string) => {
    const target = modules.find((item) => item.id === id);
    if (!target) return;
    setSelectedId((current) => (current === id ? null : id));
    setArmedKind(null);
    const spec = MODULE_MAP[target.kind];
    setNotice(`${spec.name} selected in bay ${bayNumber(target.slot)}.`);
  };

  const handleTabKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const order: ViewMode[] = webglReady === false ? ["schematic"] : ["3d", "schematic"];
    if (order.length < 2) return;
    const next = view === "3d" ? "schematic" : "3d";
    setView(next);
    event.currentTarget.querySelector<HTMLButtonElement>(`[data-view="${next}"]`)?.focus();
  };

  const zoomIn = () => setZoom((current) => Math.min(1.55, Number((current + 0.15).toFixed(2))));
  const zoomOut = () => setZoom((current) => Math.max(0.7, Number((current - 0.15).toFixed(2))));
  const resetView = () => {
    setZoom(1);
    setResetNonce((current) => current + 1);
    setNotice("3D camera reset.");
  };

  return (
    <div className="overflow-hidden rounded-[26px] border border-white/15 bg-white text-ink shadow-[0_40px_90px_-36px_rgba(3,12,26,0.7)]">
      <div className="flex flex-col gap-3 border-b border-line bg-white px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="flex items-center gap-3">
          <div
            role="group"
            aria-label="Configurator view"
            onKeyDown={handleTabKeyDown}
            className="inline-flex rounded-full border border-line bg-mist p-1"
          >
            <button
              type="button"
              data-view="3d"
              aria-pressed={view === "3d"}
              disabled={webglReady === false}
              onClick={() => setView("3d")}
              className={cn(
                "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-45",
                view === "3d" ? "bg-ink text-white shadow-sm" : "text-slate-600 hover:text-ink",
              )}
            >
              <Box size={13} aria-hidden="true" />
              3D workbench
            </button>
            <button
              type="button"
              data-view="schematic"
              aria-pressed={view === "schematic"}
              onClick={() => setView("schematic")}
              className={cn(
                "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold transition-colors",
                view === "schematic" ? "bg-ink text-white shadow-sm" : "text-slate-600 hover:text-ink",
              )}
            >
              <Layers size={13} aria-hidden="true" />
              Schematic
            </button>
          </div>
          {webglReady === false ? (
            <span className="hidden text-[11px] font-medium text-slate-500 md:inline">
              3D unavailable — using schematic
            </span>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <span id="finish-label" className="tech-label text-slate-500">
              Finish
            </span>
            <div role="group" aria-labelledby="finish-label" className="flex items-center gap-1.5">
              {FINISHES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-label={`${item.name} enclosure finish`}
                  aria-pressed={finishId === item.id}
                  title={item.name}
                  onClick={() => setFinishId(item.id)}
                  className={cn(
                    "relative inline-flex size-7 cursor-pointer items-center justify-center rounded-full border border-line transition hover:border-ink",
                    finishId === item.id && "border-volt ring-2 ring-volt/25",
                  )}
                >
                  <span
                    aria-hidden="true"
                    className="size-4 rounded-full border border-black/10 shadow-inner"
                    style={{ backgroundColor: item.swatch }}
                  />
                </button>
              ))}
            </div>
          </div>
          <span className="hidden h-5 w-px bg-line sm:block" aria-hidden="true" />
          <button
            type="button"
            aria-pressed={coverOpen}
            onClick={() => setCoverOpen((current) => !current)}
            className={cn(
              "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition-colors",
              coverOpen
                ? "border-volt bg-amber-50 text-volt-deep"
                : "border-line bg-white text-slate-700 hover:border-ink hover:text-ink",
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                "block h-3.5 w-2.5 rounded-[2px] border transition-colors",
                coverOpen ? "border-volt bg-aqua/40" : "border-slate-500 bg-slate-200",
              )}
            />
            {coverOpen ? "Cover lifted" : "Cover closed"}
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-[minmax(0,1fr)_356px]">
        <div
          className="relative min-h-[400px] overflow-hidden bg-[#e8eef5] sm:min-h-[500px] lg:min-h-[640px]"
          style={{ display: "flex", flexDirection: "column" }}
        >
          {view === "3d" ? (
            <>
              <div className="relative min-h-0 flex-1">
                {webglReady === true ? (
                  <div
                    className="absolute inset-0"
                    role="img"
                    aria-label="Interactive 3D preview of a 12-way demonstration distribution board"
                  >
                  <CanvasErrorBoundary
                    fallback={
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="flex flex-col items-center gap-2 text-center text-slate-600">
                          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em]">
                            3D preview unavailable
                          </p>
                          <p className="text-xs">Showing the schematic instead.</p>
                        </div>
                      </div>
                    }
                    onError={() =>
                      fallBackToSchematic("3D preview couldn’t start — switched to the schematic.")
                    }
                  >
                    <Canvas
                      shadows
                      dpr={[1, 2]}
                      camera={{ position: [3.2, 2, 10.5], fov: 36, near: 0.1, far: 80 }}
                      gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
                      onCreated={handleCanvasCreated}
                    >
                      <Workbench
                        modules={modules}
                        finish={finish}
                        coverOpen={coverOpen}
                        selectedId={selectedId}
                        armedSpec={armedSpec}
                        zoom={zoom}
                        resetNonce={resetNonce}
                        reducedMotion={reducedMotion}
                        onModuleSelect={selectModule}
                        onSlotClick={placeAt}
                      />
                    </Canvas>
                  </CanvasErrorBoundary>
                  </div>
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="flex flex-col items-center gap-3 text-slate-500">
                      <span className="size-7 animate-spin rounded-full border-2 border-slate-300 border-t-volt" aria-hidden="true" />
                      <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em]">
                        3D unavailable
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <div
                className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-3 p-4 sm:p-5"
                data-config-overlay
              >
                <div className="pointer-events-auto flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-2 rounded-full border border-slate-300/80 bg-white/90 px-3 py-1.5 font-mono text-[9.5px] font-semibold uppercase tracking-[0.1em] text-slate-700 shadow-sm backdrop-blur">
                    <span className="size-1.5 rounded-full bg-volt" aria-hidden="true" />
                    DIN rail / 12 way
                  </span>
                  {selectedSpec ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-aqua px-3 py-1.5 font-mono text-[9.5px] font-semibold uppercase tracking-[0.08em] text-ink shadow-sm">
                      {selectedSpec.name} selected
                    </span>
                  ) : null}
                </div>

                {webglReady === true ? (
                  <div className="pointer-events-auto flex items-center gap-1 rounded-full border border-slate-300/80 bg-white/90 p-1 shadow-sm backdrop-blur">
                    <button
                      type="button"
                      aria-label="Zoom in"
                      onClick={zoomIn}
                      className="inline-flex size-8 cursor-pointer items-center justify-center rounded-full text-slate-700 transition-colors hover:bg-mist hover:text-ink"
                    >
                      <Plus size={15} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      aria-label="Zoom out"
                      onClick={zoomOut}
                      className="inline-flex size-8 cursor-pointer items-center justify-center rounded-full text-slate-700 transition-colors hover:bg-mist hover:text-ink"
                    >
                      <Minus size={15} aria-hidden="true" />
                    </button>
                    <span className="h-4 w-px bg-line" aria-hidden="true" />
                    <button
                      type="button"
                      aria-label="Reset 3D view"
                      onClick={resetView}
                      className="inline-flex size-8 cursor-pointer items-center justify-center rounded-full text-slate-700 transition-colors hover:bg-mist hover:text-ink"
                    >
                      <RotateCcw size={14} aria-hidden="true" />
                    </button>
                  </div>
                ) : null}
              </div>

              <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-2 p-4 sm:p-5">
                <p className="inline-flex items-center gap-1.5 rounded-full bg-ink/85 px-3 py-1.5 text-[10px] font-medium text-slate-200 backdrop-blur">
                  <span aria-hidden="true">↔</span> Drag to orbit · pinch or scroll to zoom
                </p>
                <p className="hidden rounded-full border border-slate-300/70 bg-white/80 px-3 py-1.5 font-mono text-[9px] font-semibold uppercase tracking-[0.08em] text-slate-600 backdrop-blur sm:inline">
                  Demo geometry · not for fabrication
                </p>
              </div>
            </>
          ) : (
            <SchematicPanel
              modules={modules}
              finish={finish}
              selectedId={selectedId}
              armedSpec={armedSpec}
              onModuleSelect={selectModule}
              onSlotClick={placeAt}
            />
          )}
        </div>

        <aside className="flex min-h-0 flex-col border-t border-line bg-white lg:max-h-[calc(640px+0px)] lg:border-l lg:border-t-0">
          <div className="shrink-0 border-b border-line px-5 py-4">
            <div className="flex items-center justify-between gap-3">
              <p className="flex items-center gap-2 font-display text-[15px] font-semibold tracking-[-0.02em] text-ink">
                <span className="index-tag">01</span>
                Module tray
              </p>
              <span className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                {MODULE_SPECS.length} components
              </span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              Add to the next free bay or pick an exact bay on the panel.
            </p>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto">
            <ul className="divide-y divide-line px-5">
              {MODULE_SPECS.map((spec) => {
                const armed = armedKind === spec.kind;
                return (
                  <li key={spec.kind} className={cn("py-3", armed && "-mx-2 rounded-xl bg-amber-50 px-2")}>
                    <div className="flex items-start gap-3">
                      <ModuleSwatch kind={spec.kind} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="font-display text-[14px] font-semibold leading-tight tracking-[-0.02em] text-ink">
                              {spec.name}
                            </p>
                            <p className="mt-0.5 text-[11px] leading-snug text-slate-600">{spec.detail}</p>
                          </div>
                          <div className="flex shrink-0 items-center gap-1">
                            <button
                              type="button"
                              aria-label={`Add ${spec.name} to next free bay`}
                              onClick={() => {
                                setArmedKind(null);
                                addModule(spec.kind);
                              }}
                              className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-full bg-ink px-3 text-[11px] font-semibold text-white transition-colors hover:bg-volt"
                            >
                              <Plus size={12} aria-hidden="true" />
                              Add
                            </button>
                            <button
                              type="button"
                              aria-label={
                                armed
                                  ? `Cancel placing ${spec.name}`
                                  : `Pick a specific bay for ${spec.name}`
                              }
                              aria-pressed={armed}
                              title={armed ? "Cancel bay placement" : "Pick a bay"}
                              onClick={() => armModule(spec.kind)}
                              className={cn(
                                "inline-flex size-8 cursor-pointer items-center justify-center rounded-full border transition-colors",
                                armed
                                  ? "border-volt bg-volt text-white"
                                  : "border-line bg-white text-slate-600 hover:border-volt hover:text-volt-deep",
                              )}
                            >
                              {armed ? <X size={13} aria-hidden="true" /> : <Crosshair size={13} aria-hidden="true" />}
                            </button>
                          </div>
                        </div>
                        <p className="mt-1.5 font-mono text-[9px] font-medium uppercase tracking-[0.06em] text-slate-500">
                          {spec.code} · {spec.ways} {spec.ways === 1 ? "bay" : "bays"}
                        </p>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>

            {armedSpec ? (
              <div className="mx-5 mt-1 rounded-xl border border-volt/25 bg-amber-50 px-3 py-2.5 text-xs leading-relaxed text-ink">
                <span className="font-semibold text-volt-deep">Placing {armedSpec.name}.</span> Click a highlighted
                free bay in the {view === "3d" ? "3D panel" : "schematic"}.
                <button
                  type="button"
                  onClick={() => {
                    setArmedKind(null);
                    setNotice("Bay placement cancelled.");
                  }}
                  className="ml-1.5 cursor-pointer font-semibold text-volt-deep underline underline-offset-2 hover:text-ink"
                >
                  Cancel
                </button>
              </div>
            ) : null}

            <div className="mx-5 my-4 border-t border-line pt-4">
              <div className="flex items-center justify-between gap-3">
                <p className="flex items-center gap-2 font-display text-[15px] font-semibold tracking-[-0.02em] text-ink">
                  <span className="index-tag">02</span>
                  Panel summary
                </p>
                <button
                  type="button"
                  onClick={resetLayout}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-2 py-1 text-[11px] font-semibold text-slate-600 transition-colors hover:bg-mist hover:text-ink"
                >
                  <RotateCcw size={11} aria-hidden="true" />
                  Reset
                </button>
              </div>

              <div className="mt-3 grid grid-cols-3 gap-2">
                <div className="rounded-xl border border-line bg-mist px-3 py-2.5">
                  <p className="font-mono text-[8.5px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                    Ways used
                  </p>
                  <p className="mt-1 font-display text-xl font-bold leading-none tracking-[-0.03em] text-ink">
                    {usedWays}
                    <span className="text-sm font-semibold text-slate-500">/12</span>
                  </p>
                </div>
                <div className="rounded-xl border border-line bg-mist px-3 py-2.5">
                  <p className="font-mono text-[8.5px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                    Free bays
                  </p>
                  <p className="mt-1 font-display text-xl font-bold leading-none tracking-[-0.03em] text-ink">
                    {String(freeWays).padStart(2, "0")}
                  </p>
                </div>
                <div className="rounded-xl border border-line bg-mist px-3 py-2.5">
                  <p className="font-mono text-[8.5px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                    Devices
                  </p>
                  <p className="mt-1 font-display text-xl font-bold leading-none tracking-[-0.03em] text-ink">
                    {String(modules.length).padStart(2, "0")}
                  </p>
                </div>
              </div>

              <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-slate-200" aria-hidden="true">
                <div
                  className="h-full rounded-full bg-volt transition-[width] duration-500 ease-out"
                  style={{ width: `${Math.min(100, (usedWays / BAY_COUNT) * 100)}%` }}
                />
              </div>
            </div>

            <div className="px-5 pb-5">
              <div className="flex items-center justify-between gap-3">
                <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.1em] text-slate-500">
                  Installed layout
                </p>
                <button
                  type="button"
                  onClick={clearLayout}
                  disabled={modules.length === 0}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full px-2 py-1 text-[11px] font-semibold text-slate-600 transition-colors hover:bg-red-50 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Trash2 size={11} aria-hidden="true" />
                  Clear panel
                </button>
              </div>

              {sortedModules.length === 0 ? (
                <div className="mt-3 rounded-xl border border-dashed border-slate-300 bg-mist px-4 py-6 text-center">
                  <p className="text-xs font-semibold text-slate-700">The panel is empty.</p>
                  <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                    Choose a component above to start building your illustrative layout.
                  </p>
                </div>
              ) : (
                <ul className="mt-2 divide-y divide-line border-y border-line">
                  {sortedModules.map((placed) => {
                    const spec = MODULE_MAP[placed.kind];
                    const isSelected = placed.id === selectedId;
                    const bays =
                      spec.ways === 1
                        ? bayNumber(placed.slot)
                        : `${bayNumber(placed.slot)}–${bayNumber(placed.slot + spec.ways - 1)}`;
                    return (
                      <li key={placed.id} className="flex items-center gap-2.5 py-2">
                        <button
                          type="button"
                          onClick={() => selectModule(placed.id)}
                          className={cn(
                            "flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 rounded-lg px-1 py-0.5 text-left transition-colors hover:bg-mist",
                            isSelected && "bg-amber-50",
                          )}
                        >
                          <span
                            aria-hidden="true"
                            className="flex h-7 w-8 shrink-0 items-center justify-center rounded-md border border-line bg-mist font-mono text-[9px] font-semibold text-slate-600"
                          >
                            {bays}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-xs font-semibold text-ink">{spec.name}</span>
                            <span className="block truncate font-mono text-[8.5px] font-medium uppercase tracking-[0.05em] text-slate-500">
                              {spec.code}
                            </span>
                          </span>
                          {selectedSpec && isSelected ? (
                            <Check size={13} className="shrink-0 text-volt-deep" aria-hidden="true" />
                          ) : null}
                        </button>
                        <button
                          type="button"
                          aria-label={`Remove ${spec.name} from bay ${bays}`}
                          onClick={() => removeModule(placed.id)}
                          className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-slate-500 transition-colors hover:bg-red-50 hover:text-red-700"
                        >
                          <X size={13} aria-hidden="true" />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <div className="border-t border-line bg-mist px-5 py-4">
              <p className="flex items-start gap-2 text-[11px] leading-relaxed text-slate-600">
                <Info size={14} className="mt-0.5 shrink-0 text-volt" aria-hidden="true" />
                <span>
                  <span className="font-semibold text-ink">Illustrative only.</span> This is a concept
                  visualiser, not a wiring plan or electrical calculation. Component selection, ratings,
                  clearances and installation must be verified by a qualified professional.
                </span>
              </p>
            </div>
          </div>
        </aside>
      </div>

      <div className="flex flex-col gap-2 border-t border-line bg-mist px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <p role="status" aria-live="polite" className="text-xs font-medium leading-relaxed text-slate-700">
          {notice}
        </p>
        <div className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[9px] font-semibold uppercase tracking-[0.08em] text-slate-500">
          <span>Starter layout / editable</span>
          <span className="hidden sm:inline">State: on this page only</span>
        </div>
      </div>
    </div>
  );
}
