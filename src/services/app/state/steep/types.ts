import type { Steep, Strength } from "@/lib/steep";
export type { Steep, Strength };

export type Steeping = {
  productId: string;
  name: string;
  steep: Steep;
  /** 물에 담근 때(ms). */
  startedAt: number;
};
export type SteepState = {
  current: Steeping | null;
  strength: Strength;
  /** 끝날 때 소리를 낼지. 켠 사람에게만 난다. */
  sound: boolean;
};
export type SteepActions = {
  /** 물에 담근다. 우리던 차가 있으면 건지고 새로 시작한다. */
  dip(tea: Omit<Steeping, "startedAt">): void;
  lift(): void;
  setStrength(strength: Strength): void;
  setSound(sound: boolean): void;
  /** 새로고침해도 우리던 차를 이어 간다. */
  restore(): void;
};
