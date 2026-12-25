"use client";
import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { toast } from "@/lib/components/ui/toast";
import { ringBell } from "@/lib/steep-bell";
import { useSteep } from "@/services/app/state/steep";

/**
 * 어느 화면에 있어도 우리는 차를 지켜본다. 우리는 동안 화면이 꺼지지 않게 붙잡고, 끝나면 탭 이름을 바꾸고,
 * 수조가 없는 화면이면 알림을 띄운다. 소리는 켠 사람에게만 난다.
 */
export function SteepWatch() {
  const steep = useSteep((s) => ({
    current: s.current,
    strength: s.strength,
    sound: s.sound,
    actions: s.actions,
  }));
  const router = useRouter();
  const { current, sound } = steep;
  const total = current?.steep[steep.strength] ?? 0;
  const startedAt = current?.startedAt ?? 0;
  const name = current?.name ?? "";
  const heard = useRef(sound);
  useEffect(() => {
    heard.current = sound;
  }, [sound]);

  const { actions } = steep;
  useEffect(() => {
    actions.restore();
  }, [actions]);

  useEffect(() => {
    if (!startedAt) return;
    const left = startedAt + total * 1000 - Date.now();
    // 새로고침했을 때 이미 끝난 차를 다시 알리지 않는다.
    if (left < 0) return;
    let title = "";
    const timer = window.setTimeout(() => {
      title = document.title;
      document.title = `${name}, 다 우렸어요`;
      if (heard.current) ringBell();
      if (!document.querySelector("[data-steep-panel]"))
        toast.success(`${name}, 다 우렸어요`, {
          duration: 15_000,
          action: { label: "보기", onClick: () => router.push("/steep") },
        });
    }, left);
    return () => {
      window.clearTimeout(timer);
      if (title) document.title = title;
    };
  }, [startedAt, total, name, router]);

  useEffect(() => {
    if (!startedAt || !("wakeLock" in navigator)) return;
    let lock: WakeLockSentinel | null = null;
    let over = false;
    const hold = async () => {
      if (over || lock || document.visibilityState !== "visible") return;
      try {
        lock = await navigator.wakeLock.request("screen");
        lock.addEventListener("release", () => {
          lock = null;
        });
        if (over) void lock?.release();
      } catch {
        // 배터리 절약 중이거나 미리보기 창이면 화면이 평소처럼 꺼진다.
      }
    };
    void hold();
    document.addEventListener("visibilitychange", hold);
    // 끝난 뒤 1분까지만 켜 둔다.
    const timer = window.setTimeout(
      () => {
        over = true;
        void lock?.release();
      },
      Math.max(0, startedAt + (total + 60) * 1000 - Date.now()),
    );
    return () => {
      over = true;
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", hold);
      void lock?.release();
    };
  }, [startedAt, total]);
  return null;
}
