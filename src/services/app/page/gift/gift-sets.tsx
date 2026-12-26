"use client";
import Link from "next/link";
import { EmptyState } from "@/lib/components/ui/empty-state";
import { ALL_PRODUCTS } from "@/lib/shopping";
import { storefrontText as text } from "@/lib/ui-text";
import { Shot } from "@/services/app/_components/shot";
import { TeaTags } from "@/services/app/_components/tea-tags";
import { useCatalog } from "@/services/app/state/catalog";
import { WrapPicker } from "./wrap-picker";

/** 든 차가 적힌 상품이 선물 묶음이다. 이름표를 보고 고르고 여기서 바로 담는다. */
export function GiftSets() {
  const items = useCatalog((s) => s.list.suspend(ALL_PRODUCTS)).data.items;
  const sets = items.filter((item) => item.detail.teas.length > 0);
  return (
    <>
      <h1 className="shop-page-title">{text.pages.gift}</h1>
      {sets.length === 0 && (
        <EmptyState title="현재 판매 중인 선물 묶음이 없습니다." />
      )}
      {sets.map((set, index) => (
        <section key={set.id} className="qk-gift">
          <Link href={`/products/${set.id}`} aria-label={set.name}>
            <Shot image={set.images[0]} full eager={index === 0} />
          </Link>
          <div>
            <TeaTags names={set.detail.teas} label={`${set.name}에 든 차`} />
            <h2>
              <Link href={`/products/${set.id}`}>{set.name}</Link>
            </h2>
            <p>{set.description}</p>
            <WrapPicker product={set} />
          </div>
        </section>
      ))}
    </>
  );
}
