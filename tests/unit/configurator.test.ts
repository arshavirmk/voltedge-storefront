import { describe, expect, it } from "vitest";
import {
  BAY_COUNT,
  FINISHES,
  FINISH_MAP,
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
  type ModuleKind,
  type PlacedModule,
} from "@/components/configurator/configurator-layout";

function moduleAt(id: string, kind: ModuleKind, slot: number): PlacedModule {
  return { id, kind, slot };
}

describe("configurator layout", () => {
  it("ships a valid 9-of-12 starter layout with no overlapping modules", () => {
    const occupied = new Set<number>();

    STARTER_LAYOUT.forEach((placed, index) => {
      const ways = MODULE_MAP[placed.kind].ways;
      expect(fitsAt(STARTER_LAYOUT.slice(0, index), placed.slot, ways)).toBe(true);
      for (let bay = placed.slot; bay < placed.slot + ways; bay += 1) {
        expect(occupied.has(bay)).toBe(false);
        occupied.add(bay);
      }
    });

    expect(occupied.size).toBe(9);
    expect(getOccupiedBays(STARTER_LAYOUT).slice(0, 9).every(Boolean)).toBe(true);
    expect(getOccupiedBays(STARTER_LAYOUT).slice(9).some(Boolean)).toBe(false);
  });

  it("counts occupied bays and used ways for mixed-width modules", () => {
    expect(getUsedWays(STARTER_LAYOUT)).toBe(9);
    expect(getUsedWays([])).toBe(0);

    const modules = [moduleAt("a", "breaker", 0), moduleAt("b", "rcd", 2), moduleAt("c", "spd", 6)];
    expect(getUsedWays(modules)).toBe(5);
    expect(getOccupiedBays(modules)).toEqual([
      true,
      false,
      true,
      true,
      false,
      false,
      true,
      true,
      false,
      false,
      false,
      false,
    ]);
  });

  it("rejects negative starts, bay overflow, and zero remaining space", () => {
    expect(fitsAt([], -1, 1)).toBe(false);
    expect(fitsAt([], BAY_COUNT, 1)).toBe(false);
    expect(fitsAt([], BAY_COUNT - 1, 1)).toBe(true);
    expect(fitsAt([], BAY_COUNT - 1, 2)).toBe(false);
    expect(fitsAt([], BAY_COUNT - 2, 2)).toBe(true);
    expect(fitsAt([], 0, BAY_COUNT + 1)).toBe(false);
  });

  it("prevents overlaps, including partial overlaps with multi-way modules", () => {
    const modules = [moduleAt("rcd", "rcd", 3)];

    expect(fitsAt(modules, 1, 2)).toBe(true);
    expect(fitsAt(modules, 2, 2)).toBe(false);
    expect(fitsAt(modules, 3, 1)).toBe(false);
    expect(fitsAt(modules, 4, 2)).toBe(false);
    expect(fitsAt(modules, 5, 1)).toBe(true);
    expect(fitsAt(modules, 5, 2)).toBe(true);
    expect(fitsAt(modules, 2, 4)).toBe(false);
  });

  it("finds the first free start and respects multi-way spans", () => {
    expect(findFreeStart([], 1)).toBe(0);
    expect(findFreeStart([], 2)).toBe(0);
    expect(findFreeStart(STARTER_LAYOUT, 1)).toBe(9);
    expect(findFreeStart(STARTER_LAYOUT, 2)).toBe(9);
    expect(findFreeStart(STARTER_LAYOUT, 3)).toBe(9);
    expect(findFreeStart(STARTER_LAYOUT, 4)).toBe(-1);
  });

  it("returns -1 for fragmented bays that cannot hold a multi-way module", () => {
    const modules = Array.from({ length: 6 }, (_, index) =>
      moduleAt(`breaker-${index}`, "breaker", index * 2),
    );

    expect(getOccupiedBays(modules)).toEqual([
      true,
      false,
      true,
      false,
      true,
      false,
      true,
      false,
      true,
      false,
      true,
      false,
    ]);
    expect(findFreeStart(modules, 1)).toBe(1);
    expect(findFreeStart(modules, 2)).toBe(-1);
  });

  it("enumerates every valid start bay for an armed module", () => {
    expect(getValidStarts([], 1)).toEqual(new Set(Array.from({ length: BAY_COUNT }, (_, index) => index)));
    expect(getValidStarts([], 2)).toEqual(new Set(Array.from({ length: BAY_COUNT - 1 }, (_, index) => index)));
    expect(getValidStarts(STARTER_LAYOUT, 1)).toEqual(new Set([9, 10, 11]));
    expect(getValidStarts(STARTER_LAYOUT, 3)).toEqual(new Set([9]));
    expect(getValidStarts(STARTER_LAYOUT, 4)).toEqual(new Set());

    const oneWay = [moduleAt("breaker", "breaker", 5)];
    expect(getValidStarts(oneWay, 2)).toEqual(new Set([0, 1, 2, 3, 6, 7, 8, 9, 10]));
    expect(getValidStarts(oneWay, 3)).toEqual(new Set([0, 1, 2, 6, 7, 8, 9]));
  });

  it("keeps module metadata and finishes consistent", () => {
    expect(MODULE_SPECS.map((spec) => spec.kind)).toEqual(["breaker", "rcd", "spd", "indicator", "blank"]);
    expect(MODULE_SPECS.filter((spec) => spec.ways === 2).map((spec) => spec.kind)).toEqual(["rcd", "spd"]);
    expect(MODULE_SPECS.every((spec) => MODULE_MAP[spec.kind] === spec)).toBe(true);
    expect(FINISHES).toHaveLength(3);
    expect(FINISHES.map((finish) => finish.id)).toEqual(["mist", "graphite", "cobalt"]);
    expect(FINISHES.every((finish) => FINISH_MAP[finish.id] === finish)).toBe(true);
  });

  it("computes centered bay geometry and readable bay numbers", () => {
    expect(slotX(0)).toBeCloseTo(-slotX(BAY_COUNT - 1));
    expect(slotX(1) - slotX(0)).toBeCloseTo(UNIT_PITCH);
    expect(moduleX(0, 1)).toBeCloseTo(slotX(0));
    expect(moduleX(0, 2)).toBeCloseTo(slotX(0) + UNIT_PITCH / 2);
    expect(spanWidth(1)).toBeLessThan(UNIT_PITCH);
    expect(spanWidth(2) - spanWidth(1)).toBeCloseTo(UNIT_PITCH);
    expect(bayNumber(0)).toBe("01");
    expect(bayNumber(9)).toBe("10");
    expect(bayNumber(BAY_COUNT - 1)).toBe("12");
  });
});
