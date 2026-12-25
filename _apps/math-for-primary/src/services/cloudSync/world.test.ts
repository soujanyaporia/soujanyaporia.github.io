import { beforeEach, describe, expect, it, vi } from 'vitest';
const box = new Map<string, string>();
const store = { getItem: (k: string) => box.get(k) ?? null, setItem: (k: string, v: string) => void box.set(k, v), removeItem: (k: string) => void box.delete(k), key: (i: number) => [...box.keys()][i] ?? null, get length() { return box.size; }, clear: () => box.clear() };
vi.stubGlobal('localStorage', store); vi.stubGlobal('window', Object.assign(new EventTarget(), { localStorage: store }));
const { captureState, applyState } = await import('./snapshot'), { WORLD_KEY } = await import('./storage'), { freshSave } = await import('../../explore/save');
describe('the big map in a backup', () => {
  beforeEach(() => box.clear());
  it('arrives on another device with everything found and won, but at that device’s own place', () => {
    const mine = { ...freshSave(0), me: 'pelican', gems: [3, 7], owned: ['bicycle', 'superbike'], saved: 50, n: { lvl: 8, boxes: 4 } };
    box.set(WORLD_KEY, JSON.stringify(mine)); const backup = JSON.parse(JSON.stringify(captureState()));
    box.clear(); applyState(backup); const there = JSON.parse(box.get(WORLD_KEY)!);
    expect(there).toMatchObject({ me: 'pelican', gems: [3, 7], at: null }); expect(there.owned).toContain('superbike'); expect(there.n).toMatchObject({ lvl: 8, boxes: 4 });
  });
});
