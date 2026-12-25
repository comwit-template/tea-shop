import type { ReactNode } from "react";
import { formatMoney } from "@/lib/commerce";
import { buyableSku } from "@/lib/shopping";
import { minuteLabel, type Tea } from "@/lib/steep";

/** 이름표에 적는 것: 차 이름, 값, 우리는 분. 글씨는 이름만 세로로 쓴다. */
export function TagText({ tea }: { tea: Tea }) {
  const sku = buyableSku(tea) ?? tea.skus[0];
  return (
    <Paper name={tea.name}>
      <span>{minuteLabel(tea.detail.steep.normal)}</span>
      {sku && <span>{formatMoney(sku.price).replace("원", "")}</span>}
    </Paper>
  );
}

export function Paper({
  name,
  children,
}: {
  name: string;
  children?: ReactNode;
}) {
  return (
    <>
      <i className="qk-hole" aria-hidden="true" />
      <b>{name}</b>
      {children && <small>{children}</small>}
    </>
  );
}
