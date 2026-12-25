import { action } from "@comwit/state";
import type { Strength } from "@/lib/steep";
import { steep } from "../model";
import type { SteepActions, SteepState, Steeping } from "../types";

const KEY = "tea-timer";
/** 이보다 오래 지난 차는 이어 가지 않는다. */
const FORGET_MS = 60 * 60 * 1000;

function save(state: SteepState) {
  try {
    if (state.current)
      sessionStorage.setItem(
        KEY,
        JSON.stringify({ current: state.current, strength: state.strength }),
      );
    else sessionStorage.removeItem(KEY);
  } catch {
    // 저장을 막은 미리보기 창에서는 새로고침 전까지만 이어진다.
  }
}

export const timerActions = action<SteepActions>(({ state }) => {
  class TimerActions {
    private model = state(steep);
    dip(tea: Omit<Steeping, "startedAt">) {
      this.model.current = { ...tea, startedAt: Date.now() };
      save(this.model);
    }
    lift() {
      this.model.current = null;
      save(this.model);
    }
    setStrength(strength: Strength) {
      this.model.strength = strength;
      save(this.model);
    }
    setSound(sound: boolean) {
      this.model.sound = sound;
    }
    restore() {
      if (this.model.current) return;
      try {
        const saved = JSON.parse(sessionStorage.getItem(KEY) ?? "null") as Pick<
          SteepState,
          "current" | "strength"
        > | null;
        if (!saved?.current || Date.now() - saved.current.startedAt > FORGET_MS)
          return;
        this.model.strength = saved.strength;
        this.model.current = saved.current;
      } catch {
        // 깨진 값이면 맑은 물로 시작한다.
      }
    }
  }
  return new TimerActions();
});
