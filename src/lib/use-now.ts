"use client";
import { useEffect, useState } from "react";

/** 켜 둔 동안 0.25초마다 지금 시각(ms)을 준다. 서버와 첫 화면에서는 0이다. */
export function useNow(on: boolean): number {
  const [now, setNow] = useState(0);
  useEffect(() => {
    if (!on) return;
    const tick = () => setNow(Date.now());
    const first = window.setTimeout(tick, 0);
    const timer = window.setInterval(tick, 250);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(timer);
    };
  }, [on]);
  return now;
}
