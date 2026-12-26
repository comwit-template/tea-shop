import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import type { ProductView } from "@/lib/commerce";
import type { StorefrontView } from "@/lib/storefront";
const state = vi.hoisted(() => ({
  home: {} as StorefrontView,
  products: [] as ProductView[],
}));
vi.mock("@/services/app/state/catalog", () => ({
  useCatalog: (select: (state: unknown) => unknown) =>
    select({
      home: { suspend: () => ({ data: state.home }) },
      list: { suspend: () => ({ data: { items: state.products } }) },
    }),
}));
const steeping = vi.hoisted(() => ({
  current: null as unknown,
  hydrated: true,
}));
vi.mock("@/lib/use-hydrated", () => ({
  useHydrated: () => steeping.hydrated,
}));
vi.mock("@/services/app/state/steep", () => ({
  useSteep: (select: (state: unknown) => unknown) =>
    select({ current: steeping.current, strength: "normal", actions: {} }),
}));
vi.mock("@/services/app/state/cart", () => ({
  useCart: (select: (state: unknown) => unknown) =>
    select({ isSaving: false, error: null, actions: {} }),
}));
vi.mock("@/services/app/state/user", () => ({
  useUser: (select: (state: unknown) => unknown) =>
    select({ me: { data: { id: "me" } } }),
}));
import { sampleData } from "@/lib/sample-shop";
import { HomeContent } from "@/services/app/page/home/content";

const render = () => renderToStaticMarkup(createElement(HomeContent));
const count = (html: string, text: string) => html.split(text).length - 1;
const teas = sampleData.products.filter((product) => product.detail.steep);
const home = (patch: Partial<StorefrontView> = {}): StorefrontView => ({
  name: "Shop",
  banners: [],
  collections: [],
  categories: [],
  stage: { products: [] },
  ...patch,
});

it("hangs the chosen teas first, then the sections and administrator photos", () => {
  state.products = sampleData.products;
  state.home = home({
    stage: { products: teas.slice(0, 3) },
    banners: [
      {
        image: { url: "/test-scene.webp", width: 1000, height: 1250 },
        alt: "Registered scene",
        href: "/products",
        enabled: true,
      },
    ],
    collections: [
      { title: "First section", products: teas.slice(0, 2) },
      { title: "Second section", products: teas.slice(2, 3) },
    ],
  });
  const html = render();
  expect(count(html, "data-tag=")).toBe(3);
  const order = [
    'class="qk-threads"',
    "First section",
    'alt="Registered scene"',
    "Second section",
  ].map((text) => html.indexOf(text));
  expect(order.every((at) => at > 0)).toBe(true);
  expect(order).toEqual(order.toSorted((a, b) => a - b));
  // 값과 우리는 분이 이름표에 적혀 있다.
  const [tag] = html.split('class="qk-thread"').slice(1);
  expect(tag).toContain(teas[0].name);
  expect(tag).toContain(teas[0].skus[0].priceLabel.replace("원", ""));
});

it("hangs every tea when none is chosen and shows products even without sections", () => {
  state.products = sampleData.products;
  state.home = home();
  const html = render();
  expect(count(html, "data-tag=")).toBe(teas.length);
  expect(count(html, 'class="qk-card"')).toBe(12);
  expect(html).not.toContain("qk-scenes");
  // 우리는 방법이 없는 상품만 있으면 실과 수조 없이 상품이 이어진다.
  state.products = sampleData.products.filter((p) => !p.detail.steep);
  const plain = render();
  expect(plain).not.toContain("qk-stage");
  expect(count(plain, 'class="qk-card"')).toBe(state.products.length);
});

it("offers the steeping tea's method and price beside the tank", () => {
  state.products = sampleData.products;
  state.home = home({ stage: { products: teas } });
  const [tea] = teas;
  steeping.current = {
    productId: tea.id,
    name: tea.name,
    steep: tea.detail.steep,
    startedAt: 1,
  };
  const html = render();
  // 서버와 맞추기 전의 첫 화면은 늘 맑은 물이다.
  steeping.hydrated = false;
  expect(render()).not.toContain('role="timer"');
  steeping.hydrated = true;
  steeping.current = null;
  expect(html).toContain('role="timer"');
  expect(html).toContain(`${tea.detail.steep!.temperature}도`);
  const picker = html.split('class="qk-picker"')[1].split('class="qk-method"')[0];
  for (const sku of tea.skus) {
    expect(picker).toContain(sku.optionLabel);
    expect(picker).toContain(sku.priceLabel);
  }
  expect(picker).toContain(`${tea.skus[0].optionLabel} 장바구니에 담기`);
  expect(count(html, 'aria-pressed="true"')).toBe(3);
});
