"use client";
import { Suspense } from "react";
import { AppScreen } from "@/lib/components/ui/app-screen";
import { ShopFooter } from "@/services/app/_components/shop-footer";
import { SteepRoom } from "./steep-room";

export default function Steep() {
  return (
    <AppScreen>
      <main className="qk-room">
        <Suspense
          fallback={
            <div className="shop-loading" role="status">
              물을 올리는 중…
            </div>
          }
        >
          <SteepRoom />
        </Suspense>
      </main>
      <ShopFooter />
    </AppScreen>
  );
}
