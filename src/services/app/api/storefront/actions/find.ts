"use server";
import { createAction } from "@/lib/utils";
import {
  storefrontRepository,
  catalogRepository,
  CommerceError,
} from "@/server/repository";
import {
  storefrontSchema,
  emptyStorefront,
  type StorefrontView,
} from "@/lib/storefront";
import {
  commerceAction,
  presentCategory,
  presentProduct,
} from "@/server/commerce";
import { config } from "@/server/config";
async function _find(): Promise<StorefrontView> {
  return commerceAction(async () => {
    const raw = await storefrontRepository.find();
    const content = raw
      ? storefrontSchema.parse(JSON.parse(raw))
      : emptyStorefront();
    // 지우거나 숨긴 상품은 빼고, 적힌 순서를 지킨다.
    const findShown = async (ids: string[]) =>
      (
        await Promise.all(
          [...new Set(ids)].map(async (id) => {
            try {
              return presentProduct(await catalogRepository.findById(id, true));
            } catch (error) {
              if (error instanceof CommerceError && error.code === "NOT_FOUND")
                return null;
              throw error;
            }
          }),
        )
      ).filter((product) => product !== null);
    const collections = await Promise.all(
      content.collections.map(async (section) => ({
        title: section.title,
        image: section.image,
        products: await findShown(section.productIds),
      })),
    );
    const { productIds, ...stage } = content.stage;
    const categories = (await catalogRepository.findCategories()).map(
      presentCategory,
    );
    return {
      name: config.SHOP_NAME,
      banners: content.banners.filter((banner) => banner.enabled),
      collections: collections.filter((section) => section.products.length > 0),
      categories,
      stage: { ...stage, products: await findShown(productIds) },
    };
  });
}
export const find = createAction(_find);
