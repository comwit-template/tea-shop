"use client";
import { ALL_PRODUCTS } from "@/lib/shopping";
import { shopInfo } from "@/lib/shop-info";
import { storefrontText as text } from "@/lib/ui-text";
import { useCatalog } from "@/services/app/state/catalog";
import { ShopFooter } from "@/services/app/_components/shop-footer";
import { SteepStage } from "@/services/app/_components/steep-stage";
import { Collection } from "./collection";
import { TeaScenes } from "./tea-scenes";

export function HomeContent() {
  const { home, products } = useCatalog((s) => ({
    home: s.home.suspend().data,
    products: s.list.suspend(ALL_PRODUCTS).data.items,
  }));
  if (!home) return null;
  const { banners, collections, stage } = home;
  // 진열을 아직 정하지 않은 가게도 첫 화면에 상품이 나온다.
  const [first, ...rest] =
    collections.length || !products.length
      ? collections
      : [{ title: text.allProducts, products: products.slice(0, 12) }];
  return (
    <main className="shop-home">
      <SteepStage
        stage={stage}
        teas={stage.products.length ? stage.products : products}
        className="qk-home-stage"
      >
        <h1 className="qk-name">{shopInfo.wordmark}</h1>
      </SteepStage>
      {first && <Collection collection={first} />}
      {banners.length > 0 && <TeaScenes banners={banners} />}
      {rest.map((collection, index) => (
        <Collection key={collection.title + index} collection={collection} />
      ))}
      <ShopFooter />
    </main>
  );
}
