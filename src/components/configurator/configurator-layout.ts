export type ModuleKind = "breaker" | "rcd" | "spd" | "indicator" | "blank";
export type FinishId = "mist" | "graphite" | "cobalt";

export interface ModuleSpec {
  kind: ModuleKind;
  name: string;
  detail: string;
  code: string;
  ways: number;
  accent: string;
  face: string;
}

export interface PlacedModule {
  id: string;
  kind: ModuleKind;
  slot: number;
}

export interface Finish {
  id: FinishId;
  name: string;
  body: string;
  edge: string;
  swatch: string;
}

export const BAY_COUNT = 12;
export const UNIT_PITCH = 0.68;
export const MODULE_WIDTH = 0.58;
export const MODULE_HEIGHT = 1.96;
export const MODULE_DEPTH = 0.56;
export const BOARD_WIDTH = 9.5;
export const BOARD_HEIGHT = 4.7;

export const MODULE_SPECS: ModuleSpec[] = [
  {
    kind: "breaker",
    name: "20A MCB",
    detail: "1P · C curve · 6 kA",
    code: "BP-1P20",
    ways: 1,
    accent: "#246bfd",
    face: "#f8fafc",
  },
  {
    kind: "rcd",
    name: "63A RCD",
    detail: "2P · 30 mA · Type A",
    code: "BP-RCD63",
    ways: 2,
    accent: "#246bfd",
    face: "#f8fafc",
  },
  {
    kind: "spd",
    name: "Type 2 SPD",
    detail: "2P · plug-in cartridge",
    code: "BP-SPD2",
    ways: 2,
    accent: "#52d9e8",
    face: "#1a3554",
  },
  {
    kind: "indicator",
    name: "Pilot indicator",
    detail: "1P · 230 V LED",
    code: "BP-LED1",
    ways: 1,
    accent: "#c7f36b",
    face: "#f8fafc",
  },
  {
    kind: "blank",
    name: "Blanking plate",
    detail: "1P · snap-in filler",
    code: "BP-BLK1",
    ways: 1,
    accent: "#64748b",
    face: "#dbe4ed",
  },
];

export const MODULE_MAP = MODULE_SPECS.reduce<Record<ModuleKind, ModuleSpec>>(
  (accumulator, spec) => {
    accumulator[spec.kind] = spec;
    return accumulator;
  },
  {} as Record<ModuleKind, ModuleSpec>,
);

export const FINISHES: Finish[] = [
  { id: "mist", name: "Mist", body: "#dbe5ef", edge: "#f6f9fc", swatch: "#dbe5ef" },
  { id: "graphite", name: "Graphite", body: "#263647", edge: "#465d75", swatch: "#263647" },
  { id: "cobalt", name: "Cobalt", body: "#1d4fa5", edge: "#4a80df", swatch: "#1d4fa5" },
];

export const FINISH_MAP = FINISHES.reduce<Record<FinishId, Finish>>(
  (accumulator, finish) => {
    accumulator[finish.id] = finish;
    return accumulator;
  },
  {} as Record<FinishId, Finish>,
);

export const STARTER_LAYOUT: PlacedModule[] = [
  { id: "starter-breaker-1", kind: "breaker", slot: 0 },
  { id: "starter-breaker-2", kind: "breaker", slot: 1 },
  { id: "starter-rcd-1", kind: "rcd", slot: 2 },
  { id: "starter-breaker-3", kind: "breaker", slot: 4 },
  { id: "starter-spd-1", kind: "spd", slot: 5 },
  { id: "starter-indicator-1", kind: "indicator", slot: 7 },
  { id: "starter-blank-1", kind: "blank", slot: 8 },
];

export function slotX(slot: number) {
  return (slot - (BAY_COUNT - 1) / 2) * UNIT_PITCH;
}

export function spanWidth(ways: number) {
  return ways * UNIT_PITCH - (UNIT_PITCH - MODULE_WIDTH);
}

export function moduleX(slot: number, ways: number) {
  return slotX(slot) + ((ways - 1) * UNIT_PITCH) / 2;
}

export function fitsAt(modules: PlacedModule[], slot: number, ways: number) {
  if (slot < 0 || slot + ways > BAY_COUNT) return false;
  return modules.every((placed) => {
    const placedWays = MODULE_MAP[placed.kind].ways;
    return placed.slot + placedWays <= slot || slot + ways <= placed.slot;
  });
}

export function findFreeStart(modules: PlacedModule[], ways: number) {
  for (let slot = 0; slot <= BAY_COUNT - ways; slot += 1) {
    if (fitsAt(modules, slot, ways)) return slot;
  }
  return -1;
}

export function bayNumber(slot: number) {
  return String(slot + 1).padStart(2, "0");
}

export function getOccupiedBays(modules: PlacedModule[]) {
  const values: boolean[] = Array.from({ length: BAY_COUNT }, () => false);
  modules.forEach((placed) => {
    const ways = MODULE_MAP[placed.kind].ways;
    for (let index = placed.slot; index < placed.slot + ways; index += 1) {
      if (index >= 0 && index < BAY_COUNT) values[index] = true;
    }
  });
  return values;
}

export function getUsedWays(modules: PlacedModule[]) {
  return modules.reduce((total, placed) => total + MODULE_MAP[placed.kind].ways, 0);
}

export function getValidStarts(modules: PlacedModule[], ways: number) {
  const values = new Set<number>();
  for (let slot = 0; slot <= BAY_COUNT - ways; slot += 1) {
    if (fitsAt(modules, slot, ways)) values.add(slot);
  }
  return values;
}
