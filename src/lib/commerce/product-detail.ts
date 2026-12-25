import { z } from "zod";
import { imageSchema } from "./image";

const cell = z.string().trim().max(40);
const seconds = z.number().int().min(5).max(3600);

/**
 * 상품 상세페이지의 본문. 상품마다 `products.detail` 에 JSON 으로 저장하고 관리자에서 고친다.
 * 모든 칸은 비워 둘 수 있고, 비운 칸은 화면에 나오지 않는다.
 */
export const productDetailSchema = z.object({
  /** 상품명 곁에 작게 나오는 영어 이름. */
  label: z.string().trim().max(30).default(""),
  /** 우리는 방법. 있는 상품만 실에 매달리고 물에 담글 수 있다. 시간은 초로 적는다. */
  steep: z
    .object({
      temperature: z.number().int().min(4).max(100),
      light: seconds,
      normal: seconds,
      strong: seconds,
      /** 보통으로 다 우렸을 때 흰 잔에 담긴 물색. 옅게와 진하게는 여기서 계산한다. */
      color: z.string().regex(/^#[0-9a-f]{6}$/i),
      water: z.string().trim().max(40).default(""),
      amount: z.string().trim().max(40).default(""),
    })
    .nullable()
    .default(null),
  /** 마른 잎의 생김새. */
  leaf: z.string().trim().max(200).default(""),
  /** 향, 맛, 뒷맛처럼 이름과 한 문장. */
  tastes: z
    .array(
      z.object({
        name: z.string().trim().min(1).max(20),
        text: z.string().trim().max(120).default(""),
      }),
    )
    .max(6)
    .default([]),
  caffeine: z.string().trim().max(120).default(""),
  /** 선물 묶음에 든 차의 이름. 상품 이름과 같으면 그 차로 이어진다. */
  teas: z.array(z.string().trim().min(1).max(30)).max(24).default([]),
  /** 큰 사진과 짧은 글. 위에서부터 이어진다. */
  scenes: z
    .array(
      z.object({
        image: imageSchema,
        title: z.string().trim().max(60).default(""),
        text: z.string().trim().max(300).default(""),
      }),
    )
    .max(12)
    .default([]),
  /** 옵션 값(예: 검정)에 붙이는 색과 사진. `value` 는 SKU 옵션 값과 같고 `image` 는 이 상품 사진 중 하나의 주소다. */
  swatches: z
    .array(
      z.object({
        value: z.string().trim().min(1).max(60),
        color: z
          .string()
          .regex(/^#[0-9a-f]{6}$/i)
          .optional(),
        image: z.string().optional(),
      }),
    )
    .max(20)
    .default([]),
  /** 소재, 원산지, 보관처럼 이름과 값으로 적는 정보. */
  facts: z
    .array(
      z.object({
        name: z.string().trim().min(1).max(30),
        value: z.string().trim().min(1).max(200),
      }),
    )
    .max(20)
    .default([]),
  /** 크기나 성분처럼 여러 줄로 비교하는 표. */
  table: z
    .object({
      title: z.string().trim().max(40).default(""),
      columns: z.array(cell).max(8).default([]),
      rows: z.array(z.array(cell).max(8)).max(20).default([]),
    })
    .default({ title: "", columns: [], rows: [] }),
  /** 맨 아래에 작게 나오는 안내. */
  notice: z.string().trim().max(300).default(""),
});
export type ProductDetail = z.infer<typeof productDetailSchema>;
export const emptyProductDetail = (): ProductDetail =>
  productDetailSchema.parse({});
