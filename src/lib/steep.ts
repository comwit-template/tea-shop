import type { ProductView } from "@/lib/commerce";

export const STRENGTHS = ["light", "normal", "strong"] as const;
export type Strength = (typeof STRENGTHS)[number];
export type Steep = NonNullable<ProductView["detail"]["steep"]>;
/** 우리는 방법이 적힌 상품. */
export type Tea = ProductView & { detail: { steep: Steep } };

export const STRENGTH_TEXT: Record<Strength, string> = {
  light: "옅게",
  normal: "보통",
  strong: "진하게",
};
/** 보통으로 우린 물색을 1로 볼 때의 진하기. */
export const STRENGTH_DEPTH: Record<Strength, number> = {
  light: 0.55,
  normal: 1,
  strong: 1.6,
};

export const isTea = (product: ProductView): product is Tea =>
  Boolean(product.detail.steep);

export type Rgb = [number, number, number];
export const toRgb = (hex: string): Rgb => [
  parseInt(hex.slice(1, 3), 16),
  parseInt(hex.slice(3, 5), 16),
  parseInt(hex.slice(5, 7), 16),
];
/** 진해질수록 빛이 물을 지나며 줄어드는 만큼 짙어진다. `depth` 0은 맑은 물, 1은 관리자가 정한 색이다. */
export const brewColor = (hex: string, depth: number): Rgb =>
  toRgb(hex).map((channel) =>
    Math.round(255 * (Math.max(8, channel) / 255) ** depth),
  ) as Rgb;

/** 담그자마자 번지기 시작하고, 남은 시간만큼 고르게 진해진다. 끝나면 1이다. */
export function brewLevel(elapsed: number, total: number): number {
  if (elapsed <= 0 || total <= 0) return 0;
  const progress = Math.min(1, elapsed / total);
  const first = (1 - Math.exp(-elapsed / 16)) / (1 - Math.exp(-total / 16));
  return 0.34 * Math.min(1, first) + 0.66 * progress;
}

/** 90 → `1:30`. 남은 시간은 올림해서 0:00 이 되는 순간에 끝난다. */
export function clockLabel(seconds: number): string {
  const rest = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(rest / 60)}:${String(rest % 60).padStart(2, "0")}`;
}
/** 90 → `1분 30초` */
export function minuteLabel(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return [minutes ? `${minutes}분` : "", rest ? `${rest}초` : ""]
    .filter(Boolean)
    .join(" ");
}
