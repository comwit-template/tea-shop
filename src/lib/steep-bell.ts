"use client";

declare global {
  interface Window {
    teaBell?: AudioContext;
  }
}

/** 소리를 켤 때(손님이 누른 그 순간) 불러야 휴대폰이 나중에 울리는 것을 허락한다. */
export function readyBell() {
  if (!window.AudioContext) return;
  window.teaBell ??= new AudioContext();
  void window.teaBell.resume();
}

/** 작은 종을 한 번 친다. 소리를 켠 적이 없으면 아무 소리도 나지 않는다. */
export function ringBell() {
  const context = window.teaBell;
  if (!context) return;
  const start = context.currentTime + 0.05;
  for (const [pitch, volume, seconds] of [
    [880, 0.18, 3],
    [2217, 0.06, 1.8],
    [3520, 0.03, 0.9],
  ]) {
    const tone = context.createOscillator();
    const gain = context.createGain();
    tone.frequency.value = pitch;
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(volume, start + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
    tone.connect(gain).connect(context.destination);
    tone.start(start);
    tone.stop(start + seconds);
  }
}
