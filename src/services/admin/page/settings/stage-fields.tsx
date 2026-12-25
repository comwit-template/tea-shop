"use client";
import { ArrowLeft, ArrowRight, Trash2 } from "lucide-react";
import { ALL_PRODUCTS } from "@/lib/shopping";
import { isTea, minuteLabel } from "@/lib/steep";
import type { StorefrontInput } from "@/lib/storefront";
import { Button } from "@/lib/components/ui/button";
import { ImageField } from "@/services/admin/_components";
import { useAdminCatalog } from "@/services/admin/state/catalog";

type Stage = StorefrontInput["stage"];
const PHOTOS = [
  {
    key: "image",
    name: "수조 사진",
    help: "가로 5:1. 맑은 물이 담긴 빈 유리 수조를 정면에서 찍고, 물이 위에서 20% 높이에서 시작하게 맞추세요.",
  },
  {
    key: "mobileImage",
    name: "휴대폰 수조 사진",
    help: "가로 3:2. 물 높이는 위 사진과 같습니다. 비우면 위 사진을 씁니다.",
  },
  {
    key: "bag",
    name: "티백 사진",
    help: "세로 3:4, 바탕을 지운 PNG나 WebP. 모든 차가 이 한 장을 같이 씁니다.",
  },
] as const;

/** 첫 화면의 실과 수조. 실에 걸 차의 순서와 사진 세 장을 정한다. 값, 시간, 물색은 상품에서 온다. */
export function StageFields({
  stage,
  onChange,
}: {
  stage: Stage;
  onChange(patch: Partial<Stage>): void;
}) {
  const products = useAdminCatalog((s) => s.list.load(ALL_PRODUCTS)).data.items;
  const { productIds } = stage;
  const hung = productIds.flatMap(
    (id) => products.find((product) => product.id === id) ?? [],
  );
  const rest = products.filter(
    (product) => isTea(product) && !productIds.includes(product.id),
  );
  const move = (index: number, to: number) => {
    const next = hung.map((product) => product.id);
    [next[index], next[to]] = [next[to], next[index]];
    onChange({ productIds: next });
  };
  return (
    <section className="space-y-4 rounded-card border border-border p-4">
      <h3 className="text-title-md">실과 수조</h3>
      <p className="text-body-sm text-muted-foreground">
        첫 화면과 우리기 화면에 왼쪽부터 이 순서로 걸립니다. 열두 가지가 한
        화면에 알맞습니다. 비우면 우리는 방법을 적은 상품이 모두 걸립니다.
      </p>
      <ol className="divide-y divide-border">
        {hung.map((product, index) => (
          <li key={product.id} className="flex items-center gap-3 py-1">
            <i
              aria-hidden="true"
              className="size-5 rounded-pill"
              style={{ background: product.detail.steep?.color }}
            />
            <span className="flex-1 text-body">{product.name}</span>
            <span className="text-body-sm text-muted-foreground">
              {product.detail.steep
                ? `${product.detail.steep.temperature}도, ${minuteLabel(product.detail.steep.normal)}`
                : "우리는 방법이 없어 걸리지 않습니다"}
            </span>
            <Button
              type="button"
              size="icon"
              variant="ghost"
              aria-label={`${product.name} 왼쪽으로`}
              disabled={index === 0}
              onClick={() => move(index, index - 1)}
            >
              <ArrowLeft />
            </Button>
            <Button
              type="button"
              size="icon"
              variant="ghost"
              aria-label={`${product.name} 오른쪽으로`}
              disabled={index === hung.length - 1}
              onClick={() => move(index, index + 1)}
            >
              <ArrowRight />
            </Button>
            <Button
              type="button"
              size="icon"
              variant="ghost"
              aria-label={`${product.name} 내리기`}
              onClick={() =>
                onChange({
                  productIds: productIds.filter((id) => id !== product.id),
                })
              }
            >
              <Trash2 />
            </Button>
          </li>
        ))}
      </ol>
      {rest.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {rest.map((product) => (
            <Button
              key={product.id}
              type="button"
              size="sm"
              variant="outline"
              disabled={productIds.length >= 24}
              onClick={() =>
                onChange({ productIds: [...productIds, product.id] })
              }
            >
              {product.name} 걸기
            </Button>
          ))}
        </div>
      )}
      {PHOTOS.map(({ key, name, help }) => {
        const image = stage[key];
        return (
          <div key={key} className="flex flex-wrap items-end gap-3">
            {image && (
              <img
                src={image.thumb ?? image.url}
                width={image.width}
                height={image.height}
                alt={name}
                className="h-20 w-auto max-w-full rounded-control bg-muted object-contain"
              />
            )}
            <ImageField
              label={image ? `${name} 바꾸기` : name}
              helperText={help}
              onImage={(next) => onChange({ [key]: next })}
            />
          </div>
        );
      })}
    </section>
  );
}
