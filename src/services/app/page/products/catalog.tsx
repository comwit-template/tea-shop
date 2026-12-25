"use client";

import Link from "next/link";
import { Suspense } from "react";
import { X } from "lucide-react";
import { EmptyState } from "@/lib/components/ui/empty-state";
import { storefrontText as text } from "@/lib/ui-text";
import { useCatalog } from "@/services/app/state/catalog";
import { ProductList } from "./product-list";
import { ProductListSkeleton } from "./skeleton";

export function Catalog({ params }: { params: URLSearchParams }) {
  const home = useCatalog((s) => s.home.suspend());
  if (home.isError) return <p role="alert">{home.error}</p>;
  const categories = home.data?.categories ?? [];
  const categoryId = params.get("category") ?? "";
  const search = params.get("search") ?? "";
  const selected = categories.find((c) => c.id === categoryId);

  function hrefFor(key: "category" | "search", value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    next.delete("page");
    return next.size ? "/products?" + next.toString() : "/products";
  }
  return (
    <>
      <div className="qk-list-head">
        <h1 className="shop-page-title">
          {search ? `“${search}”` : (selected?.name ?? text.allProducts)}
          {search && (
            <Link href={hrefFor("search", "")} aria-label="검색 지우기">
              <X />
            </Link>
          )}
        </h1>
        {categories.length > 0 && (
          <nav
            aria-label={`${text.categories} 거르기`}
            className="shop-filters"
          >
            {[{ id: "", name: text.allCategories }, ...categories].map((c) => (
              <Link
                key={c.id}
                scroll={false}
                href={hrefFor("category", c.id)}
                aria-current={categoryId === c.id ? "true" : undefined}
              >
                {c.name}
              </Link>
            ))}
          </nav>
        )}
      </div>
      {categoryId && !selected ? (
        <EmptyState title={text.empty} />
      ) : (
        <Suspense key={"list?" + params} fallback={<ProductListSkeleton />}>
          <ProductList params={params} />
        </Suspense>
      )}
    </>
  );
}
