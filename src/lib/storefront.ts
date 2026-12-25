import { z } from "zod";
import type { ImageAsset } from "@/lib/image";
import {
  imageSchema,
  entityId,
  type ProductView,
  type CategoryView,
} from "@/lib/commerce";
// Keep links inside this shop; reject protocol-relative and script URLs.
export const storefrontHref = z
  .string()
  .trim()
  .max(500)
  .refine(
    (value) => /^\/(?!\/)/.test(value) && !/[\\\u0000-\u0020]/.test(value),
    "쇼핑몰 내부 주소를 입력해주세요.",
  );
const stageSchema = z.object({
  /** 실에 매달 차. 적힌 순서대로 왼쪽부터 걸린다. 비우면 우리는 방법이 있는 상품이 모두 걸린다. */
  productIds: z.array(entityId).max(24).default([]),
  /** 맑은 물이 담긴 빈 수조. PC 5:1, 휴대폰 3:2. 물 위에 차의 색을 화면에서 입힌다. */
  image: imageSchema.optional(),
  mobileImage: imageSchema.optional(),
  /** 바탕을 지운 티백 한 장(3:4). 모든 차가 같이 쓴다. */
  bag: imageSchema.optional(),
});
const emptyStage = () => stageSchema.parse({});
export const storefrontSchema = z.object({
  banners: z
    .array(
      z.object({
        image: imageSchema,
        alt: z.string().trim().min(1).max(160),
        href: storefrontHref,
        enabled: z.boolean(),
        /** 사진 아래에 놓는 문구. 비우면 사진만 나온다. */
        title: z.string().trim().max(60).optional(),
        text: z.string().trim().max(120).optional(),
      }),
    )
    .max(12)
    .default([]),
  collections: z
    .array(
      z.object({
        title: z.string().trim().min(1).max(80),
        productIds: z.array(entityId).max(24),
        /** 상품과 함께 놓는 큰 사진. 비우면 상품만 나온다. */
        image: imageSchema.optional(),
      }),
    )
    .max(24)
    .default([]),
  /** 첫 화면과 우리기 화면의 실과 수조. */
  stage: stageSchema.default(emptyStage),
});
export type StorefrontInput = z.infer<typeof storefrontSchema>;
export type StorefrontView = {
  name: string;
  banners: StorefrontInput["banners"];
  collections: {
    title: string;
    image?: ImageAsset;
    products: ProductView[];
  }[];
  categories: CategoryView[];
  stage: Omit<StorefrontInput["stage"], "productIds"> & {
    products: ProductView[];
  };
};
export const emptyStorefront = (): StorefrontInput => ({
  banners: [],
  collections: [],
  stage: emptyStage(),
});
