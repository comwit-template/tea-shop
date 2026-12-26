"use client";
import { useEffect, useRef, type RefObject } from "react";
import { brewLevel, toRgb, type Rgb } from "@/lib/steep";

export type Brew = {
  key: string;
  /** 보통으로 다 우린 물색. */
  color: string;
  /** 옅게·보통·진하게의 진하기. */
  depth: number;
  startedAt: number;
  total: number;
};

const ROWS = 48;
const FRAME_MS = 32;
/** 다 우린 뒤에도 물이 조금 더 움직이다 멈춘다. */
const REST_MS = 20_000;
const STEPS = 2048;
const MAX = 3.2;
/** 물의 움직임은 성긴 격자로 풀고, 그릴 때 한 칸을 이만큼 잘게 나눠 가장자리가 계단처럼 보이지 않게 한다. */
const FINE = 4;
const WEIGHTS = splineWeights(FINE);

/**
 * 수조 물 위에 차의 색을 입히는 막. 담근 자리에서 색이 가라앉아 바닥을 따라 퍼지고, 남은 시간만큼 고르게 진해진다.
 * 사진 위에 곱하기로 겹치므로 0은 맑은 물 그대로다. 움직임을 줄인 기기에서는 물결 없이 색만 진해진다.
 */
export function Water({
  brew,
  bag,
}: {
  brew: Brew | null;
  /** 물에 잠긴 티백. 색이 여기서부터 번진다. */
  bag: RefObject<HTMLElement | null>;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const latest = useRef(brew);
  const wake = useRef<() => void>(() => {});
  useEffect(() => {
    latest.current = brew;
    wake.current();
  }, [brew]);

  useEffect(() => {
    const element = canvas.current;
    const context = element?.getContext("2d");
    if (!element || !context) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let cols = 0;
    let field = new Float32Array(0);
    let next = new Float32Array(0);
    let spin = new Float32Array(0);
    let spinNext = new Float32Array(0);
    let stream = new Float32Array(0);
    let tall = new Float32Array(0);
    let image: ImageData | null = null;
    let shown: Brew | null = null;
    let depth = 1;
    let frame = 0;
    let last = 0;
    let time = 0;
    let seen = true;

    const fit = () => {
      const { clientWidth, clientHeight } = element;
      if (!clientWidth || !clientHeight) return;
      const wanted = Math.round((ROWS * clientWidth) / clientHeight);
      const count = Math.min(320, Math.max(64, wanted));
      if (count === cols) return;
      const mean = field.length ? average(field) : 0;
      cols = count;
      field = new Float32Array(cols * ROWS).fill(mean);
      next = new Float32Array(cols * ROWS);
      spin = new Float32Array(cols * ROWS);
      spinNext = new Float32Array(cols * ROWS);
      stream = new Float32Array(cols * ROWS);
      tall = new Float32Array(cols * ROWS * FINE);
      element.width = cols * FINE;
      element.height = ROWS * FINE;
      image = context.createImageData(element.width, element.height);
    };

    const sourceColumn = () => {
      const box = element.getBoundingClientRect();
      const at = bag.current?.getBoundingClientRect();
      if (!at || !box.width) return cols / 2;
      return ((at.left + at.width / 2 - box.left) / box.width) * cols;
    };

    function step(now: number): boolean {
      const wanted = latest.current;
      if (shown && shown.key !== wanted?.key) {
        // 앞서 우린 차를 비운 다음 새 색을 받는다.
        for (let i = 0; i < field.length; i++) field[i] *= 0.84;
        if (average(field) > 0.004) return true;
        field.fill(0);
        spin.fill(0);
        stream.fill(0);
        shown = null;
      }
      if (!wanted) return false;
      const elapsed = (now - wanted.startedAt) / 1000;
      const level = brewLevel(elapsed, wanted.total);
      if (!shown) {
        depth = wanted.depth;
        // 새로고침이나 다른 화면에서 넘어왔을 때는 우러난 만큼 채우고 시작한다. 덜 우린 물은 바닥이 더 짙다.
        if (elapsed > 3) settle(level, Math.min(1, elapsed / wanted.total));
      }
      shown = wanted;
      depth += (wanted.depth - depth) * 0.12;
      if (still.matches) {
        field.fill(level);
        return elapsed < wanted.total;
      }
      flow(level, Math.min(1, elapsed / wanted.total));
      return (elapsed - wanted.total) * 1000 < REST_MS;
    }

    function settle(level: number, progress: number) {
      const uneven = 1 - progress;
      for (let y = 0; y < ROWS; y++)
        for (let x = 0; x < cols; x++) {
          const wave = 0.07 * Math.sin(x * 0.045) + 0.04 * Math.sin(x * 0.11);
          const low = Math.tanh(((y / ROWS - 0.42 + wave) * 5) / 2);
          field[y * cols + x] = level * 0.96 * (1 + uneven * 0.75 * low);
        }
    }

    /**
     * 우러난 물은 맑은 물보다 무거워 티백 아래로 가라앉고, 바닥에 닿아 양옆으로 퍼지며 말려 올라간다.
     * 소용돌이(spin)와 흐름 함수(stream)로 풀어 물이 생기거나 사라지지 않게 한다.
     */
    function flow(level: number, progress: number) {
      time += FRAME_MS / 1000;
      const source =
        sourceColumn() +
        1.2 * Math.sin(time * 1.7) +
        0.8 * Math.sin(time * 2.9);
      for (let round = 0; round < 10; round++)
        for (let y = 1; y < ROWS - 1; y++)
          for (let x = 1; x < cols - 1; x++) {
            const i = y * cols + x;
            const wanted =
              (stream[i - 1] +
                stream[i + 1] +
                stream[i - cols] +
                stream[i + cols] +
                spin[i]) /
              4;
            stream[i] += (wanted - stream[i]) * 1.7;
          }
      const heavy = 0.011 * (1 - 0.55 * progress);
      for (let y = 0; y < ROWS; y++)
        for (let x = 0; x < cols; x++) {
          const i = y * cols + x;
          const left = x ? i - 1 : i;
          const right = x < cols - 1 ? i + 1 : i;
          const up = y ? i - cols : i;
          const down = y < ROWS - 1 ? i + cols : i;
          const u = (stream[down] - stream[up]) / 2;
          const v = -(stream[right] - stream[left]) / 2;
          next[i] = sample(field, x - u, y - v);
          spinNext[i] =
            sample(spin, x - u, y - v) * 0.994 +
            heavy * (field[right] - field[left]) +
            // 아주 약한 물결이 있어 좌우가 똑같이 퍼지지 않는다.
            0.00022 *
              Math.sin(x * 0.19 + time * 0.8) *
              Math.sin(y * 0.23 - time);
        }
      [spin, spinNext] = [spinNext, spin];

      const mean = average(next);
      // 티백 둘레에서 우러나고, 시간이 지날수록 고르게 섞인다.
      const missing = Math.max(0, level - mean);
      const settle = Math.max(0, (progress - 0.25) / 0.75) ** 2;
      const even = missing * settle * 0.2;
      const mix = 0.03 * settle;
      const centre = ROWS * 0.2;
      const local = Math.min(0.065, missing * next.length * 0.003);
      for (let y = 0; y < ROWS; y++)
        for (let x = 0; x < cols; x++) {
          const i = y * cols + x;
          const dx = (x - source) / 4.2;
          const dy = (y - centre) / 6.5;
          const near = dx * dx + dy * dy;
          const add = near < 6 ? local * Math.exp(-near * 1.4) : 0;
          const soft =
            next[i] * 0.94 +
            0.015 *
              (next[x ? i - 1 : i] +
                next[x < cols - 1 ? i + 1 : i] +
                next[y ? i - cols : i] +
                next[y < ROWS - 1 ? i + cols : i]);
          field[i] = Math.min(1.1, soft + (mean - soft) * mix + add + even);
        }
    }

    function sample(from: Float32Array, x: number, y: number) {
      const cx = Math.min(cols - 1.001, Math.max(0, x));
      const cy = Math.min(ROWS - 1.001, Math.max(0, y));
      const x0 = cx | 0;
      const y0 = cy | 0;
      const fx = cx - x0;
      const fy = cy - y0;
      const i = y0 * cols + x0;
      return (
        (from[i] * (1 - fx) + from[i + 1] * fx) * (1 - fy) +
        (from[i + cols] * (1 - fx) + from[i + cols + 1] * fx) * fy
      );
    }

    /** 세로로 먼저, 이어서 가로로 이웃 네 칸을 부드럽게 이어 그린다. */
    function paint() {
      if (!image) return;
      const { data, width, height } = image;
      const shades = shadesOf(shown ? toRgb(shown.color) : [255, 255, 255]);
      const scale = (depth / MAX) * STEPS;
      for (let y = 0; y < height; y++) {
        const [a, b, c, d] = WEIGHTS[y % FINE];
        const [i0, i1, i2, i3] = cellsAround(y, ROWS).map((row) => row * cols);
        const out = y * cols;
        for (let x = 0; x < cols; x++)
          tall[out + x] =
            (field[i0 + x] * a +
              field[i1 + x] * b +
              field[i2 + x] * c +
              field[i3 + x] * d) *
            scale;
      }
      for (let x = 0; x < width; x++) {
        const [a, b, c, d] = WEIGHTS[x % FINE];
        const [i0, i1, i2, i3] = cellsAround(x, cols);
        for (let y = 0; y < height; y++) {
          const from = y * cols;
          const value =
            tall[from + i0] * a +
            tall[from + i1] * b +
            tall[from + i2] * c +
            tall[from + i3] * d;
          const shade = Math.min(STEPS - 1, value | 0) * 3;
          const to = (y * width + x) * 4;
          data[to] = shades[shade];
          data[to + 1] = shades[shade + 1];
          data[to + 2] = shades[shade + 2];
          data[to + 3] = 255;
        }
      }
      context!.putImageData(image, 0, 0);
    }

    function loop(stamp: number) {
      frame = 0;
      if (stamp - last >= FRAME_MS - 4) {
        last = stamp;
        fit();
        if (cols) {
          const moving = step(Date.now());
          paint();
          if (!moving) return;
        }
      }
      if (seen) frame = requestAnimationFrame(loop);
    }
    const start = () => {
      if (!frame && seen) frame = requestAnimationFrame(loop);
    };
    wake.current = start;
    const watch = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      start();
    });
    watch.observe(element);
    const resize = new ResizeObserver(start);
    resize.observe(element);
    start();
    return () => {
      wake.current = () => {};
      watch.disconnect();
      resize.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [bag]);

  return <canvas ref={canvas} className="qk-water" aria-hidden="true" />;
}

function average(values: Float32Array) {
  let sum = 0;
  for (const value of values) sum += value;
  return sum / (values.length || 1);
}

/** 진하기마다 빛이 얼마나 지나는지 미리 구한 표. */
function shadesOf(rgb: Rgb) {
  const table = new Uint8ClampedArray(STEPS * 3);
  for (let i = 0; i < STEPS; i++)
    for (let c = 0; c < 3; c++)
      table[i * 3 + c] =
        255 * (Math.max(8, rgb[c]) / 255) ** ((i / STEPS) * MAX);
  return table;
}

/** 잘게 나눈 자리마다 이웃 네 칸을 섞는 비율(3차 B 스플라인). 넷을 더하면 1이다. */
function splineWeights(parts: number) {
  return Array.from({ length: parts }, (_, part) => {
    const t = ((part + 0.5) / parts + 0.5) % 1;
    return [
      (1 - t) ** 3 / 6,
      (3 * t ** 3 - 6 * t ** 2 + 4) / 6,
      (-3 * t ** 3 + 3 * t ** 2 + 3 * t + 1) / 6,
      t ** 3 / 6,
    ] as const;
  });
}

/** 잘게 나눈 자리를 둘러싼 네 칸. 끝에서는 마지막 칸을 되풀이한다. */
function cellsAround(position: number, count: number) {
  const base = Math.floor((position + 0.5) / FINE - 0.5);
  return [-1, 0, 1, 2].map((offset) =>
    Math.min(count - 1, Math.max(0, base + offset)),
  );
}
