import type { ProductView, SkuView } from "@/lib/commerce";

/** 전체 상품. 홈, 목록, 우리기, 선물, 상세가 같은 캐시를 쓴다. */
export const ALL_PRODUCTS = {
  filter: { search: "", status: "" },
  pageable: { page: 1, limit: 100 },
};

/** 적힌 순서에서 지금 살 수 있는 첫 옵션. */
export const buyableSku = (product: ProductView): SkuView | undefined =>
  product.skus.find((sku) => sku.active && sku.available > 0);
