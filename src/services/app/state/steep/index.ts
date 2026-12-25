"use client";
export * from "./types";
import { create } from "@comwit/state";
import { steep } from "./model";
import { timerActions } from "./actions/timer";
import type { SteepState, SteepActions } from "./types";
export const useSteep = create<SteepState, SteepActions>(steep, {
  actions: [timerActions],
});
