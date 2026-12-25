"use client";
import { useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { isTea, STRENGTH_DEPTH, type Tea } from "@/lib/steep";
import type { ProductView } from "@/lib/commerce";
import type { StorefrontView } from "@/lib/storefront";
import { useHydrated } from "@/lib/use-hydrated";
import { useSteep } from "@/services/app/state/steep";
import { SteepPanel } from "./steep-panel";
import { TeaThread } from "./tea-thread";
import { Water } from "./water";

/** 실의 길이. 왼쪽부터 되풀이한다. 옆끼리 많이 다르고, 긴 실과 짧은 실이 물결처럼 이어지지 않게 섞었다. */
const LENGTHS = [
  0.3, 0.84, 0.08, 0.56, 1, 0.2, 0.7, 0.38, 0.92, 0.02, 0.6, 0.26,
];

/** 실에 매달린 차와 유리 수조. 홈, 우리기, 상품 상세가 같은 수조와 같은 타이머를 쓴다. */
export function SteepStage({
  stage,
  teas,
  className,
  tools,
  children,
}: {
  stage: StorefrontView["stage"] | undefined;
  teas: ProductView[];
  className?: string;
  /** 켜 둔 화면에서만 쓰는 소리 단추처럼 덧붙일 것. */
  tools?: ReactNode;
  /** 왼쪽 빈 곳의 이름. */
  children?: ReactNode;
}) {
  const steep = useSteep((s) => ({
    current: s.current,
    strength: s.strength,
    actions: s.actions,
  }));
  const bag = useRef<HTMLSpanElement>(null);
  const row = useRef<HTMLUListElement>(null);
  const hung = teas.filter(isTea);
  // 새로고침으로 이어 온 차는 서버가 그린 맑은 물과 맞춘 다음에 담근다.
  const hydrated = useHydrated();
  const strength = hydrated ? steep.strength : "normal";
  const current = hung.find(
    (tea) => hydrated && tea.id === steep.current?.productId,
  );
  const startedAt = steep.current?.startedAt ?? 0;
  const dip = (tea: Tea) =>
    steep.actions.dip({
      productId: tea.id,
      name: tea.name,
      steep: tea.detail.steep,
    });
  if (!hung.length) return null;
  return (
    <section
      className={cn("qk-stage", className)}
      aria-label="차 우리기"
      data-single={hung.length === 1 || undefined}
      data-steep-panel=""
    >
      <div className="qk-air">
        <picture className="qk-tank">
          {stage?.mobileImage && (
            <source
              media="(max-width: 640px)"
              srcSet={stage.mobileImage.url}
              width={stage.mobileImage.width}
              height={stage.mobileImage.height}
            />
          )}
          {stage?.image && (
            <img
              src={stage.image.url}
              width={stage.image.width}
              height={stage.image.height}
              alt="맑은 물이 담긴 낮은 유리 수조"
              fetchPriority="high"
            />
          )}
        </picture>
        <ul className="qk-threads" ref={row}>
          {hung.map((tea, index) => (
            <TeaThread
              key={tea.id}
              tea={tea}
              length={hung.length === 1 ? 0.4 : LENGTHS[index % LENGTHS.length]}
              steeping={tea.id === current?.id}
              bag={bag}
              bagImage={stage?.bag}
              onDip={() => dip(tea)}
              onLift={() => steep.actions.lift()}
            />
          ))}
        </ul>
        <Water
          bag={bag}
          brew={
            current
              ? {
                  key: `${current.id}/${startedAt}`,
                  color: current.detail.steep.color,
                  depth: STRENGTH_DEPTH[strength],
                  startedAt,
                  total: current.detail.steep[strength],
                }
              : null
          }
        />
      </div>
      <SteepPanel
        tea={current}
        startedAt={startedAt}
        strength={strength}
        actions={steep.actions}
        only={hung.length === 1 ? hung[0] : undefined}
        onDip={dip}
        tools={tools}
      >
        {children}
      </SteepPanel>
    </section>
  );
}
