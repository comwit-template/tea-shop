"use client";
import Link from "next/link";
import { useState } from "react";
import { formatMoney, type ProductView } from "@/lib/commerce";
import { Alert } from "@/lib/components/ui/alert";
import { Button } from "@/lib/components/ui/button";
import { buyableSku } from "@/lib/shopping";
import { useCart } from "@/services/app/state/cart";
import { useUser } from "@/services/app/state/user";

/** 포장을 고르고 바로 담는다. */
export function WrapPicker({ product }: { product: ProductView }) {
  const cart = useCart((s) => ({
    busy: s.isSaving,
    error: s.error,
    actions: s.actions,
  }));
  const me = useUser((s) => s.me.data);
  const [skuId, setSkuId] = useState(() => buyableSku(product)?.id ?? "");
  const [added, setAdded] = useState("");
  const sku = product.skus.find((item) => item.id === skuId);
  if (!sku) return <Button disabled>품절</Button>;
  return (
    <div className="qk-wrap">
      {product.skus.length > 1 && (
        <div role="group" aria-label={sku.options[0]?.name ?? "옵션"}>
          {product.skus.map((item) => (
            <Button
              key={item.id}
              variant="plain"
              size="none"
              aria-pressed={item.id === skuId}
              disabled={!item.active || item.available < 1}
              onClick={() => setSkuId(item.id)}
            >
              {item.optionLabel}
              <small>
                {!item.active || item.available < 1 ? "품절" : item.priceLabel}
              </small>
            </Button>
          ))}
        </div>
      )}
      {!me ? (
        <Button size="lg" asChild>
          <Link href="/login">로그인하고 담기</Link>
        </Button>
      ) : added === skuId ? (
        <Button size="lg" asChild>
          <Link href="/cart">담았어요. 장바구니 보기</Link>
        </Button>
      ) : (
        <Button
          size="lg"
          disabled={cart.busy}
          aria-label={`${product.name} ${sku.optionLabel} 담기`}
          onClick={async () => {
            if (await cart.actions.add(skuId, 1)) setAdded(skuId);
          }}
        >
          {formatMoney(sku.price)} 장바구니에 담기
        </Button>
      )}
      {cart.error && added !== skuId && (
        <Alert tone="destructive">{cart.error}</Alert>
      )}
    </div>
  );
}
