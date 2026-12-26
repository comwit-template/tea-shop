"use client";

import Link from "next/link";
import type { ProductView } from "@/lib/commerce";
import { Skeleton } from "@/lib/components/ui/skeleton";
import { minuteLabel } from "@/lib/steep";
import { Shot } from "./shot";

/**
 * 상품 카드(목록·홈 공용). 사진이 실에 걸려 있다.
 * 정식 상세 주소로 가는 평범한 `<Link>` 다 — 클릭 액션이 없다. 상세는 detail 모델의 `seed` 가 list 캐시에서 이 항목을 찾아
 * 바로 그린다(state.ai.md → Detail seed).
 */
export function ProductCard({
  product,
  eager,
}: {
  product: ProductView;
  eager?: boolean;
}) {
  const { steep, teas } = product.detail;
  const options = product.skus.filter((sku) => sku.active);
  return (
    <Link href={`/products/${product.id}`} className="qk-card">
      <Shot image={product.images[0]} eager={eager} />
      <b>{product.name}</b>
      {options.length > 0 && options.length <= 2 ? (
        options.map((sku) => (
          <span key={sku.id} className="qk-pack-price">
            {sku.options.length > 0 && <em>{sku.optionLabel}</em>}{" "}
            <em>{sku.available ? sku.priceLabel : "품절"}</em>
          </span>
        ))
      ) : (
        <span>
          {options.some((sku) => sku.available > 0)
            ? product.priceLabel
            : "품절"}
        </span>
      )}
      {steep && (
        <small>
          {steep.temperature}도, {minuteLabel(steep.normal)}
        </small>
      )}
      {teas.length > 0 && <small>차 {teas.length}가지</small>}
    </Link>
  );
}

/** ProductCard 와 같은 자리·크기의 뼈대. 목록·홈 Suspense fallback 이 쓴다. */
export function ProductCardBones() {
  return (
    <div aria-hidden className="qk-card">
      <Skeleton className="aspect-square w-full rounded-none" />
      <Skeleton className="mt-4 h-4 w-16" />
      <Skeleton className="mt-2 h-4 w-12" />
    </div>
  );
}
