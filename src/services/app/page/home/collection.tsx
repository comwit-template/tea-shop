"use client";
import type { StorefrontView } from "@/lib/storefront";
import { ProductCard } from "@/services/app/_components/product-card";

/** 실에 걸린 상품 진열. 사진이 있으면 왼쪽에 크게 놓인다. */
export function Collection({
  collection: { title, image, products },
}: {
  collection: StorefrontView["collections"][number];
}) {
  return (
    <section className="qk-collection" data-photo={image ? true : undefined}>
      <h2>{title}</h2>
      {image && (
        <img
          className="qk-collection-photo"
          src={image.url}
          width={image.width}
          height={image.height}
          alt=""
          loading="lazy"
        />
      )}
      <ul className="qk-grid" data-few={products.length < 5 || undefined}>
        {products.map((product) => (
          <li key={product.id}>
            <ProductCard product={product} />
          </li>
        ))}
      </ul>
    </section>
  );
}
