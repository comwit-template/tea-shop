import Link from "next/link";
import { shopInfo } from "@/lib/shop-info";
import { storefrontText as text } from "@/lib/ui-text";

/** 가게 정보. 내용은 `src/lib/shop-info.ts` 에서 고친다. */
export function ShopFooter() {
  return (
    <footer className="shop-footer">
      <p className="qk-footer-mark">{shopInfo.wordmark}</p>
      <nav aria-label="하단 메뉴">
        <Link href="/products">{text.tea}</Link>
        <Link href="/steep">{text.steep}</Link>
        <Link href="/gift">{text.gift}</Link>
        <Link href="/account/orders">{text.pages.orders}</Link>
      </nav>
      {(shopInfo.email || shopInfo.phone || shopInfo.hours) && (
        <p>
          {shopInfo.email && (
            <a href={`mailto:${shopInfo.email}`}>
              {shopInfo.email}
              <br />
            </a>
          )}
          {[shopInfo.phone, shopInfo.hours].filter(Boolean).join(" · ")}
        </p>
      )}
      {(shopInfo.owner ||
        shopInfo.businessNumber ||
        shopInfo.mailOrderNumber ||
        shopInfo.address) && (
        <p>
          {[shopInfo.company, shopInfo.owner && `대표 ${shopInfo.owner}`]
            .filter(Boolean)
            .join(" · ")}
          {shopInfo.businessNumber && (
            <>
              <br />
              사업자등록번호 {shopInfo.businessNumber}
            </>
          )}
          <br />
          {[
            shopInfo.mailOrderNumber &&
              `통신판매업 ${shopInfo.mailOrderNumber}`,
            shopInfo.address,
          ]
            .filter(Boolean)
            .join(" · ")}
        </p>
      )}
    </footer>
  );
}
