import { expect, it } from "vitest";
import {
  brewColor,
  brewLevel,
  clockLabel,
  minuteLabel,
  STRENGTH_DEPTH,
} from "@/lib/steep";

it("starts clear, deepens the whole time and ends exactly when the timer ends", () => {
  for (const total of [30, 120, 420]) {
    expect(brewLevel(0, total)).toBe(0);
    let last = 0;
    for (let second = 1; second <= total; second++) {
      const level = brewLevel(second, total);
      expect(level).toBeGreaterThan(last);
      last = level;
    }
    expect(last).toBeCloseTo(1, 5);
    expect(brewLevel(total * 3, total)).toBeCloseTo(1, 5);
  }
  // 첫 몇 초에 이미 색이 보인다.
  expect(brewLevel(5, 180)).toBeGreaterThan(0.08);
});

it("gives the owner's colour at normal strength, paler and deeper on either side", () => {
  const color = "#b8481a";
  const at = (name: keyof typeof STRENGTH_DEPTH) =>
    brewColor(color, STRENGTH_DEPTH[name]);
  expect(brewColor(color, 0)).toEqual([255, 255, 255]);
  expect(at("normal")).toEqual([184, 72, 26]);
  for (const channel of [0, 1, 2]) {
    expect(at("light")[channel]).toBeGreaterThan(at("normal")[channel]);
    expect(at("strong")[channel]).toBeLessThan(at("normal")[channel]);
  }
});

it("counts down to 0:00 only when the tea is done", () => {
  expect(clockLabel(90)).toBe("1:30");
  expect(clockLabel(59.2)).toBe("1:00");
  expect(clockLabel(0.1)).toBe("0:01");
  expect(clockLabel(0)).toBe("0:00");
  expect(clockLabel(-4)).toBe("0:00");
  expect(minuteLabel(90)).toBe("1분 30초");
  expect(minuteLabel(120)).toBe("2분");
  expect(minuteLabel(30)).toBe("30초");
});
