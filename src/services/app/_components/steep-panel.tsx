"use client";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { Alert } from "@/lib/components/ui/alert";
import { Button } from "@/lib/components/ui/button";
import { buyableSku } from "@/lib/shopping";
import {
  clockLabel,
  minuteLabel,
  STRENGTHS,
  STRENGTH_TEXT,
  type Strength,
  type Tea,
} from "@/lib/steep";
import { useNow } from "@/lib/use-now";
import { useCart } from "@/services/app/state/cart";
import type { SteepActions } from "@/services/app/state/steep";
import { useUser } from "@/services/app/state/user";

/** 우리는 차의 이름, 남은 시간, 진하기, 담기. 담근 차가 없으면 이름표를 당기라는 한 줄만 보인다. */
export function SteepPanel({
  tea,
  startedAt,
  strength,
  actions,
  only,
  onDip,
  tools,
  children,
}: {
  tea: Tea | undefined;
  startedAt: number;
  strength: Strength;
  actions: SteepActions;
  /** 상세처럼 차가 하나뿐인 자리. 담그기 전에도 물 온도와 시간을 보여 준다. */
  only?: Tea;
  onDip(tea: Tea): void;
  tools?: ReactNode;
  children?: ReactNode;
}) {
  const shown = tea ?? only;
  const now = useNow(Boolean(tea));
  const total = shown?.detail.steep[strength] ?? 0;
  const elapsed = tea && now ? Math.max(0, now - startedAt) / 1000 : 0;
  const done = Boolean(tea) && elapsed >= total;
  return (
    <div className="qk-panel" data-idle={shown ? undefined : true}>
      {children}
      {shown ? (
        <div className={only ? "qk-brew" : "qk-brew qk-choice"}>
          <h2>
            {only ? (
              "우리기"
            ) : (
              <Link href={`/products/${shown.id}`}>{shown.name}</Link>
            )}
          </h2>
          <p className="qk-clock" role="timer" data-done={done || undefined}>
            {done ? "다 우렸어요" : clockLabel(total - elapsed)}
          </p>
          {tea && !only && <QuickAdd key={tea.id} tea={tea} />}
          <p className="qk-method">
            {done
              ? "티백을 건져 주세요"
              : [
                  `${shown.detail.steep.temperature}도`,
                  shown.detail.steep.water,
                  shown.detail.steep.amount,
                ]
                  .filter(Boolean)
                  .join(" · ")}
          </p>
          <div className="qk-strength" role="group" aria-label="진하기">
            {STRENGTHS.map((name) => (
              <Button
                key={name}
                variant="plain"
                size="none"
                aria-pressed={strength === name}
                onClick={() => actions.setStrength(name)}
              >
                {STRENGTH_TEXT[name]}
                <small>{minuteLabel(shown.detail.steep[name])}</small>
              </Button>
            ))}
          </div>
          <div className="qk-do">
            {tea ? (
              <Button
                size={only ? "lg" : undefined}
                variant={only ? "outline" : "plain"}
                className={only ? undefined : "qk-text-button"}
                onClick={() => actions.lift()}
              >
                건지기
              </Button>
            ) : (
              <Button size="lg" onClick={() => onDip(shown)}>
                물에 담그기
              </Button>
            )}
          </div>
          {tools}
        </div>
      ) : (
        <p className="qk-hint">
          {tools
            ? "이름표를 당기면 타이머가 시작됩니다."
            : "이름표를 당겨 맛과 향, 포장별 가격을 비교해 보세요."}
        </p>
      )}
      <p className="sr-only" role="status">
        {done && tea ? `${tea.name}, 다 우렸어요. 티백을 건져 주세요.` : ""}
      </p>
    </div>
  );
}

function QuickAdd({ tea }: { tea: Tea }) {
  const cart = useCart((s) => ({
    busy: s.isSaving,
    error: s.error,
    actions: s.actions,
  }));
  const me = useUser((s) => s.me.data);
  const [selected, setSelected] = useState(() => buyableSku(tea)?.id);
  const [added, setAdded] = useState<string>();
  const sku =
    tea.skus.find(
      (item) => item.id === selected && item.active && item.available > 0,
    ) ?? buyableSku(tea);
  const note = tea.detail.tastes
    .slice(0, 2)
    .map(({ text }) => text)
    .join(" · ");
  return (
    <div className="qk-picker">
      {note && <p>{note}</p>}
      <div
        className="qk-packs"
        role="group"
        aria-label={sku?.options[0]?.name ?? "상품 옵션"}
      >
        {tea.skus
          .filter((item) => item.active)
          .map((item) => (
            <Button
              key={item.id}
              size="none"
              variant="plain"
              aria-pressed={item.id === sku?.id}
              disabled={cart.busy || item.available < 1}
              onClick={() => setSelected(item.id)}
            >
              {item.optionLabel}
              <span>{item.available > 0 ? item.priceLabel : "품절"}</span>
            </Button>
          ))}
      </div>
      {!sku ? (
        <Button disabled>품절</Button>
      ) : !me ? (
        <Button size="lg" asChild>
          <Link href="/login">로그인하고 담기</Link>
        </Button>
      ) : added === sku.id ? (
        <Button size="lg" asChild>
          <Link href="/cart">장바구니 보기</Link>
        </Button>
      ) : (
        <Button
          size="lg"
          disabled={cart.busy}
          aria-label={`${tea.name} ${sku.optionLabel} 장바구니에 담기`}
          onClick={async () => {
            if (await cart.actions.add(sku.id, 1)) setAdded(sku.id);
          }}
        >
          {sku.optionLabel} 장바구니에 담기
        </Button>
      )}
      {cart.error && <Alert tone="destructive">{cart.error}</Alert>}
    </div>
  );
}
