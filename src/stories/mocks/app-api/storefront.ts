import type { StorefrontAPI } from "@/services/app/api/storefront";
import { mockApi } from "../runtime";
export const storefront = {
  find: mockApi<StorefrontAPI["find"]>((db) => ({
    name: db.settings.name,
    banners: db.storefront.banners.filter((banner) => banner.enabled),
    categories: db.categories,
    stage: {
      ...db.storefront.stage,
      products: (db.storefront.stage?.productIds ?? []).flatMap((id) =>
        db.products.filter(
          (product) => product.id === id && product.status === "active",
        ),
      ),
    },
    collections: db.storefront.collections
      .map((section) => ({
        title: section.title,
        image: section.image,
        products: section.productIds.flatMap((id) =>
          db.products.filter(
            (product) => product.id === id && product.status === "active",
          ),
        ),
      }))
      .filter((section) => section.products.length > 0),
  })),
} satisfies StorefrontAPI;
