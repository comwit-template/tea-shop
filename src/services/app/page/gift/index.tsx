"use client";
import { Suspense } from "react";
import { AppScreen } from "@/lib/components/ui/app-screen";
import { ShopFooter } from "@/services/app/_components/shop-footer";
import { GiftSets } from "./gift-sets";

export default function Gift() {
  return (
    <AppScreen>
      <main className="qk-gifts">
        <Suspense
          fallback={
            <div className="shop-loading" role="status">
              선물을 꺼내는 중…
            </div>
          }
        >
          <GiftSets />
        </Suspense>
      </main>
      <ShopFooter />
    </AppScreen>
  );
}
