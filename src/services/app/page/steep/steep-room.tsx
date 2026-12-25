"use client";
import { ALL_PRODUCTS } from "@/lib/shopping";
import { storefrontText as text } from "@/lib/ui-text";
import { SteepStage } from "@/services/app/_components/steep-stage";
import { useCatalog } from "@/services/app/state/catalog";
import { BellSwitch } from "./bell-switch";
import { SteepTable } from "./steep-table";

/** 집에서 우릴 때 켜 두는 화면. 물이 화면의 절반을 채우고 아래에 차마다의 온도와 시간이 이어진다. */
export function SteepRoom() {
  const { home, products } = useCatalog((s) => ({
    home: s.home.suspend().data,
    products: s.list.suspend(ALL_PRODUCTS).data.items,
  }));
  const teas = home?.stage.products.length ? home.stage.products : products;
  return (
    <>
      <SteepStage
        stage={home?.stage}
        teas={teas}
        className="qk-room-stage"
        tools={<BellSwitch />}
      >
        <h1 className="qk-name">{text.pages.steep}</h1>
      </SteepStage>
      <SteepTable products={products} />
    </>
  );
}
