"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Search, ShoppingBag, UserRound } from "lucide-react";
import { useMobile } from "@comwit/ui";
import { Button } from "@/lib/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/lib/components/ui/dialog";
import { Input } from "@/lib/components/ui/input";
import { shopInfo } from "@/lib/shop-info";
import { storefrontText as text } from "@/lib/ui-text";
import { useHydrated } from "@/lib/use-hydrated";
import { useCart } from "@/services/app/state/cart";
import { useSteep } from "@/services/app/state/steep";
import { useUser } from "@/services/app/state/user";
import { clockLabel } from "@/lib/steep";
import { useNow } from "@/lib/use-now";

// Non-tab desktop routes have no mobile back bar. Keep their navigation in the group.
export function DesktopShopNavigation() {
  const { isMobile, detected } = useMobile();
  return detected && !isMobile ? <StoreNavigation showMenu /> : null;
}

export function ShopHeader() {
  const { isMobile } = useMobile();
  return <StoreNavigation showMenu={!isMobile} />;
}

function StoreNavigation({ showMenu }: { showMenu: boolean }) {
  return (
    <header className="shop-header">
      <Link href="/" className="shop-wordmark">
        {shopInfo.wordmark}
      </Link>
      {showMenu && <Menu />}
      <div className="qk-tools">
        <SteepLink />
        <SearchButton />
        <Link href="/account" aria-label={text.pages.account}>
          <UserRound />
        </Link>
        {showMenu && <CartLink />}
      </div>
    </header>
  );
}

function Menu() {
  return (
    <nav aria-label="쇼핑 메뉴">
      <Link href="/products">{text.tea}</Link>
      <Link href="/steep">{text.steep}</Link>
      <Link href="/gift">{text.gift}</Link>
    </nav>
  );
}

/** 수조가 없는 화면에서도 우리는 차의 남은 시간이 보인다. */
function SteepLink() {
  const steep = useSteep((s) => ({ current: s.current, strength: s.strength }));
  const { current } = steep;
  const now = useNow(Boolean(current));
  if (!current || !now) return null;
  const left = current.steep[steep.strength] - (now - current.startedAt) / 1000;
  return (
    <Link href="/steep" className="qk-steeping">
      <i style={{ background: current.steep.color }} aria-hidden="true" />
      {current.name} {left > 0 ? clockLabel(left) : "다 우렸어요"}
    </Link>
  );
}

function CartLink() {
  const me = useUser((s) => s.me?.data);
  const cart = useCart((s) => (me ? s.cart.load(me.id) : s.cart)?.data);
  const hydrated = useHydrated();
  const count = !hydrated
    ? 0
    : (cart?.items?.reduce((sum, line) => sum + line.quantity, 0) ?? 0);
  return (
    <Link href="/cart" aria-label={count ? `장바구니 ${count}개` : "장바구니"}>
      <ShoppingBag />
      {count > 0 && <b>{count}</b>}
    </Link>
  );
}

function SearchButton() {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  return (
    <>
      <Button
        variant="plain"
        size="none"
        className="qk-search-button"
        aria-label={text.searchProducts}
        onClick={() => setOpen(true)}
      >
        <Search />
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent aria-describedby={undefined} className="qk-search">
          <DialogTitle>{text.searchProducts}</DialogTitle>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              const query = String(
                new FormData(event.currentTarget).get("search") ?? "",
              ).trim();
              setOpen(false);
              router.push(
                query
                  ? "/products?search=" + encodeURIComponent(query)
                  : "/products",
              );
            }}
          >
            <Input
              bare
              name="search"
              autoFocus
              maxLength={120}
              aria-label={text.searchProducts}
              placeholder="우전, 홍차, 히비스커스"
            />
            <Button
              variant="plain"
              size="none"
              type="submit"
              aria-label={text.search}
            >
              <Search />
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
