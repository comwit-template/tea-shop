"use client";
import Link from "next/link";
import type { StorefrontView } from "@/lib/storefront";
import { storefrontText as text } from "@/lib/ui-text";

/** 찻자리 사진. 길이가 다른 실에 걸린 액자처럼 놓이고, 누르면 그 차로 간다. 관리자의 홈 배너에서 고친다. */
export function TeaScenes({ banners }: Pick<StorefrontView, "banners">) {
  return (
    <section className="qk-scenes" aria-label={text.scenes}>
      <ul>
        {banners.map((banner, index) => (
          <li key={banner.image.url + index}>
            <Link href={banner.href}>
              <img
                src={banner.image.url}
                width={banner.image.width}
                height={banner.image.height}
                alt={banner.alt}
                loading="lazy"
              />
              {banner.title && <b>{banner.title}</b>}
              {banner.text && <span>{banner.text}</span>}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
