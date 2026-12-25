"use client";
import {
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
  type Ref,
} from "react";
import type { ImageAsset } from "@/lib/image";
import { minuteLabel, type Tea } from "@/lib/steep";
import { TagText } from "./tea-tag";

/** 이만큼 당기면 물에 잠긴다. */
const PULL = 64;
/** 살짝 움직인 것은 누른 것으로 본다. */
const SLIP = 6;

/** 천장에서 내려온 실 한 가닥과 이름표. 당기거나 누르면 이름표 뒤의 티백이 풀려 물에 잠긴다. */
export function TeaThread({
  tea,
  length,
  steeping,
  bag,
  bagImage,
  onDip,
  onLift,
}: {
  tea: Tea;
  /** 0은 가장 짧은 실, 1은 가장 긴 실. */
  length: number;
  steeping: boolean;
  bag: Ref<HTMLSpanElement>;
  bagImage?: ImageAsset;
  onDip(): void;
  onLift(): void;
}) {
  const from = useRef<number | null>(null);
  const dragged = useRef(false);
  const [pull, setPull] = useState<number | null>(null);

  const drop = (event: PointerEvent) => {
    if (from.current === null) return;
    const moved = event.clientY - from.current;
    from.current = null;
    setPull(null);
    if (event.type === "pointercancel") return;
    if (!steeping && moved > PULL) onDip();
    if (steeping && moved < -PULL / 2) onLift();
  };
  const { temperature, normal } = tea.detail.steep;
  return (
    <li
      className="qk-thread"
      data-steeping={steeping || undefined}
      data-pulling={pull !== null || undefined}
      style={
        {
          "--length": length,
          "--pull": `${pull ?? 0}px`,
          "--peel": Math.min(1, Math.max(0, (pull ?? 0) / 90)),
        } as CSSProperties
      }
    >
      <div className="qk-drop">
        <i className="qk-string" aria-hidden="true" />
        <span className="qk-bag" ref={steeping ? bag : undefined}>
          {bagImage && (
            <img
              src={bagImage.url}
              width={bagImage.width}
              height={bagImage.height}
              alt=""
              draggable={false}
            />
          )}
        </span>
        <button
          type="button"
          className="qk-tag"
          data-tag
          aria-pressed={steeping}
          aria-label={`${tea.name}, ${temperature}도에서 ${minuteLabel(normal)}, ${tea.priceLabel}`}
          onPointerDown={(event) => {
            if (event.button) return;
            from.current = event.clientY;
            dragged.current = false;
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerMove={(event) => {
            if (from.current === null) return;
            const moved = event.clientY - from.current;
            if (!dragged.current && Math.abs(moved) < SLIP) return;
            dragged.current = true;
            // 끝까지 당기면 실이 팽팽해져 덜 따라온다.
            const limit = steeping ? 0 : 150;
            setPull(
              moved > limit
                ? limit + (moved - limit) * 0.18
                : steeping
                  ? moved
                  : moved * (moved < 0 ? 0.18 : 1),
            );
          }}
          onPointerUp={drop}
          onPointerCancel={drop}
          onClick={() => {
            if (dragged.current) {
              dragged.current = false;
              return;
            }
            if (steeping) onLift();
            else onDip();
          }}
          onKeyDown={(event) => {
            const { key, currentTarget } = event;
            if (key === "ArrowDown" && !steeping) onDip();
            else if (key === "ArrowUp" && steeping) onLift();
            else if (key === "ArrowLeft" || key === "ArrowRight") {
              const row = currentTarget.closest("ul");
              const tags = [
                ...(row?.querySelectorAll<HTMLElement>("[data-tag]") ?? []),
              ];
              tags[
                tags.indexOf(currentTarget) + (key === "ArrowLeft" ? -1 : 1)
              ]?.focus();
            } else return;
            event.preventDefault();
          }}
        >
          <TagText tea={tea} />
        </button>
      </div>
    </li>
  );
}
