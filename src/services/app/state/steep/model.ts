import { model } from "@comwit/state";
import type { SteepState } from "./types";
export const steep = model<SteepState>({
  current: null,
  strength: "normal",
  sound: false,
});
