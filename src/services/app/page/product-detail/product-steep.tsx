"use client";
import type { ProductView } from "@/lib/commerce";
import { SteepStage } from "@/services/app/_components/steep-stage";
import { useCatalog } from "@/services/app/state/catalog";

/** 이 차 한 가닥만 걸린 수조. 홈과 우리기 화면에서 담근 차라면 남은 시간이 그대로 이어진다. */
export function ProductSteep({ product }: { product: ProductView }) {
  const stage = useCatalog((s) => s.home.suspend()).data?.stage;
  return (
    <SteepStage stage={stage} teas={[product]} className="qk-single-stage" />
  );
}
