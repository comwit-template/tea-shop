/* oxlint-disable custom/kebab-case-filename -- Storybook CSF convention. */
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, within } from "storybook/test";
import TopLevelLayout from "@/app/(app)/(top-level)/layout";
import { clockLabel, isTea } from "@/lib/steep";
import { sampleData } from "@/lib/sample-shop";
import Steep from "@/services/app/page/steep";
import { sampleStore } from "../fixtures";

const [first, second] = sampleData.home.stage.products.filter(isTea);
const meta = {
  title: "쇼핑몰/우리기",
  parameters: {
    nextjs: { navigation: { pathname: "/steep" } },
    apiMock: { data: sampleStore },
  },
  render: () => (
    <TopLevelLayout>
      <Steep />
    </TopLevelLayout>
  ),
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Sample: Story = { name: "견본 상점" };
export const DipAndLift: Story = {
  name: "자판으로 담그고 건지기",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const tag = (name: string) =>
      canvas.findByRole("button", { name: new RegExp(`^${name},`) });
    (await tag(first.name)).focus();
    await userEvent.keyboard("{ArrowDown}");
    await expect(await tag(first.name)).toHaveAttribute("aria-pressed", "true");
    const strong = canvas.getByRole("button", { name: /진하게/ });
    await userEvent.click(strong);
    await expect(canvas.getByRole("timer")).toHaveTextContent(
      clockLabel(first.detail.steep.strong).split(":")[0] + ":",
    );
    // 다른 차를 담그면 앞의 차는 건진다.
    await userEvent.keyboard("{Tab}");
    (await tag(second.name)).focus();
    await userEvent.keyboard("{ArrowDown}");
    await expect(await tag(first.name)).toHaveAttribute(
      "aria-pressed",
      "false",
    );
    await userEvent.click(canvas.getByRole("button", { name: "건지기" }));
    await expect(canvas.queryByRole("timer")).toBeNull();
  },
};
export const Empty: Story = {
  name: "등록 콘텐츠 없음",
  parameters: { apiMock: { mode: "empty" } },
};
