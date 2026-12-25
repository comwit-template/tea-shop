"use client";
import { Switch } from "@/lib/components/ui/switch";
import { readyBell, ringBell } from "@/lib/steep-bell";
import { useSteep } from "@/services/app/state/steep";

/** 끝날 때 소리. 켜면 어떤 소리인지 한 번 들려준다. */
export function BellSwitch() {
  const steep = useSteep((s) => ({ sound: s.sound, actions: s.actions }));
  return (
    <label className="qk-bell">
      <Switch
        size="sm"
        checked={steep.sound}
        onCheckedChange={(sound: boolean) => {
          if (sound) {
            readyBell();
            ringBell();
          }
          steep.actions.setSound(sound);
        }}
      />
      끝날 때 소리
    </label>
  );
}
